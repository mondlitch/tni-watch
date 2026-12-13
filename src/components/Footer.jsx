import { Bi } from "../context/LangContext.jsx";

export default function Footer({ children }) {
  return (
    <footer className="footer">
      <div className="wrap foot-inner">
        <div className="foot-logo">TNI <span>WATCH</span></div>
        {children || (
          <p><Bi en="Independent open-source digest. Not affiliated with TNI or the Ministry of Defence. Photos via Wikimedia Commons; credits in each spec sheet."
            id="Ringkasan sumber terbuka independen. Tidak berafiliasi dengan TNI atau Kementerian Pertahanan. Foto dari Wikimedia Commons; kredit di setiap lembar spesifikasi." /></p>
        )}
      </div>
    </footer>
  );
}
