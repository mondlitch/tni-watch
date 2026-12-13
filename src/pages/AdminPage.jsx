import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { usePageMeta } from "../lib/usePageMeta.js";
import { ASSET } from "../lib/equipmentCore.js";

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
function ItemsTab({ kind, items, hidden, act, busy }) {
  const [q, setQ] = useState("");
  const [branch, setBranch] = useState("all");
  const [showDeleted, setShowDeleted] = useState(false);
  const isStory = kind === "story";
  const hiddenSet = useMemo(() => new Set(hidden), [hidden]);
  const branches = useMemo(() => Array.from(new Set(items.map((i) => i.branch))).sort(), [items]);
  const list = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return items.filter((i) => {
      if (showDeleted !== hiddenSet.has(i.id)) return false;
      if (branch !== "all" && i.branch !== branch) return false;
      if (!qq) return true;
      const hay = isStory ? [i.headline, i.headline_id, i.source, i.id] : [i.name, i.cls, i.category, i.manufacturer, i.id];
      return hay.join(" ").toLowerCase().includes(qq);
    });
  }, [items, q, branch, showDeleted, hiddenSet, isStory]);
  const hideA = isStory ? "hide_story" : "hide_equipment";
  const restA = isStory ? "restore_story" : "restore_equipment";
  const noun = isStory ? "stories" : "platforms";
  return (
    <section>
      <div className="adm-sec-head">
        <h2>{isStory ? "Stories" : "Equipment"}</h2>
        <span className="muted small">{items.length - hiddenSet.size} live · {hiddenSet.size} deleted</span>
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
              <strong>{isStory ? i.headline : i.name}</strong>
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
                <button type="button" className="btn ghost adm-del" disabled={busy} onClick={() => act({ action: hideA, id: i.id })}>Delete</button>
              )}
            </div>
          </li>
        ))}
        {!list.length && <li className="adm-empty">{showDeleted ? "Nothing deleted." : "No matches."}</li>}
      </ul>
    </section>
  );
}

/* ---------------- Timing tab ---------------- */
function TimingTab({ state, act, busy }) {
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
        <p className="adm-note small">Saving updates the stored schedule for TNI Watch. Grok Bot's news routine trigger can then be synced to match. Just ask in chat (e.g. "sync the TNI Watch timing").</p>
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
    get("stories.json").then((d) => setStories((d && d.stories) || []));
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
              {tab === "stories" && <ItemsTab kind="story" items={stories} hidden={state.hiddenStories} act={act} busy={busy} />}
              {tab === "equipment" && <ItemsTab kind="equipment" items={equipment} hidden={state.hiddenEquipment} act={act} busy={busy} />}
              {tab === "timing" && <TimingTab state={state} act={act} busy={busy} />}
            </div>
          </>
        )}
      </main>
      {toast && <div className={"adm-toast" + (toast.ok ? "" : " err")} role="status">{toast.text}</div>}
    </div>
  );
}
