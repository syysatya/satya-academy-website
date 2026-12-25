// Admin → Product & development: work items (idea → planned → in progress → testing → live), releases and a log.
//   GET  /api/admin/product                    everything the page needs: items, releases, open bugs not yet in the plan
//   POST /api/admin/product/items              add {title, ...}; {bugId} links a bug report
//   GET  /api/admin/product/items/<id>         the item's log
//   POST /api/admin/product/items/<id>         change any field; only the fields sent are changed
//   POST /api/admin/product/items/<id>/note    add a log note {text}
//   POST /api/admin/product/items/<id>/delete
//   POST /api/admin/product/releases           add {name, goal, targetDate}
//   POST /api/admin/product/releases/<id>      change; {released: true|false}
//   POST /api/admin/product/releases/<id>/delete   its items stay, without a release
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";

const TYPES = ["feature", "improvement", "bug", "content", "task"], PRIORITY = ["low", "medium", "high", "urgent"];
const STATUS: Record<string, string> = { idea: "Idea", planned: "Planned", in_progress: "In progress", testing: "Testing", live: "Live", dropped: "Dropped" };
const PRE = "/api/admin/product";
type Item = Record<string, string | number | null>;

function day(v: unknown): string | null | undefined { // undefined = not a real date
  if (v === null || v === "") return null;
  const s = String(v), t = Date.parse(s + "T00:00:00Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s ? s : undefined;
}

export async function handleProduct(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (p !== PRE && !p.startsWith(PRE + "/")) return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.role !== "admin") return fail("Admin only.", 403);
    const db = env.DB, who = user.display_name;

    if (p === PRE && method === "GET") {
      const [items, releases, bugs] = await Promise.all([
        // Finished work is kept to the latest 300, so the page stays fast as the list grows.
        db.prepare(`SELECT id, title, details, test_steps AS testSteps, type, status, priority, area, owner, target_date AS targetDate, pr_url AS prUrl,
            release_id AS releaseId, bug_id AS bugId, live_at AS liveAt, created_at AS createdAt, updated_at AS updatedAt FROM product_items
          WHERE status NOT IN ('live','dropped') OR id IN (SELECT id FROM product_items WHERE status IN ('live','dropped') ORDER BY updated_at DESC LIMIT 300)
          ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, COALESCE(target_date, '9999'), id`).all(),
        db.prepare(`SELECT r.id, r.name, r.goal, r.target_date AS targetDate, r.released_at AS releasedAt,
            (SELECT COUNT(*) FROM product_items i WHERE i.release_id = r.id AND i.status <> 'dropped') AS total,
            (SELECT COUNT(*) FROM product_items i WHERE i.release_id = r.id AND i.status = 'live') AS live
          FROM product_releases r ORDER BY r.released_at IS NOT NULL, COALESCE(r.target_date, '9999'), r.id DESC`).all(),
        db.prepare(`SELECT id, title, severity, page FROM bug_reports b WHERE status IN ('open','in_progress') AND NOT EXISTS (SELECT 1 FROM product_items i WHERE i.bug_id = b.id)
          ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, id DESC LIMIT 50`).all(),
      ]);
      return json({ items: items.results, releases: releases.results, bugs: bugs.results });
    }

    const m = p.slice(PRE.length).match(/^\/(items|releases)(?:\/(\d+)(?:\/(note|delete))?)?$/);
    if (!m) return fail("Not found.", 404);
    const [, kind, idText, action] = m, id = Number(idText) || 0;

    if (kind === "items") {
      const cur = id ? await db.prepare("SELECT * FROM product_items WHERE id = ?").bind(id).first<Item>() : null;
      if (idText && !cur) return fail("Item not found.", 404);
      if (method === "GET" && cur && !action) {
        const log = await db.prepare("SELECT id, kind, text, author, created_at AS createdAt FROM product_log WHERE item_id = ? ORDER BY id DESC LIMIT 200").bind(id).all();
        return json({ log: log.results });
      }
      if (method !== "POST") return fail("Not found.", 404);
      if (action === "delete") {
        await db.batch([db.prepare("DELETE FROM product_log WHERE item_id = ?").bind(id), db.prepare("DELETE FROM product_items WHERE id = ?").bind(id)]);
        return json({ ok: true });
      }
      const b = await readJson(request);
      if (action === "note") {
        const note = text(b.text, 4000);
        if (!note) return fail("Type a note first.");
        await db.batch([db.prepare("INSERT INTO product_log (item_id, text, author) VALUES (?, ?, ?)").bind(id, note, who),
          db.prepare("UPDATE product_items SET updated_at = datetime('now') WHERE id = ?").bind(id)]);
        return json({ ok: true });
      }
      const n: Item = cur ? { ...cur } : { title: "", details: "", test_steps: "", type: "feature", status: "idea", priority: "medium", area: "", owner: "", target_date: null, pr_url: "", release_id: null, bug_id: null, live_at: null };
      if (!cur && b.bugId) {
        const bug = await db.prepare("SELECT id, title, details, severity FROM bug_reports WHERE id = ?").bind(Number(b.bugId) || 0).first<Item>();
        if (!bug) return fail("Bug not found.", 404);
        if (await db.prepare("SELECT 1 FROM product_items WHERE bug_id = ?").bind(bug.id).first()) return fail("This bug is already in the plan.", 409);
        Object.assign(n, { title: bug.title, details: bug.details, type: "bug", status: "planned", bug_id: bug.id, priority: bug.severity === "critical" ? "urgent" : bug.severity });
      }
      for (const [key, col, max] of [["title", "title", 160], ["details", "details", 8000], ["testSteps", "test_steps", 4000], ["area", "area", 60], ["owner", "owner", 60]] as const)
        if (b[key] !== undefined) n[col] = text(b[key], max);
      if (!n.title) return fail("Give it a short title.");
      for (const [key, list] of [["type", TYPES], ["status", Object.keys(STATUS)], ["priority", PRIORITY]] as const)
        if (b[key] !== undefined) { if (!list.includes(String(b[key]))) return fail(`Unknown ${key}.`); n[key] = String(b[key]); }
      if (b.targetDate !== undefined) { const d = day(b.targetDate); if (d === undefined) return fail("Check the target date."); n.target_date = d; }
      if (b.prUrl !== undefined) {
        const u = text(b.prUrl, 300);
        if (u && !/^https:\/\/github\.com\/[^\s"'<>]+$/.test(u)) return fail("The pull request link should start with https://github.com/");
        n.pr_url = u;
      }
      if (b.releaseId !== undefined) {
        n.release_id = Number(b.releaseId) || null;
        if (n.release_id && !await db.prepare("SELECT 1 FROM product_releases WHERE id = ?").bind(n.release_id).first()) return fail("Release not found.", 404);
      }
      const moved = !cur || cur.status !== n.status;
      if (moved) n.live_at = n.status === "live" ? new Date().toISOString() : null;
      const cols = ["title", "details", "test_steps", "type", "status", "priority", "area", "owner", "target_date", "pr_url", "release_id", "bug_id", "live_at"];
      const vals = cols.map((c) => n[c]), work = [];
      let newId = id;
      if (cur) work.push(db.prepare(`UPDATE product_items SET ${cols.map((c) => c + " = ?").join(", ")}, updated_at = datetime('now') WHERE id = ?`).bind(...vals, id));
      else newId = Number((await db.prepare(`INSERT INTO product_items (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).bind(...vals).run()).meta.last_row_id);
      if (moved) {
        work.push(db.prepare("INSERT INTO product_log (item_id, kind, text, author) VALUES (?, 'status', ?, ?)")
          .bind(newId, cur ? `${STATUS[String(cur.status)]} → ${STATUS[String(n.status)]}` : `Added as ${STATUS[String(n.status)]}`, who));
        // Keep the linked bug report in step, so nothing is updated twice.
        if (n.bug_id && n.status === "live") work.push(db.prepare("UPDATE bug_reports SET status = 'fixed', updated_at = datetime('now') WHERE id = ? AND status IN ('open','in_progress')").bind(n.bug_id));
        else if (n.bug_id && (n.status === "in_progress" || n.status === "testing")) work.push(db.prepare("UPDATE bug_reports SET status = 'in_progress', updated_at = datetime('now') WHERE id = ? AND status IN ('open','fixed')").bind(n.bug_id));
      }
      if (work.length) await db.batch(work);
      return json({ ok: true, id: newId });
    }

    const cur = id ? await db.prepare("SELECT * FROM product_releases WHERE id = ?").bind(id).first<Item>() : null;
    if (idText && !cur) return fail("Release not found.", 404);
    if (method !== "POST" || action === "note") return fail("Not found.", 404);
    if (action === "delete") {
      await db.batch([db.prepare("UPDATE product_items SET release_id = NULL WHERE release_id = ?").bind(id), db.prepare("DELETE FROM product_releases WHERE id = ?").bind(id)]);
      return json({ ok: true });
    }
    const b = await readJson(request);
    const name = b.name === undefined && cur ? String(cur.name) : text(b.name, 80), goal = b.goal === undefined && cur ? String(cur.goal) : text(b.goal, 1000);
    const target = b.targetDate === undefined ? (cur ? cur.target_date : null) : day(b.targetDate);
    if (!name) return fail("Give the release a name.");
    if (target === undefined) return fail("Check the target date.");
    const released = b.released === undefined ? (cur ? cur.released_at : null) : b.released === true ? (cur && cur.released_at) || new Date().toISOString() : null;
    if (cur) await db.prepare("UPDATE product_releases SET name = ?, goal = ?, target_date = ?, released_at = ? WHERE id = ?").bind(name, goal, target, released, id).run();
    else return json({ ok: true, id: (await db.prepare("INSERT INTO product_releases (name, goal, target_date, released_at) VALUES (?, ?, ?, ?)").bind(name, goal, target, released).run()).meta.last_row_id });
    return json({ ok: true, id });
  } catch (error) {
    console.error("Product tracker error", error);
    return fail(/no such table/.test(String(error)) ? "The tracker's tables are missing: run cloudflare/migrations/0073_product_tracker.sql in the D1 console." : "Something went wrong. Please try again.", 500);
  }
}
