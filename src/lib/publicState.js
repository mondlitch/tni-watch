import { useEffect, useState } from "react";
import { normalizeOverrides, normalizeCustomEquipment, normalizeCustomStories } from "./equipmentOverrides.js";

export { applyEquipmentOverrides, mergeEquipment, withCustomEquipment } from "./equipmentOverrides.js";

const EMPTY = { hiddenStories: new Set(), hiddenEquipment: new Set(), equipmentOverrides: {}, customEquipment: [], customStories: [] };

/**
 * Live state set from the /admin developer page (Cloudflare Pages Function + KV):
 * hidden story / equipment IDs, per-platform equipment edits, and admin-added platforms / articles.
 * Silently falls back to "nothing hidden, nothing edited" when the API is absent (vite dev/preview,
 * GitHub Pages) or returns anything other than JSON.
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
        setState({
          hiddenStories: new Set(arr(d.hiddenStories)),
          hiddenEquipment: new Set(arr(d.hiddenEquipment)),
          equipmentOverrides: normalizeOverrides(d.equipmentOverrides),
          customEquipment: normalizeCustomEquipment(d.customEquipment),
          customStories: normalizeCustomStories(d.customStories),
        });
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return state;
}
