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
    equipmentOverrides: {},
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
    equipmentOverrides: cleanOverrides(s.equipmentOverrides),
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

/* ---------------- Equipment overrides (live edits from /admin) ----------------
 * state.equipmentOverrides = { "<equipment id>": { <partial platform fields> } }
 * Field names match public/data/equipment.json exactly. Images, credits, compare-engine profiles
 * (flight/rotor/tank/apc/arty) and the id itself are not editable.
 */
export const EQ_BRANCHES = ["Navy", "Army", "Air Force"];
export const EQ_STATUSES = ["service", "order", "planned"];
export const EQ_CATEGORIES = ["submarines", "frigates", "patrol", "amphibious", "support", "tanks", "armour", "artillery", "airdef", "fighters", "transports", "helicopters", "trainers", "uavs"];
// text field -> max length
export const EQ_TEXT = {
  name: 120, cls: 200, count_en: 200, count_id: 200, origin_en: 120, origin_id: 120, manufacturer: 200,
  role_en: 200, role_id: 200, units: 800, summary_en: 2500, summary_id: 2500,
};
const EQ_REQUIRED = new Set(["name", "count_en", "role_en", "origin_en", "summary_en"]);
export const EQ_FIELDS = Object.keys(EQ_TEXT).concat(["branch", "category", "status", "inService", "onOrder", "ref", "specs", "key"]);
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const SPEC_KEY = /^[a-z][a-z0-9_]{0,31}$/;
const MAX_SPECS = 30, MAX_SPEC_LEN = 300, MAX_CARD_KEYS = 6, MAX_OVERRIDES = 400;

export function validEquipmentId(id) {
  return typeof id === "string" && /^[a-z0-9][a-z0-9-]{0,79}$/.test(id) && !BAD_KEYS.has(id);
}
const isPlain = (o) => !!o && typeof o === "object" && !Array.isArray(o) && (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
// strip control characters (keep newlines in long text), trim
const cleanText = (v, multi) => String(v).replace(multi ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, "").trim();

/** Returns { ok: true, patch } or { ok: false, message }. Never copies unknown or prototype keys. */
export function sanitizeEquipmentPatch(patch) {
  if (!isPlain(patch)) return { ok: false, message: "patch must be an object." };
  const keys = Object.keys(patch);
  if (!keys.length) return { ok: false, message: "patch is empty." };
  const out = {};
  for (const k of keys) {
    if (BAD_KEYS.has(k) || !EQ_FIELDS.includes(k)) return { ok: false, message: "Field \"" + String(k).slice(0, 40) + "\" cannot be edited." };
    const v = patch[k];
    if (k in EQ_TEXT) {
      if (typeof v !== "string") return { ok: false, message: k + " must be text." };
      const t = cleanText(v, k === "units" || k.startsWith("summary_"));
      if (t.length > EQ_TEXT[k]) return { ok: false, message: k + " is too long (max " + EQ_TEXT[k] + " characters)." };
      if (!t && EQ_REQUIRED.has(k)) return { ok: false, message: k + " cannot be empty." };
      out[k] = t;
    } else if (k === "branch") {
      if (!EQ_BRANCHES.includes(v)) return { ok: false, message: "branch must be one of: " + EQ_BRANCHES.join(", ") + "." };
      out[k] = v;
    } else if (k === "category") {
      if (!EQ_CATEGORIES.includes(v)) return { ok: false, message: "Unknown category." };
      out[k] = v;
    } else if (k === "status") {
      if (!EQ_STATUSES.includes(v)) return { ok: false, message: "status must be one of: " + EQ_STATUSES.join(", ") + "." };
      out[k] = v;
    } else if (k === "inService" || k === "onOrder") {
      if (!Number.isInteger(v) || v < 0 || v > 100000) return { ok: false, message: k + " must be a whole number from 0 to 100000." };
      out[k] = v;
    } else if (k === "ref") {
      if (typeof v !== "string" || v.length > 500) return { ok: false, message: "ref must be a URL (max 500 characters)." };
      const t = v.trim();
      if (t) {
        let u;
        try { u = new URL(t); } catch { return { ok: false, message: "ref must be a full http(s):// URL." }; }
        if (u.protocol !== "https:" && u.protocol !== "http:") return { ok: false, message: "ref must be an http(s) URL." };
        out[k] = u.toString();
      } else out[k] = "";
    } else if (k === "specs") {
      if (!isPlain(v)) return { ok: false, message: "specs must be an object." };
      const sk = Object.keys(v);
      if (sk.length > MAX_SPECS) return { ok: false, message: "Too many specs (max " + MAX_SPECS + ")." };
      const specs = {};
      for (const key of sk) {
        if (BAD_KEYS.has(key) || !SPEC_KEY.test(key)) return { ok: false, message: "Invalid spec name \"" + String(key).slice(0, 40) + "\"." };
        const sv = v[key];
        if (typeof sv === "string") {
          const t = cleanText(sv);
          if (!t || t.length > MAX_SPEC_LEN) return { ok: false, message: "Spec \"" + key + "\" must be 1-" + MAX_SPEC_LEN + " characters." };
          specs[key] = t;
        } else if (isPlain(sv)) {
          const extra = Object.keys(sv).filter((x) => x !== "en" && x !== "id");
          if (extra.length || typeof sv.en !== "string" || (sv.id != null && typeof sv.id !== "string")) return { ok: false, message: "Spec \"" + key + "\" must be text or { en, id } text." };
          const en = cleanText(sv.en), id = sv.id == null ? "" : cleanText(sv.id);
          if (!en || en.length > MAX_SPEC_LEN || id.length > MAX_SPEC_LEN) return { ok: false, message: "Spec \"" + key + "\" must be 1-" + MAX_SPEC_LEN + " characters." };
          specs[key] = id ? { en, id } : en;
        } else return { ok: false, message: "Spec \"" + key + "\" must be text." };
      }
      out[k] = specs;
    } else if (k === "key") {
      if (!Array.isArray(v) || v.length > MAX_CARD_KEYS) return { ok: false, message: "key must be a list of up to " + MAX_CARD_KEYS + " spec names." };
      const list = [];
      for (const x of v) {
        if (typeof x !== "string" || BAD_KEYS.has(x) || !SPEC_KEY.test(x)) return { ok: false, message: "Invalid card spec name." };
        if (!list.includes(x)) list.push(x);
      }
      out[k] = list;
    }
  }
  return { ok: true, patch: out };
}

/** Re-validates whatever is stored in KV; silently drops anything malformed. */
export function cleanOverrides(o) {
  const out = {};
  if (!isPlain(o)) return out;
  for (const id of Object.keys(o).slice(0, MAX_OVERRIDES)) {
    if (!validEquipmentId(id)) continue;
    const r = sanitizeEquipmentPatch(o[id]);
    if (r.ok) out[id] = r.patch;
  }
  return out;
}

export const MAX_EQUIPMENT_OVERRIDES = MAX_OVERRIDES;
