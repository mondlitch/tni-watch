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
