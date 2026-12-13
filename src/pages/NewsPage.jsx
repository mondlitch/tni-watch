import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { StoryPic, MetaLine, EXT } from "../components/StoryParts.jsx";
import StoryReader from "../components/StoryReader.jsx";
import { useLang } from "../context/LangContext.jsx";
import { usePageMeta } from "../lib/usePageMeta.js";
import { makeNewsText, isX, safeUrl } from "../lib/newsCore.js";
import { ASSET } from "../lib/equipmentCore.js";
import { usePublicState } from "../lib/publicState.js";

const BRANCH_ORDER = ["Army", "Navy", "Air Force", "Joint"];
const BATCH = 12;          // older stories revealed per "Load more" click
const SEARCH_BATCH = 15;   // search results shown per page
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DESC = "TNI Watch: weekly-updated Indonesian defence and military news covering the Army (TNI-AD), Navy (TNI-AL), Air Force (TNI-AU) and Kemhan.";

function HighlightText({ text, q }) {
  q = q.trim();
  if (!q) return text;
  const re = new RegExp("(" + q.replace(/[.*+?^$()|[\]\\{}]/g, "\\function Actions(") + ")", "gi");
  const parts = String(text).split(re);
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}

function Actions({ s, tx, onOpen }) {
  return (
    <div className="actions">
      <button className="btn" onClick={(e) => { e.preventDefault(); onOpen(s.id); }}>{tx.t("readBrief")}</button>
      {s.url && <a className="btn ghost" href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer">{isX(s) ? tx.t("viewX") : tx.t("original")} {EXT}</a>}
    </div>
  );
}
function Card({ s, tx, q, onOpen }) {
  return (
    <article className={"card" + (isX(s) ? " is-x" : "")}>
      <StoryPic s={s} cls="pic-card" tx={tx} />
      <div>
        <span className="eyebrow">{tx.label(s.branch)}</span>
        <h3><button className="hl-link" onClick={() => onOpen(s.id)}><HighlightText text={tx.hl(s)} q={q} /></button></h3>
        <p><HighlightText text={tx.sm(s)} q={q} /></p>
        <MetaLine s={s} tx={tx} />
        <Actions s={s} tx={tx} onOpen={onOpen} />
      </div>
    </article>
  );
}

function setHash(id) {
  const h = window.history;
  if (!h.replaceState) return;
  h.replaceState(h.state, "", id ? "#" + encodeURIComponent(id) : window.location.pathname + window.location.search);
}

export default function NewsPage() {
  const { lang } = useLang();
  const tx = useMemo(() => makeNewsText(lang), [lang]);
  const t = tx.t;
  usePageMeta(t("title"), DESC);

  const [edition, setEdition] = useState(null);
  const { hiddenStories, customStories } = usePublicState();
  const pendingHash = useRef(null);
  const [err, setErr] = useState(null);
  const [branch, setBranchS] = useState("all");
  const [type, setTypeS] = useState("all");
  const [qInput, setQInput] = useState("");
  const [q, setQS] = useState("");
  const [extra, setExtra] = useState(0);
  const [openId, setOpenId] = useState(null);
  const layoutRef = useRef(null);

  useEffect(() => {
    let alive = true;
    fetch(ASSET + "data/stories.json", { cache: "no-cache" })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((d) => {
        if (!alive) return;
        setEdition(d);
        const h = decodeURIComponent(window.location.hash.slice(1));
        if (h && (d.stories || []).some((x) => x.id === h)) setOpenId(h);
        else if (h) pendingHash.current = h; // may be an admin-added article from /api/public-state
      })
      .catch((e) => alive && setErr(e));
    return () => { alive = false; };
  }, []);
  useEffect(() => { const tm = setTimeout(() => { setQS(qInput); setExtra(0); }, 120); return () => clearTimeout(tm); }, [qInput]);

  // built-in edition + admin-added articles (a custom id that clashes with a built-in one is ignored), minus deleted, newest first
  const stories = useMemo(() => {
    const base = (edition && edition.stories) || [];
    const ids = new Set(base.map((x) => x.id));
    return base.concat(edition ? customStories.filter((x) => !ids.has(x.id)) : [])
      .filter((x) => !hiddenStories.has(x.id)).sort((a, b) => Date.parse(b.sortKey) - Date.parse(a.sortKey));
  }, [edition, hiddenStories, customStories]);
  useEffect(() => { const h = pendingHash.current; if (h && stories.some((x) => x.id === h)) { pendingHash.current = null; setOpenId(h); } }, [stories]);
  const weekCut = stories.length ? Date.parse(stories[0].sortKey) - WEEK_MS : 0;
  const isWeek = (s) => Date.parse(s.sortKey) >= weekCut;

  const setBranch = (b) => { setBranchS(b); setExtra(0); };
  const setType = (ty) => { setTypeS(ty); setExtra(0); };
  const openReader = useCallback((id) => { setOpenId(id); setHash(id); }, []);
  const closeReader = useCallback(() => { setOpenId(null); setHash(null); }, []);

  const matches = (s) => {
    if (branch !== "all" && s.branch !== branch) return false;
    if (type !== "all" && s.sourceType !== type) return false;
    const qq = q.trim().toLowerCase();
    if (!qq) return true;
    return [s.headline, s.summary, s.headline_id, s.summary_id, s.source, s.original, s.branch,
      tx.I18N.en["branch." + s.branch], tx.I18N.id["branch." + s.branch]].join(" ").toLowerCase().indexOf(qq) !== -1;
  };

  // ----- hero -----
  const filtered = stories.filter(matches);
  const searching = !!q.trim();
  const showHero = branch === "all" && type === "all" && !searching;
  const weekStories = stories.filter(isWeek);
  let heroMain = null, heroSide = [];
  if (showHero && weekStories.length) {
    const leads = weekStories.filter((s) => s.lead);
    heroMain = leads[0] || weekStories[0];
    heroSide = leads.filter((s) => s !== heroMain).slice(0, 4);
    if (heroSide.length < 4) weekStories.forEach((s) => { if (heroSide.length < 4 && s !== heroMain && heroSide.indexOf(s) === -1) heroSide.push(s); });
  }
  const inHero = heroMain ? [heroMain].concat(heroSide) : [];

  // ----- feed -----
  let title = searching ? t("searchTitle", { q: q.trim() }) : branch === "all" ? (showHero ? t("latest") : t("allReports")) : tx.label(branch);
  if (type === "X") title += t("suffixX");
  if (type === "Outlet") title += t("suffixOutlet");
  const weekAll = filtered.filter(isWeek);
  const older = filtered.filter((s) => !isWeek(s));
  let feed = [], remaining = 0, btnLabel = "", countText = "";
  const card = (s) => <Card key={s.id} s={s} tx={tx} q={q} onOpen={openReader} />;
  if (searching) {
    const shownN = Math.min(filtered.length, SEARCH_BATCH + extra);
    feed = filtered.slice(0, shownN).map(card);
    remaining = filtered.length - shownN;
    countText = t("showingMatch", { x: shownN, y: filtered.length });
    btnLabel = t("loadMoreSearch", { n: remaining });
  } else {
    const weekList = showHero ? weekAll.filter((s) => inHero.indexOf(s) === -1) : weekAll;
    const noWeek = weekAll.length === 0 && older.length > 0;
    const olderShown = Math.min(older.length, (noWeek ? BATCH : 0) + extra);
    remaining = older.length - olderShown;
    if (noWeek) feed.push(<div className="archive-note" key="note">{t("noWeek")}</div>);
    feed = feed.concat(weekList.map(card));
    if (olderShown > 0) {
      if (weekAll.length > 0) feed.push(<div className="archive-divider" role="separator" key="div"><span>{t("archive")}</span></div>);
      feed = feed.concat(older.slice(0, olderShown).map(card));
    }
    countText = t("countWeek", { w: weekAll.length, o: older.length });
    if (olderShown > 0) countText = t("showing", { x: weekAll.length + olderShown, y: filtered.length });
    btnLabel = t("loadMore", { n: remaining });
  }

  // ----- sidebar -----
  const counts = {}; let max = 0;
  BRANCH_ORDER.forEach((b) => { counts[b] = stories.filter((s) => s.branch === b).length; if (counts[b] > max) max = counts[b]; });
  const outlets = stories.filter((s) => !isX(s)).length;
  const wk = weekStories.length;
  const xs = stories.filter(isX).slice(0, 6);

  const tabBtn = (b, key, small) => (
    <button role="tab" data-branch={b} className={branch === b ? "active" : undefined} aria-selected={branch === b ? "true" : "false"} onClick={() => setBranch(b)}>
      <span>{t(key)}</span>{small && <> <small>{small}</small></>}
    </button>
  );
  const typeBtn = (ty, children) => (
    <button data-type={ty} className={type === ty ? "active" : undefined} aria-pressed={type === ty ? "true" : "false"} onClick={() => setType(ty)}>{children}</button>
  );

  const strip = (
    <>
      <span className="item"><b className="lbl">{t("edition")}</b> <span className="val" id="ed-updated">{edition ? tx.fmtDate(edition.updated) || "—" : "—"}</span></span>
      <span className="sep cov-sep" aria-hidden="true"></span>
      <span className="item cov"><b>{t("coverage")}</b> <span className="val" id="ed-window">{edition ? tx.fmtDate(edition.window) || "—" : "—"}</span></span>
      <span className="sep" aria-hidden="true"></span>
      <span className="item"><span className="val"><span id="ed-count">{stories.length}</span> <span>{t("stories")}</span><span id="ed-week" className="wk">{edition ? " · " + t("weekN", { n: wk }) : ""}</span></span></span>
      <span className="live"><i className="dot" aria-hidden="true"></i> <span className="lg">{t("liveLg")}</span><span className="sh">{t("liveSh")}</span></span>
    </>
  );

  return (
    <>
      <a className="skip" href="#feed">{t("skip")}</a>
      <Navbar strip={strip} logoAsH1 branchesId={tx.I18N.id.branches} />

      <nav className="navbar" aria-label={t("filters")}>
        <div className="wrap nav-inner">
          <div className="tabs" role="tablist" id="branch-tabs">
            {tabBtn("all", "tabAll")}{tabBtn("Army", "tabArmy", "TNI-AD")}{tabBtn("Navy", "tabNavy", "TNI-AL")}{tabBtn("Air Force", "tabAir", "TNI-AU")}{tabBtn("Joint", "tabJoint", "Kemhan")}
          </div>
          <div className="nav-tools">
            <div className="seg" id="type-seg" role="group" aria-label={t("sourceType")}>
              {typeBtn("all", t("typeAll"))}
              {typeBtn("Outlet", <><span className="lg">{t("typeOutletLg")}</span><span className="sh">{t("typeOutletSh")}</span></>)}
              {typeBtn("X", <><span className="lg">{t("typeXLg")}</span><span className="sh">{t("typeXSh")}</span></>)}
            </div>
            <label className="search">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input id="q" type="search" placeholder={t("searchPh")} autoComplete="off" aria-label={t("searchAria")} value={qInput} onChange={(e) => setQInput(e.target.value)} />
            </label>
          </div>
        </div>
      </nav>

      <main className="wrap">
        <section id="hero" className="hero" aria-label="Lead stories" hidden={!heroMain}>
          {heroMain && (
            <>
              <article className="lead-main">
                <StoryPic s={heroMain} cls="pic-hero" eager tx={tx} />
                <span className="eyebrow">{t("leadStory")} · {tx.label(heroMain.branch)}</span>
                <h2><button className="hl-link" onClick={() => openReader(heroMain.id)}>{tx.hl(heroMain)}</button></h2>
                <p className="dek">{tx.sm(heroMain)}</p>
                <MetaLine s={heroMain} tx={tx} />
                <Actions s={heroMain} tx={tx} onOpen={openReader} />
              </article>
              <div className="lead-side">
                {heroSide.map((s) => (
                  <article className="mini" key={s.id}>
                    <StoryPic s={s} cls="pic-thumb" tx={tx} />
                    <div>
                      <span className="eyebrow">{tx.label(s.branch)}</span>
                      <h3><button className="hl-link" onClick={() => openReader(s.id)}>{tx.hl(s)}</button></h3>
                      <MetaLine s={s} tx={tx} />
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        <div className="layout" ref={layoutRef}>
          <section className="feed-col" aria-label="Latest stories">
            <div className="section-head">
              <h2 id="feed-title">{edition ? title : t("latest")}</h2>
              <span id="feed-count" className="muted">{edition ? countText : ""}</span>
            </div>
            <div id="feed" className="feed">
              {err ? (
                <div className="empty"><strong>{t("loadErr")}</strong><br />{err.message}</div>
              ) : !edition ? null : feed.length ? feed : (
                <div className="empty"><strong>{t("emptyTitle")}</strong><br />{t("emptyHint")}</div>
              )}
            </div>
            <div id="more" className="more" hidden={!edition || remaining <= 0}>
              <button id="more-btn" className="more-btn" type="button" onClick={() => setExtra((x) => x + (q.trim() ? SEARCH_BATCH : BATCH))}>{btnLabel || "Load more stories"}</button>
            </div>
          </section>

          <aside className="sidebar" aria-label="Briefing">
            <div className="panel">
              <h3 className="panel-title">{t("breakdown")}</h3>
              <div id="breakdown">
                {edition && (
                  <>
                    {BRANCH_ORDER.map((b) => (
                      <button className="bd-row" key={b} data-branch-jump={b}
                        onClick={() => { setBranch(b); layoutRef.current && layoutRef.current.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
                        <div className="bd-top"><span>{tx.label(b)}</span><span>{counts[b]}</span></div>
                        <div className="bar"><i style={{ width: (max ? Math.round(counts[b] / max * 100) : 0) + "%" }}></i></div>
                      </button>
                    ))}
                    <div className="bd-total"><span>{t("thisWeek", { n: wk })}</span><span>{t("inArchive", { n: stories.length - wk })}</span></div>
                    <div className="bd-total bd-sub"><span>{t("outletReports", { n: outlets })}</span><span>{t("xDispatches", { n: stories.length - outlets })}</span></div>
                  </>
                )}
              </div>
            </div>
            <div className="panel">
              <h3 className="panel-title">{t("wire")}</h3>
              <ul id="wire" className="wire">
                {edition && (xs.length ? xs.map((s) => (
                  <li key={s.id}>
                    <div className="w-head"><span className="w-handle">{s.source.replace(/\s*\(X\)\s*$/, "")}</span><time dateTime={s.sortKey}>{tx.fmtDate(s.published)}</time></div>
                    <button className="hl-link" onClick={() => openReader(s.id)}>{tx.hl(s)}</button>
                  </li>
                )) : <li className="muted small">{t("noWire")}</li>)}
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <Footer><p id="foot-text">{t("footer", { u: edition ? tx.fmtDate(edition.updated) : "" })}</p></Footer>

      <StoryReader s={openId ? stories.find((x) => x.id === openId) : null} tx={tx} onClose={closeReader} />
    </>
  );
}
