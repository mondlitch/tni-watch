// KV-backed admin state for TNI Watch. Single JSON document under key "state" in TNI_ADMIN_KV.
import seed from "../../public/data/sources.json";

export const STATE_KEY = "state";
export const TYPES = ["outlet", "x", "official"];
export const BRANCHES = ["Joint", "Army", "Navy", "Air Force"];
export const CADENCES = ["daily", "every-3-days", "weekly", "manual"];
export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const LOOKBACKS = [7, 14, 30];

export function defaults() {
  return {
    sources: JSON.parse(JSON.stringify(seed.sources || [])),
    hiddenStories: [],
    hiddenEquipment: [],
    schedule: { ...seed.schedule },
    updatedAt: null,
  };
}

const strArr = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);

export async function loadState(env) {
  const d = defaults();
  if (!env || !env.TNI_ADMIN_KV) return d;
  let s = null;
  try { s = await env.TNI_ADMIN_KV.get(STATE_KEY, "json"); } catch { s = null; }
  if (!s || typeof s !== "object") return d;
  return {
    sources: Array.isArray(s.sources) ? s.sources : d.sources,
    hiddenStories: strArr(s.hiddenStories),
    hiddenEquipment: strArr(s.hiddenEquipment),
    schedule: s.schedule && typeof s.schedule === "object" ? { ...d.schedule, ...s.schedule } : d.schedule,
    updatedAt: s.updatedAt || null,
  };
}

export async function saveState(env, state) {
  state.updatedAt = new Date().toISOString();
  await env.TNI_ADMIN_KV.put(STATE_KEY, JSON.stringify(state));
  return state;
}

export function validId(id) {
  return typeof id === "string" && /^[A-Za-z0-9._-]{1,120}$/.test(id);
}

export function slugify(s) {
  return String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "source";
}

export function validTimezone(tz) {
  if (typeof tz !== "string" || !tz || tz.length > 64) return false;
  try { new Intl.DateTimeFormat("en-NZ", { timeZone: tz }); return true; } catch { return false; }
}
