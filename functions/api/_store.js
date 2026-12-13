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
    customEquipment: [],
    customStories: [],
    schedule: { ...seed.schedule },
    manualRefresh: null,
    updatedAt: null,
  };
}

export const REFRESH_STATUSES = ["triggered", "running", "done", "failed"];
/** Last "Update now" request: { status, requestedAt, message, finishedAt? } or null. Re-validated on every read. */
export function cleanManualRefresh(m) {
  if (!m || typeof m !== "object" || Array.isArray(m)) return null;
  if (!REFRESH_STATUSES.includes(m.status) || typeof m.requestedAt !== "string" || !Number.isFinite(Date.parse(m.requestedAt))) return null;
  const out = { status: m.status, requestedAt: m.requestedAt, message: typeof m.message === "string" ? m.message.slice(0, 600) : "" };
  if (typeof m.finishedAt === "string" && Number.isFinite(Date.parse(m.finishedAt))) out.finishedAt = m.finishedAt;
  return out;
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
    customEquipment: cleanCustomEquipment(s.customEquipment),
    customStories: cleanCustomStories(s.customStories),
    schedule: s.schedule && typeof s.schedule === "object" ? { ...d.schedule, ...s.schedule } : d.schedule,
    manualRefresh: cleanManualRefresh(s.manualRefresh),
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
export function sanitizeEquipmentPatch(patch, opts = {}) {
  const required = opts.required || EQ_REQUIRED;
  const allowed = opts.allowed || EQ_FIELDS;
  if (!isPlain(patch)) return { ok: false, message: "patch must be an object." };
  const keys = Object.keys(patch);
  if (!keys.length) return { ok: false, message: "patch is empty." };
  const out = {};
  for (const k of keys) {
    if (BAD_KEYS.has(k) || !allowed.includes(k)) return { ok: false, message: "Field \"" + String(k).slice(0, 40) + "\" cannot be edited." };
    const v = patch[k];
    if (k in EQ_TEXT) {
      if (typeof v !== "string") return { ok: false, message: k + " must be text." };
      const t = cleanText(v, k === "units" || k.startsWith("summary_"));
      if (t.length > EQ_TEXT[k]) return { ok: false, message: k + " is too long (max " + EQ_TEXT[k] + " characters)." };
      if (!t && required.has(k)) return { ok: false, message: k + " cannot be empty." };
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

/* ---------------- Shared helpers for custom (admin-created) content ---------------- */
const SLUG = /^[a-z0-9][a-z0-9-]{1,63}$/;
export function validCustomId(id) {
  return typeof id === "string" && SLUG.test(id) && !BAD_KEYS.has(id);
}
/** kebab-case slug (2-64 chars) or "" when nothing usable is left. */
export function kebab(s) {
  const k = String(s == null ? "" : s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 56).replace(/-+$/g, "");
  return k.length >= 2 ? k : "";
}
/** First free id: base, base-2, base-3 … (taken = Set of ids in use). */
export function uniqueId(base, taken) {
  let id = base, n = 2;
  while (taken.has(id)) id = base + "-" + n++;
  return id;
}
/** Optional http(s) URL: { ok, value } ("" when empty). Rejects javascript:, data:, etc. */
function cleanUrl(v, label, max = 1000) {
  if (v == null || v === "") return { ok: true, value: "" };
  if (typeof v !== "string" || v.length > max) return { ok: false, message: label + " must be a URL (max " + max + " characters)." };
  const t = v.trim();
  if (!t) return { ok: true, value: "" };
  let u;
  try { u = new URL(t); } catch { return { ok: false, message: label + " must be a full http(s):// URL." }; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { ok: false, message: label + " must be an http(s) URL." };
  return { ok: true, value: u.toString() };
}
function optText(v, label, max, multi) {
  if (v == null) return { ok: true, value: "" };
  if (typeof v !== "string") return { ok: false, message: label + " must be text." };
  const t = cleanText(v, multi);
  if (t.length > max) return { ok: false, message: label + " is too long (max " + max + " characters)." };
  return { ok: true, value: t };
}
const ISO_TS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

/* ---------------- Custom equipment (state.customEquipment) ----------------
 * Full platform objects shaped like public/data/equipment.json entries, plus custom: true.
 */
export const MAX_CUSTOM_EQUIPMENT = 200;
const CUSTOM_EQ_EXTRA = ["id", "image", "imageCredit", "imageAlt"];
const CUSTOM_EQ_ALLOWED = EQ_FIELDS.concat(CUSTOM_EQ_EXTRA, ["custom", "addedAt", "updatedAt"]);
const CUSTOM_EQ_PATCH_FIELDS = EQ_FIELDS;
const NO_REQUIRED = new Set(["name"]);
const STATUS_TEXT = {
  service: ["in service", "aktif"], order: ["on order", "dipesan"], planned: ["planned", "direncanakan"],
};

/**
 * Validates a whole custom platform. Returns { ok: true, item } or { ok: false, message }.
 * id is NOT checked for collisions here (callers do that); a missing id is returned as "".
 */
export function sanitizeCustomEquipment(item) {
  if (!isPlain(item)) return { ok: false, message: "item must be an object." };
  for (const k of Object.keys(item)) {
    if (BAD_KEYS.has(k)) return { ok: false, message: "Invalid field name." };
    if (!CUSTOM_EQ_ALLOWED.includes(k)) return { ok: false, message: "Field \"" + String(k).slice(0, 40) + "\" is not allowed." };
  }
  if (typeof item.name !== "string" || !cleanText(item.name)) return { ok: false, message: "name is required." };
  if (!EQ_BRANCHES.includes(item.branch)) return { ok: false, message: "branch must be one of: " + EQ_BRANCHES.join(", ") + "." };
  if (!EQ_CATEGORIES.includes(item.category)) return { ok: false, message: "category must be one of: " + EQ_CATEGORIES.join(", ") + "." };
  if (!EQ_STATUSES.includes(item.status)) return { ok: false, message: "status must be one of: " + EQ_STATUSES.join(", ") + "." };

  let id = "";
  if (item.id != null && item.id !== "") {
    if (!validCustomId(item.id)) return { ok: false, message: "id must be 2-64 lowercase letters, numbers or dashes (e.g. my-new-ship)." };
    id = item.id;
  }
  const patch = {};
  CUSTOM_EQ_PATCH_FIELDS.forEach((k) => { if (item[k] !== undefined && item[k] !== null) patch[k] = item[k]; });
  const r = sanitizeEquipmentPatch(patch, { required: NO_REQUIRED, allowed: CUSTOM_EQ_PATCH_FIELDS });
  if (!r.ok) return r;
  const p = r.patch;
  const img = cleanUrl(item.image, "Photo URL", 1000);
  if (!img.ok) return img;
  const credit = optText(item.imageCredit, "Photo credit", 200);
  if (!credit.ok) return credit;
  const alt = optText(item.imageAlt, "Photo alt text", 200);
  if (!alt.ok) return alt;

  const inService = p.inService ?? 0, onOrder = p.onOrder ?? 0;
  const st = STATUS_TEXT[p.status];
  const n = p.status === "order" ? onOrder : inService;
  const autoEn = p.status === "planned" ? "Planned" : n + " " + st[0];
  const autoId = p.status === "planned" ? "Direncanakan" : n + " " + st[1];
  const out = {
    id,
    branch: p.branch, category: p.category, name: p.name, cls: p.cls || "",
    status: p.status, inService, onOrder,
    count_en: p.count_en || autoEn, count_id: p.count_id || (p.count_en ? "" : autoId),
    origin_en: p.origin_en || "", origin_id: p.origin_id || "",
    manufacturer: p.manufacturer || "",
    role_en: p.role_en || "", role_id: p.role_id || "",
    units: p.units || "",
    summary_en: p.summary_en || "", summary_id: p.summary_id || "",
    specs: p.specs || {}, key: (p.key || []).filter((k) => p.specs && p.specs[k] !== undefined),
    ref: p.ref || "",
    image: img.value, imageCredit: credit.value, imageAlt: alt.value || p.name,
    custom: true,
  };
  if (typeof item.addedAt === "string" && ISO_TS.test(item.addedAt)) out.addedAt = item.addedAt;
  if (typeof item.updatedAt === "string" && ISO_TS.test(item.updatedAt)) out.updatedAt = item.updatedAt;
  return { ok: true, item: out };
}

export function cleanCustomEquipment(list) {
  if (!Array.isArray(list)) return [];
  const out = [], seen = new Set();
  for (const it of list) {
    if (out.length >= MAX_CUSTOM_EQUIPMENT) break;
    const r = sanitizeCustomEquipment(it);
    if (!r.ok || !r.item.id || seen.has(r.item.id)) continue;
    seen.add(r.item.id);
    out.push(r.item);
  }
  return out;
}

/* ---------------- Custom stories / articles (state.customStories) ----------------
 * Shaped like public/data/stories.json entries, plus custom: true.
 */
export const MAX_CUSTOM_STORIES = 200;
export const STORY_BRANCHES = ["Army", "Navy", "Air Force", "Joint"];
export const STORY_TYPES = ["Outlet", "X"];
const STORY_TEXT = { headline: 300, headline_id: 300, summary: 4000, summary_id: 4000, source: 120, original: 400, imageCredit: 200, imageAlt: 300, published: 80 };
const STORY_ALLOWED = Object.keys(STORY_TEXT).concat(["id", "branch", "lead", "sourceType", "url", "image", "imageType", "sortKey", "custom", "addedAt", "updatedAt"]);

/** Current time as ISO-8601 with the Pacific/Auckland offset, e.g. 2026-12-13T17:57:00+13:00. */
export function nzNowIso(d = new Date()) {
  const parts = {};
  new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
    .formatToParts(d).forEach((x) => { parts[x.type] = x.value; });
  const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
  const off = Math.round((local - Math.floor(d.getTime() / 1000) * 1000) / 60000);
  const sign = off >= 0 ? "+" : "-", a = Math.abs(off);
  const pad = (n) => String(n).padStart(2, "0");
  return parts.year + "-" + parts.month + "-" + parts.day + "T" + parts.hour + ":" + parts.minute + ":" + parts.second + sign + pad(Math.floor(a / 60)) + ":" + pad(a % 60);
}
/** "13 Dec 2026, 5:57 pm NZDT" — same style as stories.json "published". */
export function nzPublished(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  const p = {};
  new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZoneName: "short" })
    .formatToParts(d).forEach((x) => { p[x.type] = x.value; });
  return p.day + " " + p.month + " " + p.year + ", " + p.hour + ":" + p.minute + " " + String(p.dayPeriod || "").toLowerCase() + " " + (p.timeZoneName || "NZT");
}

export function sanitizeCustomStory(item) {
  if (!isPlain(item)) return { ok: false, message: "item must be an object." };
  for (const k of Object.keys(item)) {
    if (BAD_KEYS.has(k)) return { ok: false, message: "Invalid field name." };
    if (!STORY_ALLOWED.includes(k)) return { ok: false, message: "Field \"" + String(k).slice(0, 40) + "\" is not allowed." };
  }
  const out = {};
  for (const k of Object.keys(STORY_TEXT)) {
    const r = optText(item[k], k, STORY_TEXT[k], k.startsWith("summary"));
    if (!r.ok) return r;
    out[k] = r.value;
  }
  if (!out.headline) return { ok: false, message: "headline is required." };
  if (!STORY_BRANCHES.includes(item.branch)) return { ok: false, message: "branch must be one of: " + STORY_BRANCHES.join(", ") + "." };
  if (item.sourceType != null && item.sourceType !== "" && !STORY_TYPES.includes(item.sourceType)) return { ok: false, message: "sourceType must be Outlet or X." };
  if (item.lead != null && typeof item.lead !== "boolean") return { ok: false, message: "lead must be true or false." };
  let id = "";
  if (item.id != null && item.id !== "") {
    if (!validCustomId(item.id)) return { ok: false, message: "id must be 2-64 lowercase letters, numbers or dashes." };
    id = item.id;
  }
  const url = cleanUrl(item.url, "Article URL", 1000);
  if (!url.ok) return url;
  const img = cleanUrl(item.image, "Photo URL", 1000);
  if (!img.ok) return img;
  let sortKey = "";
  if (item.sortKey != null && item.sortKey !== "") {
    if (typeof item.sortKey !== "string" || !ISO_TS.test(item.sortKey) || isNaN(Date.parse(item.sortKey))) return { ok: false, message: "sortKey must be an ISO date-time with offset, e.g. 2026-12-13T17:00:00+13:00." };
    sortKey = item.sortKey;
  }
  const sourceType = item.sourceType === "X" ? "X" : "Outlet";
  const story = {
    id, branch: item.branch, lead: item.lead === true,
    headline: out.headline, summary: out.summary || out.headline,
    source: out.source || "TNI Watch", sourceType,
    original: out.original || out.headline,
    url: url.value, published: out.published, sortKey,
    image: img.value, imageAlt: out.imageAlt || out.headline, imageCredit: out.imageCredit,
    imageType: "custom",
    headline_id: out.headline_id, summary_id: out.summary_id,
    custom: true,
  };
  if (typeof item.addedAt === "string" && ISO_TS.test(item.addedAt)) story.addedAt = item.addedAt;
  if (typeof item.updatedAt === "string" && ISO_TS.test(item.updatedAt)) story.updatedAt = item.updatedAt;
  return { ok: true, item: story };
}

export function cleanCustomStories(list) {
  if (!Array.isArray(list)) return [];
  const out = [], seen = new Set();
  for (const it of list) {
    if (out.length >= MAX_CUSTOM_STORIES) break;
    const r = sanitizeCustomStory(it);
    if (!r.ok || !r.item.id || !r.item.sortKey || seen.has(r.item.id)) continue;
    seen.add(r.item.id);
    out.push(r.item);
  }
  return out;
}
