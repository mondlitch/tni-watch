(function () {
  "use strict";

  /* ---------- i18n ---------- */
  var I18N = {
    en: {
      skip: "Skip to stories",
      edition: "Edition", coverage: "Coverage", stories: "stories", weekN: "{n} this week",
      liveLg: "Auto-Updated Weekly", liveSh: "Updated Weekly",
      tagline: "Indonesian Defence & Military Watch", branches: "· Army · Navy · Air Force",
      langLabel: "Language", filters: "Filters", sourceType: "Source type",
      tabAll: "All", tabArmy: "Army", tabNavy: "Navy", tabAir: "Air Force", tabJoint: "Joint",
      typeAll: "All", typeOutletLg: "News Outlets", typeOutletSh: "Outlets", typeXLg: "X Dispatches", typeXSh: "X Posts",
      searchPh: "Search stories…", searchAria: "Search stories",
      "branch.Army": "Army · TNI-AD", "branch.Navy": "Navy · TNI-AL", "branch.Air Force": "Air Force · TNI-AU", "branch.Joint": "Joint · Kemhan",
      latest: "Latest Reports", allReports: "All Reports", searchTitle: "Search: “{q}”",
      suffixX: " · X Dispatches", suffixOutlet: " · News Outlets",
      archive: "Earlier archive", noWeek: "No stories this week — showing earlier archive",
      countWeek: "{w} this week · {o} in archive", showing: "Showing {x} of {y} stories",
      showingMatch: "Showing {x} of {y} matching stories",
      loadMore: "Load more stories ({n} older)", loadMoreSearch: "Load more results ({n} more)",
      emptyTitle: "No stories match these filters.", emptyHint: "Try another branch, source type or search term.",
      breakdown: "Edition Breakdown", wire: "Latest X Dispatches", noWire: "No X dispatches in this edition.",
      thisWeek: "{n} this week", inArchive: "{n} in archive", outletReports: "{n} outlet reports", xDispatches: "{n} X dispatches",
      readBrief: "Read brief", viewX: "View post on X", original: "Original source",
      leadStory: "Lead Story", outlet: "Outlet", xDispatch: "𝕏 Dispatch",
      origHeadline: "Original headline", origPost: "Original post", readOriginal: "Read the verified original",
      note: "TNI Watch summary rewritten from {src}. Key takeaway: {t}",
      photo: "Photo", close: "Close",
      footer: "Independent digest of public Indonesian defence reporting. Every story links to its original source. Edition {u} · Refreshed weekly · Not affiliated with TNI or Kemhan.",
      notStated: "(time not stated)", loadErr: "Could not load this edition.",
      title: "TNI Watch — Indonesian Defence & Military News"
    },
    id: {
      skip: "Lanjut ke berita",
      edition: "Edisi", coverage: "Periode", stories: "berita", weekN: "{n} minggu ini",
      liveLg: "Diperbarui Otomatis Mingguan", liveSh: "Diperbarui Mingguan",
      tagline: "Pantauan Pertahanan & Militer Indonesia", branches: "· TNI-AD · TNI-AL · TNI-AU",
      langLabel: "Bahasa", filters: "Filter", sourceType: "Jenis sumber",
      tabAll: "Semua", tabArmy: "AD", tabNavy: "AL", tabAir: "AU", tabJoint: "Gabungan",
      typeAll: "Semua", typeOutletLg: "Media", typeOutletSh: "Media", typeXLg: "Kiriman X", typeXSh: "X",
      searchPh: "Cari berita…", searchAria: "Cari berita",
      "branch.Army": "Angkatan Darat · TNI-AD", "branch.Navy": "Angkatan Laut · TNI-AL", "branch.Air Force": "Angkatan Udara · TNI-AU", "branch.Joint": "Gabungan · Kemhan",
      latest: "Laporan Terbaru", allReports: "Semua Laporan", searchTitle: "Pencarian: “{q}”",
      suffixX: " · Kiriman X", suffixOutlet: " · Media",
      archive: "Arsip sebelumnya", noWeek: "Tidak ada berita minggu ini — menampilkan arsip sebelumnya",
      countWeek: "{w} minggu ini · {o} di arsip", showing: "Menampilkan {x} dari {y} berita",
      showingMatch: "Menampilkan {x} dari {y} berita yang cocok",
      loadMore: "Muat berita lainnya ({n} lama)", loadMoreSearch: "Muat hasil lainnya ({n} lagi)",
      emptyTitle: "Tidak ada berita yang cocok dengan filter ini.", emptyHint: "Coba matra, jenis sumber, atau kata kunci lain.",
      breakdown: "Ringkasan Edisi", wire: "Kiriman X Terbaru", noWire: "Tidak ada kiriman X pada edisi ini.",
      thisWeek: "{n} minggu ini", inArchive: "{n} di arsip", outletReports: "{n} laporan media", xDispatches: "{n} kiriman X",
      readBrief: "Baca ringkasan", viewX: "Lihat kiriman di X", original: "Sumber asli",
      leadStory: "Berita Utama", outlet: "Media", xDispatch: "Kiriman 𝕏",
      origHeadline: "Judul asli", origPost: "Kiriman asli", readOriginal: "Baca sumber asli terverifikasi",
      note: "Ringkasan TNI Watch, ditulis ulang dari {src}. Intisari: {t}",
      photo: "Foto", close: "Tutup",
      footer: "Rangkuman independen dari pemberitaan publik tentang pertahanan Indonesia. Setiap berita menautkan ke sumber aslinya. Edisi {u} · Diperbarui mingguan · Tidak berafiliasi dengan TNI maupun Kemhan.",
      notStated: "(jam tidak disebutkan)", loadErr: "Edisi ini tidak dapat dimuat.",
      title: "TNI Watch — Berita Pertahanan & Militer Indonesia"
    }
  };
  var MONTH_ID = { Jan: "Jan", Feb: "Feb", Mar: "Mar", Apr: "Apr", May: "Mei", Jun: "Jun", Jul: "Jul", Aug: "Agu", Sep: "Sep", Oct: "Okt", Nov: "Nov", Dec: "Des" };
  var LANG_KEY = "tni-watch-lang";
  var lang = "en";
  try { var saved = window.localStorage.getItem(LANG_KEY); if (saved === "id" || saved === "en") lang = saved; } catch (e) {}
  var qp = /[?&]lang=(en|id)\b/.exec(window.location.search || "");
  if (qp) lang = qp[1];

  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function isId() { return lang === "id"; }
  // story text with graceful fallback to English
  function hl(s) { return (isId() && s.headline_id) ? s.headline_id : s.headline; }
  function sm(s) { return (isId() && s.summary_id) ? s.summary_id : s.summary; }
  function fmtDate(str) {
    str = String(str == null ? "" : str);
    if (!isId()) return str;
    return str.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, function (m) { return MONTH_ID[m]; })
      .replace("(time not stated)", t("notStated"));
  }
  function origText(s) {
    var o = String(s.original || "");
    if (isId()) o = o.replace(/^Post by /, "Kiriman dari ");
    return fmtDate(o);
  }

  var BRANCH_ORDER = ["Army", "Navy", "Air Force", "Joint"];
  var state = { branch: "all", type: "all", q: "", extra: 0 };
  var BATCH = 12;          // older stories revealed per "Load more" click
  var SEARCH_BATCH = 15;   // search results shown per page
  var WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  var weekCut = 0;         // stories at/after this time are "this week"
  var edition = null;
  var stories = [];
  var openId = null;

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || "")) ? String(u) : "#";
  }
  function highlight(text) {
    var safe = esc(text);
    var q = state.q.trim();
    if (!q) return safe;
    var re = new RegExp("(" + esc(q).replace(/[.*+?^$()|[\]\\{}]/g, "\\$&") + ")", "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }
  function label(b) { return t("branch." + b) === "branch." + b ? b : t("branch." + b); }
  function isX(s) { return s.sourceType === "X"; }
  function firstSentence(x) {
    var m = String(x).match(/^.*?[.!?](?=\s|$)/);
    return m ? m[0] : x;
  }

  var EXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  function pic(s, cls, eager, tag) {
    var ok = s.image ? "" : " pic-fallback";
    return '<figure class="pic ' + cls + ok + '" data-branch="' + esc(s.branch) + '">' +
      (s.image ? '<img src="' + esc(s.image) + '" alt="' + esc(s.imageAlt || hl(s)) + '"' +
        (eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>' : "") +
      '<span class="pic-tag">' + esc(tag || label(s.branch)) + '</span>' +
      '<span class="pic-plate" aria-hidden="true">' + esc(s.branch) + '</span>' +
      (s.imageCredit ? '<figcaption>' + esc(t("photo")) + ': ' + esc(s.imageCredit) + '</figcaption>' : "") +
      '</figure>';
  }

  function sourceBadge(s) {
    return isX(s)
      ? '<span class="badge x">' + esc(t("xDispatch")) + '</span>'
      : '<span class="badge outlet">' + esc(t("outlet")) + '</span>';
  }
  function metaLine(s) {
    return '<div class="meta">' + sourceBadge(s) +
      '<span class="src">' + esc(s.source) + '</span>' +
      '<time class="t" datetime="' + esc(s.sortKey) + '">' + esc(fmtDate(s.published)) + '</time></div>';
  }
  function actions(s) {
    return '<div class="actions">' +
      '<button class="btn" data-open="' + esc(s.id) + '">' + esc(t("readBrief")) + '</button>' +
      '<a class="btn ghost" href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">' +
      esc(isX(s) ? t("viewX") : t("original")) + ' ' + EXT + '</a></div>';
  }

  function isWeek(s) { return Date.parse(s.sortKey) >= weekCut; }

  function matches(s) {
    if (state.branch !== "all" && s.branch !== state.branch) return false;
    if (state.type !== "all" && s.sourceType !== state.type) return false;
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    // search both languages regardless of the one currently displayed
    return [s.headline, s.summary, s.headline_id, s.summary_id, s.source, s.original, s.branch,
      I18N.en["branch." + s.branch], I18N.id["branch." + s.branch]]
      .join(" ").toLowerCase().indexOf(q) !== -1;
  }

  function renderHero(showHero) {
    var hero = $("hero");
    var weekStories = stories.filter(isWeek);
    var leads = weekStories.filter(function (s) { return s.lead; });
    if (!showHero || !weekStories.length) { hero.hidden = true; hero.innerHTML = ""; return []; }
    var main = leads[0] || weekStories[0];
    var side = leads.filter(function (s) { return s !== main; }).slice(0, 4);
    if (side.length < 4) {
      weekStories.forEach(function (s) {
        if (side.length < 4 && s !== main && side.indexOf(s) === -1) side.push(s);
      });
    }
    hero.hidden = false;
    hero.innerHTML =
      '<article class="lead-main">' +
        pic(main, 'pic-hero', true) +
        '<span class="eyebrow">' + esc(t("leadStory")) + ' · ' + esc(label(main.branch)) + '</span>' +
        '<h2><button class="hl-link" data-open="' + esc(main.id) + '">' + esc(hl(main)) + '</button></h2>' +
        '<p class="dek">' + esc(sm(main)) + '</p>' + metaLine(main) + actions(main) +
      '</article>' +
      '<div class="lead-side">' + side.map(function (s) {
        return '<article class="mini">' + pic(s, 'pic-thumb') + '<div><span class="eyebrow">' + esc(label(s.branch)) + '</span>' +
          '<h3><button class="hl-link" data-open="' + esc(s.id) + '">' + esc(hl(s)) + '</button></h3>' +
          metaLine(s) + '</div></article>';
      }).join("") + '</div>';
    return [main].concat(side);
  }

  function card(s) {
    return '<article class="card' + (isX(s) ? " is-x" : "") + '">' + pic(s, 'pic-card') + '<div>' +
      '<span class="eyebrow">' + esc(label(s.branch)) + '</span>' +
      '<h3><button class="hl-link" data-open="' + esc(s.id) + '">' + highlight(hl(s)) + '</button></h3>' +
      '<p>' + highlight(sm(s)) + '</p>' + metaLine(s) + actions(s) + '</div></article>';
  }

  function renderFeed() {
    var filtered = stories.filter(matches);
    var searching = !!state.q.trim();
    var showHero = state.branch === "all" && state.type === "all" && !searching;
    var inHero = renderHero(showHero);

    var title = searching ? t("searchTitle", { q: state.q.trim() })
      : state.branch === "all" ? (showHero ? t("latest") : t("allReports")) : label(state.branch);
    if (state.type === "X") title += t("suffixX");
    if (state.type === "Outlet") title += t("suffixOutlet");
    $("feed-title").textContent = title;

    var weekAll = filtered.filter(isWeek);
    var older = filtered.filter(function (s) { return !isWeek(s); });
    var html = "", remaining = 0, btnLabel = "", countText = "";

    if (searching) {
      var shownN = Math.min(filtered.length, SEARCH_BATCH + state.extra);
      html = filtered.slice(0, shownN).map(card).join("");
      remaining = filtered.length - shownN;
      countText = t("showingMatch", { x: shownN, y: filtered.length });
      btnLabel = t("loadMoreSearch", { n: remaining });
    } else {
      var weekList = showHero ? weekAll.filter(function (s) { return inHero.indexOf(s) === -1; }) : weekAll;
      var noWeek = weekAll.length === 0 && older.length > 0;
      var olderShown = Math.min(older.length, (noWeek ? BATCH : 0) + state.extra);
      remaining = older.length - olderShown;
      if (noWeek) html += '<div class="archive-note">' + esc(t("noWeek")) + '</div>';
      html += weekList.map(card).join("");
      if (olderShown > 0) {
        if (weekAll.length > 0) html += '<div class="archive-divider" role="separator"><span>' + esc(t("archive")) + '</span></div>';
        html += older.slice(0, olderShown).map(card).join("");
      }
      countText = t("countWeek", { w: weekAll.length, o: older.length });
      if (olderShown > 0) countText = t("showing", { x: weekAll.length + olderShown, y: filtered.length });
      btnLabel = t("loadMore", { n: remaining });
    }
    $("feed-count").textContent = countText;

    $("feed").innerHTML = html ||
      '<div class="empty"><strong>' + esc(t("emptyTitle")) + '</strong><br>' + esc(t("emptyHint")) + '</div>';
    $("more").hidden = remaining <= 0;
    $("more-btn").textContent = btnLabel;
  }

  function renderSidebar() {
    var total = stories.length;
    var max = 0, counts = {};
    BRANCH_ORDER.forEach(function (b) {
      counts[b] = stories.filter(function (s) { return s.branch === b; }).length;
      if (counts[b] > max) max = counts[b];
    });
    var outlets = stories.filter(function (s) { return !isX(s); }).length;
    var wk = stories.filter(isWeek).length;
    $("breakdown").innerHTML = BRANCH_ORDER.map(function (b) {
      var pct = max ? Math.round(counts[b] / max * 100) : 0;
      return '<button class="bd-row" data-branch-jump="' + esc(b) + '"><div class="bd-top"><span>' + esc(label(b)) +
        '</span><span>' + counts[b] + '</span></div><div class="bar"><i style="width:' + pct + '%"></i></div></button>';
    }).join("") +
      '<div class="bd-total"><span>' + esc(t("thisWeek", { n: wk })) + '</span><span>' + esc(t("inArchive", { n: total - wk })) + '</span></div>' +
      '<div class="bd-total bd-sub"><span>' + esc(t("outletReports", { n: outlets })) + '</span><span>' + esc(t("xDispatches", { n: total - outlets })) + '</span></div>';

    var xs = stories.filter(isX).slice(0, 6);
    $("wire").innerHTML = xs.length ? xs.map(function (s) {
      return '<li><div class="w-head"><span class="w-handle">' + esc(s.source.replace(/\s*\(X\)\s*$/, "")) +
        '</span><time datetime="' + esc(s.sortKey) + '">' + esc(fmtDate(s.published)) + '</time></div>' +
        '<button class="hl-link" data-open="' + esc(s.id) + '">' + esc(hl(s)) + '</button></li>';
    }).join("") : '<li class="muted small">' + esc(t("noWire")) + '</li>';
  }

  // Reader drawer
  var lastFocus = null;
  function renderReader() {
    var s = stories.filter(function (x) { return x.id === openId; })[0];
    if (!s) return;
    $("reader-body").innerHTML = pic(s, 'pic-reader') +
      '<span class="eyebrow">' + esc(label(s.branch)) + '</span>' +
      '<h2 id="reader-title">' + esc(hl(s)) + '</h2>' + metaLine(s) +
      '<div class="body">' + esc(sm(s)) + '</div>' +
      '<div class="orig"><b>' + esc(isX(s) ? t("origPost") : t("origHeadline")) + ' · ' + esc(s.source) + '</b>' +
      '<a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(origText(s)) + '</a></div>' +
      '<a class="btn" href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(t("readOriginal")) + ' ' + EXT + '</a>' +
      '<p class="muted small" style="margin-top:22px">' + esc(t("note", { src: s.source, t: firstSentence(sm(s)) })) + '</p>';
  }
  function openReader(id) {
    if (!stories.some(function (x) { return x.id === id; })) return;
    lastFocus = document.activeElement;
    openId = id;
    renderReader();
    $("reader").hidden = false;
    document.body.classList.add("noscroll");
    document.querySelector(".reader-close").focus();
    if (history.replaceState) history.replaceState(null, "", "#" + encodeURIComponent(id));
  }
  function closeReader() {
    if ($("reader").hidden) return;
    $("reader").hidden = true;
    openId = null;
    document.body.classList.remove("noscroll");
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // Static (HTML) text
  function applyStatic() {
    document.documentElement.lang = lang;
    document.title = t("title");
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-attr]"), function (el) {
      el.getAttribute("data-i18n-attr").split(",").forEach(function (pair) {
        var p = pair.split(":");
        el.setAttribute(p[0], t(p[1]));
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll("#lang-toggle button"), function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (edition) {
      $("ed-updated").textContent = fmtDate(edition.updated) || "—";
      $("ed-window").textContent = fmtDate(edition.window) || "—";
      $("ed-week").textContent = " · " + t("weekN", { n: stories.filter(isWeek).length });
      $("foot-text").textContent = t("footer", { u: fmtDate(edition.updated) });
    } else {
      $("foot-text").textContent = t("footer", { u: "" });
    }
  }
  function renderAll() {
    applyStatic();
    if (!edition) return;
    renderSidebar();
    renderFeed();
    if (openId) renderReader();
  }
  function setLang(l) {
    if (l !== "en" && l !== "id") return;
    lang = l;
    try { window.localStorage.setItem(LANG_KEY, l); } catch (e) {}
    renderAll();
  }

  function setBranch(b) {
    state.branch = b;
    state.extra = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#branch-tabs button"), function (btn) {
      var on = btn.getAttribute("data-branch") === b;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderFeed();
  }
  function setType(ty) {
    state.type = ty;
    state.extra = 0;
    Array.prototype.forEach.call(document.querySelectorAll("#type-seg button"), function (btn) {
      var on = btn.getAttribute("data-type") === ty;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderFeed();
  }

  function bind() {
    $("branch-tabs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-branch]");
      if (b) setBranch(b.getAttribute("data-branch"));
    });
    $("type-seg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-type]");
      if (b) setType(b.getAttribute("data-type"));
    });
    $("lang-toggle").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lang]");
      if (b) setLang(b.getAttribute("data-lang"));
    });
    var timer;
    $("q").addEventListener("input", function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { state.q = v; state.extra = 0; renderFeed(); }, 120);
    });
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]");
      if (o) { e.preventDefault(); openReader(o.getAttribute("data-open")); return; }
      var j = e.target.closest("[data-branch-jump]");
      if (j) {
        setBranch(j.getAttribute("data-branch-jump"));
        document.querySelector(".layout").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (e.target.closest("#more-btn")) { state.extra += state.q.trim() ? SEARCH_BATCH : BATCH; renderFeed(); return; }
      if (e.target.closest("[data-close]")) closeReader();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeReader(); });
  }

  function init(data) {
    edition = data;
    stories = (data.stories || []).slice().sort(function (a, b) {
      return Date.parse(b.sortKey) - Date.parse(a.sortKey);
    });
    weekCut = stories.length ? Date.parse(stories[0].sortKey) - WEEK_MS : 0;
    $("ed-count").textContent = stories.length;
    renderAll();
    var hash = decodeURIComponent(location.hash.slice(1));
    if (hash) openReader(hash);
  }

  document.addEventListener("error", function (e) {
    var el = e.target;
    if (el && el.tagName === "IMG" && el.closest && el.closest(".pic")) {
      el.closest(".pic").classList.add("pic-fallback");
      el.remove();
    }
  }, true);

  bind();
  applyStatic();
  fetch("./data/stories.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(init)
    .catch(function (err) {
      $("feed").innerHTML = '<div class="empty"><strong>' + esc(t("loadErr")) + '</strong><br>' + esc(err.message) +
        '<br><span class="small">If you opened index.html from disk, serve the folder over HTTP (e.g. <code>python3 -m http.server</code>).</span></div>';
    });
})();
