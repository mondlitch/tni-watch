import { useEffect, useLayoutEffect, useRef } from "react";
import Modal from "./Modal.jsx";
import Pic from "./Pic.jsx";
import StatusBadges from "./StatusBadges.jsx";
import { Bi } from "../context/LangContext.jsx";
import { t, tr, val, specLabel, SPEC_ORDER } from "../lib/equipmentCore.js";
import { createCompareEngine } from "../lib/compareEngine.js";

/**
 * Compare modal: the top-down canvas Compare view (planes / helicopters / tanks / armoured vehicles /
 * artillery, with COMPARISON OVERVIEW footer) rendered by the ported engine into #df-wrap, plus the
 * side-by-side spec table rendered by React.
 */
export default function CompareModal({ open, onClose, selected, byId, lang }) {
  const engineState = useRef({ cmp: [] });
  const engine = useRef(null);
  const byIdRef = useRef(byId);
  byIdRef.current = byId;

  // one engine per page mount
  useEffect(() => {
    engine.current = createCompareEngine({ state: engineState.current, byId: (id) => byIdRef.current(id) });
    return () => { engine.current && engine.current.dispose(); engine.current = null; };
  }, []);

  const ids = selected.map((it) => it.id).join("|");
  // (re)render the canvas view after React commits the modal markup
  useLayoutEffect(() => {
    const e = engine.current;
    if (!e) return;
    if (!open || selected.length < 2) { e.stop(); return; }
    engineState.current.cmp = selected.map((it) => it.id);
    e.render();
  }, [open, ids, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { engine.current && engine.current.stop(); }, []);

  // delegate clicks on the engine's own controls (Engage / Pause / Swap / Next spec / pairs / callouts)
  useEffect(() => {
    if (!open) return;
    const h = (ev) => { if (engine.current) engine.current.handleClick(ev.target); };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, [open]);

  const keys = SPEC_ORDER.filter((k) => selected.some((it) => it.specs && it.specs[k]));
  const row = (label, fn, cls) => (
    <tr key={label} className={cls}><th scope="row">{label}</th>{selected.map((it) => <td key={it.id}>{fn(it)}</td>)}</tr>
  );
  return (
    <Modal open={open} onClose={onClose} className="reader cmp-modal" panelClass="cmp-panel" panelTag="section" labelledBy="cmp-title" closeLabel={t("close")}>
        <span className="eyebrow"><Bi en="Compare" id="Bandingkan" /></span>
        <h2 id="cmp-title">{t("cmpTitle")}</h2>
        {/* children of #df-wrap are owned by the canvas engine, never by React */}
        <div id="df-wrap" className="df-wrap" hidden></div>
        <div className="cmp-scroll">
          <table id="cmp-table" className="cmp-table">
            <thead>
              <tr><th></th>{selected.map((it) => (
                <th scope="col" key={it.id}>
                  <Pic src={it.image} alt={it.name} cls="pic-cmp" branch={it.branch} eager />
                  <span className="eyebrow">{t(it.branch)}</span><strong>{it.name}</strong>
                </th>
              ))}</tr>
            </thead>
            <tbody>
              {row(t("category"), (it) => t(it.category))}
              {row(t("status"), (it) => <StatusBadges it={it} />)}
              {row(t("fleet"), (it) => tr(it, "count"))}
              {row(t("role"), (it) => tr(it, "role"))}
              {row(t("origin"), (it) => tr(it, "origin"))}
              {row(t("maker"), (it) => it.manufacturer)}
              {keys.map((k) => row(specLabel(k), (it) => (it.specs && it.specs[k] ? val(it.specs[k]) : <span className="muted">—</span>), "spec"))}
            </tbody>
          </table>
        </div>
    </Modal>
  );
}
