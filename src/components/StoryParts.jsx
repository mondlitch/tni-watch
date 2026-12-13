import Pic from "./Pic.jsx";
import { isX } from "../lib/newsCore.js";

export const EXT = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;

export function StoryPic({ s, cls, eager, tx }) {
  return <Pic src={s.image} alt={s.imageAlt || tx.hl(s)} cls={cls} branch={s.branch} highPriority={eager} tag={tx.label(s.branch)}
    caption={s.imageCredit ? <figcaption>{tx.t("photo")}: {s.imageCredit}</figcaption> : null} />;
}
export function MetaLine({ s, tx }) {
  return (
    <div className="meta">
      {isX(s) ? <span className="badge x">{tx.t("xDispatch")}</span> : <span className="badge outlet">{tx.t("outlet")}</span>}
      <span className="src">{s.source}</span>
      <time className="t" dateTime={s.sortKey}>{tx.fmtDate(s.published)}</time>
    </div>
  );
}
