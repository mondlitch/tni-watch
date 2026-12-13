import Modal from "./Modal.jsx";
import { StoryPic, MetaLine, EXT } from "./StoryParts.jsx";
import { isX, safeUrl, firstSentence } from "../lib/newsCore.js";

/** "Read brief" drawer for a story. */
export default function StoryReader({ s, tx, onClose }) {
  const t = tx.t;
  return (
    <Modal open={!!s} onClose={onClose} panelClass="reader-panel" labelledBy="reader-title" closeLabel={t("close")}>
      {s && (
        <div id="reader-body">
          <StoryPic s={s} cls="pic-reader" tx={tx} />
          <span className="eyebrow">{tx.label(s.branch)}</span>
          <h2 id="reader-title">{tx.hl(s)}</h2>
          <MetaLine s={s} tx={tx} />
          <div className="body">{tx.sm(s)}</div>
          {s.url && <><div className="orig">
            <b>{isX(s) ? t("origPost") : t("origHeadline")} · {s.source}</b>
            <a href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer">{tx.origText(s)}</a>
          </div>
          <a className="btn" href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer">{t("readOriginal")} {EXT}</a></>}
          <p className="muted small" style={{ marginTop: 22 }}>{t("note", { src: s.source, t: firstSentence(tx.sm(s)) })}</p>
        </div>
      )}
    </Modal>
  );
}
