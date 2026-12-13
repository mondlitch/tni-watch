// Live equipment edits saved from /admin (Cloudflare KV via /api/public-state).
// Field names are the same as public/data/equipment.json; an override is a partial platform object.

const BAD = new Set(["__proto__", "constructor", "prototype"]);
const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);

/** Plain-object copy of the overrides map, dropping anything malformed. */
export function normalizeOverrides(o) {
  const out = {};
  if (!isObj(o)) return out;
  Object.keys(o).forEach((id) => { if (!BAD.has(id) && isObj(o[id])) out[id] = o[id]; });
  return out;
}

/** New object: base platform + override fields. Never mutates base; specs/key replace as a whole. */
export function mergeEquipment(base, patch) {
  if (!base || !isObj(patch)) return base;
  const it = { ...base };
  Object.keys(patch).forEach((k) => {
    if (BAD.has(k) || k === "id") return;
    const v = patch[k];
    if (v === undefined || v === null) return;
    if (k === "specs") { if (isObj(v)) it.specs = { ...v }; return; }
    if (k === "key") { if (Array.isArray(v)) it.key = v.filter((x) => typeof x === "string"); return; }
    it[k] = v;
  });
  if (patch.name && (!base.imageAlt || base.imageAlt === base.name)) it.imageAlt = patch.name;
  return it;
}

/** New array with overrides applied (unchanged items keep their identity). */
export function applyEquipmentOverrides(platforms, overrides) {
  const list = Array.isArray(platforms) ? platforms : [];
  if (!overrides || !Object.keys(overrides).length) return list;
  return list.map((it) => (it && Object.prototype.hasOwnProperty.call(overrides, it.id) ? mergeEquipment(it, overrides[it.id]) : it));
}

const SLUG = /^[a-z0-9][a-z0-9-]{1,63}$/;
const isHttp = (u) => typeof u === "string" && /^https?:\/\//i.test(u);

/** Admin-added platforms from /api/public-state: keep well-formed objects only, drop unsafe image URLs. */
export function normalizeCustomEquipment(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((it) => isObj(it) && typeof it.id === "string" && SLUG.test(it.id) && !BAD.has(it.id) && !seen.has(it.id) && seen.add(it.id)
    && typeof it.name === "string" && typeof it.branch === "string" && typeof it.category === "string")
    .map((it) => ({ ...it, specs: isObj(it.specs) ? it.specs : {}, key: Array.isArray(it.key) ? it.key : [], image: isHttp(it.image) ? it.image : "", custom: true }));
}

/** Built-in platforms + custom ones (a custom id that clashes with a built-in id is ignored). */
export function withCustomEquipment(platforms, custom) {
  const list = Array.isArray(platforms) ? platforms : [];
  if (!custom || !custom.length) return list;
  const ids = new Set(list.map((i) => i && i.id));
  return list.concat(custom.filter((c) => !ids.has(c.id)));
}

/** Admin-added articles from /api/public-state, shaped like stories.json entries. */
export function normalizeCustomStories(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list.filter((s) => isObj(s) && typeof s.id === "string" && SLUG.test(s.id) && !BAD.has(s.id) && !seen.has(s.id) && seen.add(s.id)
    && typeof s.headline === "string" && typeof s.branch === "string" && typeof s.sortKey === "string" && !isNaN(Date.parse(s.sortKey)))
    .map((s) => ({ ...s, url: isHttp(s.url) ? s.url : "", image: isHttp(s.image) ? s.image : "", custom: true }));
}
