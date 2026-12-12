(function () {
  "use strict";
  var L = window.TNILang;
  var T = {
    en: {
      all: "All", Navy: "Navy · TNI-AL", Army: "Army · TNI-AD", "Air Force": "Air Force · TNI-AU",
      NavyShort: "Navy", ArmyShort: "Army", "Air ForceShort": "Air Force",
      submarines: "Submarines", frigates: "Frigates & Corvettes", patrol: "Fast Attack & Patrol", amphibious: "Amphibious & Carrier",
      support: "Auxiliaries & MCM", tanks: "Tanks", armour: "Armoured Vehicles", artillery: "Artillery & Missiles", airdef: "Air Defence",
      fighters: "Fighters", transports: "Transports & MPA", helicopters: "Helicopters", trainers: "Trainers", uavs: "Drones",
      service: "In Service", order: "On Order", planned: "Planned", stAll: "All",
      shown: "Platforms shown", inService: "In service", onOrder: "On order", onPlanned: "Planned / MoU", byBranch: "By branch",
      searchPh: "Search platforms, makers, roles…",
      viewSpecs: "View specs", compare: "Compare", added: "Added",
      fleet: "Fleet", units: "Units", origin: "Origin", maker: "Manufacturer", role: "Role",
      specs: "Technical specifications", overview: "Operational overview", otherLang: "Bahasa Indonesia",
      source: "Status source", photo: "Photo", contextPhoto: "Context photo (class / type, not an Indonesian unit)",
      cmpN: "Compare {n} selected", cmpHint: "Select 1 more platform to compare", cmpMax: "Up to 3 platforms",
      clear: "Clear", cmpTitle: "Side-by-side comparison", close: "Close", remove: "Remove",
      none: "No platforms match these filters.", noneHint: "Try another branch, category, status or search term.",
      displacement: "Displacement", weight: "Weight", length: "Length", speed: "Speed", range: "Range",
      crew: "Crew", armament: "Primary armament", payload: "Payload", aircraft: "Aircraft / aviation",
      propulsion: "Propulsion", engine: "Engine", category: "Category", status: "Status",
      count: "{n} shown"
    },
    id: {
      all: "Semua", Navy: "AL · TNI-AL", Army: "AD · TNI-AD", "Air Force": "AU · TNI-AU",
      NavyShort: "TNI AL", ArmyShort: "TNI AD", "Air ForceShort": "TNI AU",
      submarines: "Kapal Selam", frigates: "Fregat & Korvet", patrol: "Kapal Cepat & Patroli", amphibious: "Amfibi & Kapal Induk",
      support: "Kapal Bantu & Ranjau", tanks: "Tank", armour: "Kendaraan Lapis Baja", artillery: "Artileri & Rudal", airdef: "Pertahanan Udara",
      fighters: "Pesawat Tempur", transports: "Angkut & Patroli", helicopters: "Helikopter", trainers: "Pesawat Latih", uavs: "Drone",
      service: "Aktif", order: "Dipesan", planned: "Direncanakan", stAll: "Semua",
      shown: "Alutsista ditampilkan", inService: "Aktif", onOrder: "Dipesan", onPlanned: "Direncanakan / MoU", byBranch: "Per matra",
      searchPh: "Cari alutsista, produsen, peran…",
      viewSpecs: "Lihat spesifikasi", compare: "Bandingkan", added: "Ditambahkan",
      fleet: "Armada", units: "Unit", origin: "Asal", maker: "Produsen", role: "Peran",
      specs: "Spesifikasi teknis", overview: "Gambaran operasional", otherLang: "English",
      source: "Sumber status", photo: "Foto", contextPhoto: "Foto konteks (kelas / tipe, bukan unit Indonesia)",
      cmpN: "Bandingkan {n} terpilih", cmpHint: "Pilih 1 alutsista lagi untuk dibandingkan", cmpMax: "Maksimal 3 alutsista",
      clear: "Hapus", cmpTitle: "Perbandingan berdampingan", close: "Tutup", remove: "Hapus",
      none: "Tidak ada alutsista yang cocok dengan filter ini.", noneHint: "Coba matra, kategori, status, atau kata kunci lain.",
      displacement: "Bobot benaman", weight: "Bobot", length: "Panjang", speed: "Kecepatan", range: "Jangkauan",
      crew: "Awak", armament: "Persenjataan utama", payload: "Muatan", aircraft: "Pesawat / penerbangan",
      propulsion: "Propulsi", engine: "Mesin", category: "Kategori", status: "Status",
      count: "{n} ditampilkan"
    }
  };
  var ALLCATS = ["submarines", "frigates", "patrol", "amphibious", "support", "tanks", "armour", "artillery", "airdef", "fighters", "transports", "helicopters", "trainers", "uavs"];
  var CATS = {};
  var SPEC_ORDER = ["displacement", "weight", "length", "speed", "range", "payload", "crew", "propulsion", "engine", "aircraft", "armament"];
  // light-touch translation of unit words inside spec values
  var VAL_ID = [[/\(surfaced\)/g, "(di permukaan)"], [/\(submerged\)/g, "(menyelam)"], [/\(full load, class est\.\)/g, "(muatan penuh, perkiraan kelas)"], [/\(full load\)/g, "(muatan penuh)"],
    [/\(class\)/g, "(kelas)"], [/\(design\)/g, "(desain)"], [/\(road\)/g, "(jalan raya)"], [/\(cruise\)/g, "(jelajah)"], [/\(max\)/g, "(maks.)"], [/\(variant\)/g, "(tergantung varian)"],
    [/\(rocket type\)/g, "(tergantung roket)"], [/\(extended-range ammunition\)/g, "(amunisi jarak jauh)"], [/\(Arrowhead 140 baseline\)/g, "(acuan Arrowhead 140)"], [/\(C-295 cruise\)/g, "(jelajah C-295)"],
    [/ troops/g, " pasukan"], [/ at /g, " pada "], [/up to /gi, "hingga "], [/Up to /g, "Hingga "], [/ and /g, " dan "], [/Not yet published in full/g, "Belum dipublikasikan lengkap"],
    [/torpedo tubes/g, "tabung torpedo"], [/helicopters/g, "helikopter"], [/Helicopter deck; well deck for landing craft/g, "Dek helikopter; dek basah untuk kapal pendarat"],
    [/full missile fit not detailed publicly/g, "konfigurasi rudal lengkap belum dipublikasikan"], [/Diesel-electric, full lithium-ion batteries/g, "Diesel-listrik, baterai litium-ion penuh"],
    [/Scorpène family: 6 tubes/g, "keluarga Scorpène: 6 tabung"], [/Remote weapon station or Mistral Atlas launcher \(variant\)/g, "Senjata kendali jarak jauh atau peluncur Mistral Atlas (tergantung varian)"],
    [/\(design\)/g, "(desain)"], [/ batteries/g, " baterai"], [/ passengers/g, " penumpang"], [/ fuel/g, " bahan bakar"], [/missiles/g, "rudal"], [/ warhead/g, " hulu ledak"], [/Helicopter deck; hangar on some ships/g, "Dek helikopter; hanggar di sebagian kapal"], [/Helicopter deck/g, "Dek helikopter"], [/ cadets/g, " taruna"], [/\(initial\)/g, "(awal)"], [/\(line of sight\)/g, "(garis pandang)"], [/torpedoes/g, "torpedo"], [/ or /g, " atau "], [/gun/g, "meriam"], [/rockets/g, "roket"], [/bombs/g, "bom"], [/wing guns/g, "senapan sayap"]];

  var state = { branch: "all", cat: "all", status: "all", q: "", cmp: [] };
  var data = null, items = [], prevStats = {}, openId = null, lastFocus = null;
  var $ = function (id) { return document.getElementById(id); };
  function lang() { return L ? L.get() : "en"; }
  function t(k, v) {
    var s = (T[lang()] && T[lang()][k]) || T.en[k] || k;
    if (v) Object.keys(v).forEach(function (x) { s = s.split("{" + x + "}").join(v[x]); });
    return s;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function tr(it, k) { return it[k + "_" + lang()] || it[k + "_en"] || ""; }
  function val(v) {
    if (lang() !== "id") return v;
    var s = String(v);
    VAL_ID.forEach(function (p) { s = s.replace(p[0], p[1]); });
    return s;
  }
  function isOrder(it) { return it.status === "order" || (it.status === "service" && (it.onOrder || 0) > 0); }
  function isPlanned(it) { return it.status === "planned"; }
  function specLabel(k) { return t(k); }

  function matches(it) {
    if (state.branch !== "all" && it.branch !== state.branch) return false;
    if (state.cat !== "all" && it.category !== state.cat) return false;
    if (state.status === "service" && it.status !== "service") return false;
    if (state.status === "order" && !isOrder(it)) return false;
    if (state.status === "planned" && !isPlanned(it)) return false;
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    return [it.name, it.cls, it.manufacturer, it.units, it.role_en, it.role_id, it.origin_en, it.origin_id,
      it.summary_en, it.summary_id, it.count_en, it.count_id, T.en[it.category], T.id[it.category], it.branch]
      .join(" ").toLowerCase().indexOf(q) !== -1;
  }

  function animate(el, to) {
    var from = parseInt(el.getAttribute("data-v") || "0", 10);
    el.setAttribute("data-v", to);
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (from === to || reduce || !window.requestAnimationFrame) { el.textContent = to; return; }
    var t0 = null, dur = 420;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (to - from) * e);
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function renderStats(list) {
    animate($("st-shown"), list.length);
    animate($("st-service"), list.filter(function (i) { return i.status === "service"; }).length);
    animate($("st-order"), list.filter(isOrder).length);
    animate($("st-planned"), list.filter(isPlanned).length);
    var max = 1;
    var c = {};
    ["Navy", "Army", "Air Force"].forEach(function (b) { c[b] = list.filter(function (i) { return i.branch === b; }).length; if (c[b] > max) max = c[b]; });
    $("st-branches").innerHTML = ["Navy", "Army", "Air Force"].map(function (b) {
      return '<div class="st-b"><span>' + esc(t(b + "Short")) + '</span><i><b style="width:' + Math.round(c[b] / max * 100) + '%"></b></i><em>' + c[b] + '</em></div>';
    }).join("");
  }

  function pic(it, cls, eager) {
    return '<figure class="pic ' + cls + '" data-branch="' + esc(it.branch) + '">' +
      '<img src="' + esc(it.image) + '" alt="' + esc(it.imageAlt || it.name) + '"' + (eager ? "" : ' loading="lazy"') + '>' +
      '<span class="pic-plate" aria-hidden="true">' + esc(it.branch) + '</span>' +
      '</figure>';
  }
  function statusBadge(it) {
    var st = it.status === "order" || it.status === "planned" ? it.status : "service";
    var s = '<span class="eq-badge ' + st + '">' + esc(t(st)) + '</span>';
    if (it.status === "service" && it.onOrder > 0) s += '<span class="eq-badge order">+' + it.onOrder + ' ' + esc(t("order")) + '</span>';
    return s;
  }

  function card(it) {
    var sel = state.cmp.indexOf(it.id) !== -1, full = state.cmp.length >= 3 && !sel;
    return '<article class="eq-card' + (sel ? " selected" : "") + '">' +
      '<button class="eq-media" data-open="' + esc(it.id) + '" aria-label="' + esc(t("viewSpecs") + ": " + it.name) + '">' + pic(it, "pic-eq") +
      '<span class="eq-badges">' + statusBadge(it) + '</span></button>' +
      '<div class="eq-body">' +
      '<span class="eyebrow">' + esc(t(it.branch)) + ' · ' + esc(t(it.category)) + '</span>' +
      '<h3><button class="hl-link" data-open="' + esc(it.id) + '">' + esc(it.name) + '</button></h3>' +
      '<p class="eq-cls">' + esc(it.cls) + ' · ' + esc(tr(it, "role")) + '</p>' +
      '<dl class="eq-facts"><div><dt>' + esc(t("fleet")) + '</dt><dd>' + esc(tr(it, "count")) + '</dd></div>' +
      '<div><dt>' + esc(t("origin")) + '</dt><dd>' + esc(tr(it, "origin")) + '</dd></div></dl>' +
      '<ul class="eq-chips">' + (it.key || []).filter(function (k) { return it.specs && it.specs[k]; }).map(function (k) {
        return '<li><span>' + esc(specLabel(k)) + '</span>' + esc(val(it.specs[k])) + '</li>';
      }).join("") + '</ul>' +
      '<div class="eq-actions"><button class="btn" data-open="' + esc(it.id) + '">' + esc(t("viewSpecs")) + '</button>' +
      '<button class="btn ghost eq-cmp-btn" data-cmp="' + esc(it.id) + '" aria-pressed="' + (sel ? "true" : "false") + '"' + (full ? ' disabled title="' + esc(t("cmpMax")) + '"' : "") + '>' +
      '<span class="box" aria-hidden="true"></span>' + esc(sel ? t("added") : t("compare")) + '</button></div>' +
      '</div></article>';
  }

  function renderPills() {
    var cats = state.branch === "all" ? ALLCATS.filter(function (c) { return items.some(function (i) { return i.category === c; }); }) : (CATS[state.branch] || []);
    if (state.cat !== "all" && cats.indexOf(state.cat) === -1) state.cat = "all";
    $("eq-cats").innerHTML = ["all"].concat(cats).map(function (c) {
      var on = state.cat === c;
      return '<button type="button" data-cat="' + c + '" class="pill' + (on ? " active" : "") + '" aria-pressed="' + on + '">' + esc(c === "all" ? t("all") : t(c)) + '</button>';
    }).join("");
  }

  function render() {
    if (!data) return;
    renderPills();
    var list = items.filter(matches);
    renderStats(list);
    $("eq-count").textContent = t("count", { n: list.length });
    $("eq-grid").innerHTML = list.length ? list.map(card).join("") :
      '<div class="empty"><strong>' + esc(t("none")) + '</strong><br>' + esc(t("noneHint")) + '</div>';
    renderTray();
  }

  function byId(id) { return items.filter(function (i) { return i.id === id; })[0]; }

  function specGrid(it) {
    return '<dl class="spec-grid">' + SPEC_ORDER.filter(function (k) { return it.specs && it.specs[k]; }).map(function (k) {
      return '<div' + (k === "armament" || k === "aircraft" ? ' class="wide"' : "") + '><dt>' + esc(specLabel(k)) + '</dt><dd>' + esc(val(it.specs[k])) + '</dd></div>';
    }).join("") + '</dl>';
  }

  function renderDrawer() {
    var it = byId(openId);
    if (!it) return;
    var other = lang() === "id" ? "en" : "id";
    $("eq-drawer-body").innerHTML =
      '<figure class="pic pic-reader" data-branch="' + esc(it.branch) + '"><img src="' + esc(it.image) + '" alt="' + esc(it.imageAlt || it.name) + '">' +
      '<span class="pic-tag">' + esc(t(it.branch)) + '</span><span class="pic-plate" aria-hidden="true">' + esc(it.branch) + '</span>' +
      '<figcaption><a href="' + esc(it.imageSource) + '" target="_blank" rel="noopener noreferrer">' + esc(t("photo")) + ': ' + esc(it.imageCredit) + '</a></figcaption></figure>' +
      (it.context ? '<p class="eq-ctx">' + esc(t("contextPhoto")) + '</p>' : "") +
      '<span class="eyebrow">' + esc(t(it.branch)) + ' · ' + esc(t(it.category)) + '</span>' +
      '<h2 id="eq-drawer-title">' + esc(it.name) + '</h2>' +
      '<p class="eq-cls">' + esc(it.cls) + '</p>' +
      '<div class="eq-badges inline">' + statusBadge(it) + '</div>' +
      '<dl class="eq-kv">' +
        '<div><dt>' + esc(t("fleet")) + '</dt><dd>' + esc(tr(it, "count")) + '</dd></div>' +
        (it.units ? '<div><dt>' + esc(t("units")) + '</dt><dd>' + esc(it.units) + '</dd></div>' : "") +
        '<div><dt>' + esc(t("role")) + '</dt><dd>' + esc(tr(it, "role")) + '</dd></div>' +
        '<div><dt>' + esc(t("origin")) + '</dt><dd>' + esc(tr(it, "origin")) + '</dd></div>' +
        '<div><dt>' + esc(t("maker")) + '</dt><dd>' + esc(it.manufacturer) + '</dd></div>' +
      '</dl>' +
      '<h3 class="eq-h3">' + esc(t("specs")) + '</h3>' + specGrid(it) +
      '<h3 class="eq-h3">' + esc(t("overview")) + '</h3>' +
      '<p class="eq-overview">' + esc(it["summary_" + lang()] || it.summary_en) + '</p>' +
      '<details class="eq-other" lang="' + other + '"><summary>' + esc(t("otherLang")) + '</summary><p>' + esc(it["summary_" + other] || "") + '</p></details>' +
      (it.ref ? '<p class="eq-src"><a href="' + esc(it.ref) + '" target="_blank" rel="noopener noreferrer">' + esc(t("source")) + ' ↗</a></p>' : "") +
      '<div class="eq-actions"><button class="btn ghost eq-cmp-btn" data-cmp="' + esc(it.id) + '" aria-pressed="' + (state.cmp.indexOf(it.id) !== -1) + '"><span class="box" aria-hidden="true"></span>' +
      esc(state.cmp.indexOf(it.id) !== -1 ? t("added") : t("compare")) + '</button></div>';
  }
  function openDrawer(id) {
    if (!byId(id)) return;
    lastFocus = document.activeElement;
    openId = id;
    renderDrawer();
    $("eq-drawer").hidden = false;
    document.body.classList.add("noscroll");
    $("eq-drawer").querySelector(".reader-close").focus();
    if (history.replaceState) history.replaceState(null, "", "#" + encodeURIComponent(id));
  }
  function closeDrawer() {
    if ($("eq-drawer").hidden) return;
    $("eq-drawer").hidden = true;
    openId = null;
    if ($("cmp-modal").hidden) document.body.classList.remove("noscroll");
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function toggleCmp(id) {
    var i = state.cmp.indexOf(id);
    if (i !== -1) state.cmp.splice(i, 1);
    else if (state.cmp.length < 3) state.cmp.push(id);
    render();
    if (openId) renderDrawer();
    if (!$("cmp-modal").hidden) { if (state.cmp.length < 2) closeModal(); else renderModal(); }
  }
  function renderTray() {
    var tray = $("cmp-tray");
    if (!state.cmp.length) { tray.hidden = true; document.body.classList.remove("has-tray"); return; }
    tray.hidden = false;
    document.body.classList.add("has-tray");
    $("cmp-chips").innerHTML = state.cmp.map(function (id) {
      var it = byId(id);
      return '<li><img src="' + esc(it.image) + '" alt=""><span>' + esc(it.name) + '</span><button type="button" data-uncmp="' + esc(id) + '" aria-label="' + esc(t("remove") + " " + it.name) + '">×</button></li>';
    }).join("");
    var go = $("cmp-go");
    go.disabled = state.cmp.length < 2;
    go.textContent = state.cmp.length < 2 ? t("cmpHint") : t("cmpN", { n: state.cmp.length });
    $("cmp-clear").textContent = t("clear");
  }
  function renderModal() {
    var sel = state.cmp.map(byId);
    var keys = SPEC_ORDER.filter(function (k) { return sel.some(function (it) { return it.specs && it.specs[k]; }); });
    var row = function (label, fn, cls) {
      return '<tr' + (cls ? ' class="' + cls + '"' : "") + '><th scope="row">' + esc(label) + '</th>' + sel.map(function (it) { return '<td>' + fn(it) + '</td>'; }).join("") + '</tr>';
    };
    $("cmp-title").textContent = t("cmpTitle");
    $("cmp-table").innerHTML =
      '<thead><tr><th></th>' + sel.map(function (it) {
        return '<th scope="col"><figure class="pic pic-cmp" data-branch="' + esc(it.branch) + '"><img src="' + esc(it.image) + '" alt="' + esc(it.name) + '"><span class="pic-plate" aria-hidden="true">' + esc(it.branch) + '</span></figure>' +
          '<span class="eyebrow">' + esc(t(it.branch)) + '</span><strong>' + esc(it.name) + '</strong></th>';
      }).join("") + '</tr></thead><tbody>' +
      row(t("category"), function (it) { return esc(t(it.category)); }) +
      row(t("status"), function (it) { return statusBadge(it); }) +
      row(t("fleet"), function (it) { return esc(tr(it, "count")); }) +
      row(t("role"), function (it) { return esc(tr(it, "role")); }) +
      row(t("origin"), function (it) { return esc(tr(it, "origin")); }) +
      row(t("maker"), function (it) { return esc(it.manufacturer); }) +
      keys.map(function (k) { return row(specLabel(k), function (it) { return it.specs && it.specs[k] ? esc(val(it.specs[k])) : '<span class="muted">—</span>'; }, "spec"); }).join("") +
      '</tbody>';
    dfRender();
  }
  function openModal() {
    if (state.cmp.length < 2) return;
    renderModal();
    $("cmp-modal").hidden = false;
    document.body.classList.add("noscroll");
    $("cmp-modal").querySelector(".reader-close").focus();
  }
  function closeModal() {
    if ($("cmp-modal").hidden) return;
    $("cmp-modal").hidden = true;
    dfStop();
    if ($("eq-drawer").hidden) document.body.classList.remove("noscroll");
  }

  function applyStatic() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (el) { el.textContent = t(el.getAttribute("data-t")); });
    $("eq-q").setAttribute("placeholder", t("searchPh"));
    $("eq-q").setAttribute("aria-label", t("searchPh"));
    if (data) $("eq-note").textContent = data["note_" + lang()] || data.note_en;
  }

  function setGroup(sel, attr, v) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) {
      var on = b.getAttribute(attr) === v;
      b.classList.toggle("active", on);
      b.setAttribute(b.getAttribute("role") === "tab" ? "aria-selected" : "aria-pressed", on ? "true" : "false");
    });
  }

  function bind() {
    document.addEventListener("click", function (e) {
      var el;
      if ((el = e.target.closest("[data-df]"))) { dfAction(el); return; }
      if ((el = e.target.closest("[data-dfsel]"))) { dfSelect(+el.getAttribute("data-dfsel")); return; }
      if ((el = e.target.closest("[data-eqbranch]"))) { state.branch = el.getAttribute("data-eqbranch"); setGroup("[data-eqbranch]", "data-eqbranch", state.branch); render(); return; }
      if ((el = e.target.closest("[data-cat]"))) { state.cat = el.getAttribute("data-cat"); render(); return; }
      if ((el = e.target.closest("[data-status]"))) { state.status = el.getAttribute("data-status"); setGroup("[data-status]", "data-status", state.status); render(); return; }
      if ((el = e.target.closest("[data-cmp]"))) { e.preventDefault(); toggleCmp(el.getAttribute("data-cmp")); return; }
      if ((el = e.target.closest("[data-uncmp]"))) { toggleCmp(el.getAttribute("data-uncmp")); return; }
      if ((el = e.target.closest("[data-open]"))) { e.preventDefault(); openDrawer(el.getAttribute("data-open")); return; }
      if (e.target.closest("#cmp-go")) { openModal(); return; }
      if (e.target.closest("#cmp-clear")) { state.cmp = []; render(); if (openId) renderDrawer(); return; }
      if (e.target.closest("[data-close-modal]")) { closeModal(); return; }
      if (e.target.closest("[data-close]")) { closeDrawer(); return; }
    });
    var timer;
    $("eq-q").addEventListener("input", function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { state.q = v; render(); }, 100);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!$("cmp-modal").hidden) closeModal(); else closeDrawer();
    });
    document.addEventListener("error", function (e) {
      var el = e.target;
      if (el && el.tagName === "IMG" && el.closest && el.closest(".pic")) { el.closest(".pic").classList.add("pic-fallback"); el.remove(); }
    }, true);
  }


  /* ================= Top-down dogfight view (fixed-wing planes only) ================= */
  var DFT = {
    en: { dfEyebrow: "Top-down view · Dogfight", dfTitle: "Head-to-head", dfEngage: "Engage / Fire", dfPause: "Pause", dfPlay: "Play", dfSwap: "Swap",
      dfHint: "Tap a plane or its (1) / (2) callout to show its radar envelope and the specs it leads on.", dfNote: "Illustrative simulation. Silhouettes are not to scale, and this does not predict a real engagement.",
      dfLeads: "Leads on", dfNoLead: "No listed spec lead over the other plane", dfEngines: "Engines", dfTrack: "Radar tracking", dfLock: "Target lock", dfFox: "Missile away", dfFlares: "Flares & chaff",
      dfDecoy: "Missile decoyed", dfStandby: "Merge · both radars scanning", dfPairs: "Pick a pair", dfAria: "Animated top-down dogfight: {a} (1) at the top facing down, {b} (2) at the bottom facing up.",
      ab: "afterburning turbofan", tf: "turbofan", tp: "turboprop", dfSpeedNote: "listed figures; cruise vs max may differ" },
    id: { dfEyebrow: "Tampak atas · Dogfight", dfTitle: "Duel berhadapan", dfEngage: "Serang / Tembak", dfPause: "Jeda", dfPlay: "Putar", dfSwap: "Tukar",
      dfHint: "Ketuk pesawat atau keterangan (1) / (2) untuk melihat jangkauan radar dan spesifikasi yang lebih unggul.", dfNote: "Simulasi ilustratif. Siluet tidak berskala, dan ini bukan prediksi pertempuran sungguhan.",
      dfLeads: "Unggul di", dfNoLead: "Tidak ada spesifikasi tercatat yang lebih unggul", dfEngines: "Mesin", dfTrack: "Radar melacak", dfLock: "Target terkunci", dfFox: "Rudal meluncur", dfFlares: "Flare & chaff",
      dfDecoy: "Rudal terkecoh", dfStandby: "Berpapasan · kedua radar memindai", dfPairs: "Pilih pasangan", dfAria: "Animasi dogfight tampak atas: {a} (1) di atas menghadap ke bawah, {b} (2) di bawah menghadap ke atas.",
      ab: "turbofan afterburner", tf: "turbofan", tp: "turboprop", dfSpeedNote: "angka tercatat; jelajah dan maksimum bisa berbeda" }
  };
  Object.keys(DFT).forEach(function (l) { Object.keys(DFT[l]).forEach(function (k) { T[l][k] = DFT[l][k]; }); });

  // every fixed-wing plane in data/equipment.json -> silhouette family, engine count, engine kind
  var PLANES = {
    "rafale": { s: "canard", e: 2, k: "ab" }, "j-10ce": { s: "canard", e: 1, k: "ab" },
    "kaan": { s: "stealth", e: 2, k: "ab" }, "kf-21": { s: "stealth", e: 2, k: "ab" },
    "flanker": { s: "heavy", e: 2, k: "ab" }, "f-15ex": { s: "heavy", e: 2, k: "ab" },
    "f-16": { s: "lerx", e: 1, k: "ab" }, "t-50i": { s: "lerx", e: 1, k: "ab" },
    "hawk-209": { s: "swept", e: 1, k: "tf" }, "m-346f": { s: "swept", e: 2, k: "tf" },
    "super-tucano": { s: "tprop", e: 1, k: "tp" }, "kt-1b": { s: "tprop", e: 1, k: "tp" }, "g120tp": { s: "tprop", e: 1, k: "tp" }, "pc-21": { s: "tprop", e: 1, k: "tp" },
    "a400m": { s: "quad", e: 4, k: "tp" }, "c-130j": { s: "quad", e: 4, k: "tp" }, "c-130h": { s: "quad", e: 4, k: "tp" },
    "cn235-mpa": { s: "twintp", e: 2, k: "tp" }, "cn235-c295": { s: "twintp", e: 2, k: "tp" }, "nc212": { s: "twintp", e: 2, k: "tp" }, "n219": { s: "twintp", e: 2, k: "tp" },
    "b737-mpa": { s: "airliner", e: 2, k: "tf" }, "pc-24": { s: "bizjet", e: 2, k: "tf" }, "falcon-8x": { s: "bizjet", e: 3, k: "tf" }
  };
  // right-half outlines, nose at y=-50 pointing up; mirrored at draw time
  var SHAPES = {
    canard: { body: [[0,-50],[1.6,-45],[3.2,-36],[4.6,-26],[5.6,-16],[6.4,-6],[29,27],[30,32],[8,35],[7,41],[5.2,46],[0,46]],
      parts: [[[4.8,-24],[14,-13],[14,-10],[5.5,-13]]], fins: [[0,16,0,46]], canopy: [0,-33,2.5,7], ex: [3,46], tip: [29.5,30] },
    stealth: { body: [[0,-50],[2.6,-42],[5,-33],[7.5,-24],[10,-15],[10.5,-9],[34,14],[34,20],[16,24],[15,28],[27,39],[27,44],[11,44],[6,47],[0,46]],
      fins: [[8,16,12,33]], canopy: [0,-30,2.7,8], ex: [3.4,46], tip: [34,17], lines: [[[5,-31],[10,-14]]] },
    heavy: { body: [[0,-50],[1.8,-45],[3.2,-37],[4.2,-29],[6.5,-21],[9.5,-12],[12,-6],[40,15],[40,20],[15,22],[13,28],[14,31],[29,41],[29,46],[12,44],[10,49],[4,49],[2.5,47],[0,51]],
      fins: [[10,19,10,40]], canopy: [0,-33,2.7,8], ex: [7,49], tip: [40,17.5] },
    lerx: { body: [[0,-50],[2,-43],[3.6,-33],[4.6,-22],[6,-12],[8.5,-3],[10,1],[30,18],[31,18],[31,25],[10,23],[8,28],[9,30],[23,40],[23,44],[7,43],[4,47],[0,47]],
      fins: [[0,22,0,46]], canopy: [0,-31,2.5,9], ex: [0,47], tip: [31,21] },
    swept: { body: [[0,-50],[2.4,-42],[4,-32],[5,-22],[7.5,-14],[8,-4],[32,15],[32,20],[9,15],[6,24],[6.5,30],[20,40],[20,44],[5,42],[3.5,48],[0,48]],
      fins: [[0,24,0,47]], canopy: [0,-31,2.5,9], ex: [2.4,48], tip: [32,17.5] },
    tprop: { body: [[0,-46],[3,-44],[4.6,-36],[5,-24],[5,-20],[46,-15],[47,-12],[46,-7],[5,-3],[4.2,14],[2.6,32],[3,34],[17,37],[17,42],[2,43],[0,45]],
      fins: [[0,30,0,45]], canopy: [0,-25,2.7,10], props: [[0,-48,15]], tip: [46.5,-11] },
    quad: { body: [[0,-50],[4.2,-48],[6.5,-42],[7.4,-34],[7.4,-14],[50,-10],[50,-5],[7.4,-3],[7.4,24],[5.5,34],[4,37],[21,41],[21,47],[3,47],[0,49]],
      nac: [[17,-20,-3,3.2],[32,-18,-4,3]], fins: [[0,30,0,49]], canopy: [0,-45,3.6,2.6], props: [[17,-21,13],[32,-19,12]], tip: [50,-7.5] },
    twintp: { body: [[0,-50],[3.4,-48],[5.4,-42],[5.8,-34],[5.8,-12],[48,-9],[48,-5],[5.8,-4],[5.8,26],[4,36],[3,38],[18,42],[18,47],[2,47],[0,48]],
      nac: [[15,-18,0,3]], fins: [[0,30,0,48]], canopy: [0,-45,3.2,2.6], props: [[15,-19,13]], tip: [48,-7] },
    airliner: { body: [[0,-50],[3,-48],[4.8,-42],[5.2,-34],[5.2,-8],[44,10],[45,13],[17,9],[5.2,6],[5.2,30],[3.6,38],[3,38],[17,46],[17,49],[2,46],[0,49]],
      nac: [[14,-10,3,3.2]], fins: [[0,32,0,49]], canopy: [0,-45,3,2.6], jets: [[14,3]], tip: [44.5,11.5] },
    bizjet: { body: [[0,-50],[2.6,-47],[4,-40],[4.4,-30],[4.4,-6],[40,10],[41,13],[14,9],[4.4,6],[4.2,24],[3,36],[2.5,38],[15,44],[15,47],[1.5,45],[0,47]],
      nac: [[7.6,19,32,2.8]], fins: [[0,30,0,47]], canopy: [0,-44,2.8,2.4], jets: [[7.6,32]], tip: [40.5,11.5] }
  };
  var PATHS = {};
  function mirrorPath(pts, open) {
    var p = new Path2D(), i;
    p.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
    for (i = pts.length - (open ? 1 : 2); i >= (open ? 0 : 1); i--) p.lineTo(-pts[i][0], pts[i][1]);
    p.closePath();
    return p;
  }
  function shapePaths(name) {
    if (PATHS[name]) return PATHS[name];
    var S = SHAPES[name], o = { body: mirrorPath(S.body), parts: [] };
    (S.parts || []).forEach(function (pt) {
      var a = new Path2D(), b = new Path2D();
      pt.forEach(function (q, i) { a[i ? "lineTo" : "moveTo"](q[0], q[1]); b[i ? "lineTo" : "moveTo"](-q[0], q[1]); });
      a.closePath(); b.closePath(); o.parts.push(a, b);
    });
    return (PATHS[name] = o);
  }
  function isPlane(it) { return !!(it && PLANES[it.id]); }
  function exhausts(cfg) {
    var S = SHAPES[cfg.s];
    if (cfg.k === "tp") return [];
    if (S.jets) { var out = []; S.jets.forEach(function (j) { out.push([j[0], j[1]], [-j[0], j[1]]); }); if (cfg.e === 3) out.push([0, 45]); return out; }
    if (cfg.e === 1 || !S.ex[0]) return [[0, S.ex[1]]];
    return [[S.ex[0], S.ex[1]], [-S.ex[0], S.ex[1]]];
  }
  function props(cfg) {
    var S = SHAPES[cfg.s], out = [];
    (S.props || []).forEach(function (p) { if (p[0] === 0) out.push(p); else out.push(p, [-p[0], p[1], p[2]]); });
    return out;
  }
  // ---- comparable metrics ----
  function num(s) { return parseFloat(String(s).replace(/,/g, "")); }
  function metric(it, k) {
    var s = it.specs && it.specs[k], m;
    if (k === "engines") return PLANES[it.id].e;
    if (!s) return null;
    if (k === "speed") {
      if ((m = /Mach\s*([\d.]+)/i.exec(s))) return num(m[1]) * 1225;
      if ((m = /([\d,.]+)\s*km\/h/i.exec(s))) return num(m[1]);
      if ((m = /([\d,.]+)\s*kn/i.exec(s))) return num(m[1]) * 1.852;
    }
    if (k === "range" && (m = /([\d,.]+)\s*km/i.exec(s))) return num(m[1]);
    if (k === "payload") {
      if ((m = /([\d,.]+)\s*t\b/.exec(s))) return num(m[1]) * 1000;
      if ((m = /([\d,.]+)\s*kg/i.exec(s))) return num(m[1]);
    }
    return null;
  }
  function engText(it) { var c = PLANES[it.id]; return it.specs && it.specs.engine ? val(it.specs.engine) : c.e + " × " + t(c.k); }
  function leads(a, b) {
    return ["speed", "range", "payload", "engines"].filter(function (k) {
      var x = metric(a, k), y = metric(b, k);
      return x != null && y != null && x > y * 1.02;
    }).map(function (k) {
      if (k === "engines") return { k: t("dfEngines"), v: PLANES[a.id].e + " › " + PLANES[b.id].e };
      return { k: t(k), v: val(a.specs[k]) + " › " + val(b.specs[k]) };
    });
  }

  var df = { key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, h: 0, dpr: 1, t: 0, last: 0,
    planes: [], parts: [], tracers: [], eng: null, nextAuto: 1.4, attacker: 0, hudKey: "", reduce: false, live: false };
  function dfPair() {
    var sel = state.cmp.map(byId), p = [sel[df.pair[0]], sel[df.pair[1]]];
    return df.swap ? [p[1], p[0]] : p;
  }
  function calloutHTML(it, other, idx) {
    var rows = [];
    if (it.specs && it.specs.speed) rows.push([t("speed"), val(it.specs.speed)]);
    if (it.specs && it.specs.range) rows.push([t("range"), val(it.specs.range)]);
    else if (it.specs && it.specs.payload) rows.push([t("payload"), val(it.specs.payload)]);
    rows.push([t("dfEngines"), engText(it)]);
    rows.push([t("role"), tr(it, "role")]);
    if (rows.length < 4 && it.specs && it.specs.crew) rows.splice(rows.length - 1, 0, [t("crew"), val(it.specs.crew)]);
    var on = df.sel === idx, L2 = on ? leads(it, other) : null;
    return '<div class="df-call df-c' + (idx + 1) + (on ? " on" : "") + '" data-dfsel="' + idx + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
      '<div class="df-call-hd"><span class="df-num" aria-hidden="true">' + (idx + 1) + '</span><div class="df-nm"><strong>' + esc(it.name) + '</strong><span>' + esc(it.cls) + '</span></div></div>' +
      '<div class="df-st">' + statusBadge(it) + '</div>' +
      '<dl class="df-specs">' + rows.slice(0, 4).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join("") + '</dl>' +
      (on ? '<div class="df-leads"><span class="df-leads-h">' + esc(t("dfLeads")) + '</span>' + (L2.length ? L2.map(function (l) { return '<span class="df-chip"><b>' + esc(l.k) + '</b> ' + esc(l.v) + '</span>'; }).join("") : '<span class="df-chip muted">' + esc(t("dfNoLead")) + '</span>') + '</div>' : "") +
      '</div>';
  }
  function dfRender() {
    var wrap = $("df-wrap");
    if (!wrap) return;
    var sel = state.cmp.map(byId);
    if (sel.length < 2 || !sel.every(isPlane)) { dfStop(); wrap.innerHTML = ""; wrap.hidden = true; df.key = ""; return; }
    var key = state.cmp.join("|");
    if (key !== df.key) { df.key = key; df.pair = [0, 1]; df.swap = false; df.sel = -1; df.eng = null; df.parts = []; df.tracers = []; df.nextAuto = df.t + 1.4; df.attacker = 0;
      df.reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); df.playing = !df.reduce; }
    var p = dfPair();
    var pairs = sel.length === 3 ? [[0, 1], [0, 2], [1, 2]] : [];
    dfStop();
    wrap.hidden = false;
    wrap.innerHTML =
      '<section class="df" aria-label="' + esc(t("dfEyebrow")) + '">' +
      '<div class="df-head"><div class="df-ttl"><span class="df-eb">' + esc(t("dfEyebrow")) + '</span><strong>' + esc(p[0].name) + ' <i>vs</i> ' + esc(p[1].name) + '</strong></div>' +
      (pairs.length ? '<div class="df-pairs" role="group" aria-label="' + esc(t("dfPairs")) + '">' + pairs.map(function (q) {
        var on = q[0] === df.pair[0] && q[1] === df.pair[1];
        return '<button type="button" data-df="pair" data-dfp="' + q.join(",") + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + (q[0] + 1) + ' vs ' + (q[1] + 1) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="df-tools"><button type="button" class="df-btn df-fire" data-df="fire"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>' + esc(t("dfEngage")) + '</button>' +
      '<button type="button" class="df-btn" data-df="play" aria-pressed="' + df.playing + '">' + (df.playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>' + esc(t("dfPause")) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>' + esc(t("dfPlay"))) + '</button>' +
      '<button type="button" class="df-btn" data-df="swap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v16M3 7l4-4 4 4M17 21V5M13 17l4 4 4-4"/></svg>' + esc(t("dfSwap")) + '</button></div></div>' +
      '<div class="df-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(t("dfAria", { a: p[0].name, b: p[1].name })) + '"></canvas>' +
      calloutHTML(p[0], p[1], 0) +
      '<div class="df-hud" id="df-hud" aria-live="polite"></div>' +
      calloutHTML(p[1], p[0], 1) + '</div>' +
      '<p class="df-foot"><span>' + esc(t("dfHint")) + '</span> <span class="df-note">' + esc(t("dfNote")) + '</span></p></section>';
    df.planes = p.map(function (it, i) { return { it: it, cfg: PLANES[it.id], i: i, x: 0, y: 0, ang: 0, sx: 1, sz: 100, ph: i ? 2.1 : 0 }; });
    df.hudKey = "";
    df.cv = $("df-cv"); df.ctx = df.cv.getContext("2d");
    df.cv.addEventListener("click", dfCanvasClick);
    dfResize();
    if (window.ResizeObserver) { df.ro = new ResizeObserver(function () { dfResize(); if (!df.raf) dfDraw(); }); df.ro.observe($("df-stage")); }
    df.live = true;
    if (df.playing) dfStart(); else { dfStep(0); dfDraw(); }
  }
  function dfResize() {
    var st = $("df-stage"); if (!st || !df.cv) return;
    var W = st.offsetWidth, H = st.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return;
    df.w = W; df.h = H; df.dpr = dpr;
    df.cv.width = Math.round(W * dpr); df.cv.height = Math.round(H * dpr);
    var c = st.querySelectorAll(".df-call");
    var colW = c[0] ? c[0].offsetLeft : W / 2;
    df.colW = colW;
    df.planes.forEach(function (p, i) {
      var top = c[i] ? c[i].offsetTop : (i ? H * .7 : 0), ch = c[i] ? c[i].offsetHeight : H * .3;
      p.bx = colW / 2; p.by = top + ch / 2;
      p.sz = Math.max(70, Math.min(colW * 0.74, ch * 0.86, 210));
    });
  }
  function dfStart() {
    if (df.raf || !df.live) return;
    df.last = 0;
    var loop = function (ts) {
      if (!df.live) { df.raf = 0; return; }
      var dt = df.last ? Math.min(0.05, (ts - df.last) / 1000) : 0.016;
      df.last = ts;
      dfStep(dt); dfDraw();
      df.raf = window.requestAnimationFrame(loop);
    };
    df.raf = window.requestAnimationFrame(loop);
  }
  function dfHalt() { if (df.raf) window.cancelAnimationFrame(df.raf); df.raf = 0; }
  function dfStop() {
    dfHalt(); df.live = false;
    if (df.ro) { df.ro.disconnect(); df.ro = null; }
    if (df.cv) df.cv.removeEventListener("click", dfCanvasClick);
    df.cv = null; df.ctx = null;
  }
  function L2W(p, lx, ly) {
    var k = p.sz / 100, px = lx * p.sx * k, py = ly * k, c = Math.cos(p.ang), s = Math.sin(p.ang);
    return [p.x + px * c - py * s, p.y + px * s + py * c];
  }
  function tailDir(p) { return [-Math.sin(p.ang), Math.cos(p.ang)]; }
  function spawn(o) { if (df.parts.length < 700) df.parts.push(o); }
  function engage(a) {
    df.attacker = a;
    df.eng = { a: a, b: 1 - a, t: 0, side: Math.random() < .5 ? -1 : 1, flares: false, launched: false, boom: false, lp: null, mp: null };
  }
  function dfStep(dt) {
    if (!df.colW) return;
    df.t += dt;
    var t = df.t;
    df.planes.forEach(function (p, i) {
      var w = t * 0.8 + p.ph, amp = df.colW * 0.11;
      p.x = p.bx + Math.sin(w) * amp;
      p.y = p.by + Math.sin(t * 0.53 + p.ph) * 6;
      var vx = Math.cos(w) * amp * 0.8;
      p.sx = 1 - 0.26 * Math.abs(Math.sin(w));
      var yaw = Math.atan(vx / 260);
      p.ang = i === 0 ? Math.PI - yaw : yaw;
      if (!dt) return;
      // contrails + exhaust trails stream away from the nose
      var td = tailDir(p), spd = 150, tip = SHAPES[p.cfg.s].tip;
      [[tip[0], tip[1]], [-tip[0], tip[1]]].forEach(function (q) {
        var w2 = L2W(p, q[0], q[1]);
        spawn({ x: w2[0], y: w2[1], vx: td[0] * spd, vy: td[1] * spd, life: 0, max: 0.9, size: 1.3, type: "trail" });
      });
      exhausts(p.cfg).forEach(function (q) {
        var w3 = L2W(p, q[0], q[1] + 4);
        spawn({ x: w3[0], y: w3[1], vx: td[0] * spd + (Math.random() - .5) * 10, vy: td[1] * spd, life: 0, max: 0.7, size: p.cfg.k === "ab" ? 2.6 : 1.8, type: "trail" });
      });
    });
    if (dt) {
      df.parts.forEach(function (q) {
        q.life += dt;
        if (q.type === "flare") { q.vx *= 1 - 1.6 * dt; q.vy *= 1 - 1.6 * dt; if (Math.random() < .5) spawn({ x: q.x, y: q.y, vx: 0, vy: 0, life: 0, max: .6, size: 3, type: "smoke" }); }
        if (q.type === "chaff" || q.type === "spark") { q.vx *= 1 - 2.2 * dt; q.vy *= 1 - 2.2 * dt; }
        if (q.type === "smoke") q.size += dt * 6;
        q.x += q.vx * dt; q.y += q.vy * dt;
      });
      df.parts = df.parts.filter(function (q) { return q.life < q.max; });
      df.tracers.forEach(function (q) { q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt; });
      df.tracers = df.tracers.filter(function (q) { return q.life < q.max; });
      if (!df.eng && t >= df.nextAuto && df.playing) engage(1 - df.attacker);
    }
    var E = df.eng;
    if (E && dt) {
      E.t += dt;
      var A = df.planes[E.a], B = df.planes[E.b], an = L2W(A, 0, -52), bc = [B.x, B.y];
      if (E.t > 0.45 && E.t < 1.45 && Math.random() < 0.8) {
        var dx = bc[0] - an[0] + (Math.random() - .5) * B.sz * .5, dy = bc[1] - an[1], d = Math.hypot(dx, dy) || 1, v = 900;
        df.tracers.push({ x: an[0], y: an[1], vx: dx / d * v, vy: dy / d * v, life: 0, max: d / v * 0.95 });
      }
      if (E.t > 0.7 && !E.launched) { E.launched = true; E.lp = an.slice(); }
      if (E.t > 1.0 && !E.flares) {
        E.flares = true;
        var td = tailDir(B);
        for (var f = 0; f < 12; f++) {
          var sd = (f % 2 ? 1 : -1), w4 = L2W(B, sd * 4, 30);
          spawn({ x: w4[0], y: w4[1], vx: td[0] * (60 + Math.random() * 80) + (-td[1]) * sd * (40 + Math.random() * 90), vy: td[1] * (60 + Math.random() * 80) + td[0] * sd * (40 + Math.random() * 90), life: -f * 0.05, max: 1.7, size: 2.6, type: "flare" });
        }
        for (var c2 = 0; c2 < 30; c2++) { var ang = Math.random() * 6.283, sp = 40 + Math.random() * 120; spawn({ x: B.x, y: B.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: 1.2 + Math.random() * .5, size: 1.2, type: "chaff" }); }
      }
      if (E.launched && !E.boom) {
        var u = Math.min(1, (E.t - 0.7) / 1.25), e2 = u * u * (3 - 2 * u), td2 = tailDir(B);
        var end = [B.x + td2[0] * B.sz * 0.9 * u - td2[1] * E.side * B.sz * 0.75 * u, B.y + td2[1] * B.sz * 0.9 * u + td2[0] * E.side * B.sz * 0.75 * u];
        var mx = (E.lp[0] + end[0]) / 2, my = (E.lp[1] + end[1]) / 2, ddx = end[0] - E.lp[0], ddy = end[1] - E.lp[1], dl = Math.hypot(ddx, ddy) || 1;
        var cp = [mx - ddy / dl * E.side * dl * 0.5, my + ddx / dl * E.side * dl * 0.5];
        var q2 = function (s) { var o = 1 - s; return [o * o * E.lp[0] + 2 * o * s * cp[0] + s * s * end[0], o * o * E.lp[1] + 2 * o * s * cp[1] + s * s * end[1]]; };
        var prev = E.mp || E.lp; E.mp = q2(e2); E.mdir = Math.atan2(E.mp[1] - prev[1], E.mp[0] - prev[0]);
        spawn({ x: E.mp[0], y: E.mp[1], vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, life: 0, max: 1.1, size: 2.2, type: "smoke" });
        if (u >= 1) {
          E.boom = true; E.bp = E.mp.slice(); E.bt = E.t;
          for (var s3 = 0; s3 < 26; s3++) { var a3 = Math.random() * 6.283, v3 = 60 + Math.random() * 180; spawn({ x: E.bp[0], y: E.bp[1], vx: Math.cos(a3) * v3, vy: Math.sin(a3) * v3, life: 0, max: .5 + Math.random() * .5, size: 2, type: "spark" }); }
        }
      }
      if (E.t > 3.0) { df.eng = null; df.nextAuto = df.t + 3.2; }
    }
    dfHud();
  }
  function dfHud() {
    var E = df.eng, k, txt;
    if (!E) { k = "idle"; txt = t("dfStandby"); }
    else {
      var a = "(" + (E.a + 1) + ")", b = "(" + (E.b + 1) + ")";
      if (E.t < 0.45) { k = "trk" + E.a; txt = a + " " + t("dfTrack") + " → " + b; }
      else if (E.t < 0.7) { k = "lock" + E.a; txt = a + " " + t("dfLock") + " · " + b; }
      else if (E.t < 1.0) { k = "fox" + E.a; txt = a + " " + t("dfFox") + " → " + b; }
      else if (!E.boom) { k = "flr" + E.a; txt = b + " " + t("dfFlares"); }
      else { k = "dec" + E.a; txt = t("dfDecoy") + " · " + b; }
    }
    if (k === df.hudKey) return;
    df.hudKey = k;
    var h = $("df-hud");
    if (h) { h.className = "df-hud" + (E ? " hot a" + (E.a + 1) : ""); h.innerHTML = '<span class="df-blip" aria-hidden="true"></span>' + esc(txt); }
  }
  var COL = ["#C8102E", "#38BDF8"], GLOW = ["#FF4D63", "#7DD3FC"];
  function dfDraw() {
    var x = df.ctx; if (!x) return;
    var W = df.w, H = df.h, t = df.t;
    if (!W || !H || !df.colW) return;
    x.setTransform(df.dpr, 0, 0, df.dpr, 0, 0);
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#141920"); g.addColorStop(.5, "#0F1318"); g.addColorStop(1, "#141920");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // tactical grid (drifting)
    var gs = 28, off = (t * 10) % gs;
    x.lineWidth = 1;
    for (var gx = -gs + off; gx < W; gx += gs) { x.strokeStyle = Math.round((gx - off) / gs) % 4 === 0 ? "rgba(148,163,184,.10)" : "rgba(148,163,184,.045)"; x.beginPath(); x.moveTo(gx + .5, 0); x.lineTo(gx + .5, H); x.stroke(); }
    for (var gy = 0; gy < H; gy += gs) { x.strokeStyle = Math.round(gy / gs) % 4 === 0 ? "rgba(148,163,184,.10)" : "rgba(148,163,184,.045)"; x.beginPath(); x.moveTo(0, gy + .5); x.lineTo(W, gy + .5); x.stroke(); }
    // high-altitude cloud streaks
    for (var c = 0; c < 6; c++) {
      var cy = ((c * 97 + t * (14 + c * 3)) % (H + 120)) - 60, cx = (c * 173) % W;
      var cg = x.createLinearGradient(cx - 120, cy, cx + 120, cy); cg.addColorStop(0, "rgba(226,232,240,0)"); cg.addColorStop(.5, "rgba(226,232,240,.05)"); cg.addColorStop(1, "rgba(226,232,240,0)");
      x.fillStyle = cg; x.fillRect(cx - 120, cy, 240, 2 + (c % 3));
    }
    var P = df.planes; if (P.length < 2) return;
    // merge zone: range rings + separation line
    var mx = (P[0].x + P[1].x) / 2, my = (P[0].y + P[1].y) / 2, sep = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y);
    x.strokeStyle = "rgba(148,163,184,.14)"; x.setLineDash([2, 5]);
    [0.22, 0.38].forEach(function (f) { x.beginPath(); x.arc(mx, my, sep * f, 0, 6.283); x.stroke(); });
    x.setLineDash([4, 6]); x.lineDashOffset = -t * 30; x.strokeStyle = "rgba(226,232,240,.18)";
    x.beginPath(); x.moveTo(P[0].x, P[0].y + P[0].sz * .55); x.lineTo(P[1].x, P[1].y - P[1].sz * .55); x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
    x.fillStyle = "rgba(226,232,240,.35)"; x.font = "600 9px ui-monospace,SFMono-Regular,Menlo,monospace"; x.textAlign = "center";
    x.fillText("MERGE", mx, my + 3);
    // trails / smoke
    df.parts.forEach(function (q) {
      if (q.life < 0) return;
      var a = 1 - q.life / q.max;
      if (q.type === "trail") { x.fillStyle = "rgba(226,232,240," + (a * .22).toFixed(3) + ")"; x.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size); }
      else if (q.type === "smoke") { x.fillStyle = "rgba(203,213,225," + (a * .16).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
    });
    // radar cones (idle scan / engagement lock / selected envelope)
    var E = df.eng;
    P.forEach(function (p, i) {
      var nose = L2W(p, 0, -50), fwd = Math.atan2(-Math.cos(p.ang), Math.sin(p.ang)), half = 0.32, len = sep * 0.9, al = 0.07;
      var dir = fwd + Math.sin(t * 1.3 + i * 1.7) * 0.32;
      if (E && E.a === i && E.t < 2.4) { var o = P[1 - i]; dir = Math.atan2(o.y - nose[1], o.x - nose[0]); half = Math.max(0.06, 0.5 - E.t * 0.75); len = sep * 1.15; al = 0.22; }
      if (df.sel === i) { half = Math.max(half, 0.5); len = Math.max(len, sep * 1.25); al = Math.max(al, 0.18); }
      var rg = x.createRadialGradient(nose[0], nose[1], 0, nose[0], nose[1], len);
      rg.addColorStop(0, hexA(GLOW[i], al * 1.8)); rg.addColorStop(1, hexA(GLOW[i], 0));
      x.fillStyle = rg; x.beginPath(); x.moveTo(nose[0], nose[1]); x.arc(nose[0], nose[1], len, dir - half, dir + half); x.closePath(); x.fill();
      if (df.sel === i) {
        x.strokeStyle = hexA(GLOW[i], .45 + .2 * Math.sin(t * 4)); x.lineWidth = 1.5; x.setLineDash([6, 5]);
        x.beginPath(); x.arc(p.x, p.y, p.sz * .78, 0, 6.283); x.stroke();
        x.beginPath(); x.moveTo(nose[0], nose[1]); x.arc(nose[0], nose[1], len, dir - half, dir + half); x.closePath(); x.stroke(); x.setLineDash([]);
      }
    });
    // tracers
    x.lineCap = "round";
    df.tracers.forEach(function (q) {
      x.strokeStyle = "rgba(253,230,138,.95)"; x.lineWidth = 2; x.shadowColor = "#FBBF24"; x.shadowBlur = 8;
      x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x - q.vx * .018, q.y - q.vy * .018); x.stroke();
    });
    x.shadowBlur = 0;
    // planes
    P.forEach(function (p, i) { drawPlane(x, p, i, t); });
    // missile
    if (E && E.mp && !E.boom) {
      x.save(); x.translate(E.mp[0], E.mp[1]); x.rotate(E.mdir || 0);
      x.shadowColor = "#FDBA74"; x.shadowBlur = 14; x.fillStyle = "#FFF7ED"; x.beginPath(); x.arc(-7, 0, 3.2, 0, 6.283); x.fill();
      x.shadowBlur = 0; x.fillStyle = "#E5E7EB"; x.fillRect(-6, -1.4, 13, 2.8); x.restore();
    }
    // flares / chaff / sparks (glow on top)
    df.parts.forEach(function (q) {
      if (q.life < 0) return;
      var a = 1 - q.life / q.max;
      if (q.type === "flare") { x.shadowColor = "#FB923C"; x.shadowBlur = 14; x.fillStyle = "rgba(255,237,213," + a.toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size + a * 1.5, 0, 6.283); x.fill(); x.shadowBlur = 0; }
      else if (q.type === "chaff") { if (Math.random() < .7) { x.fillStyle = "rgba(226,232,240," + (a * .9).toFixed(3) + ")"; x.fillRect(q.x, q.y, 1.4, 1.4); } }
      else if (q.type === "spark") { x.fillStyle = "rgba(253,186,116," + a.toFixed(3) + ")"; x.fillRect(q.x - 1, q.y - 1, 2.2, 2.2); }
    });
    if (E && E.boom && E.t - E.bt < 0.5) {
      var bu = (E.t - E.bt) / 0.5; x.strokeStyle = "rgba(254,215,170," + (1 - bu).toFixed(3) + ")"; x.lineWidth = 3 * (1 - bu) + .5;
      x.beginPath(); x.arc(E.bp[0], E.bp[1], 6 + bu * 34, 0, 6.283); x.stroke();
      x.fillStyle = "rgba(255,247,237," + ((1 - bu) * .8).toFixed(3) + ")"; x.beginPath(); x.arc(E.bp[0], E.bp[1], 7 * (1 - bu) + 2, 0, 6.283); x.fill();
    }
    // lock reticle
    if (E && E.t > 0.1 && E.t < 2.3) {
      var B = P[E.b], u = Math.min(1, (E.t - 0.1) / 0.45), ez = 1 - Math.pow(1 - u, 3), r = B.sz * (1.25 - 0.7 * ez) * 0.75, rot = (1 - ez) * Math.PI / 2;
      var locked = u >= 1, colr = locked ? GLOW[E.a] : "rgba(226,232,240,.85)";
      x.save(); x.translate(B.x, B.y); x.rotate(rot); x.strokeStyle = colr; x.lineWidth = locked ? 2.2 : 1.4;
      if (locked) { x.shadowColor = GLOW[E.a]; x.shadowBlur = 10; }
      for (var k = 0; k < 4; k++) { x.save(); x.rotate(k * Math.PI / 2); x.beginPath(); x.moveTo(-r, -r + r * .35); x.lineTo(-r, -r); x.lineTo(-r + r * .35, -r); x.stroke(); x.restore(); }
      x.beginPath(); x.arc(0, 0, 2.5, 0, 6.283); x.stroke(); x.restore(); x.shadowBlur = 0;
      if (locked && Math.floor(E.t * 8) % 2 === 0) { x.fillStyle = GLOW[E.a]; x.font = "800 10px ui-monospace,SFMono-Regular,Menlo,monospace"; x.textAlign = "center"; x.fillText("LOCK", B.x, B.y - r - 6); }
    }
    // vignette
    var vg = x.createRadialGradient(W * .35, H / 2, Math.min(W, H) * .3, W * .35, H / 2, Math.max(W, H) * .75);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.35)"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  }
  function hexA(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; }
  function drawPlane(x, p, i, t) {
    var S = SHAPES[p.cfg.s], ph = shapePaths(p.cfg.s), k = p.sz / 100;
    x.save(); x.translate(p.x, p.y); x.rotate(p.ang); x.scale(p.sx * k, k);
    // exhaust plumes (behind the airframe)
    exhausts(p.cfg).forEach(function (q, n) {
      var ab = p.cfg.k === "ab", fl = ab ? 16 + Math.sin(t * 38 + n * 2) * 3 + Math.random() * 3 : 6 + Math.random() * 2, wd = ab ? 3.4 : 2.4;
      var pg = x.createLinearGradient(0, q[1], 0, q[1] + fl);
      pg.addColorStop(0, ab ? "rgba(255,255,255,.95)" : "rgba(255,237,213,.7)"); pg.addColorStop(.25, ab ? "rgba(253,186,116,.9)" : "rgba(251,146,60,.35)");
      pg.addColorStop(.6, ab ? "rgba(239,68,68,.55)" : "rgba(251,146,60,.1)"); pg.addColorStop(1, "rgba(239,68,68,0)");
      x.fillStyle = pg; x.beginPath(); x.moveTo(q[0] - wd, q[1]); x.quadraticCurveTo(q[0], q[1] + fl * 1.3, q[0] + wd, q[1]); x.closePath(); x.fill();
      if (ab) { x.shadowColor = "#FB923C"; x.shadowBlur = 18 / k; x.fillStyle = "rgba(255,247,237,.9)"; x.beginPath(); x.arc(q[0], q[1] + 1, 1.8, 0, 6.283); x.fill(); x.shadowBlur = 0; }
    });
    // airframe
    var bg = x.createLinearGradient(-40, -50, 40, 50); bg.addColorStop(0, "#F1F5F9"); bg.addColorStop(.55, "#B6BFCB"); bg.addColorStop(1, "#7B8594");
    x.shadowColor = GLOW[i]; x.shadowBlur = (df.sel === i ? 22 : 12) / k;
    x.fillStyle = bg; x.fill(ph.body); x.shadowBlur = 0;
    ph.parts.forEach(function (pp) { x.fill(pp); });
    (S.nac || []).forEach(function (n) { [1, -1].forEach(function (sd) { x.fillStyle = "#8D97A5"; x.fillRect(sd * n[0] - n[3] / 2, n[1], n[3], n[2] - n[1]); }); });
    x.lineJoin = "round"; x.strokeStyle = COL[i]; x.lineWidth = 1.4 / Math.min(1, k * 1.2);
    x.stroke(ph.body); ph.parts.forEach(function (pp) { x.stroke(pp); });
    // fins, panel lines
    x.strokeStyle = "rgba(51,65,85,.85)"; x.lineWidth = 1.8;
    (S.fins || []).forEach(function (f) { x.beginPath(); x.moveTo(f[0], f[1]); x.lineTo(f[2], f[3]); x.stroke(); if (f[0]) { x.beginPath(); x.moveTo(-f[0], f[1]); x.lineTo(-f[2], f[3]); x.stroke(); } });
    x.lineWidth = .8; x.strokeStyle = "rgba(51,65,85,.5)";
    (S.lines || []).forEach(function (l) { [1, -1].forEach(function (sd) { x.beginPath(); x.moveTo(sd * l[0][0], l[0][1]); x.lineTo(sd * l[1][0], l[1][1]); x.stroke(); }); });
    // canopy
    var cp = S.canopy, cg = x.createLinearGradient(0, cp[1] - cp[3], 0, cp[1] + cp[3]); cg.addColorStop(0, "#0B1220"); cg.addColorStop(.4, "#334155"); cg.addColorStop(1, "#0B1220");
    x.fillStyle = cg; x.beginPath(); x.ellipse(cp[0], cp[1], cp[2], cp[3], 0, 0, 6.283); x.fill();
    x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(cp[0] - cp[2] * .35, cp[1] - cp[3] * .3, cp[2] * .25, cp[3] * .35, 0, 0, 6.283); x.fill();
    // spinning props
    props(p.cfg).forEach(function (q, n) {
      var r = q[2] / 2, a0 = t * 40 + n;
      x.fillStyle = "rgba(226,232,240,.16)"; x.beginPath(); x.ellipse(q[0], q[1], r, 1.6, 0, 0, 6.283); x.fill();
      x.strokeStyle = "rgba(241,245,249,.55)"; x.lineWidth = 1.2;
      for (var b = 0; b < 2; b++) { var c = Math.cos(a0 + b * Math.PI / 2) * r; x.beginPath(); x.moveTo(q[0] - c, q[1]); x.lineTo(q[0] + c, q[1]); x.stroke(); }
      x.fillStyle = "#475569"; x.beginPath(); x.arc(q[0], q[1], 1.6, 0, 6.283); x.fill();
    });
    x.restore();
    // number tag
    var tx = p.x - p.sz * .5, ty = p.y - p.sz * .42;
    x.fillStyle = COL[i]; x.beginPath(); x.arc(tx, ty, 10, 0, 6.283); x.fill();
    x.fillStyle = "#fff"; x.font = "800 11px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), tx, ty + .5); x.textBaseline = "alphabetic";
  }
  function dfCanvasClick(e) {
    if (!df.cv) return;
    var r = df.cv.getBoundingClientRect(), sc = r.width / (df.w || r.width || 1), mx = (e.clientX - r.left) / sc, my = (e.clientY - r.top) / sc, hit = -1;
    df.planes.forEach(function (p, i) { if (Math.hypot(mx - p.x, my - p.y) < p.sz * .6) hit = i; });
    if (hit !== -1) dfSelect(hit);
  }
  function dfSelect(i) { df.sel = df.sel === i ? -1 : i; dfSoft(); }
  // re-render callouts/labels but keep the running simulation
  function dfSoft() {
    var st = $("df-stage"); if (!st) return;
    var p = dfPair();
    var c = st.querySelectorAll(".df-call");
    var tmp = document.createElement("div");
    [0, 1].forEach(function (i) { tmp.innerHTML = calloutHTML(p[i], p[1 - i], i); c[i].parentNode.replaceChild(tmp.firstChild, c[i]); });
    dfResize(); if (!df.raf) dfDraw();
  }
  function dfAction(el) {
    var a = el.getAttribute("data-df");
    if (a === "fire") {
      engage(df.sel !== -1 ? df.sel : (df.eng ? 1 - df.eng.a : 1 - df.attacker));
      if (!df.raf) { if (df.reduce && !df.playing) { for (var n = 0; n < 75; n++) dfStep(1 / 60); dfDraw(); } else dfStart(); }
    } else if (a === "play") {
      df.playing = !df.playing;
      el.setAttribute("aria-pressed", df.playing);
      el.innerHTML = df.playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>' + esc(t("dfPause")) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>' + esc(t("dfPlay"));
      if (df.playing) { df.nextAuto = df.t + 1; dfStart(); } else dfHalt();
    } else if (a === "swap") {
      df.swap = !df.swap; df.eng = null; df.tracers = []; df.parts = []; if (df.sel !== -1) df.sel = 1 - df.sel; df.key = state.cmp.join("|"); dfRender();
    } else if (a === "pair") {
      df.pair = el.getAttribute("data-dfp").split(",").map(Number); df.swap = false; df.sel = -1; df.eng = null; df.tracers = []; df.parts = []; dfRender();
    }
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) dfHalt(); else if (df.live && df.playing) dfStart(); });
  document.addEventListener("keydown", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-dfsel]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); dfSelect(+el.getAttribute("data-dfsel")); }
  });

  if (L) L.on(function () { applyStatic(); render(); if (openId) renderDrawer(); if (!$("cmp-modal").hidden) renderModal(); });
  bind();
  applyStatic();
  fetch("./data/equipment.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) {
      data = d;
      items = d.platforms || [];
      ["Navy", "Army", "Air Force"].forEach(function (b) { CATS[b] = ALLCATS.filter(function (c) { return items.some(function (i) { return i.branch === b && i.category === c; }); }); });
      $("st-total").textContent = items.length;
      applyStatic();
      render();
      var h = decodeURIComponent(location.hash.slice(1));
      if (h) openDrawer(h);
    })
    .catch(function (err) {
      $("eq-grid").innerHTML = '<div class="empty"><strong>Could not load equipment data.</strong><br>' + esc(err.message) + '</div>';
    });
})();
