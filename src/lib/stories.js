import { ASSET } from "./equipmentCore.js";

/** The current news edition: the live archive from KV (/api/stories, refreshed by the xAI Worker), falling back to the static build copy. */
export async function loadEdition() {
  try {
    const r = await fetch("/api/stories", { cache: "no-cache", headers: { Accept: "application/json" } });
    if (r.ok) {
      const d = await r.json();
      if (d && Array.isArray(d.stories) && d.stories.length) return d;
    }
  } catch { /* fall through to the static copy */ }
  const r = await fetch(ASSET + "data/stories.json", { cache: "no-cache" });
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}
