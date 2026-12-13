import { NavLink, Link } from "react-router-dom";
import { useLang, Bi } from "../context/LangContext.jsx";

/**
 * TNI Watch edition strip + masthead: flag bar, logo, page navigation (News / Equipment / About),
 * EN | ID toggle and tagline. 'strip' is the page-specific edition strip content.
 */
export default function Navbar({ strip, logoAsH1 = false, branchesId = "· AD · AL · AU" }) {
  const { lang, setLang } = useLang();
  const Logo = logoAsH1 ? "h1" : "div";
  const navCls = ({ isActive }) => (isActive ? "active" : undefined);
  return (
    <>
      {strip && <div className="edition-strip"><div className="wrap strip-inner">{strip}</div></div>}
      <header className="masthead">
        <div className="wrap mast-inner">
          <div className="flagbar" aria-hidden="true"><span></span><span></span></div>
          <div className="mast-text mast-grid">
            <Logo className="logo"><Link to="/">TNI <span>WATCH</span></Link></Logo>
            <nav className="pages" aria-label={lang === "id" ? "Bagian situs" : "Site sections"}>
              <NavLink to="/" end className={navCls}><Bi en="News" id="Berita" /></NavLink>
              <NavLink to="/equipment" className={navCls}><Bi en="Equipment" id="Alutsista" /></NavLink>
              <NavLink to="/about" className={navCls}><Bi en="About" id="Tentang" /></NavLink>
            </nav>
            <div className="lang" id="lang-toggle" role="group" aria-label={lang === "id" ? "Bahasa" : "Language"}>
              {["en", "id"].map((l) => (
                <button key={l} type="button" data-lang={l} className={lang === l ? "active" : undefined}
                  aria-pressed={lang === l ? "true" : "false"} lang={l} title={l === "en" ? "English" : "Bahasa Indonesia"}
                  onClick={() => setLang(l)}>{l.toUpperCase()}</button>
              ))}
            </div>
            <p className="tagline">
              <Bi en="Indonesian Defence & Military Watch" id="Pantauan Pertahanan & Militer Indonesia" />{" "}
              <span className="branches"><Bi en="· Army · Navy · Air Force" id={branchesId} /></span>
            </p>
          </div>
        </div>
      </header>
    </>
  );
}
