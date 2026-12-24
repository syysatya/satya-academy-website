// Course builder for the teacher: units with descriptions, topic order (drag and drop), the lesson editor,
// lesson images, and archive-before-delete. Also serves lesson images to any logged-in user.
import type { Env } from "./worker";
import { currentUser, dropFiles, fail, int, json, readJson, safeFileName, text, validFileKey, validVideoUrl } from "./platform";

type Row = Record<string, unknown>;
const MAX_CONTENT = 60000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" };
const IMAGE_MIME = new Set(Object.values(IMAGE_TYPES));

// Every unit name used by a lesson gets a unit row (lessons can be renamed elsewhere, e.g. the Curriculum tab).
async function ensureUnits(db: D1Database, courseId: number) {
  await db.prepare(`INSERT OR IGNORE INTO course_units (course_id, position, title)
    SELECT course_id, (SELECT COALESCE(MAX(position),0) FROM course_units WHERE course_id=?1) + MIN(position), unit_title
    FROM lessons WHERE course_id=?1 AND unit_title<>'' GROUP BY unit_title`).bind(courseId).run();
}
// Lesson positions follow unit order, then topics without a unit.
export async function renumber(db: D1Database, courseId: number) {
  const [units, lessons] = await Promise.all([
    db.prepare("SELECT title FROM course_units WHERE course_id=? ORDER BY position,id").bind(courseId).all<{ title: string }>(),
    db.prepare("SELECT id,unit_title AS u FROM lessons WHERE course_id=? ORDER BY position,id").bind(courseId).all<{ id: number; u: string }>(),
  ]);
  const order = units.results.map((x) => x.title);
  const rank = (u: string) => { const i = order.indexOf(u); return i < 0 ? order.length : i; };
  const sorted = lessons.results.map((l, i) => ({ ...l, i })).sort((a, b) => rank(a.u) - rank(b.u) || a.i - b.i);
  if (sorted.length) await db.batch(sorted.map((l, i) => db.prepare("UPDATE lessons SET position=? WHERE id=?").bind(i + 1, l.id)));
}
async function outline(db: D1Database, courseId: number) {
  await ensureUnits(db, courseId);
  const [course, units, lessons] = await Promise.all([
    db.prepare("SELECT id,title,description,grade,published,archived_at AS archivedAt FROM courses WHERE id=?").bind(courseId).first(),
    db.prepare("SELECT id,title,description FROM course_units WHERE course_id=? ORDER BY position,id").bind(courseId).all(),
    db.prepare(`SELECT l.id,l.position,l.title,l.unit_title AS unitTitle,l.published,l.estimated_minutes AS estimatedMinutes,
        LENGTH(l.content)>0 AS hasContent, l.video_url<>'' AS hasVideo, l.file_key<>'' AS hasFile,
        (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id) AS questionCount
      FROM lessons l WHERE l.course_id=? ORDER BY l.position,l.id`).bind(courseId).all(),
  ]);
  return { course, units: units.results, lessons: lessons.results };
}

