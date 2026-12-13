import { memo } from "react";
import Pic from "./Pic.jsx";
import StatusBadges from "./StatusBadges.jsx";
import { t, tr, val, specLabel } from "../lib/equipmentCore.js";

function EquipmentCard({ it, selected, full, onOpen, onToggleCmp }) {
  return (
    <article className={"eq-card" + (selected ? " selected" : "")}>
      <button className="eq-media" aria-label={t("viewSpecs") + ": " + it.name} onClick={() => onOpen(it.id)}>
        <Pic src={it.image} alt={it.imageAlt || it.name} cls="pic-eq" branch={it.branch} />
        <span className="eq-badges"><StatusBadges it={it} /></span>
      </button>
      <div className="eq-body">
        <span className="eyebrow">{t(it.branch)} · {t(it.category)}</span>
        <h3><button className="hl-link" onClick={() => onOpen(it.id)}>{it.name}</button></h3>
        <p className="eq-cls">{[it.cls, tr(it, "role")].filter(Boolean).join(" · ")}</p>
        <dl className="eq-facts">
          <div><dt>{t("fleet")}</dt><dd>{tr(it, "count")}</dd></div>
          {tr(it, "origin") && <div><dt>{t("origin")}</dt><dd>{tr(it, "origin")}</dd></div>}
        </dl>
        <ul className="eq-chips">
          {(it.key || []).filter((k) => it.specs && it.specs[k]).map((k) => (
            <li key={k}><span>{specLabel(k)}</span>{val(it.specs[k])}</li>
          ))}
        </ul>
        <div className="eq-actions">
          <button className="btn" onClick={() => onOpen(it.id)}>{t("viewSpecs")}</button>
          <button className="btn ghost eq-cmp-btn" data-cmp={it.id} aria-pressed={selected ? "true" : "false"}
            disabled={full} title={full ? t("cmpMax") : undefined} onClick={(e) => { e.preventDefault(); onToggleCmp(it.id); }}>
            <span className="box" aria-hidden="true"></span>{selected ? t("added") : t("compare")}
          </button>
        </div>
      </div>
    </article>
  );
}
// re-render when language changes too (lang passed as prop by the page)
export default memo(EquipmentCard);
