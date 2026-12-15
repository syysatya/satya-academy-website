// Pure functions for payments (no database), so they can be tested.

export const round2 = (n: unknown) => Math.round(Number(n || 0) * 100) / 100;
export type Line = { label: string; qty: number; rate: number; amount: number; packageId?: number; classes?: number; validityDays?: number };

// Cleans quote lines sent by the admin page. classes = one-hour classes the line adds (per 1 qty).
export function cleanLines(value: unknown): Line[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) return null;
  const out: Line[] = [];
  for (const v of value as Record<string, unknown>[]) {
    const label = String(v?.label ?? "").trim().slice(0, 160), qty = Number(v?.qty ?? 1), rate = Number(v?.rate);
    if (!label || !Number.isFinite(qty) || qty <= 0 || qty > 1000 || !Number.isFinite(rate) || rate < 0 || rate > 10000000) return null;
    const l: Line = { label, qty, rate: round2(rate), amount: round2(qty * rate) };
    const classes = Number(v?.classes ?? 0);
    if (Number.isFinite(classes) && classes > 0 && classes <= 500) l.classes = classes;
    const pid = Number(v?.packageId ?? 0); if (Number.isInteger(pid) && pid > 0) l.packageId = pid;
    const vd = Number(v?.validityDays ?? 0); if (Number.isInteger(vd) && vd > 0 && vd <= 3650) l.validityDays = vd;
    out.push(l);
  }
  return out;
}
export const quoteTotal = (lines: Line[], discount: number) => Math.max(0, round2(lines.reduce((s, l) => s + l.amount, 0) - Math.max(0, Number(discount) || 0)));
export const minorUnits = (amount: number) => Math.round(amount * 100); // paise / cents for Razorpay
export const receiptNumber = (id: number, paidAtIso: string) => `SA-R-${(paidAtIso || new Date().toISOString()).slice(0, 4)}-${String(id).padStart(4, "0")}`;

// ---------- class balance ----------
// Credits are used oldest first; a credit can only pay for a class taken before it expires.
// Classes that no credit can pay for are "unpaid" (the balance has run out).
export type Credit = { id: number; classes: number; createdMs: number; expiresMs: number | null; label?: string };
export type Used = { ms: number; hours: number };
export function balance(credits: Credit[], used: Used[], nowMs: number) {
  const pos = credits.filter((c) => c.classes > 0).sort((a, b) => a.createdMs - b.createdMs || a.id - b.id).map((c) => ({ ...c, left: c.classes, used: 0 }));
  let unpaid = 0;
  for (const u of [...used].sort((a, b) => a.ms - b.ms)) {
    let need = u.hours;
    for (const c of pos) {
      if (need <= 0) break;
      if (c.left <= 0 || (c.expiresMs !== null && u.ms >= c.expiresMs)) continue;
      const take = Math.min(c.left, need); c.left -= take; c.used += take; need -= take;
    }
    unpaid += need;
  }
  // Refunds / corrections (negative credits) cancel unused classes: still-valid ones first (oldest first), then expired ones.
  let removed = -credits.filter((c) => c.classes < 0).reduce((s, c) => s + c.classes, 0);
  const valid = (c: { expiresMs: number | null }) => c.expiresMs === null || c.expiresMs > nowMs;
  for (const c of [...pos.filter(valid), ...pos.filter((c) => !valid(c))]) { const take = Math.min(c.left, removed); c.left -= take; removed -= take; }
  unpaid += removed; // removed more than was left: those classes are owed
  const r = (n: number) => Math.round(n * 100) / 100;
  const live = pos.filter((c) => c.expiresMs === null || c.expiresMs > nowMs);
  const expired = pos.filter((c) => c.expiresMs !== null && c.expiresMs <= nowMs).reduce((s, c) => s + c.left, 0);
  const nextExpiry = live.filter((c) => c.left > 0 && c.expiresMs !== null).map((c) => c.expiresMs as number).sort((a, b) => a - b)[0] ?? null;
  return {
    purchased: r(credits.reduce((s, c) => s + c.classes, 0)),
    used: r(used.reduce((s, u) => s + u.hours, 0)),
    remaining: r(live.reduce((s, c) => s + c.left, 0)),
    expired: r(expired), unpaid: r(unpaid), nextExpiry,
    // Per package (positive credit): classes used from it and left in it.
    packs: pos.map((c) => ({ id: c.id, used: r(c.used), left: r(c.left), expired: c.expiresMs !== null && c.expiresMs <= nowMs })),
  };
}

// ---------- Razorpay signatures ----------
async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function sameHex(a: string, b: string) {
  if (!a || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
// Webhook: X-Razorpay-Signature = HMAC-SHA256(raw body, webhook secret).
export async function webhookSignatureOk(rawBody: string, signature: string, secret: string) {
  return !!secret && sameHex(String(signature || "").toLowerCase(), await hmacHex(secret, rawBody));
}
// Payment link return: signature = HMAC-SHA256("link_id|reference_id|status|payment_id", key secret).
export async function callbackSignatureOk(p: { linkId: string; referenceId: string; status: string; paymentId: string; signature: string }, keySecret: string) {
  return !!keySecret && sameHex(String(p.signature || "").toLowerCase(), await hmacHex(keySecret, `${p.linkId}|${p.referenceId}|${p.status}|${p.paymentId}`));
}

// ---------- transaction charge (USD) ----------
export const FEE_LABEL = "Transaction charge";
export const isFeeLine = (l: { label: string }) => String(l.label).startsWith(FEE_LABEL);
// Removes any old charge line and, for USD with pct > 0, adds one on the total after discount.
export function withFee(lines: Line[], currency: string, discount: number, pct: number): Line[] {
  const base = lines.filter((l) => !isFeeLine(l));
  if (currency !== "USD" || !(pct > 0)) return base;
  const fee = round2(quoteTotal(base, discount) * pct / 100);
  return fee > 0 ? [...base, { label: `${FEE_LABEL} (${pct}%)`, qty: 1, rate: fee, amount: fee }] : base;
}
export const isTrialPackage = (p: { name: string }) => /trial/i.test(String(p.name));
