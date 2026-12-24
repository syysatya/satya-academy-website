// Class calendars whose students are all switched off (archived): ignored, and their events no longer count as busy.
// Each one is handled once and remembered in app_settings ("calendar_off:<id>" = the two ticks as they were), so a change the
// admin makes afterwards is kept, and switching the student on again puts the ticks back. Group calendars wait for the last student.
const KEY = "calendar_off:";
// For money (earnings, invoices, package balance): classes already taught in such a calendar still count.
export const COUNTED = `(cs.ignored = 0 OR EXISTS (SELECT 1 FROM app_settings ao WHERE ao.key = '${KEY}' || cs.calendar_id AND ao.value LIKE '%"ignored":0%'))`;
const hasActive = "EXISTS (SELECT 1 FROM calendar_students x JOIN users u ON u.id = x.user_id AND u.active = 1 WHERE x.calendar_id = cs.calendar_id)";

type Cal = { id: string; ignored: number; availability: number };
export async function releaseCalendars(db: D1Database): Promise<number> {
  const { results } = await db.prepare(`SELECT cs.calendar_id AS id, cs.ignored, cs.availability FROM calendar_sources cs
    WHERE EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = cs.calendar_id) AND NOT ${hasActive}
      AND NOT EXISTS (SELECT 1 FROM app_settings a WHERE a.key = '${KEY}' || cs.calendar_id) LIMIT 40`).all<Cal>();
  if (results.length) await db.batch(results.flatMap((c) => [
    db.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)").bind(KEY + c.id, JSON.stringify({ ignored: c.ignored, availability: c.availability })),
    db.prepare("UPDATE calendar_sources SET ignored = 1, availability = 0 WHERE calendar_id = ?").bind(c.id)]));
  return results.length;
}
// A student is active on these calendars again: put the ticks back, unless the admin has changed them since.
export async function restoreCalendars(db: D1Database): Promise<number> {
  const { results } = await db.prepare(`SELECT cs.calendar_id AS id, cs.ignored, cs.availability, a.value FROM app_settings a
    JOIN calendar_sources cs ON a.key = '${KEY}' || cs.calendar_id WHERE a.key LIKE '${KEY}%' AND ${hasActive} LIMIT 40`).all<Cal & { value: string }>();
  if (results.length) await db.batch(results.flatMap((c) => {
    const was = JSON.parse(c.value) as Cal, untouched = c.ignored === 1 && c.availability === 0;
    return [...(untouched ? [db.prepare("UPDATE calendar_sources SET ignored = ?, availability = ? WHERE calendar_id = ?").bind(was.ignored ? 1 : 0, was.availability ? 1 : 0, c.id)] : []),
      db.prepare("DELETE FROM app_settings WHERE key = ?").bind(KEY + c.id)];
  }));
  return results.length;
}
export const forgetCalendar = (db: D1Database, id: string) => db.prepare("DELETE FROM app_settings WHERE key = ?").bind(KEY + id);
export const calendarsOff = async (db: D1Database) => new Set((await db.prepare(`SELECT substr(key, ${KEY.length + 1}) AS id FROM app_settings WHERE key LIKE '${KEY}%'`).all<{ id: string }>()).results.map((r) => r.id));
