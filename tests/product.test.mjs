// Admin → Product & development. Goes through worker.ts, so the route order is tested too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
const worker = (await import("../cloudflare/worker.ts")).default;
const ADMIN = "a".repeat(64), STU = "b".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day'));
    INSERT INTO bug_reports (id, title, details, severity) VALUES (7, 'Board freezes', 'on iPad', 'critical');`);
  const call = async (path, body, token = ADMIN, origin = "https://x") => {
    const r = await worker.fetch(new Request("https://x/api/admin/product" + path, { method: body ? "POST" : "GET", headers: { Cookie: `sa_session=${token}`, Origin: origin, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), { DB }, { waitUntil() {}, passThroughOnException() {} });
    return { status: r.status, d: await r.json() };
  };
  return { DB, call };
}
test("only the admin, and only from the site itself", async () => {
  const { call } = setup();
  assert.equal((await call("", null, STU)).status, 403);
  assert.equal((await call("/items", { title: "x" }, STU)).status, 403);
  assert.equal((await call("", null, "z".repeat(64))).status, 401);
  assert.equal((await call("/items", { title: "x" }, ADMIN, "https://evil.example")).status, 403);
});
test("an item moves from idea to live; the log and live date follow", async () => {
  const { call } = setup();
  const { d: { id } } = await call("/items", { title: "Parent report", area: "Parent portal", targetDate: "2027-01-10" });
  await call(`/items/${id}`, { status: "testing", prUrl: "https://github.com/syysatya/satya-academy-website/pull/1" });
  await call(`/items/${id}/note`, { text: "Checked on phone" });
  await call(`/items/${id}`, { status: "live" });
  let it = (await call("")).d.items[0];
  assert.equal(it.area, "Parent portal"); assert.equal(it.targetDate, "2027-01-10"); assert.ok(it.liveAt); // fields not sent are kept
  assert.deepEqual((await call(`/items/${id}`)).d.log.map((l) => l.text), ["Testing → Live", "Checked on phone", "Idea → Testing", "Added as Idea"]);
  await call(`/items/${id}`, { status: "in_progress" });
  assert.equal((await call("")).d.items[0].liveAt, null);
});
test("bad values are refused", async () => {
  const { call } = setup();
  for (const b of [{ title: "" }, { title: "x", status: "nope" }, { title: "x", targetDate: "2027-02-30" }, { title: "x", prUrl: "javascript:alert(1)" }]) assert.equal((await call("/items", b)).status, 400);
  assert.equal((await call("/items", { title: "x", releaseId: 99 })).status, 404);
  assert.equal((await call("/items/99", { title: "x" })).status, 404);
  assert.equal((await call("")).d.items.length, 0);
});
test("a bug report joins the plan once, and is fixed when its work goes live", async () => {
  const { DB, call } = setup(), bug = () => DB.raw.prepare("SELECT status FROM bug_reports WHERE id = 7").get().status;
  assert.equal((await call("")).d.bugs.length, 1);
  const { d: { id } } = await call("/items", { bugId: 7 });
  const d = (await call("")).d; assert.equal(d.bugs.length, 0); assert.equal(d.items[0].priority, "urgent"); assert.equal(d.items[0].type, "bug");
  assert.equal((await call("/items", { bugId: 7 })).status, 409);
  await call(`/items/${id}`, { status: "in_progress" }); assert.equal(bug(), "in_progress");
  await call(`/items/${id}`, { status: "live" }); assert.equal(bug(), "fixed");
});
test("release progress; deleting a release keeps its work", async () => {
  const { call } = setup();
  const { d: { id: rel } } = await call("/releases", { name: "January", targetDate: "2027-01-31" });
  await call("/items", { title: "A", releaseId: rel, status: "live" }); await call("/items", { title: "B", releaseId: rel }); await call("/items", { title: "C", releaseId: rel, status: "dropped" });
  let r = (await call("")).d.releases[0]; assert.deepEqual([r.live, r.total], [1, 2]); // dropped work does not count
  await call(`/releases/${rel}`, { released: true }); r = (await call("")).d.releases[0]; assert.ok(r.releasedAt); assert.equal(r.targetDate, "2027-01-31");
  await call(`/releases/${rel}/delete`, {});
  const d = (await call("")).d; assert.equal(d.releases.length, 0); assert.equal(d.items.length, 3); assert.ok(d.items.every((i) => i.releaseId === null));
  await call(`/items/${d.items[0].id}/delete`, {}); assert.equal((await call("")).d.items.length, 2);
});
