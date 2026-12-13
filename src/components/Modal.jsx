import { useEffect, useRef } from "react";
import { useBodyClass } from "../lib/usePageMeta.js";

/**
 * Shared reader/drawer shell (.reader): backdrop, close button, Escape to close,
 * focus moves to the close button on open and returns to the opener on close.
 */
export default function Modal({ open, onClose, className = "reader", panelClass, panelTag = "article", labelledBy, closeLabel, children, escape = true }) {
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  useBodyClass("noscroll", open);
  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    closeRef.current && closeRef.current.focus();
    return () => { const f = lastFocus.current; if (f && f.focus && document.contains(f)) f.focus(); };
  }, [open]);
  useEffect(() => {
    if (!open || !escape) return;
    const h = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose, escape]);
  if (!open) return null;
  const Panel = panelTag;
  return (
    <div className={className}>
      <div className="reader-backdrop" onClick={onClose}></div>
      <Panel className={panelClass} role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
        <button ref={closeRef} className="reader-close" aria-label={closeLabel} onClick={onClose}>×</button>
        {children}
      </Panel>
    </div>
  );
}
