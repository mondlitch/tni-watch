import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import { useLang, Bi } from "../context/LangContext.jsx";
import { usePageMeta } from "../lib/usePageMeta.js";

const DESC = "About TNI Watch: editorial standards, verification, privacy policy, disclaimer and contact.";

export default function AboutPage() {
  const { isId } = useLang();
  usePageMeta(isId ? "Tentang — TNI Watch" : "About — TNI Watch", DESC);
  const strip = (
    <>
      <span className="item"><b><Bi en="Section" id="Rubrik" /></b> <span className="val"><Bi en="About" id="Tentang" /></span></span>
      <span className="sep ed" aria-hidden="true"></span>
      <span className="item ed"><b><Bi en="Edition" id="Edisi" /></b> <span className="val"><Bi en="Dec 2026" id="Des 2026" /></span></span>
      <span className="live"><i className="dot" aria-hidden="true"></i> <Bi en="Updated Weekly" id="Diperbarui Mingguan" /></span>
    </>
  );
  return (
    <>
      <a className="skip" href="#about"><Bi en="Skip to content" id="Langsung ke konten" /></a>
      <Navbar strip={strip} />
      <main className="wrap about-page" id="about">
        <header className="eq-head">
          <span className="eyebrow"><span className="l-en">About</span><span className="l-id" lang="id">Tentang</span></span>
          <h1><span className="l-en">About TNI Watch</span><span className="l-id" lang="id">Tentang TNI Watch</span></h1>
          <p className="dek l-en">An independent, weekly digest of Indonesian defence and military news, covering the Army (TNI-AD), Navy (TNI-AL), Air Force (TNI-AU) and the Ministry of Defence (Kemhan).</p><p className="dek l-id" lang="id">Ringkasan mingguan independen tentang berita pertahanan dan militer Indonesia, meliputi TNI Angkatan Darat, TNI Angkatan Laut, TNI Angkatan Udara, dan Kementerian Pertahanan (Kemhan).</p>
        </header>
      
        <div className="about-layout">
          <nav className="about-toc" aria-label={isId ? "Di halaman ini" : "On this page"}>
            <a href="#mission"><span className="l-en">About</span><span className="l-id" lang="id">Tentang</span></a>
            <a href="#standards"><span className="l-en">Editorial standards</span><span className="l-id" lang="id">Standar redaksi</span></a>
            <a href="#privacy"><span className="l-en">Privacy</span><span className="l-id" lang="id">Privasi</span></a>
            <a href="#disclaimer"><span className="l-en">Disclaimer &amp; contact</span><span className="l-id" lang="id">Penafian &amp; kontak</span></a>
          </nav>
          <div className="about-body">
            <section id="mission">
              <h2><span className="l-en">What we do</span><span className="l-id" lang="id">Apa yang kami lakukan</span></h2>
              <p className="l-en">TNI Watch gathers reporting from Indonesian and international defence outlets, official TNI and Kemhan channels, and public posts on X. Each item is rewritten into a short, neutral summary in English and Bahasa Indonesia, tagged by branch, and linked back to its original source so you can read the full report.</p><p className="l-id" lang="id">TNI Watch menghimpun liputan dari media pertahanan Indonesia dan internasional, kanal resmi TNI dan Kemhan, serta unggahan publik di X. Setiap berita ditulis ulang menjadi ringkasan singkat dan netral dalam bahasa Inggris dan Bahasa Indonesia, diberi label matra, dan ditautkan ke sumber aslinya agar Anda dapat membaca laporan lengkapnya.</p>
              <p className="l-en">The site also includes an interactive guide to the TNI's full equipment inventory (ships, submarines, armour, artillery, missiles, air defence, aircraft, helicopters and drones; everything except small arms) with spec sheets and side-by-side comparison.</p><p className="l-id" lang="id">Situs ini juga memuat panduan interaktif inventaris lengkap alutsista TNI (kapal, kapal selam, kendaraan lapis baja, artileri, rudal, pertahanan udara, pesawat, helikopter, dan drone; semuanya kecuali senjata ringan) lengkap dengan lembar spesifikasi dan perbandingan berdampingan.</p>
            </section>
            <section id="standards">
              <h2><span className="l-en">Editorial standards &amp; verification</span><span className="l-id" lang="id">Standar redaksi &amp; verifikasi</span></h2>
              <ul className="about-list">
                <li className="l-en"><b>Source first.</b> Every story names and links its original source. Official statements, established outlets and posts on X are labelled so you can judge them yourself.</li><li className="l-id" lang="id"><b>Sumber lebih dulu.</b> Setiap berita menyebut dan menautkan sumber aslinya. Pernyataan resmi, media mapan, dan unggahan di X diberi label agar Anda dapat menilainya sendiri.</li>
                <li className="l-en"><b>Rewritten, not copied.</b> Summaries are written fresh and kept factual. We avoid speculation and mark estimates clearly.</li><li className="l-id" lang="id"><b>Ditulis ulang, bukan disalin.</b> Ringkasan ditulis baru dan tetap faktual. Kami menghindari spekulasi dan menandai perkiraan dengan jelas.</li>
                <li className="l-en"><b>Cross-checked.</b> Claims seen only on social media are checked against a second source where possible. Unconfirmed reports are described as such.</li><li className="l-id" lang="id"><b>Diperiksa silang.</b> Klaim yang hanya muncul di media sosial dicek dengan sumber kedua bila memungkinkan. Laporan yang belum terkonfirmasi disebut demikian.</li>
                <li className="l-en"><b>Images.</b> Source photos are used where available. Otherwise we use a relevant, credited photo, usually from Wikimedia Commons, and label it as a context image.</li><li className="l-id" lang="id"><b>Gambar.</b> Foto dari sumber digunakan bila tersedia. Jika tidak, kami memakai foto relevan berkredit, umumnya dari Wikimedia Commons, dan menandainya sebagai gambar konteks.</li>
                <li className="l-en"><b>Weekly edition, rolling 1-year archive.</b> New stories are added every week. The latest week is shown first and older stories stay available through “Load more” for 12 months, after which they are removed.</li><li className="l-id" lang="id"><b>Edisi mingguan, arsip bergulir 1 tahun.</b> Berita baru ditambahkan setiap minggu. Minggu terbaru tampil lebih dulu dan berita lama tetap tersedia lewat “Muat lainnya” selama 12 bulan, lalu dihapus.</li>
                <li className="l-en"><b>Equipment figures</b> are best public estimates from official, manufacturer and open sources. Fleet numbers change, and specifications are approximate.</li><li className="l-id" lang="id"><b>Angka alutsista</b> adalah perkiraan publik terbaik dari sumber resmi, produsen, dan sumber terbuka. Jumlah armada dapat berubah dan spesifikasi bersifat perkiraan.</li>
              </ul>
            </section>
            <section id="privacy">
              <h2><span className="l-en">Privacy policy</span><span className="l-id" lang="id">Kebijakan privasi</span></h2>
              <ul className="about-list">
                <li className="l-en"><b>No accounts.</b> You never sign up or give us personal data.</li><li className="l-id" lang="id"><b>Tanpa akun.</b> Anda tidak perlu mendaftar atau memberikan data pribadi.</li>
                <li className="l-en"><b>No tracking cookies, analytics or ads.</b></li><li className="l-id" lang="id"><b>Tanpa cookie pelacak, analitik, atau iklan.</b></li>
                <li className="l-en"><b>One local setting.</b> Your language choice (EN or ID) is saved in your browser's localStorage under <code>tni-watch-lang</code>. It never leaves your device, and you can clear it at any time.</li><li className="l-id" lang="id"><b>Satu pengaturan lokal.</b> Pilihan bahasa Anda (EN atau ID) disimpan di localStorage peramban dengan kunci <code>tni-watch-lang</code>. Data ini tidak pernah keluar dari perangkat Anda dan dapat dihapus kapan saja.</li>
                <li className="l-en"><b>Hosting and fonts.</b> The site is served by GitHub Pages and loads fonts from Google Fonts. Those services may log standard request data such as your IP address under their own policies.</li><li className="l-id" lang="id"><b>Hosting dan font.</b> Situs ini dilayani GitHub Pages dan memuat font dari Google Fonts. Layanan tersebut dapat mencatat data permintaan standar seperti alamat IP sesuai kebijakan masing-masing.</li>
                <li className="l-en"><b>External links.</b> Links to news outlets, X and Wikimedia take you to sites with their own privacy practices.</li><li className="l-id" lang="id"><b>Tautan eksternal.</b> Tautan ke media berita, X, dan Wikimedia membawa Anda ke situs dengan kebijakan privasi masing-masing.</li>
              </ul>
            </section>
            <section id="disclaimer">
              <h2><span className="l-en">Disclaimer &amp; contact</span><span className="l-id" lang="id">Penafian &amp; kontak</span></h2>
              <p className="l-en">TNI Watch is an independent, non-commercial project. It is <b>not affiliated with, endorsed by or speaking for</b> the Indonesian National Armed Forces (TNI), the Ministry of Defence (Kemhan) or any government body. Content is for general information only and relies on public reporting, which can change or turn out to be wrong. Trademarks and photos belong to their owners and are credited where used.</p><p className="l-id" lang="id">TNI Watch adalah proyek independen dan nonkomersial. Situs ini <b>tidak berafiliasi dengan, tidak didukung oleh, dan tidak mewakili</b> Tentara Nasional Indonesia (TNI), Kementerian Pertahanan (Kemhan), atau lembaga pemerintah mana pun. Konten bersifat informasi umum dan bergantung pada pemberitaan publik yang dapat berubah atau ternyata keliru. Merek dagang dan foto adalah milik pemiliknya dan dicantumkan kreditnya.</p>
              <p className="l-en">Spotted an error, a missing credit or an outdated figure? Please open an issue on the project's GitHub repository.</p><p className="l-id" lang="id">Menemukan kesalahan, kredit yang terlewat, atau angka yang usang? Silakan buka issue di repositori GitHub proyek ini.</p>
              <p><a className="btn" href="https://github.com/mondlitch/tni-watch/issues" target="_blank" rel="noopener noreferrer"><span className="l-en">Report a correction on GitHub</span><span className="l-id" lang="id">Laporkan koreksi di GitHub</span> ↗</a> <a className="btn ghost" href="https://github.com/mondlitch/tni-watch" target="_blank" rel="noopener noreferrer">github.com/mondlitch/tni-watch</a></p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
