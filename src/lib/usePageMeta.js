import { useEffect } from "react";

/** Sets document.title and the meta description for the current page. */
export function usePageMeta(title, description) {
  useEffect(() => { if (title) document.title = title; }, [title]);
  useEffect(() => {
    if (!description) return;
    let m = document.querySelector('meta[name="description"]');
    if (!m) { m = document.createElement("meta"); m.setAttribute("name", "description"); document.head.appendChild(m); }
    m.setAttribute("content", description);
  }, [description]);
}

// reference-counted so two overlays (e.g. spec drawer + compare modal) can share "noscroll"
const counts = {};
/** Toggle a class on <body> while mounted / while 'on' is true. */
export function useBodyClass(cls, on) {
  useEffect(() => {
    if (!on) return;
    counts[cls] = (counts[cls] || 0) + 1;
    document.body.classList.add(cls);
    return () => {
      counts[cls] = Math.max(0, (counts[cls] || 1) - 1);
      if (!counts[cls]) document.body.classList.remove(cls);
    };
  }, [cls, on]);
}
