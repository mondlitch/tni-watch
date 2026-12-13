// Shared, framework-free helpers for the Equipment page and the Compare engine.
import { T, VAL_ID, SPEC_ORDER, ALLCATS } from "./i18n/equipmentText.js";

export { T, SPEC_ORDER, ALLCATS };
export const ASSET = import.meta.env.BASE_URL || "/";

let current = "en";
export function setCoreLang(l) { if (l === "en" || l === "id") current = l; }
export function lang() { return current; }

export function t(k, v) {
  let s = (T[lang()] && T[lang()][k]) || T.en[k] || k;
  if (v) Object.keys(v).forEach(function (x) { s = s.split("{" + x + "}").join(v[x]); });
  return s;
}
export function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
export function tr(it, k) { return it[k + "_" + lang()] || it[k + "_en"] || ""; }
export function val(v) {
  if (v && typeof v === "object") return v[lang()] || v.en || "";
  if (lang() !== "id") return v;
  let s = String(v);
  VAL_ID.forEach(function (p) { s = s.replace(p[0], p[1]); });
  return s;
}
export function isOrder(it) { return it.status === "order" || (it.status === "service" && (it.onOrder || 0) > 0); }
export function isPlanned(it) { return it.status === "planned"; }
export function specLabel(k) { return t(k); }
/** "./assets/x.jpg" -> "<base>assets/x.jpg" so images work from any route depth */
export function asset(p) {
  if (!p) return p;
  const s = String(p);
  if (s.startsWith("./")) return ASSET + s.slice(2);
  return s;
}

// HTML-string status badge (used by the canvas Compare engine's callouts)
export function statusBadge(it) {
  const st = it.status === "order" || it.status === "planned" ? it.status : "service";
  let s = '<span class="eq-badge ' + st + '">' + esc(t(st)) + "</span>";
  if (it.status === "service" && it.onOrder > 0) s += '<span class="eq-badge order">+' + it.onOrder + " " + esc(t("order")) + "</span>";
  return s;
}

export function matches(it, f) {
  if (f.branch !== "all" && it.branch !== f.branch) return false;
  if (f.cat !== "all" && it.category !== f.cat) return false;
  if (f.status === "service" && it.status !== "service") return false;
  if (f.status === "order" && !isOrder(it)) return false;
  if (f.status === "planned" && !isPlanned(it)) return false;
  const q = f.q.trim().toLowerCase();
  if (!q) return true;
  return [it.name, it.cls, it.manufacturer, it.units, it.role_en, it.role_id, it.origin_en, it.origin_id,
    it.summary_en, it.summary_id, it.count_en, it.count_id, T.en[it.category], T.id[it.category], it.branch]
    .join(" ").toLowerCase().indexOf(q) !== -1;
}
