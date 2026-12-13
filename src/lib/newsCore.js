import { I18N, MONTH_ID } from "./i18n/newsText.js";

export function isX(s) { return s.sourceType === "X"; }
export function safeUrl(u) { return /^https?:\/\//i.test(String(u || "")) ? String(u) : "#"; }
export function firstSentence(x) { const m = String(x).match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : x; }

/** Language-bound text helpers for the News page (same behaviour as the vanilla app.js). */
export function makeNewsText(lang) {
  const isId = lang === "id";
  function t(key, vars) {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  const hl = (s) => (isId && s.headline_id ? s.headline_id : s.headline);
  const sm = (s) => (isId && s.summary_id ? s.summary_id : s.summary);
  function fmtDate(str) {
    str = String(str == null ? "" : str);
    if (!isId) return str;
    return str.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => MONTH_ID[m]).replace("(time not stated)", t("notStated"));
  }
  function origText(s) {
    let o = String(s.original || "");
    if (isId) o = o.replace(/^Post by /, "Kiriman dari ");
    return fmtDate(o);
  }
  const label = (b) => (t("branch." + b) === "branch." + b ? b : t("branch." + b));
  return { lang, isId, t, hl, sm, fmtDate, origText, label, I18N };
}
