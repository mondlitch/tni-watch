// GET/POST /api/admin/state (auth required): sources, hidden stories/equipment, equipment edits,
// admin-added equipment and articles (customEquipment / customStories), update timing.
import { json, requireAdmin, sameOrigin } from "../_auth.js";
import { loadState, saveState, validId, slugify, validTimezone, validEquipmentId, sanitizeEquipmentPatch, MAX_EQUIPMENT_OVERRIDES, TYPES,
  validCustomId, kebab, uniqueId, nzNowIso, nzPublished,
  sanitizeCustomEquipment, MAX_CUSTOM_EQUIPMENT, sanitizeCustomStory, MAX_CUSTOM_STORIES, BRANCHES, CADENCES, DAYS, LOOKBACKS } from "../_store.js";

const bad = (message) => json({ ok: false, error: "bad_request", message }, 400);
const notFound = (message) => json({ ok: false, error: "not_found", message }, 404);
const unverifiable = () => json({ ok: false, error: "unavailable", message: "Could not read the built-in data to check for duplicate IDs. Try again." }, 503);

// IDs of the built-in entries in a deployed data file (Pages asset binding); null when unreadable.
async function builtinIds(request, env, file, listKey) {
  if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") return null;
  try {
    const r = await env.ASSETS.fetch(new URL("/data/" + file, request.url));
    if (!r.ok) return null;
    const d = await r.json();
    if (!d || !Array.isArray(d[listKey])) return null;
    return new Set(d[listKey].map((x) => x && x.id).filter((x) => typeof x === "string"));
  } catch { return null; }
}

export async function onRequestGet({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth instanceof Response) return auth;
  const s = await loadState(env);
  return json({ ok: true, kvBound: !!env.TNI_ADMIN_KV, ...s });
}

// Confirms the id is a real platform in the deployed equipment.json (served by the Pages asset binding).
// Returns true/false, or null when the asset can't be read (format validation still applies then).
async function equipmentExists(request, env, id) {
  if (!env.ASSETS || typeof env.ASSETS.fetch !== "function") return null;
  try {
    const r = await env.ASSETS.fetch(new URL("/data/equipment.json", request.url));
    if (!r.ok) return null;
    const d = await r.json();
    return Array.isArray(d.platforms) && d.platforms.some((p) => p && p.id === id);
  } catch { return null; }
}

