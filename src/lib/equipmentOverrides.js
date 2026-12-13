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
