import { t, asset } from "../lib/equipmentCore.js";
import { useBodyClass } from "../lib/usePageMeta.js";

/** Sticky tray listing up to 3 selected platforms, with Clear and Compare buttons. */
export default function CompareTray({ items, onRemove, onClear, onCompare }) {
  useBodyClass("has-tray", items.length > 0);
  if (!items.length) return null;
  return (
    <div id="cmp-tray" className="cmp-tray">
      <div className="wrap cmp-inner">
        <ul id="cmp-chips" className="cmp-chips">
          {items.map((it) => (
            <li key={it.id}>{it.image ? <img src={asset(it.image)} alt="" /> : <span className="cmp-noimg" aria-hidden="true">{(it.branch || "").slice(0, 1)}</span>}<span>{it.name}</span>
              <button type="button" data-uncmp={it.id} aria-label={t("remove") + " " + it.name} onClick={() => onRemove(it.id)}>×</button></li>
          ))}
        </ul>
        <div className="cmp-btns">
          <button type="button" id="cmp-clear" className="btn ghost" onClick={onClear}>{t("clear")}</button>
          <button type="button" id="cmp-go" className="btn" disabled={items.length < 2} onClick={onCompare}>
            {items.length < 2 ? t("cmpHint") : t("cmpN", { n: items.length })}
          </button>
        </div>
      </div>
    </div>
  );
}