export async function onRequestPost({ request, env }) {
  const auth = await requireAdmin(request, env);
  if (auth instanceof Response) return auth;
  if (!sameOrigin(request)) return json({ ok: false, error: "forbidden", message: "Cross-origin request blocked." }, 403);
  if (!(request.headers.get("Content-Type") || "").toLowerCase().includes("application/json")) return bad("Expected application/json.");
  if (!env.TNI_ADMIN_KV) return json({ ok: false, error: "kv_unbound", message: "TNI_ADMIN_KV binding is missing on this Pages deployment." }, 503);

  let b;
  try { b = await request.json(); } catch { return bad("Invalid JSON body."); }
  if (!b || typeof b !== "object") return bad("Invalid JSON body.");

  const s = await loadState(env);
  const hide = (list, id) => { if (!validId(id)) return false; if (!list.includes(id)) list.push(id); return true; };
  const unhide = (key, id) => { if (!validId(id)) return false; s[key] = s[key].filter((x) => x !== id); return true; };

  switch (b.action) {
    case "add_source": {
      const name = typeof b.name === "string" ? b.name.trim() : "";
      let url = typeof b.url === "string" ? b.url.trim() : "";
      const type = TYPES.includes(b.type) ? b.type : "outlet";
      const branch = BRANCHES.includes(b.branch) ? b.branch : "Joint";
      if (!name || name.length > 80) return bad("Name is required (max 80 characters).");
      let handle = null;
      if (/^@[A-Za-z0-9_]{1,15}$/.test(url)) {
        handle = url;
        url = "https://x.com/" + url.slice(1);
      } else {
        let u;
        try { u = new URL(url); } catch { return bad("Enter a full http(s):// URL or an X @handle."); }
        if (u.protocol !== "https:" && u.protocol !== "http:") return bad("Only http(s) URLs are allowed.");
        if (url.length > 500) return bad("URL is too long.");
        url = u.toString();
      }
      if (s.sources.some((x) => x.url.toLowerCase() === url.toLowerCase())) return bad("That source is already in the list.");
      let id = slugify(handle ? "x-" + handle.slice(1) : name), n = 2;
      const base = id;
      while (s.sources.some((x) => x.id === id)) id = base + "-" + n++;
      const src = { id, name, url, type: handle ? "x" : type, branch, enabled: true, addedAt: new Date().toISOString() };
      if (handle) src.handle = handle;
      s.sources.push(src);
      break;
    }
    case "toggle_source": {
      const src = s.sources.find((x) => x.id === b.id);
      if (!src) return bad("Unknown source.");
      src.enabled = !src.enabled;
      break;
    }
    case "delete_source": {
      if (!s.sources.some((x) => x.id === b.id)) return bad("Unknown source.");
      s.sources = s.sources.filter((x) => x.id !== b.id);
      break;
    }
    case "hide_story": if (!hide(s.hiddenStories, b.id)) return bad("Invalid story id."); break;
    case "restore_story": if (!unhide("hiddenStories", b.id)) return bad("Invalid story id."); break;
    case "hide_equipment": if (!hide(s.hiddenEquipment, b.id)) return bad("Invalid equipment id."); break;
    case "restore_equipment": if (!unhide("hiddenEquipment", b.id)) return bad("Invalid equipment id."); break;
    case "save_equipment_override": {
      if (!validEquipmentId(b.id)) return bad("Invalid equipment id.");
      if (await equipmentExists(request, env, b.id) === false) return bad("Unknown equipment id.");
      const r = sanitizeEquipmentPatch(b.patch);
      if (!r.ok) return bad(r.message);
      if (!Object.prototype.hasOwnProperty.call(s.equipmentOverrides, b.id) && Object.keys(s.equipmentOverrides).length >= MAX_EQUIPMENT_OVERRIDES) return bad("Too many edited platforms.");
      s.equipmentOverrides[b.id] = r.patch;
      break;
    }
    case "reset_equipment_override": {
      if (!validEquipmentId(b.id)) return bad("Invalid equipment id.");
      delete s.equipmentOverrides[b.id];
      break;
    }
    case "add_custom_equipment": {
      const r = sanitizeCustomEquipment(b.item);
      if (!r.ok) return bad(r.message);
      if (s.customEquipment.length >= MAX_CUSTOM_EQUIPMENT) return bad("Too many custom platforms (max " + MAX_CUSTOM_EQUIPMENT + ").");
      const builtin = await builtinIds(request, env, "equipment.json", "platforms");
      if (!builtin) return unverifiable();
      const taken = new Set([...builtin, ...s.customEquipment.map((x) => x.id)]);
      const it = r.item;
      if (it.id) {
        if (builtin.has(it.id)) return bad("ID \"" + it.id + "\" is already used by a built-in platform. Choose another ID.");
        if (taken.has(it.id)) return bad("ID \"" + it.id + "\" is already used by a custom platform. Choose another ID.");
      } else {
        it.id = uniqueId(kebab(it.name) || "custom-platform", taken);
      }
      const now = new Date().toISOString();
      it.addedAt = now; it.updatedAt = now;
      s.customEquipment.push(it);
      break;
    }
    case "update_custom_equipment": {
      if (!validCustomId(b.id)) return bad("Invalid equipment id.");
      const idx = s.customEquipment.findIndex((x) => x.id === b.id);
      if (idx === -1) return notFound("Unknown custom platform.");
      if (b.item && b.item.id != null && b.item.id !== "" && b.item.id !== b.id) return bad("The ID of a custom platform cannot be changed.");
      const r = sanitizeCustomEquipment({ ...(b.item && typeof b.item === "object" && !Array.isArray(b.item) ? b.item : {}), id: b.id });
      if (!r.ok) return bad(r.message);
      r.item.addedAt = s.customEquipment[idx].addedAt;
      r.item.updatedAt = new Date().toISOString();
      if (!r.item.addedAt) delete r.item.addedAt;
      s.customEquipment[idx] = r.item;
      break;
    }
    case "delete_custom_equipment": {
      if (!validCustomId(b.id)) return bad("Invalid equipment id.");
      if (!s.customEquipment.some((x) => x.id === b.id)) return notFound("Unknown custom platform.");
      s.customEquipment = s.customEquipment.filter((x) => x.id !== b.id);
      s.hiddenEquipment = s.hiddenEquipment.filter((x) => x !== b.id);
      delete s.equipmentOverrides[b.id];
      break;
    }
    case "add_custom_story": {
      const r = sanitizeCustomStory(b.item);
      if (!r.ok) return bad(r.message);
      if (s.customStories.length >= MAX_CUSTOM_STORIES) return bad("Too many custom articles (max " + MAX_CUSTOM_STORIES + ").");
      const builtin = await builtinIds(request, env, "stories.json", "stories");
      if (!builtin) return unverifiable();
      const taken = new Set([...builtin, ...s.customStories.map((x) => x.id)]);
      const it = r.item;
      if (it.id) {
        if (taken.has(it.id)) return bad("ID \"" + it.id + "\" is already used by another article. Choose another ID.");
      } else {
        it.id = uniqueId(kebab(it.headline).slice(0, 48).replace(/-+$/g, "") || "custom-article", taken);
      }
      if (!it.sortKey) it.sortKey = nzNowIso();
      if (!it.published) it.published = nzPublished(it.sortKey);
      const now = new Date().toISOString();
      it.addedAt = now; it.updatedAt = now;
      s.customStories.push(it);
      break;
    }
    case "update_custom_story": {
      if (!validCustomId(b.id)) return bad("Invalid story id.");
      const idx = s.customStories.findIndex((x) => x.id === b.id);
      if (idx === -1) return notFound("Unknown custom article.");
      if (b.item && b.item.id != null && b.item.id !== "" && b.item.id !== b.id) return bad("The ID of a custom article cannot be changed.");
      const prev = s.customStories[idx];
      const r = sanitizeCustomStory({ ...(b.item && typeof b.item === "object" && !Array.isArray(b.item) ? b.item : {}), id: b.id });
      if (!r.ok) return bad(r.message);
      const it = r.item;
      if (!it.sortKey) it.sortKey = prev.sortKey || nzNowIso();
      if (!it.published) it.published = it.sortKey === prev.sortKey && prev.published ? prev.published : nzPublished(it.sortKey);
      if (prev.addedAt) it.addedAt = prev.addedAt;
      it.updatedAt = new Date().toISOString();
      s.customStories[idx] = it;
      break;
    }
    case "delete_custom_story": {
      if (!validCustomId(b.id)) return bad("Invalid story id.");
      if (!s.customStories.some((x) => x.id === b.id)) return notFound("Unknown custom article.");
      s.customStories = s.customStories.filter((x) => x.id !== b.id);
      s.hiddenStories = s.hiddenStories.filter((x) => x !== b.id);
      break;
    }
    case "update_schedule": {
      const cadence = b.cadence, dayOfWeek = b.dayOfWeek, time = b.time;
      const timezone = b.timezone == null || b.timezone === "" ? "Pacific/Auckland" : b.timezone;
      const lookbackDays = Number(b.lookbackDays);
      if (!CADENCES.includes(cadence)) return bad("Cadence must be one of: " + CADENCES.join(", ") + ".");
      if (!DAYS.includes(dayOfWeek)) return bad("Day of week is invalid.");
      if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return bad("Time must be HH:MM (24-hour).");
      if (!validTimezone(timezone)) return bad("Unknown timezone.");
      if (!LOOKBACKS.includes(lookbackDays)) return bad("Lookback must be 7, 14 or 30 days.");
      s.schedule = { cadence, dayOfWeek, time, timezone, lookbackDays, paused: b.paused === true };
      break;
    }
    default:
      return bad("Unknown action.");
  }

  await saveState(env, s);
  return json({ ok: true, kvBound: true, ...s });
}

export function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: "GET, POST" });
}
