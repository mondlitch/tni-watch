import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { LangProvider } from "./context/LangContext.jsx";
import NewsPage from "./pages/NewsPage.jsx";
import EquipmentPage from "./pages/EquipmentPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";

/** Old bookmarked paths (/equipment.html, /about.html, /index.html) -> clean routes, keeping ?query and #hash. */
function Legacy({ to }) {
  const loc = useLocation();
  return <Navigate replace to={{ pathname: to, search: loc.search, hash: loc.hash }} />;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || undefined}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<NewsPage />} />
          <Route path="/equipment" element={<EquipmentPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/index.html" element={<Legacy to="/" />} />
          <Route path="/equipment.html" element={<Legacy to="/equipment" />} />
          <Route path="/about.html" element={<Legacy to="/about" />} />
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </BrowserRouter>
    </LangProvider>
  );
}
