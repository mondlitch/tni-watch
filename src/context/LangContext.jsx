import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import { setCoreLang } from "../lib/equipmentCore.js";

// Same key as the vanilla site, so a visitor's EN | ID choice carries over.
export const LANG_KEY = "tni-watch-lang";

function initialLang() {
  let l = "en";
  try { const s = window.localStorage.getItem(LANG_KEY); if (s === "en" || s === "id") l = s; } catch (e) {}
  const qp = /[?&]lang=(en|id)\b/.exec(window.location.search || "");
  if (qp) l = qp[1];
  return l;
}

const LangContext = createContext({ lang: "en", setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);
  setCoreLang(lang); // keep the framework-free helpers / canvas engine in step before children render

  useLayoutEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback((l) => {
    if (l !== "en" && l !== "id") return;
    try { window.localStorage.setItem(LANG_KEY, l); } catch (e) {}
    setLangState(l);
  }, []);

  const value = useMemo(() => ({ lang, setLang, isId: lang === "id" }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() { return useContext(LangContext); }

/** Bilingual inline text: renders both spans; CSS (html[lang]) shows the active one, exactly like the vanilla site. */
export function Bi({ en, id }) {
  return <><span className="l-en">{en}</span><span className="l-id" lang="id">{id}</span></>;
}
