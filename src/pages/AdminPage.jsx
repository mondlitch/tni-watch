import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../lib/usePageMeta.js";
import { ASSET, T, SPEC_ORDER, ALLCATS } from "../lib/equipmentCore.js";
import { mergeEquipment, normalizeOverrides } from "../lib/equipmentOverrides.js";
import { loadEdition } from "../lib/stories.js";

/**
 * Hidden developer page (/admin). Not linked from the Navbar or Footer.
 * Talks to Cloudflare Pages Functions under /api/admin/* (session cookie is HttpOnly + SameSite=Strict).
 */

const TABS = [
  { id: "sources", label: "News Sources" },
  { id: "stories", label: "Stories" },
  { id: "equipment", label: "Equipment" },
  { id: "timing", label: "Update Timing" },
];
const TYPE_LABEL = { outlet: "Outlet", x: "X", official: "Official" };
const BRANCHES = ["Joint", "Army", "Navy", "Air Force"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const CADENCES = [
  { v: "daily", l: "Daily" },
  { v: "every-3-days", l: "Every 3 days" },
  { v: "weekly", l: "Weekly" },
  { v: "manual", l: "Manual only" },
];

async function api(path, opts = {}) {
  let res;
  try {
    res = await fetch(path, {
      method: opts.method || "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json", ...(opts.body ? { "Content-Type": "application/json" } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    return { status: 0, data: null };
  }
  const isJson = (res.headers.get("Content-Type") || "").includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : null;
  return { status: isJson ? res.status : res.status === 200 ? 404 : res.status, data };
}

function fmtWhen(iso) {
  if (!iso) return "Not saved yet (using defaults)";
  try {
    return new Intl.DateTimeFormat("en-NZ", { timeZone: "Pacific/Auckland", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso)) + " NZ time";
  } catch { return iso; }
}

function describeSchedule(s) {
  if (!s) return "";
  if (s.paused) return "Paused: no automatic updates until resumed.";
  const at = " at " + s.time + " (" + s.timezone + ")";
  const lb = ", looking back " + s.lookbackDays + " days";
  if (s.cadence === "manual") return "Manual only: updates run when you ask in chat" + lb + ".";
  if (s.cadence === "daily") return "Every day" + at + lb + ".";
  if (s.cadence === "every-3-days") return "Every 3 days" + at + lb + ".";
  return "Every " + s.dayOfWeek + at + lb + ".";
}

/* ---------------- Login ---------------- */
function Login({ onDone, notConfigured, apiMissing }) {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [setup, setSetup] = useState(notConfigured);
  useEffect(() => setSetup(notConfigured), [notConfigured]);

  const submit = async (e) => {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true); setMsg(null);
    const { status, data } = await api("/api/admin/login", { method: "POST", body: { password: pw } });
    setBusy(false);
    if (status === 200 && data && data.ok) { setPw(""); onDone(); return; }
    if (status === 503) { setSetup(true); setMsg(null); return; }
    if (status === 401) setMsg("Wrong password. Try again.");
    else if (status === 429) setMsg((data && data.message) || "Too many attempts. Try again later.");
    else if (status === 404 || status === 0) setMsg("The admin API isn't available here. It runs on the Cloudflare Pages deployment (tni-watch.pages.dev).");
    else setMsg((data && data.message) || "Sign-in failed (HTTP " + status + ").");
  };

  return (
    <div className="adm-login">
      <span className="eyebrow">Developer access</span>
      <h1>Sign in to the newsroom desk</h1>
      <p className="muted">Manage news sources, remove stories or equipment from the live site, and set when the news update runs.</p>
      {setup && (
        <div className="adm-note warn" role="status">
          <strong>Admin password not set up yet.</strong> In the Cloudflare dashboard open Workers &amp; Pages → <b>tni-watch</b> → Settings → Variables and Secrets, add an encrypted secret named <code>ADMIN_PASSWORD</code> for Production, then redeploy.
        </div>
      )}
      {apiMissing && !setup && (
        <div className="adm-note" role="status">Preview mode: the admin API only runs on the Cloudflare Pages deployment, so sign-in is unavailable on this local preview.</div>
      )}
      <form className="adm-form" onSubmit={submit}>
        <label htmlFor="adm-pw">Password</label>
        <input id="adm-pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} disabled={busy} required />
        {msg && <p className="adm-err" role="alert">{msg}</p>}
        <button className="btn adm-wide" type="submit" disabled={busy || !pw}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="small muted adm-back"><Link to="/">← Back to TNI Watch</Link></p>
    </div>
  );
}

/* ---------------- Sources tab ---------------- */
function SourcesTab({ state, act, busy }) {
  const [f, setF] = useState({ name: "", url: "", type: "outlet", branch: "Joint" });
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const add = async (e) => {
    e.preventDefault();
    const ok = await act({ action: "add_source", ...f });
    if (ok) setF({ name: "", url: "", type: "outlet", branch: "Joint" });
  };
  const active = state.sources.filter((s) => s.enabled).length;
  return (
    <section>
      <div className="adm-sec-head">
        <h2>Web pages to look for</h2>
        <span className="muted small">{active} active · {state.sources.length} total</span>
      </div>
      <form className="adm-add" onSubmit={add}>
        <div className="adm-field"><label htmlFor="src-name">Name</label>
          <input id="src-name" value={f.name} onChange={set("name")} placeholder="e.g. Tempo Nasional" maxLength={80} required /></div>
        <div className="adm-field adm-grow"><label htmlFor="src-url">URL or X handle</label>
          <input id="src-url" value={f.url} onChange={set("url")} placeholder="https://… or @handle" required /></div>
        <div className="adm-field"><label htmlFor="src-type">Type</label>
          <select id="src-type" value={f.type} onChange={set("type")}>
            <option value="outlet">Outlet</option><option value="x">X</option><option value="official">Official</option>
          </select></div>
        <div className="adm-field"><label htmlFor="src-branch">Branch</label>
          <select id="src-branch" value={f.branch} onChange={set("branch")}>
            {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
          </select></div>
        <button className="btn" type="submit" disabled={busy}>Add source</button>
      </form>
      <ul className="adm-list">
        {state.sources.map((s) => (
          <li key={s.id} className={s.enabled ? "" : "off"}>
            <div className="adm-main">
              <strong>{s.name}</strong>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="adm-url">{s.handle || s.url}</a>
              <span className="adm-tags"><span className="tag">{TYPE_LABEL[s.type] || s.type}</span><span className="tag">{s.branch}</span></span>
            </div>
            <div className="adm-acts">
              <button type="button" className={"adm-toggle" + (s.enabled ? " on" : "")} aria-pressed={s.enabled ? "true" : "false"} disabled={busy}
                onClick={() => act({ action: "toggle_source", id: s.id })}>{s.enabled ? "Active" : "Paused"}</button>
              <button type="button" className="btn ghost adm-del" disabled={busy}
                onClick={() => { if (window.confirm("Delete source \"" + s.name + "\"?")) act({ action: "delete_source", id: s.id }); }}>Delete</button>
            </div>
          </li>
        ))}
        {!state.sources.length && <li className="adm-empty">No sources yet. Add one above.</li>}
      </ul>
    </section>
  );
}

/* ---------------- Stories / Equipment tabs ---------------- */
function ItemsTab({ kind, items, hidden, act, busy, overrides, onEdit, customIds, onAdd }) {
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("all");
  const [showDeleted, setShowDeleted] = useState(false);
  const isStory = kind === "story";
  const edited = overrides || {};
  const editedCount = isStory ? 0 : items.filter((i) => Object.prototype.hasOwnProperty.call(edited, i.id)).length;
  const hiddenSet = useMemo(() => new Set(hidden), [hidden]);
  const custom = customIds || new Set();
  const isCustom = (i) => custom.has(i.id);
  const deletedCount = items.filter((i) => hiddenSet.has(i.id)).length;
  const delCustomA = isStory ? "delete_custom_story" : "delete_custom_equipment";
  const branches = useMemo(() => Array.from(new Set(items.map((i) => i.branch))).sort(), [items]);
  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return items.filter((i) => {
      if (showDeleted !== hiddenSet.has(i.id)) return false;
      if (branch !== "all" && i.branch !== branch) return false;
      if (!qq) return true;
      const hay = (isStory ? [i.headline, i.headline_id, i.source, i.id] : [i.name, i.cls, i.category, i.manufacturer, i.id]).concat(custom.has(i.id) ? ["custom"] : []);
      return hay.join(" ").toLowerCase().includes(qq);
    });
  }, [items, q, branch, showDeleted, hiddenSet, isStory, custom]);
  const hideA = isStory ? "hide_story" : "hide_equipment";
  const restA = isStory ? "restore_story" : "restore_equipment";
  const noun = isStory ? "stories" : "platforms";
  return (
    <section>
      <div className="adm-sec-head adm-sec-head-add">
        <div className="adm-sec-title">
          <h2>{isStory ? "Stories" : "Equipment"}</h2>
          <span className="muted small adm-sec-count">{items.length - deletedCount} live · {deletedCount} deleted{isStory ? "" : " · " + editedCount + " edited"} · {custom.size} custom</span>
        </div>
        {onAdd && <button type="button" className="btn adm-add-new" onClick={onAdd} disabled={busy}>+ {isStory ? "Add article" : "Add equipment"}</button>}
      </div>
      <div className="adm-filter">
        <label className="search adm-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={"Search " + noun + "…"} aria-label={"Search " + noun} />
        </label>
        <select value={branch} onChange={(e) => setBranch(e.target.value)} aria-label="Branch">
          <option value="all">All branches</option>
          {branches.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <div className="seg" role="group" aria-label="View">
          <button type="button" className={!showDeleted ? "active" : undefined} aria-pressed={!showDeleted} onClick={() => setShowDeleted(false)}>Live</button>
          <button type="button" className={showDeleted ? "active" : undefined} aria-pressed={showDeleted} onClick={() => setShowDeleted(true)}>Deleted ({hiddenSet.size})</button>
        </div>
      </div>
      <p className="small muted adm-count">{list.length} {noun} shown</p>
      <ul className="adm-list">
        {list.map((i) => (
          <li key={i.id}>
            <div className="adm-main">
              <strong>{isStory ? i.headline : i.name}{isCustom(i) && <span className="adm-custom">Custom</span>}{isStory && i.lead && isCustom(i) && <span className="adm-edited">Lead</span>}{!isStory && Object.prototype.hasOwnProperty.call(edited, i.id) && <span className="adm-edited">Edited</span>}</strong>
              <span className="adm-tags">
                <span className="tag">{i.branch}</span>
                {isStory ? <span className="tag plain">{i.published || ""}{i.source ? " · " + i.source : ""}</span>
                  : <span className="tag plain">{i.cls || i.category}{i.status ? " · " + i.status : ""}</span>}
              </span>
            </div>
            <div className="adm-acts">
              {showDeleted ? (
                <button type="button" className="btn ghost" disabled={busy} onClick={() => act({ action: restA, id: i.id })}>Restore</button>
              ) : (
                <>
                  {onEdit && (!isStory || isCustom(i)) && <button type="button" className="btn ghost adm-edit" disabled={busy} onClick={() => onEdit(i.id)} aria-label={"Edit " + (isStory ? i.headline : i.name)}>Edit</button>}
                  {isCustom(i) ? (
                    <button type="button" className="btn ghost adm-del" disabled={busy} aria-label={"Delete " + (isStory ? i.headline : i.name)}
                      onClick={() => { if (window.confirm("Permanently delete custom " + (isStory ? "article" : "platform") + " \"" + (isStory ? i.headline : i.name) + "\"? This can't be undone.")) act({ action: delCustomA, id: i.id }, "Deleted \"" + (isStory ? i.headline : i.name) + "\". Live site updated."); }}>Delete</button>
                  ) : (
                    <button type="button" className="btn ghost adm-del" disabled={busy} onClick={() => act({ action: hideA, id: i.id })} aria-label={"Delete " + (isStory ? i.headline : i.name)}>Delete</button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
        {!list.length && <li className="adm-empty">{showDeleted ? "Nothing deleted." : "No matches."}</li>}
      </ul>
    </section>
  );
}

/* ---------------- Equipment editor ---------------- */
const EQ_BRANCHES = ["Navy", "Army", "Air Force"];
const EQ_STATUS = [{ v: "service", l: "In service" }, { v: "order", l: "On order" }, { v: "planned", l: "Planned" }];
const TEXT_FIELDS = ["name", "cls", "count_en", "count_id", "origin_en", "origin_id", "manufacturer", "role_en", "role_id", "units", "summary_en", "summary_id", "ref"];
const REQUIRED = { name: "Name", count_en: "Fleet (English)", role_en: "Role (English)", origin_en: "Origin (English)", summary_en: "English summary" };
const MAX = { name: 120, cls: 200, count_en: 200, count_id: 200, origin_en: 120, origin_id: 120, manufacturer: 200, role_en: 200, role_id: 200, units: 800, summary_en: 2500, summary_id: 2500, ref: 500 };
const specName = (k) => (T.en[k] && T.en[k] !== k ? T.en[k] : k.charAt(0).toUpperCase() + k.slice(1));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let rowSeq = 0;
const AUTO_PH = { count_en: "auto, e.g. \"2 in service\"", count_id: "otomatis, mis. \"2 aktif\"" };

const BLANK_EQ = { name: "", cls: "", branch: "Navy", category: "frigates", status: "service", inService: 0, onOrder: 0, specs: {}, key: [] };
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,63}$/;
function slugify(s) {
  return String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 56).replace(/-+$/g, "");
}

function toForm(it) {
  const f = {};
  f.id = it.id || ""; f.image = it.image || ""; f.imageCredit = it.imageCredit || "";
  TEXT_FIELDS.forEach((k) => { f[k] = it[k] == null ? "" : String(it[k]); });
  f.branch = it.branch; f.category = it.category; f.status = it.status;
  f.inService = String(it.inService ?? 0); f.onOrder = String(it.onOrder ?? 0);
  const keys = Array.isArray(it.key) ? it.key : [];
  f.specs = Object.keys(it.specs || {}).map((k) => {
    const v = it.specs[k];
    const o = v && typeof v === "object";
    return { rid: ++rowSeq, key: k, en: o ? v.en || "" : String(v), id: o ? v.id || "" : "", card: keys.includes(k) };
  });
  return f;
}

/** Full set of editable fields from the form, shaped exactly like equipment.json (custom: plus photo fields). */
function fromForm(f, custom) {
  const out = {};
  if (custom) { out.image = f.image.trim(); out.imageCredit = f.imageCredit.trim(); }
  TEXT_FIELDS.forEach((k) => { out[k] = f[k].trim(); });
  out.branch = f.branch; out.category = f.category; out.status = f.status;
  out.inService = Number(f.inService); out.onOrder = Number(f.onOrder);
  out.specs = {};
  f.specs.forEach((r) => { const en = r.en.trim(), id = r.id.trim(); if (r.key && en) out.specs[r.key] = id ? { en, id } : en; });
  out.key = f.specs.filter((r) => r.card && r.key && r.en.trim() && out.specs[r.key] !== undefined).map((r) => r.key).filter((k, i, a) => a.indexOf(k) === i);
  return out;
}

function validate(f, mode, taken) {
  const req = mode === "edit" ? REQUIRED : { name: "Name" };
  for (const k of Object.keys(req)) if (!f[k].trim()) return req[k] + " is required.";
  if (mode === "add") {
    const id = f.id.trim();
    if (id && !SLUG_RE.test(id)) return "Slug / ID must be 2–64 lowercase letters, numbers or dashes (e.g. kri-new-ship).";
    if (id && taken && taken.has(id)) return "Slug / ID \"" + id + "\" is already used. Choose another one.";
  }
  if (mode !== "edit") {
    if (f.image.trim() && !/^https?:\/\/\S+$/i.test(f.image.trim())) return "Photo URL must start with http:// or https://.";
    if (f.image.length > 1000) return "Photo URL is too long.";
    if (f.imageCredit.length > 200) return "Photo credit is too long (max 200).";
  }
  for (const k of Object.keys(MAX)) if (f[k].length > MAX[k]) return k + " is too long (max " + MAX[k] + ").";
  for (const k of ["inService", "onOrder"]) { const n = Number(f[k]); if (f[k] === "" || !Number.isInteger(n) || n < 0 || n > 100000) return (k === "inService" ? "In service" : "On order") + " must be a whole number (0–100000)."; }
  if (f.ref.trim() && !/^https?:\/\/\S+$/i.test(f.ref.trim())) return "Source link must start with http:// or https://.";
  const seen = new Set();
  for (const r of f.specs) {
    if (!r.key) return "Pick a name for every spec row.";
    if (seen.has(r.key)) return "Spec \"" + specName(r.key) + "\" is listed twice.";
    seen.add(r.key);
    if (!r.en.trim()) return "Spec \"" + specName(r.key) + "\" needs an English value (or delete the row).";
    if (r.en.length > 300 || r.id.length > 300) return "Spec values are limited to 300 characters.";
  }
  if (f.specs.length > 30) return "Up to 30 specs per platform.";
  if (f.specs.filter((r) => r.card).length > 6) return "Show at most 6 specs on the card.";
  return null;
}

/** mode: "edit" (built-in platform, saved as an override) | "add" (new custom platform) | "custom" (edit a custom platform). */
function EquipmentEditor({ base: baseIn, override, act, busy, onClose, mode = "edit", takenIds }) {
  const custom = mode !== "edit";
  const base = baseIn || BLANK_EQ;
  const effective = useMemo(() => (custom ? base : mergeEquipment(base, override)), [base, override, custom]);
  const [f, setF] = useState(() => toForm(effective));
  const [err, setErr] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const initial = useRef(JSON.stringify(fromForm(toForm(effective), custom)));
  const bodyRef = useRef(null);
  const set = (k) => (e) => {
    const v = e.target.value;
    setF((x) => ({ ...x, [k]: v, ...(k === "name" && mode === "add" && !slugTouched ? { id: slugify(v) } : {}) }));
  };
  const setSlug = (e) => { setSlugTouched(true); setF((x) => ({ ...x, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 64) })); };
  const setRow = (rid, k, v) => setF((x) => ({ ...x, specs: x.specs.map((r) => (r.rid === rid ? { ...r, [k]: v } : r)) }));
  const delRow = (rid) => setF((x) => ({ ...x, specs: x.specs.filter((r) => r.rid !== rid) }));
  const addRow = () => {
    setF((x) => {
      const used = new Set(x.specs.map((r) => r.key));
      const key = SPEC_ORDER.find((k) => !used.has(k)) || "";
      return { ...x, specs: x.specs.concat({ rid: ++rowSeq, key, en: "", id: "", card: false }) };
    });
    setTimeout(() => { const b = bodyRef.current; if (b) { const rows = b.querySelectorAll(".adm-spec"); const last = rows[rows.length - 1]; if (last) { last.scrollIntoView({ block: "nearest" }); const i = last.querySelector("input"); if (i) i.focus(); } } }, 30);
  };
  const hasOverride = !custom && !!override;
  const dirty = mode === "add" ? !!f.name.trim() : JSON.stringify(fromForm(f, custom)) !== initial.current;

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose, busy]);

  const save = async (e) => {
    e.preventDefault();
    const v = validate(f, mode, takenIds);
    if (v) { setErr(v); return; }
    setErr(null);
    if (mode === "add") {
      const item = fromForm(f, true);
      if (f.id.trim()) item.id = f.id.trim();
      if (await act({ action: "add_custom_equipment", item }, "Added \"" + item.name + "\". Live on the Equipment page.")) onClose();
      return;
    }
    if (mode === "custom") {
      const item = fromForm(f, true);
      if (await act({ action: "update_custom_equipment", id: base.id, item }, "Saved \"" + item.name + "\". Live site updated.")) onClose();
      return;
    }
    const full = fromForm(f);
    const baseFull = fromForm(toForm(base));
    const patch = {};
    Object.keys(full).forEach((k) => { if (!same(full[k], baseFull[k])) patch[k] = full[k]; });
    if (patch.specs && !patch.key) patch.key = full.key; // keep card chips consistent with replaced specs
    if (!Object.keys(patch).length) {
      if (hasOverride) { if (await act({ action: "reset_equipment_override", id: base.id }, "Matches the original data, so the edit was removed.")) onClose(); }
      else onClose();
      return;
    }
    if (await act({ action: "save_equipment_override", id: base.id, patch }, "Saved \"" + full.name + "\". Live site updated.")) onClose();
  };
  const reset = async () => {
    if (!window.confirm("Reset \"" + base.name + "\" to its original data? Your edits will be removed.")) return;
    if (await act({ action: "reset_equipment_override", id: base.id }, "Reset \"" + base.name + "\" to default.")) onClose();
  };

  const used = new Set(f.specs.map((r) => r.key));
  const keyOptions = (cur) => {
    const opts = SPEC_ORDER.slice();
    Object.keys(base.specs || {}).forEach((k) => { if (!opts.includes(k)) opts.push(k); });
    if (cur && !opts.includes(cur)) opts.push(cur);
    return opts;
  };
  const txt = (k, label, opts = {}) => (
    <div className={"adm-field" + (opts.wide ? " adm-span" : "")}>
      <label htmlFor={"ee-" + k}>{label}</label>
      {opts.area
        ? <textarea id={"ee-" + k} value={f[k]} onChange={set(k)} rows={opts.rows || 4} maxLength={MAX[k]} lang={opts.lang} />
        : <input id={"ee-" + k} value={f[k]} onChange={set(k)} maxLength={MAX[k] || 1000} lang={opts.lang} type={opts.type || "text"} inputMode={opts.inputMode} placeholder={opts.placeholder || (custom && AUTO_PH[k]) || undefined} />}
    </div>
  );

  return (
    <div className="adm-modal" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <form className="adm-sheet" role="dialog" aria-modal="true" aria-labelledby="ee-title" onSubmit={save}>
        <header className="adm-sheet-head">
          <div className="adm-sheet-title">
            <span className="eyebrow">{mode === "add" ? "New platform · custom" : mode === "custom" ? "Edit equipment · custom" : "Edit equipment" + (hasOverride ? " · edited" : "")}</span>
            <h2 id="ee-title">{mode === "add" ? "Add equipment" : f.name || base.name}</h2>
            <span className="adm-id">{mode === "add" ? (f.id ? f.id : "id auto-generated from name") : base.id}</span>
          </div>
          <button type="button" className="adm-x" onClick={onClose} disabled={busy} aria-label="Close editor">×</button>
        </header>
        <div className="adm-sheet-body" ref={bodyRef}>
          <fieldset className="adm-fs">
            <legend>Identity</legend>
            <div className="adm-eg">
              {txt("name", "Name", { wide: true })}
              {custom && (
                <div className="adm-field adm-span">
                  <label htmlFor="ee-id">Slug / ID {mode === "add" ? "(optional)" : "(fixed)"}</label>
                  <input id="ee-id" value={f.id} onChange={setSlug} readOnly={mode !== "add"} maxLength={64} placeholder="auto-filled from name, e.g. kri-new-ship" autoCapitalize="none" autoCorrect="off" spellCheck="false" />
                </div>
              )}
              {txt("cls", "Class / variant", { wide: true })}
              <div className="adm-field"><label htmlFor="ee-branch">Branch</label>
                <select id="ee-branch" value={f.branch} onChange={set("branch")}>{EQ_BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}</select></div>
              <div className="adm-field"><label htmlFor="ee-category">Category</label>
                <select id="ee-category" value={f.category} onChange={set("category")}>{ALLCATS.map((c) => <option key={c} value={c}>{T.en[c] || c}</option>)}</select></div>
              {txt("manufacturer", "Manufacturer", { wide: true })}
            </div>
          </fieldset>
          {custom && (
            <fieldset className="adm-fs">
              <legend>Photo <span className="adm-legend-note">· optional; without one the card shows a clean placeholder</span></legend>
              <div className="adm-eg">
                {txt("image", "Photo URL", { wide: true, type: "url", inputMode: "url", placeholder: "https://…" })}
                {txt("imageCredit", "Photo credit", { wide: true, placeholder: "e.g. Indonesian Navy / Wikimedia Commons" })}
              </div>
            </fieldset>
          )}
          <fieldset className="adm-fs">
            <legend>Status &amp; fleet</legend>
            <div className="adm-eg">
              <div className="adm-field"><label htmlFor="ee-status">Status</label>
                <select id="ee-status" value={f.status} onChange={set("status")}>{EQ_STATUS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}</select></div>
              <div className="adm-field adm-pair">
                <div className="adm-field"><label htmlFor="ee-inService">In service</label>
                  <input id="ee-inService" type="number" min="0" max="100000" step="1" inputMode="numeric" value={f.inService} onChange={set("inService")} /></div>
                <div className="adm-field"><label htmlFor="ee-onOrder">On order</label>
                  <input id="ee-onOrder" type="number" min="0" max="100000" step="1" inputMode="numeric" value={f.onOrder} onChange={set("onOrder")} /></div>
              </div>
              {txt("count_en", "Fleet text (English)")}
              {txt("count_id", "Fleet text (Bahasa Indonesia)", { lang: "id" })}
              {txt("units", "Units / hulls", { wide: true, area: true, rows: 2 })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Role &amp; origin</legend>
            <div className="adm-eg">
              {txt("role_en", "Role (English)")}
              {txt("role_id", "Role (Bahasa Indonesia)", { lang: "id" })}
              {txt("origin_en", "Origin / country (English)")}
              {txt("origin_id", "Origin / country (Bahasa Indonesia)", { lang: "id" })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Summary</legend>
            <div className="adm-eg">
              {txt("summary_en", "English summary", { wide: true, area: true, rows: 5 })}
              {txt("summary_id", "Bahasa Indonesia summary", { wide: true, area: true, rows: 5, lang: "id" })}
              {txt("ref", "Source link", { wide: true, type: "url", inputMode: "url" })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Specs <span className="adm-legend-note">· tick "Card" to show a spec on the equipment card (max 6)</span></legend>
            <ul className="adm-specs">
              {f.specs.map((r) => (
                <li key={r.rid} className="adm-spec">
                  <div className="adm-spec-top">
                    <select value={r.key} onChange={(e) => setRow(r.rid, "key", e.target.value)} aria-label="Spec name">
                      {!r.key && <option value="">Choose…</option>}
                      {keyOptions(r.key).map((k) => <option key={k} value={k} disabled={k !== r.key && used.has(k)}>{specName(k)}{SPEC_ORDER.includes(k) ? "" : " (not shown on site)"}</option>)}
                    </select>
                    <label className="adm-card-chk"><input type="checkbox" checked={r.card} onChange={(e) => setRow(r.rid, "card", e.target.checked)} /> Card</label>
                    <button type="button" className="adm-spec-del" onClick={() => delRow(r.rid)} aria-label={"Remove spec " + specName(r.key)}>Remove</button>
                  </div>
                  <div className="adm-spec-vals">
                    <input value={r.en} onChange={(e) => setRow(r.rid, "en", e.target.value)} maxLength={300} placeholder="Value (English)" aria-label={specName(r.key) + " value (English)"} />
                    <input value={r.id} onChange={(e) => setRow(r.rid, "id", e.target.value)} maxLength={300} placeholder="Nilai (Indonesia, optional)" aria-label={specName(r.key) + " value (Bahasa Indonesia)"} lang="id" />
                  </div>
                </li>
              ))}
              {!f.specs.length && <li className="adm-empty">No specs. Add one below.</li>}
            </ul>
            <button type="button" className="btn ghost adm-add-spec" onClick={addRow} disabled={f.specs.length >= 30}>+ Add spec</button>
          </fieldset>
        </div>
        <footer className="adm-sheet-foot">
          {err && <p className="adm-err" role="alert">{err}</p>}
          <div className="adm-sheet-acts">
            {hasOverride && <button type="button" className="btn ghost adm-reset" onClick={reset} disabled={busy}>Reset to default</button>}
            <span className="adm-flex" />
            <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="btn" disabled={busy || !dirty}>{busy ? "Saving…" : mode === "add" ? "Add equipment" : "Save changes"}</button>
          </div>
        </footer>
      </form>
    </div>
  );
}

/* ---------------- Article editor (custom stories) ---------------- */
const ST_BRANCHES = ["Army", "Navy", "Air Force", "Joint"];
const ST_MAX = { headline: 300, headline_id: 300, summary: 4000, summary_id: 4000, source: 120, url: 1000, image: 1000, imageCredit: 200 };
const ST_FIELDS = Object.keys(ST_MAX);
const BLANK_STORY = { headline: "", headline_id: "", summary: "", summary_id: "", branch: "Joint", source: "", sourceType: "Outlet", url: "", image: "", imageCredit: "", lead: false };

/** Add a new article (story = null) or edit a custom article. */
function StoryEditor({ story, act, busy, onClose }) {
  const isAdd = !story;
  const toF = (s) => { const f = { ...BLANK_STORY }; ST_FIELDS.forEach((k) => { f[k] = s && s[k] != null ? String(s[k]) : ""; }); if (s) { f.branch = s.branch; f.sourceType = s.sourceType === "X" ? "X" : "Outlet"; f.lead = !!s.lead; } return f; };
  const [f, setF] = useState(() => toF(story));
  const [err, setErr] = useState(null);
  const initial = useRef(JSON.stringify(toF(story)));
  const set = (k) => (e) => { const v = e.target.type === "checkbox" ? e.target.checked : e.target.value; setF((x) => ({ ...x, [k]: v })); };
  const dirty = isAdd ? !!f.headline.trim() : JSON.stringify(f) !== initial.current;

  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !busy) onClose(); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [onClose, busy]);

  const save = async (e) => {
    e.preventDefault();
    if (!f.headline.trim()) { setErr("Headline (English) is required."); return; }
    for (const k of ST_FIELDS) if (f[k].length > ST_MAX[k]) { setErr(k + " is too long (max " + ST_MAX[k] + ")."); return; }
    for (const k of ["url", "image"]) if (f[k].trim() && !/^https?:\/\/\S+$/i.test(f[k].trim())) { setErr((k === "url" ? "Article URL" : "Photo URL") + " must start with http:// or https://."); return; }
    setErr(null);
    const item = { branch: f.branch, sourceType: f.sourceType, lead: !!f.lead };
    ST_FIELDS.forEach((k) => { item[k] = f[k].trim(); });
    if (!isAdd) { item.sortKey = story.sortKey; item.published = story.published; }
    const ok = isAdd
      ? await act({ action: "add_custom_story", item }, "Added \"" + item.headline + "\". Live on the News page.")
      : await act({ action: "update_custom_story", id: story.id, item }, "Saved \"" + item.headline + "\". Live site updated.");
    if (ok) onClose();
  };

  const txt = (k, label, opts = {}) => (
    <div className={"adm-field" + (opts.wide ? " adm-span" : "")}>
      <label htmlFor={"se-" + k}>{label}</label>
      {opts.area
        ? <textarea id={"se-" + k} value={f[k]} onChange={set(k)} rows={opts.rows || 4} maxLength={ST_MAX[k]} lang={opts.lang} placeholder={opts.placeholder} />
        : <input id={"se-" + k} value={f[k]} onChange={set(k)} maxLength={ST_MAX[k]} lang={opts.lang} type={opts.type || "text"} inputMode={opts.inputMode} placeholder={opts.placeholder} />}
    </div>
  );

  return (
    <div className="adm-modal" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}>
      <form className="adm-sheet" role="dialog" aria-modal="true" aria-labelledby="se-title" onSubmit={save}>
        <header className="adm-sheet-head">
          <div className="adm-sheet-title">
            <span className="eyebrow">{isAdd ? "New article · custom" : "Edit article · custom"}</span>
            <h2 id="se-title">{isAdd ? "Add article" : f.headline || story.headline}</h2>
            <span className="adm-id">{isAdd ? "id auto-generated from headline · dated now (NZ time)" : story.id + " · " + (story.published || "")}</span>
          </div>
          <button type="button" className="adm-x" onClick={onClose} disabled={busy} aria-label="Close editor">×</button>
        </header>
        <div className="adm-sheet-body">
          <fieldset className="adm-fs">
            <legend>Headline</legend>
            <div className="adm-eg">
              {txt("headline", "Headline (English)", { wide: true })}
              {txt("headline_id", "Headline (Bahasa Indonesia, optional)", { wide: true, lang: "id" })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Summary</legend>
            <div className="adm-eg">
              {txt("summary", "Summary (English)", { wide: true, area: true, rows: 5, placeholder: "Shown on the card and in Read brief. Defaults to the headline." })}
              {txt("summary_id", "Summary (Bahasa Indonesia, optional)", { wide: true, area: true, rows: 5, lang: "id" })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Branch &amp; source</legend>
            <div className="adm-eg">
              <div className="adm-field"><label htmlFor="se-branch">Branch</label>
                <select id="se-branch" value={f.branch} onChange={set("branch")}>{ST_BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}</select></div>
              <div className="adm-field"><label htmlFor="se-sourceType">Source type</label>
                <select id="se-sourceType" value={f.sourceType} onChange={set("sourceType")}><option value="Outlet">Outlet</option><option value="X">X</option></select></div>
              {txt("source", "Source name", { placeholder: f.sourceType === "X" ? "e.g. @Puspen_TNI (X)" : "e.g. Antara News" })}
              {txt("url", "Article URL", { type: "url", inputMode: "url", placeholder: "https://…" })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Photo <span className="adm-legend-note">· optional; without one the card shows a clean placeholder</span></legend>
            <div className="adm-eg">
              {txt("image", "Photo URL", { wide: true, type: "url", inputMode: "url", placeholder: "https://…" })}
              {txt("imageCredit", "Photo credit", { wide: true })}
            </div>
          </fieldset>
          <fieldset className="adm-fs">
            <legend>Placement</legend>
            <label className="adm-switch"><input type="checkbox" checked={!!f.lead} onChange={set("lead")} /><span>Feature as lead story</span></label>
          </fieldset>
        </div>
        <footer className="adm-sheet-foot">
          {err && <p className="adm-err" role="alert">{err}</p>}
          <div className="adm-sheet-acts">
            <span className="adm-flex" />
            <button type="button" className="btn ghost" onClick={onClose} disabled={busy}>Cancel</button>
            <button type="submit" className="btn" disabled={busy || !dirty}>{busy ? "Saving…" : isAdd ? "Add article" : "Save changes"}</button>
          </div>
        </footer>
      </form>
    </div>
  );
}

/* ---------------- Update now (instant feed refresh) ---------------- */
const REFRESH_LABEL = { triggered: "Started", running: "Running", done: "Done", failed: "Failed" };
const REFRESH_POLL_MS = 15000;
const REFRESH_POLL_MAX_MS = 10 * 60 * 1000;
const isLive = (m) => !!m && (m.status === "triggered" || m.status === "running") && Date.now() - Date.parse(m.requestedAt) < REFRESH_POLL_MAX_MS;

function UpdateNow({ state, setState, onAuthLost, setToast }) {
  const m = state.manualRefresh || null;
  const [sending, setSending] = useState(false);
  const [checking, setChecking] = useState(false);
  const [note, setNote] = useState(null);

  const fetchStatus = useCallback(async () => {
    const { status, data } = await api("/api/admin/state");
    if (status === 401) { onAuthLost(); return; }
    // Only manualRefresh is merged, so unsaved edits in the timing form are not reset.
    if (status === 200 && data && data.ok) setState((p) => (p ? { ...p, manualRefresh: data.manualRefresh || null } : p));
  }, [setState, onAuthLost]);

  const trigger = async () => {
    setSending(true); setNote(null);
    const { status, data } = await api("/api/admin/update-now", { method: "POST", body: {} });
    setSending(false);
    if (status === 200 && data && data.ok) {
      setState((p) => (p ? { ...p, manualRefresh: data.manualRefresh } : p));
      setToast({ ok: true, text: "Update started." });
    } else if (status === 401) {
      onAuthLost(); setToast({ ok: false, text: "Session expired. Sign in again." });
    } else {
      if (status === 409 && data && data.manualRefresh) setState((p) => (p ? { ...p, manualRefresh: data.manualRefresh } : p));
      setNote((data && data.message) || "Could not start the update (HTTP " + status + ").");
    }
  };

  const check = async () => { setChecking(true); await fetchStatus(); setChecking(false); };

  const live = isLive(m);
  useEffect(() => {
    if (!live) return undefined;
    const t = setInterval(fetchStatus, REFRESH_POLL_MS);
    return () => clearInterval(t);
  }, [live, fetchStatus]);

  const cls = m ? " " + m.status : "";
  return (
    <div className="adm-now">
      <div className="adm-now-main">
        <div>
          <h3>Update now</h3>
          <p className="small muted">Fetch the newest stories from all active sources right away, instead of waiting for the schedule. Runs on the tni-watch-refresher Cloudflare Worker with Grok through your xAI API key.</p>
        </div>
        <button className="btn adm-now-btn" type="button" onClick={trigger} disabled={sending || live}>
          {sending ? "Sending…" : live ? "Update in progress…" : "Update now"}
        </button>
      </div>
      {note && <p className="adm-err" role="alert">{note}</p>}
      {m && (
        <div className={"adm-now-status" + cls} aria-live="polite">
          <div className="adm-now-line">
            <span className={"adm-pill adm-now-pill" + cls}>{REFRESH_LABEL[m.status] || m.status}</span>
            <span className="small muted">{fmtWhen(m.requestedAt)}</span>
          </div>
          <p>{m.message}</p>
          {live && <p className="small muted">Usually takes 2–5 minutes. This checks again every 15 seconds.</p>}
          <button className="btn ghost" type="button" onClick={check} disabled={checking}>{checking ? "Checking…" : "Refresh status"}</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Timing tab ---------------- */
function TimingTab({ state, act, busy, setState, onAuthLost, setToast }) {
  const [s, setS] = useState(state.schedule);
  useEffect(() => setS(state.schedule), [state.schedule]);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const dirty = JSON.stringify(s) !== JSON.stringify(state.schedule);
  const save = (e) => { e.preventDefault(); act({ action: "update_schedule", ...s, lookbackDays: Number(s.lookbackDays) }, "Timing saved."); };
  return (
    <section>
      <div className="adm-sec-head">
        <h2>Update timing</h2>
        <span className={"adm-pill" + (s.paused ? " paused" : "")}>{s.paused ? "Paused" : "Running"}</span>
      </div>
      <UpdateNow state={state} setState={setState} onAuthLost={onAuthLost} setToast={setToast} />
      <form className="adm-timing" onSubmit={save}>
        <fieldset>
          <legend>How often</legend>
          <div className="pills">
            {CADENCES.map((c) => (
              <button key={c.v} type="button" className={"pill" + (s.cadence === c.v ? " active" : "")} aria-pressed={s.cadence === c.v} onClick={() => set("cadence", c.v)}>{c.l}</button>
            ))}
          </div>
        </fieldset>
        <div className="adm-grid">
          <div className="adm-field"><label htmlFor="tm-day">Day of week</label>
            <select id="tm-day" value={s.dayOfWeek} onChange={(e) => set("dayOfWeek", e.target.value)} disabled={s.cadence !== "weekly"}>
              {DAYS.map((d) => <option key={d}>{d}</option>)}
            </select></div>
          <div className="adm-field"><label htmlFor="tm-time">Time (NZ)</label>
            <input id="tm-time" type="time" step="300" value={s.time} onChange={(e) => set("time", e.target.value)} disabled={s.cadence === "manual"} required /></div>
          <div className="adm-field"><label htmlFor="tm-tz">Timezone</label>
            <input id="tm-tz" value={s.timezone} readOnly /></div>
          <div className="adm-field"><label htmlFor="tm-lb">News lookback</label>
            <select id="tm-lb" value={String(s.lookbackDays)} onChange={(e) => set("lookbackDays", Number(e.target.value))}>
              <option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option>
            </select></div>
        </div>
        <label className="adm-switch">
          <input type="checkbox" checked={!!s.paused} onChange={(e) => set("paused", e.target.checked)} />
          <span>Pause automatic updates</span>
        </label>
        <p className="adm-summary"><b>Schedule:</b> {describeSchedule(s)}</p>
        <div className="adm-row">
          <button className="btn" type="submit" disabled={busy || !dirty}>Save Timing</button>
          {dirty && <button className="btn ghost" type="button" onClick={() => setS(state.schedule)}>Discard</button>}
        </div>
        <p className="adm-note small">Saving updates the stored schedule for TNI Watch. The weekly refresh runs on the tni-watch-refresher Worker's cron (Mondays 8:00 am NZ time) using the xAI API; "Pause" here makes it skip the weekly run.</p>
      </form>
    </section>
  );
}

/* ---------------- Page ---------------- */
export default function AdminPage() {
  usePageMeta("Developer — TNI Watch", "TNI Watch developer page.");
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex,nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  const [phase, setPhase] = useState("loading"); // loading | login | ready
  const [notConfigured, setNotConfigured] = useState(false);
  const [apiMissing, setApiMissing] = useState(false);
  const [state, setState] = useState(null);
  const [tab, setTab] = useState("sources");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [stories, setStories] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [editor, setEditor] = useState(null); // { kind: "eq" | "story", id: string | null (null = add) }
  const overrides = useMemo(() => normalizeOverrides(state && state.equipmentOverrides), [state]);
  const customEq = useMemo(() => (state && Array.isArray(state.customEquipment) ? state.customEquipment : []), [state]);
  const customSt = useMemo(() => (state && Array.isArray(state.customStories) ? state.customStories : []), [state]);
  const customEqIds = useMemo(() => new Set(customEq.map((i) => i.id)), [customEq]);
  const customStIds = useMemo(() => new Set(customSt.map((i) => i.id)), [customSt]);
  // custom items first (newest first), then the built-in data
  const effectiveEquipment = useMemo(() => customEq.slice().reverse().concat(equipment.filter((i) => !customEqIds.has(i.id)).map((i) => (overrides[i.id] ? mergeEquipment(i, overrides[i.id]) : i))), [equipment, overrides, customEq, customEqIds]);
  const allStories = useMemo(() => customSt.slice().sort((x, y) => Date.parse(y.sortKey) - Date.parse(x.sortKey)).concat(stories.filter((i) => !customStIds.has(i.id))), [stories, customSt, customStIds]);
  const takenEqIds = useMemo(() => new Set(equipment.map((i) => i.id).concat(customEq.map((i) => i.id))), [equipment, customEq]);
  const editEq = editor && editor.kind === "eq" && editor.id ? (customEq.find((i) => i.id === editor.id) || equipment.find((i) => i.id === editor.id) || null) : null;
  const editEqCustom = !!(editEq && customEqIds.has(editEq.id));
  const editStory = editor && editor.kind === "story" && editor.id ? customSt.find((i) => i.id === editor.id) || null : null;
  const closeEditor = useCallback(() => setEditor(null), []);

  const load = useCallback(async () => {
    const ses = await api("/api/admin/session");
    if (ses.status !== 200 || !ses.data || ses.data.preview) { setApiMissing(true); setNotConfigured(false); setPhase("login"); return; }
    setApiMissing(false);
    setNotConfigured(ses.data.configured === false);
    if (!ses.data.authenticated) { setPhase("login"); return; }
    const { status, data } = await api("/api/admin/state");
    if (status === 200 && data && data.ok) { setState(data); setPhase("ready"); return; }
    setNotConfigured(status === 503);
    setPhase("login");
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (phase !== "ready") return;
    const get = (f) => fetch(ASSET + "data/" + f, { cache: "no-cache" }).then((r) => r.json()).catch(() => null);
    loadEdition().catch(() => null).then((d) => setStories((d && d.stories) || []));
    get("equipment.json").then((d) => setEquipment((d && d.platforms) || []));
  }, [phase]);

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const act = useCallback(async (body, okMsg) => {
    setBusy(true);
    const { status, data } = await api("/api/admin/state", { method: "POST", body });
    setBusy(false);
    if (status === 200 && data && data.ok) { setState(data); setToast({ ok: true, text: okMsg || "Saved. Live site updated." }); return true; }
    if (status === 401) { setPhase("login"); setToast({ ok: false, text: "Session expired. Sign in again." }); return false; }
    setToast({ ok: false, text: (data && data.message) || "Save failed (HTTP " + status + ")." });
    return false;
  }, []);

  const logout = async () => {
    await api("/api/admin/logout", { method: "POST" });
    setState(null); setPhase("login");
  };

  return (
    <div className="adm">
      <header className="adm-bar">
        <div className="wrap adm-bar-in">
          <Link to="/" className="adm-logo">TNI <span>WATCH</span></Link>
          <span className="adm-badge">Developer</span>
          {phase === "ready" && <button type="button" className="btn ghost adm-out" onClick={logout}>Sign out</button>}
        </div>
      </header>
      <main className="wrap adm-wrap">
        {phase === "loading" && <p className="muted adm-loading">Loading…</p>}
        {phase === "login" && <Login onDone={load} notConfigured={notConfigured} apiMissing={apiMissing} />}
        {phase === "ready" && state && (
          <>
            <div className="adm-head">
              <div>
                <span className="eyebrow">Developer desk</span>
                <h1>Manage TNI Watch</h1>
              </div>
              <p className="small muted">Last change: {fmtWhen(state.updatedAt)}{state.kvBound === false ? " · KV not bound" : ""}</p>
            </div>
            <div className="tabs adm-tabs" role="tablist">
              {TABS.map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={tab === t.id ? "active" : undefined} onClick={() => setTab(t.id)}>{t.label}</button>
              ))}
            </div>
            <div className="adm-panel">
              {tab === "sources" && <SourcesTab state={state} act={act} busy={busy} />}
              {tab === "stories" && <ItemsTab kind="story" items={allStories} hidden={state.hiddenStories} act={act} busy={busy} customIds={customStIds}
                onEdit={(id) => setEditor({ kind: "story", id })} onAdd={() => setEditor({ kind: "story", id: null })} />}
              {tab === "equipment" && <ItemsTab kind="equipment" items={effectiveEquipment} hidden={state.hiddenEquipment} act={act} busy={busy} overrides={overrides} customIds={customEqIds}
                onEdit={(id) => setEditor({ kind: "eq", id })} onAdd={() => setEditor({ kind: "eq", id: null })} />}
              {tab === "timing" && <TimingTab state={state} act={act} busy={busy} setState={setState} onAuthLost={() => setPhase("login")} setToast={setToast} />}
            </div>
          </>
        )}
      </main>
      {phase === "ready" && editor && editor.kind === "eq" && (editor.id === null ? (
        <EquipmentEditor key="new" base={null} mode="add" takenIds={takenEqIds} act={act} busy={busy} onClose={closeEditor} />
      ) : editEq ? (
        <EquipmentEditor key={editEq.id} base={editEq} mode={editEqCustom ? "custom" : "edit"} override={editEqCustom ? null : overrides[editEq.id] || null} act={act} busy={busy} onClose={closeEditor} />
      ) : null)}
      {phase === "ready" && editor && editor.kind === "story" && (editor.id === null || editStory) && (
        <StoryEditor key={editor.id || "new"} story={editStory} act={act} busy={busy} onClose={closeEditor} />
      )}
      {toast && <div className={"adm-toast" + (toast.ok ? "" : " err")} role="status">{toast.text}</div>}
    </div>
  );
}