export async function handleBuilder(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const images = p.startsWith("/api/images/");
  if (!p.startsWith("/api/builder/") && !images) return null;
  if (method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  const db = env.DB;
  let m: RegExpMatchArray | null;

  // ---- Lesson images: any logged-in user may view them (they appear inside lessons) ----
  if (images) {
    if (method !== "GET" || !(m = p.match(/^\/api\/images\/([0-9a-f-]{36})$/))) return fail("Not found.", 404);
    const obj = await env.FILES.get("images/" + m[1]);
    if (!obj) return fail("Picture not found.", 404);
    const type = obj.httpMetadata?.contentType || "";
    if (!IMAGE_MIME.has(type)) return fail("Picture not found.", 404);
    return new Response(obj.body, { headers: { "Content-Type": type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400", "Content-Security-Policy": "default-src 'none'; sandbox" } });
  }
  if (user.role !== "admin") return fail("Not found.", 404);
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");

  // ---- Upload a picture for lesson text ----
  if (method === "POST" && p === "/api/builder/images") {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File) || !file.size) return fail("Choose a picture.");
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const type = IMAGE_TYPES[ext] || (IMAGE_MIME.has(file.type) ? file.type : "");
    if (!type) return fail("Pictures must be PNG, JPG, WEBP or GIF.");
    if (file.size > MAX_IMAGE_BYTES) return fail("Picture is too large (limit 8 MB).");
    const id = crypto.randomUUID();
    await env.FILES.put("images/" + id, await file.arrayBuffer(), { httpMetadata: { contentType: type }, customMetadata: { name: safeFileName(file.name || "picture") } });
    return json({ ok: true, url: "/api/images/" + id }, 201);
  }

  // ---- Course outline (units + topics) ----
  if ((m = p.match(/^\/api\/builder\/courses\/(\d+)\/outline$/))) {
    const courseId = Number(m[1]);
    if (!(await db.prepare("SELECT 1 AS ok FROM courses WHERE id=?").bind(courseId).first())) return fail("Course not found.", 404);
    if (method === "GET") return json(await outline(db, courseId));
    // Save the whole outline: unit order, names, descriptions, and which topics sit in which unit, in order.
    const b = await readJson(request);
    const units = Array.isArray(b.units) ? (b.units as Row[]).slice(0, 100) : null;
    const loose = Array.isArray(b.loose) ? (b.loose as unknown[]).map(Number) : [];
    if (!units) return fail("Send the units.");
    const { results: own } = await db.prepare("SELECT id,unit_title AS u FROM lessons WHERE course_id=?").bind(courseId).all<{ id: number; u: string }>();
    const ownIds = new Set(own.map((x) => x.id)), seen = new Set<number>(), titles = new Set<string>();
    const clean = [];
    for (const [i, u] of units.entries()) {
      const title = text(u.title, 100), description = text(u.description, 1000);
      if (!title) return fail(`Unit ${i + 1} needs a name.`);
      if (titles.has(title.toLowerCase())) return fail(`Two units are called "${title}". Give each unit a different name.`);
      titles.add(title.toLowerCase());
      const ids = (Array.isArray(u.lessonIds) ? u.lessonIds : []).map(Number);
      for (const id of ids) { if (!ownIds.has(id) || seen.has(id)) return fail("The topic list is out of date. Reload the page and try again."); seen.add(id); }
      clean.push({ id: int(u.id), title, description, ids });
    }
    for (const id of loose) { if (!ownIds.has(id) || seen.has(id)) return fail("The topic list is out of date. Reload the page and try again."); seen.add(id); }
    if (seen.size !== ownIds.size) return fail("The topic list is out of date. Reload the page and try again.");
    const { results: existing } = await db.prepare("SELECT id FROM course_units WHERE course_id=?").bind(courseId).all<{ id: number }>();
    const existingIds = new Set(existing.map((x) => x.id)), keep = new Set(clean.filter((u) => u.id !== null && existingIds.has(u.id)).map((u) => u.id));
    const stmts: D1PreparedStatement[] = [];
    // Free up titles first so renames that swap names don't hit the UNIQUE rule.
    existing.forEach((x) => stmts.push(keep.has(x.id) ? db.prepare("UPDATE course_units SET title='~' || id WHERE id=?").bind(x.id) : db.prepare("DELETE FROM course_units WHERE id=?").bind(x.id)));
    clean.forEach((u, i) => stmts.push(u.id !== null && keep.has(u.id)
      ? db.prepare("UPDATE course_units SET title=?,description=?,position=? WHERE id=?").bind(u.title, u.description, i + 1, u.id)
      : db.prepare("INSERT INTO course_units (course_id,position,title,description) VALUES (?,?,?,?)").bind(courseId, i + 1, u.title, u.description)));
    let pos = 0;
    clean.forEach((u) => u.ids.forEach((id) => stmts.push(db.prepare("UPDATE lessons SET unit_title=?,position=? WHERE id=?").bind(u.title, ++pos, id))));
    loose.forEach((id) => stmts.push(db.prepare("UPDATE lessons SET unit_title='',position=? WHERE id=?").bind(++pos, id)));
    await db.batch(stmts);
    return json({ ok: true, ...(await outline(db, courseId)) });
  }

  // ---- New topic at the end of a unit ----
  if (method === "POST" && (m = p.match(/^\/api\/builder\/courses\/(\d+)\/lessons$/))) {
    const courseId = Number(m[1]), b = await readJson(request);
    const title = text(b.title, 140), unitTitle = text(b.unitTitle, 100);
    if (!title) return fail("Enter a topic title.");
    if (!(await db.prepare("SELECT 1 AS ok FROM courses WHERE id=?").bind(courseId).first())) return fail("Course not found.", 404);
    if (unitTitle) await db.prepare("INSERT OR IGNORE INTO course_units (course_id,position,title) VALUES (?,(SELECT COALESCE(MAX(position),0)+1 FROM course_units WHERE course_id=?),?)").bind(courseId, courseId, unitTitle).run();
    const r = await db.prepare("INSERT INTO lessons (course_id,position,title,unit_title,published) VALUES (?,(SELECT COALESCE(MAX(position),0)+1 FROM lessons WHERE course_id=?),?,?,?)")
      .bind(courseId, courseId, title, unitTitle, b.published === false ? 0 : 1).run();
    await renumber(db, courseId);
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }

  // ---- One lesson: read and save everything the editor shows ----
  if ((m = p.match(/^\/api\/builder\/lessons\/(\d+)$/))) {
    const id = Number(m[1]);
    const lesson = await db.prepare(`SELECT l.id,l.course_id AS courseId,c.title AS courseTitle,l.title,l.unit_title AS unitTitle,l.objectives,l.estimated_minutes AS estimatedMinutes,
        l.content,l.video_url AS videoUrl,l.file_key AS fileKey,l.file_name AS fileName,l.published,
        (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id) AS questionCount
      FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=?`).bind(id).first<Row>();
    if (!lesson) return fail("Topic not found.", 404);
    if (method === "GET") {
      await ensureUnits(db, lesson.courseId as number);
      const { results } = await db.prepare("SELECT title FROM course_units WHERE course_id=? ORDER BY position,id").bind(lesson.courseId).all<{ title: string }>();
      return json({ lesson, units: results.map((u) => u.title) });
    }
    const b = await readJson(request);
    const title = text(b.title, 140), videoUrl = text(b.videoUrl, 500), fileKey = text(b.fileKey, 60), unitTitle = text(b.unitTitle, 100);
    const minutes = int(b.estimatedMinutes) ?? 0, content = typeof b.content === "string" ? b.content.replace(/\r/g, "").slice(0, MAX_CONTENT + 1) : "";
    if (!title) return fail("Enter a topic title.");
    if (content.length > MAX_CONTENT) return fail(`Lesson text is too long (limit ${MAX_CONTENT.toLocaleString()} characters). Split it into two topics.`);
    if (!validVideoUrl(videoUrl)) return fail("Video link must start with https://");
    if (fileKey && !validFileKey(fileKey)) return fail("Invalid file.");
    if (minutes < 0 || minutes > 600) return fail("Estimated time must be between 0 and 600 minutes.");
    const courseId = lesson.courseId as number, moved = unitTitle !== lesson.unitTitle;
    if (unitTitle) await db.prepare("INSERT OR IGNORE INTO course_units (course_id,position,title) VALUES (?,(SELECT COALESCE(MAX(position),0)+1 FROM course_units WHERE course_id=?),?)").bind(courseId, courseId, unitTitle).run();
    await db.prepare(`UPDATE lessons SET title=?,unit_title=?,objectives=?,estimated_minutes=?,content=?,video_url=?,file_key=?,file_name=?,published=?
        ${moved ? ",position=(SELECT COALESCE(MAX(position),0)+1 FROM lessons WHERE course_id=?)" : ""} WHERE id=?`)
      .bind(...[title, unitTitle, text(b.objectives, 2000), minutes, content, videoUrl, fileKey, fileKey ? text(b.fileName, 120) : "", b.published === false ? 0 : 1, ...(moved ? [courseId] : []), id]).run();
    if (moved) await renumber(db, courseId);
    if (lesson.fileKey && lesson.fileKey !== fileKey) await dropFiles(env, [lesson.fileKey as string]);
    return json({ ok: true });
  }

  // ---- Archive / restore a course (delete is only allowed once archived) ----
  if (method === "POST" && (m = p.match(/^\/api\/builder\/courses\/(\d+)\/archive$/))) {
    const b = await readJson(request), archive = b.archived !== false;
    const r = await db.prepare(archive ? "UPDATE courses SET archived_at=datetime('now'),published=0 WHERE id=?" : "UPDATE courses SET archived_at='' WHERE id=?").bind(Number(m[1])).run();
    if (!r.meta.changes) return fail("Course not found.", 404);
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}
