import Modal from "./Modal.jsx";
import Pic from "./Pic.jsx";
import StatusBadges from "./StatusBadges.jsx";
import { t, tr, val, specLabel, lang, SPEC_ORDER } from "../lib/equipmentCore.js";

/** "View specs" drawer: photo + credit, status, key facts, technical specs, bilingual overview, source link. */
export default function SpecModal({ it, onClose, selected, onToggleCmp, escape }) {
  const open = !!it;
  const other = lang() === "id" ? "en" : "id";
  return (
    <Modal open={open} onClose={onClose} panelClass="reader-panel eq-drawer" labelledBy="eq-drawer-title" closeLabel={t("close")} escape={escape}>
      {it && (
        <div id="eq-drawer-body">
          <Pic src={it.image} alt={it.imageAlt || it.name} cls="pic-reader" branch={it.branch} eager tag={t(it.branch)}
            caption={it.imageCredit ? <figcaption>{it.imageSource ? <a href={it.imageSource} target="_blank" rel="noopener noreferrer">{t("photo")}: {it.imageCredit}</a> : <>{t("photo")}: {it.imageCredit}</>}</figcaption> : null} />
          {it.context && <p className="eq-ctx">{t("contextPhoto")}</p>}
          <span className="eyebrow">{t(it.branch)} · {t(it.category)}</span>
          <h2 id="eq-drawer-title">{it.name}</h2>
          <p className="eq-cls">{it.cls}</p>
          <div className="eq-badges inline"><StatusBadges it={it} /></div>
          <dl className="eq-kv">
            <div><dt>{t("fleet")}</dt><dd>{tr(it, "count")}</dd></div>
            {it.units && <div><dt>{t("units")}</dt><dd>{it.units}</dd></div>}
            <div><dt>{t("role")}</dt><dd>{tr(it, "role")}</dd></div>
            <div><dt>{t("origin")}</dt><dd>{tr(it, "origin")}</dd></div>
            {it.manufacturer && <div><dt>{t("maker")}</dt><dd>{it.manufacturer}</dd></div>}
          </dl>
          <h3 className="eq-h3">{t("specs")}</h3>
          <dl className="spec-grid">
            {SPEC_ORDER.filter((k) => it.specs && it.specs[k]).map((k) => (
              <div key={k} className={/^(armament|aircraft|radar|defence|stealth)$/.test(k) ? "wide" : undefined}>
                <dt>{specLabel(k)}</dt><dd>{val(it.specs[k])}</dd>
              </div>
            ))}
          </dl>
          <h3 className="eq-h3">{t("overview")}</h3>
          <p className="eq-overview">{it["summary_" + lang()] || it.summary_en}</p>
          {it["summary_" + other] && <details className="eq-other" lang={other}><summary>{t("otherLang")}</summary><p>{it["summary_" + other]}</p></details>}
          {it.ref && <p className="eq-src"><a href={it.ref} target="_blank" rel="noopener noreferrer">{t("source")} ↗</a></p>}
          <div className="eq-actions">
            <button className="btn ghost eq-cmp-btn" data-cmp={it.id} aria-pressed={selected ? "true" : "false"} onClick={(e) => { e.preventDefault(); onToggleCmp(it.id); }}>
              <span className="box" aria-hidden="true"></span>{selected ? t("added") : t("compare")}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
