import { useEffect, useState } from "react";

const EMPTY = { hiddenStories: new Set(), hiddenEquipment: new Set() };

/**
 * Live "hidden" lists set from the /admin developer page (Cloudflare Pages Function + KV).
 * Silently falls back to "nothing hidden" when the API is absent (vite dev/preview, GitHub Pages)
 * or returns anything other than JSON.
 */
export function usePublicState() {
  const [state, setState] = useState(EMPTY);
  useEffect(() => {
    let alive = true;
    fetch("/api/public-state", { cache: "no-store", headers: { Accept: "application/json" } })
      .then((r) => (r.ok && (r.headers.get("Content-Type") || "").includes("application/json") ? r.json() : null))
      .then((d) => {
        if (!alive || !d) return;
        const arr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
        setState({ hiddenStories: new Set(arr(d.hiddenStories)), hiddenEquipment: new Set(arr(d.hiddenEquipment)) });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return state;
}
