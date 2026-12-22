// Handwriting -> LaTeX for the class board: the browser sends a small PNG of the selected ink, Workers AI (vision) reads it.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson } from "./platform";

const MODEL = "@cf/meta/llama-4-scout-17b-16e-instruct";
const PROMPT = "This image is handwritten mathematics on a whiteboard. Transcribe it to LaTeX exactly as written (do not solve or simplify). "
  + "Several lines: separate them with \\\\. Reply with only the LaTeX, no $ signs, no code fences, no words. If it is plain words, reply with them as \\text{...}.";

export async function handleInkMath(request: Request, env: Env): Promise<Response | null> {
  if (new URL(request.url).pathname !== "/api/ink-math") return null;
  if (request.method !== "POST") return fail("Use POST.", 405);
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (!env.AI) return fail("Handwriting conversion is not set up on this site.", 503);
  const b = await readJson(request);
  const img = typeof b.image === "string" ? b.image : "";
  if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 700_000) return fail("Picture missing or too large.", 400);
  try {
    const r = await env.AI.run(MODEL as any, { messages: [{ role: "user", content: [{ type: "text", text: PROMPT }, { type: "image_url", image_url: { url: img } }] }], max_tokens: 400, temperature: 0 } as any) as { response?: unknown };
    let tex = String(typeof r?.response === "string" ? r.response : "").trim();
    tex = tex.replace(/^```(?:latex|tex)?\s*/i, "").replace(/```$/, "").replace(/^\$+|\$+$/g, "").replace(/^\\\[|\\\]$/g, "").trim();
    if (!tex) return fail("Could not read the handwriting. Try writing a little larger.", 422);
    return json({ latex: tex.slice(0, 1500) });
  } catch (e) {
    console.error("ink-math failed", e);
    return fail("Handwriting conversion is busy. Try again in a minute.", 502);
  }
}
