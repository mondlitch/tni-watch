// GET /api/stories: the live news archive (stories.json schema) written to KV key "stories_live" by the
// tni-watch-refresher Worker (xAI / Grok API). Returns 404 when KV has no archive yet, and the front end then
// falls back to the static /data/stories.json shipped with the build.
import { json } from "./_auth.js";

export const STORIES_KEY = "stories_live";

export async function onRequestGet({ env }) {
  if (!env.TNI_ADMIN_KV) return json({ ok: false, error: "kv_unbound" }, 404);
  let d = null;
  try { d = await env.TNI_ADMIN_KV.get(STORIES_KEY, "json"); } catch { d = null; }
  if (!d || !Array.isArray(d.stories) || !d.stories.length) return json({ ok: false, error: "no_live_archive" }, 404);
  return new Response(JSON.stringify({ updated: d.updated || "", window: d.window || "", refreshedAt: d.refreshedAt || null, refreshedBy: d.refreshedBy || null, stories: d.stories }), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" },
  });
}
