import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import EquipmentCard from "../components/EquipmentCard.jsx";
import SpecModal from "../components/SpecModal.jsx";
import CompareTray from "../components/CompareTray.jsx";
import CompareModal from "../components/CompareModal.jsx";
import AnimatedNumber from "../components/AnimatedNumber.jsx";
import { useLang, Bi } from "../context/LangContext.jsx";
import { usePageMeta } from "../lib/usePageMeta.js";
import { t, isOrder, isPlanned, matches, ALLCATS, ASSET } from "../lib/equipmentCore.js";
import { usePublicState, applyEquipmentOverrides, withCustomEquipment } from "../lib/publicState.js";

const BRANCHES = ["Navy", "Army", "Air Force"];
const DESC = "Interactive guide to the equipment of the Indonesian Armed Forces (TNI): ships, submarines, armour, artillery, missiles, air defence, aircraft, helicopters and drones, in service, on order and planned. Small arms excluded.";

function setHash(id) {
  const h = window.history;
  if (!h.replaceState) return;
  const url = id ? "#" + encodeURIComponent(id) : window.location.pathname + window.location.search;
  h.replaceState(h.state, "", url);
}

export default function EquipmentPage() {
  const { lang } = useLang();
  usePageMeta(lang === "id" ? "Alutsista — TNI Watch" : "Equipment — TNI Watch", DESC);

  const [data, setData] = useState(null);
  const { hiddenEquipment, equipmentOverrides, customEquipment } = usePublicState();
  const pendingHash = useRef(null);
  const [err, setErr] = useState(null);
  const [branch, setBranch] = useState("all");
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState("all");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [cmp, setCmp] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [modal, setModal] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(ASSET + "data/equipment.json", { cache: "no-cache" })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((d) => {
        if (!alive) return;
        setData(d);
        const h = decodeURIComponent(window.location.hash.slice(1));
        if (h && (d.platforms || []).some((i) => i.id === h)) setOpenId(h);
        else if (h) pendingHash.current = h; // may be an admin-added platform that arrives with /api/public-state
      })
      .catch((e) => alive && setErr(e));
    return () => { alive = false; };
  }, []);

  // debounced search (100 ms, as before)
  useEffect(() => { const tm = setTimeout(() => setQ(qInput), 100); return () => clearTimeout(tm); }, [qInput]);

  // base platforms (never mutated) + admin-added platforms + live /admin edits, minus deleted ones;
  // feeds cards, filters, search, SpecModal and Compare
  const items = useMemo(
    () => applyEquipmentOverrides(withCustomEquipment((data && data.platforms) || [], customEquipment), equipmentOverrides).filter((i) => !hiddenEquipment.has(i.id)),
    [data, hiddenEquipment, equipmentOverrides, customEquipment]
  );
  const index = useMemo(() => { const m = new Map(); items.forEach((i) => m.set(i.id, i)); return m; }, [items]);
  const byId = useCallback((id) => index.get(id), [index]);
  useEffect(() => { const h = pendingHash.current; if (h && index.has(h)) { pendingHash.current = null; setOpenId(h); } }, [index]);
  const catsByBranch = useMemo(() => {
    const c = {};
    BRANCHES.forEach((b) => { c[b] = ALLCATS.filter((k) => items.some((i) => i.branch === b && i.category === k)); });
    return c;
  }, [items]);
  const cats = branch === "all" ? ALLCATS.filter((c) => items.some((i) => i.category === c)) : catsByBranch[branch] || [];
  const effCat = cat !== "all" && cats.indexOf(cat) === -1 ? "all" : cat;
  useEffect(() => { if (effCat !== cat) setCat(effCat); }, [effCat, cat]);

  const list = useMemo(() => items.filter((it) => matches(it, { branch, cat: effCat, status, q })), [items, branch, effCat, status, q]);
  const bc = {}; let bmax = 1;
  BRANCHES.forEach((b) => { bc[b] = list.filter((i) => i.branch === b).length; if (bc[b] > bmax) bmax = bc[b]; });

  const selected = cmp.map(byId).filter(Boolean);
  const toggleCmp = useCallback((id) => {
    setCmp((c) => (c.indexOf(id) !== -1 ? c.filter((x) => x !== id) : c.length < 3 ? c.concat(id) : c));
  }, []);
  useEffect(() => { if (modal && cmp.length < 2) setModal(false); }, [modal, cmp.length]);

  const openDrawer = useCallback((id) => { setOpenId(id); setHash(id); }, []);
  const closeDrawer = useCallback(() => { setOpenId(null); setHash(null); }, []);
  const closeModal = useCallback(() => setModal(false), []);

  const tab = (b, label) => (
    <button type="button" role="tab" data-eqbranch={b} className={branch === b ? "active" : undefined}
      aria-selected={branch === b ? "true" : "false"} onClick={() => setBranch(b)}>{label}</button>
  );
  const seg = (s, label) => (
    <button type="button" data-status={s} className={status === s ? "active" : undefined}
      aria-pressed={status === s ? "true" : "false"} onClick={() => setStatus(s)}>{label}</button>
  );

  const strip = (
    <>
      <span className="item"><b><Bi en="Section" id="Rubrik" /></b> <span className="val"><Bi en="Equipment" id="Alutsista" /></span></span>
      <span className="sep ed" aria-hidden="true"></span>
      <span className="item ed"><b><Bi en="Edition" id="Edisi" /></b> <span className="val"><Bi en="Dec 2026" id="Des 2026" /></span></span>
      <span className="live"><i className="dot" aria-hidden="true"></i> <Bi en="Updated Weekly" id="Diperbarui Mingguan" /></span>
    </>
  );

  return (
    <>
      <a className="skip" href="#eq-grid"><Bi en="Skip to content" id="Langsung ke konten" /></a>
      <Navbar strip={strip} />
      <main className="wrap eq-page">
        <header className="eq-head">
          <span className="eyebrow"><Bi en="Order of Battle · Full Inventory" id="Susunan Tempur · Inventaris Lengkap" /></span>
          <h1><Bi en="Equipment of the Indonesian Armed Forces" id="Alutsista Tentara Nasional Indonesia" /></h1>
          <p className="dek"><Bi
            en="The TNI's full inventory of ships, submarines, armoured vehicles, artillery, missiles, air defence, aircraft, helicopters and drones across the Navy, Army and Air Force — in service, on order and planned. Only small arms (rifles, pistols, machine guns and the like) are excluded. Tap any platform for its spec sheet, or select up to three to compare."
            id="Inventaris lengkap TNI: kapal, kapal selam, kendaraan lapis baja, artileri, rudal, pertahanan udara, pesawat, helikopter, dan drone di TNI AL, AD, dan AU — yang aktif, dipesan, maupun direncanakan. Hanya senjata ringan (senapan, pistol, senapan mesin, dan sejenisnya) yang tidak dicantumkan. Ketuk alutsista untuk melihat spesifikasinya, atau pilih hingga tiga untuk dibandingkan." /></p>
        </header>

        <section className="eq-stats" aria-live="polite">
          <div className="st"><AnimatedNumber id="st-shown" value={list.length} /><span>{t("shown")}</span><small><Bi en="of" id="dari" /> <span id="st-total">{data ? items.length : "—"}</span></small></div>
          <div className="st"><AnimatedNumber id="st-service" value={list.filter((i) => i.status === "service").length} /><span>{t("inService")}</span></div>
          <div className="st st-order"><AnimatedNumber id="st-order" value={list.filter(isOrder).length} /><span>{t("onOrder")}</span></div>
          <div className="st st-planned"><AnimatedNumber id="st-planned" value={list.filter(isPlanned).length} /><span>{t("onPlanned")}</span></div>
          <div className="st st-wide"><span className="st-lbl">{t("byBranch")}</span>
            <div id="st-branches" className="st-branches">
              {BRANCHES.map((b) => (
                <div className="st-b" key={b}><span>{t(b + "Short")}</span><i><b style={{ width: Math.round(bc[b] / bmax * 100) + "%" }}></b></i><em>{bc[b]}</em></div>
              ))}
            </div>
          </div>
        </section>

        <section className="eq-filters" aria-label={lang === "id" ? "Filter" : "Filters"}>
          <div className="tabs eq-tabs" role="tablist">
            {tab("all", t("all"))}{tab("Navy", t("Navy"))}{tab("Army", t("Army"))}{tab("Air Force", t("Air Force"))}
          </div>
          <div className="eq-row">
            <div id="eq-cats" className="pills" role="group" aria-label={lang === "id" ? "Kategori" : "Category"}>
              {data && ["all"].concat(cats).map((c) => (
                <button type="button" key={c} data-cat={c} className={"pill" + (effCat === c ? " active" : "")} aria-pressed={effCat === c ? "true" : "false"}
                  onClick={() => setCat(c)}>{c === "all" ? t("all") : t(c)}</button>
              ))}
            </div>
            <div className="eq-tools">
              <div className="seg" role="group" aria-label="Status">
                {seg("all", t("stAll"))}{seg("service", t("service"))}{seg("order", t("order"))}{seg("planned", t("planned"))}
              </div>
              <label className="search">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input id="eq-q" type="search" autoComplete="off" placeholder={t("searchPh")} aria-label={t("searchPh")}
                  value={qInput} onChange={(e) => setQInput(e.target.value)} />
              </label>
            </div>
          </div>
        </section>

        <div className="section-head eq-sh"><span className="eq-count" id="eq-count">{data ? t("count", { n: list.length }) : ""}</span></div>
        <div id="eq-grid" className="eq-grid">
          {err ? (
            <div className="empty"><strong>Could not load equipment data.</strong><br />{err.message}</div>
          ) : !data ? null : list.length ? (
            list.map((it) => {
              const sel = cmp.indexOf(it.id) !== -1;
              return <EquipmentCard key={it.id} it={it} lang={lang} selected={sel} full={cmp.length >= 3 && !sel} onOpen={openDrawer} onToggleCmp={toggleCmp} />;
            })
          ) : (
            <div className="empty"><strong>{t("none")}</strong><br />{t("noneHint")}</div>
          )}
        </div>
        <p className="eq-note" id="eq-note">{data ? data["note_" + lang] || data.note_en : ""}</p>
      </main>
      <Footer />

      <SpecModal it={openId ? byId(openId) : null} onClose={closeDrawer} selected={cmp.indexOf(openId) !== -1} onToggleCmp={toggleCmp} escape={!modal} />
      <CompareTray items={selected} onRemove={toggleCmp} onClear={() => setCmp([])} onCompare={() => cmp.length >= 2 && setModal(true)} />
      <CompareModal open={modal} onClose={closeModal} selected={selected} byId={byId} lang={lang} />
    </>
  );
}
