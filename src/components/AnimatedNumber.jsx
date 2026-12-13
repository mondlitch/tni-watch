import { useEffect, useRef, useState } from "react";

/** Counts from the previous value to the new one (ease-out cubic, 420 ms), like the vanilla stats bar. */
export default function AnimatedNumber({ value, id }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    const start = from.current, to = value;
    from.current = to;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (start === to || reduce || !window.requestAnimationFrame) { setShown(to); return; }
    let t0 = null, raf = 0;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const p = Math.min(1, (ts - t0) / 420), e = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(start + (to - start) * e));
      if (p < 1) raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [value]);
  return <b id={id} data-v={value}>{shown}</b>;
}
