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
      propulsion: "Propulsion", engine: "Engine", ceiling: "Service ceiling", radar: "Radar / sensors", stealth: "Observability", defence: "Self-protection", category: "Category", status: "Status",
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
      propulsion: "Propulsi", engine: "Mesin", ceiling: "Batas ketinggian", radar: "Radar / sensor", stealth: "Tingkat siluman", defence: "Perlindungan diri", category: "Kategori", status: "Status",
      count: "{n} ditampilkan"
    }
  };
  var ALLCATS = ["submarines", "frigates", "patrol", "amphibious", "support", "tanks", "armour", "artillery", "airdef", "fighters", "transports", "helicopters", "trainers", "uavs"];
  var CATS = {};
  var SPEC_ORDER = ["displacement", "weight", "length", "speed", "range", "ceiling", "payload", "crew", "propulsion", "engine", "radar", "stealth", "aircraft", "armament", "defence"];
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
    if (v && typeof v === "object") return v[lang()] || v.en || "";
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
      return '<div' +  (/^(armament|aircraft|radar|defence|stealth)$/.test(k) ? ' class="wide"' : "") + '><dt>' + esc(specLabel(k)) + '</dt><dd>' + esc(val(it.specs[k])) + '</dd></div>';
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
    $("cmp-modal").hidden = false;
    document.body.classList.add("noscroll");
    renderModal();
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
    en: { dfEyebrow: "Top-down view · Spec-driven dogfight", dfTitle: "Head-to-head", dfEngage: "Engage / Fire", dfPause: "Pause", dfPlay: "Play", dfSwap: "Swap", dfRaceNext: "Next spec",
      dfHint: "Speed, agility, radar cone, lock time, weapons and countermeasures all come from each plane's listed specs. Tap a plane to highlight its radar envelope.",
      dfNote: "Spec-based visual illustration of listed figures — not a real-world combat prediction.",
      dfEdge: "Edge", dfNoLead: "No listed spec edge", dfPairs: "Pick a pair",
      dfAria: "Animated top-down dogfight driven by listed specs: {a} (1) at the top facing down, {b} (2) at the bottom facing up.",
      dfModeArm: "Spec-driven engagement", dfModeMix: "Armed vs unarmed", dfModeRace: "Unarmed flight comparison",
      dfMax: "max", dfCruise: "cruise", dfRadius: "radius", dfFerry: "ferry", dfNA: "Not published", dfNoRadar: "No radar", dfUnarmed: "Unarmed", dfFlaresS: "flares", dfCannon: "cannon", dfMG: "guns",
      dfSpeedL: "Speed", dfCruiseL: "Cruise speed", dfRangeL: "Range", dfCeilL: "Ceiling", dfRadarL: "Radar", dfArmL: "Armament", dfPayL: "Payload",
      eSpeed: "+Speed", eRange: "+Range", eCeil: "+Ceiling", eStealth: "+Stealth", eAesa: "+AESA", eRadar: "+Radar", eBvr: "+BVR", eArmed: "+Armed", ePay: "+Payload", eCm: "+Flares",
      dfMerge: "Merge · {a} {ra} vs {b} {rb}", dfIdleUn: "{b} unarmed — evasive flying only", dfIdleUnF: "{b} unarmed — defensive countermeasures only",
      dfTrack: "{a} {r} tracking {b}", dfHunt: "{b} low-RCS profile delays {a} radar lock", dfLock: "{a} {r} lock on {b}",
      dfLockS: "{a} AESA lock — stealth delays {b} return", dfFast: "{a} AESA lock — {b} non-stealth airframe locks fast", dfVis: "{a} FLIR / visual tracking {b}",
      dfBvr: "{a} launches {m} BVR", dfWvr: "{a} closes to WVR — {m} away", dfGun: "{a} {m} gun burst at {b}",
      dfFlr: "{b} pops flares & chaff", dfFlrU: "{b} unarmed — popping flares", dfEvU: "{b} unarmed, no countermeasures — banking hard to evade",
      dfDecoy: "{m} decoyed by {b} flares", dfMiss: "{m} defeated — {b} out-turns it", dfGunMiss: "Burst misses — {b} breaks away",
      dfNoWeap: "{a} unarmed — never fires; {b} engages", dfRaceHud: "{k}: {a} {va} vs {b} {vb}" },
    id: { dfEyebrow: "Tampak atas · Dogfight berbasis spesifikasi", dfTitle: "Duel berhadapan", dfEngage: "Serang / Tembak", dfPause: "Jeda", dfPlay: "Putar", dfSwap: "Tukar", dfRaceNext: "Spek berikutnya",
      dfHint: "Kecepatan, kelincahan, kerucut radar, waktu kunci, senjata, dan penangkal semuanya berasal dari spesifikasi tercatat tiap pesawat. Ketuk pesawat untuk menyorot jangkauan radarnya.",
      dfNote: "Ilustrasi visual berbasis spesifikasi tercatat — bukan prediksi pertempuran nyata.",
      dfEdge: "Unggul", dfNoLead: "Tidak ada keunggulan spesifikasi tercatat", dfPairs: "Pilih pasangan",
      dfAria: "Animasi dogfight tampak atas berbasis spesifikasi: {a} (1) di atas menghadap ke bawah, {b} (2) di bawah menghadap ke atas.",
      dfModeArm: "Duel berbasis spesifikasi", dfModeMix: "Bersenjata vs tak bersenjata", dfModeRace: "Perbandingan terbang tanpa senjata",
      dfMax: "maks.", dfCruise: "jelajah", dfRadius: "radius", dfFerry: "feri", dfNA: "Belum dirilis", dfNoRadar: "Tanpa radar", dfUnarmed: "Tak bersenjata", dfFlaresS: "flare", dfCannon: "kanon", dfMG: "senapan mesin",
      dfSpeedL: "Kecepatan", dfCruiseL: "Kecepatan jelajah", dfRangeL: "Jangkauan", dfCeilL: "Plafon", dfRadarL: "Radar", dfArmL: "Senjata", dfPayL: "Muatan",
      eSpeed: "+Kecepatan", eRange: "+Jangkauan", eCeil: "+Ketinggian", eStealth: "+Siluman", eAesa: "+AESA", eRadar: "+Radar", eBvr: "+BVR", eArmed: "+Bersenjata", ePay: "+Muatan", eCm: "+Flare",
      dfMerge: "Berpapasan · {a} {ra} vs {b} {rb}", dfIdleUn: "{b} tak bersenjata — hanya manuver menghindar", dfIdleUnF: "Pesawat angkut tak bersenjata {b} — suar pertahanan saja",
      dfTrack: "{a} {r} melacak {b}", dfHunt: "Profil RCS rendah {b} menunda kuncian radar {a}", dfLock: "{a} {r} mengunci {b}",
      dfLockS: "{a} kunci AESA — siluman menunda balasan {b}", dfFast: "{a} kunci AESA — badan {b} non-siluman cepat terkunci", dfVis: "{a} melacak {b} dengan FLIR / visual",
      dfBvr: "{a} meluncurkan {m} BVR", dfWvr: "{a} merapat ke jarak dekat — {m} meluncur", dfGun: "{a} menembakkan senjata {m} ke {b}",
      dfFlr: "{b} melepas flare & chaff", dfFlrU: "{b} tak bersenjata — melepas suar", dfEvU: "{b} tak bersenjata, tanpa penangkal — menikung tajam menghindar",
      dfDecoy: "{m} terkecoh flare {b}", dfMiss: "{m} gagal — {b} menikung lolos", dfGunMiss: "Tembakan meleset — {b} menghindar",
      dfNoWeap: "{a} tak bersenjata — tidak pernah menembak; {b} menyerang", dfRaceHud: "{k}: {a} {va} vs {b} {vb}" }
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
  // ---- listed-spec driven profile (data/equipment.json -> flight) ----
  var SHORT = { "rafale": "Rafale", "j-10ce": "J-10CE", "kaan": "KAAN", "kf-21": "KF-21", "flanker": "Flanker", "f-15ex": "F-15EX", "f-16": "F-16", "t-50i": "T-50i",
    "hawk-209": "Hawk 209", "m-346f": "M-346F", "super-tucano": "Super Tucano", "kt-1b": "KT-1B", "g120tp": "G120TP", "pc-21": "PC-21", "a400m": "A400M", "c-130j": "C-130J",
    "c-130h": "C-130H", "cn235-mpa": "CN-235 MPA", "cn235-c295": "C-295", "nc212": "NC212", "n219": "N219", "b737-mpa": "B737 MPA", "pc-24": "PC-24", "falcon-8x": "Falcon 8X" };
  var RADAR = { aesa: { len: 1.3, half: .42, scan: 2.6, lock: .45 }, aesaL: { len: 1.05, half: .36, scan: 2.2, lock: .55 }, mech: { len: .92, half: .3, scan: 1.05, lock: .8 },
    maritime: { len: .7, half: .16, scan: 1.7, lock: 0, sweep: true }, wx: { len: .42, half: .22, scan: .6, lock: 0, wx: true }, none: { len: 0, half: 0, scan: 0, lock: .65 } };
  var RADAR_RANK = { aesa: 4, aesaL: 3, mech: 2, maritime: 1, wx: 0, none: 0 }, OBS_RANK = { lo: 4, rcs: 3, g45: 2, g4: 1, lca: 1, trainer: 0, transport: 0, mpa: 0 };
  function FL(it) { return (it && it.flight) || {}; }
  function pace(it) { var f = FL(it); return f.mach && f.mach >= 1 ? f.mach * 1225 : (f.maxKmh || (f.mach ? f.mach * 1225 : 0) || f.cruiseKmh || 400); }
  function rangeV(it) { var f = FL(it); return f.combatKm || f.rangeKm || f.ferryKm || null; }
  function rangePair(a, b) {
    var fa = FL(a), fb = FL(b), ks = ["combatKm", "rangeKm", "ferryKm"];
    for (var i = 0; i < ks.length; i++) if (fa[ks[i]] && fb[ks[i]]) return [fa[ks[i]], fb[ks[i]]];
    var x = fa.ferryKm || fa.rangeKm, y = fb.ferryKm || fb.rangeKm;
    return x && y ? [x, y] : [null, null];
  }
  function isLO(o) { return o === "lo" || o === "rcs"; }
  function prof(it) {
    var f = FL(it), c = PLANES[it.id], p = pace(it), sn = Math.min(1, p / 2655);
    var heavy = c.s === "quad" || c.s === "airliner" || c.s === "twintp";
    var ag = f.arm === "bvr" ? 0.82 + 0.18 * sn : f.arm === "wvr" ? (c.k === "tp" ? 0.6 : 0.72) : c.s === "tprop" ? 0.5 : c.s === "bizjet" ? 0.3 : 0.16;
    return { sn: sn, pace: p, mach: f.mach || p / 1225, ag: ag, heavy: heavy, R: RADAR[f.radar || "none"], radar: f.radar || "none", arm: f.arm || "none", cm: !!f.cm, obs: f.obs || "transport", f: f,
      sup: c.k === "ab" && (f.maxKmh || 0) > 1300 };
  }
  function nf(n) { return Math.round(n).toLocaleString(lang() === "id" ? "id-ID" : "en-US"); }
  function machS(m) { return lang() === "id" ? String(m).replace(".", ",") : String(m); }
  function kmh() { return lang() === "id" ? "km/jam" : "km/h"; }
  function speedS(it) {
    var f = FL(it);
    if (f.mach && f.mach >= 1) return "Mach " + machS(f.mach) + (f.maxKmh ? " · " + nf(f.maxKmh) + " " + kmh() : "");
    if (f.maxKmh) return nf(f.maxKmh) + " " + kmh() + " " + t("dfMax");
    if (f.mach) return "Mach " + machS(f.mach) + " " + t("dfMax") + (f.cruiseKmh ? " · " + nf(f.cruiseKmh) + " " + kmh() + " " + t("dfCruise") : "");
    if (f.cruiseKmh) return nf(f.cruiseKmh) + " " + kmh() + " " + t("dfCruise");
    return "—";
  }
  function rangeS(it) {
    var f = FL(it);
    if (f.combatKm) return nf(f.combatKm) + " km " + t("dfRadius");
    if (f.rangeKm) return nf(f.rangeKm) + " km";
    if (f.ferryKm) return nf(f.ferryKm) + " km " + t("dfFerry");
    return t("dfNA");
  }
  function ceilS(it) { var f = FL(it); return f.ceilingM ? nf(f.ceilingM) + " m" : "—"; }
  function payS(it) { var f = FL(it); return f.payloadKg ? (f.payloadKg >= 1000 ? machS(+(f.payloadKg / 1000).toFixed(1)) + " t" : nf(f.payloadKg) + " kg") : "—"; }
  var RN_ID = { "Weather / nav": "Cuaca / navigasi", "Weather": "Cuaca", "FLIR (no radar)": "FLIR (tanpa radar)" };
  function radarS(it) { var r = radarS0(it); return lang() === "id" && RN_ID[r] ? RN_ID[r] : r; }
  function radarS0(it) { var f = FL(it); return f.radar === "none" ? (f.radarName && f.radarName !== "—" ? f.radarName : t("dfNoRadar")) : (f.radarName || "—"); }
  function armS(it) {
    var f = FL(it);
    if (f.arm === "none" || !f.arm) return t("dfUnarmed") + (f.cm ? " · " + t("dfFlaresS") : "");
    var o = [];
    if (f.bvr) o.push(f.bvr);
    if (f.wvr) o.push(f.wvr);
    if (f.gun) o.push(/pod/.test(f.gun) ? (lang() === "id" ? "pod kanon" : "gun pod") : f.gun + " " + t(/12\.7/.test(f.gun) ? "dfMG" : "dfCannon"));
    return o.join(" · ");
  }
  function rClass(i) { var r = df.planes[i].pr.radar; return r === "aesa" || r === "aesaL" ? "AESA" : r === "none" ? "FLIR" : r === "maritime" ? (lang() === "id" ? "radar maritim" : "maritime radar") : r === "wx" ? (lang() === "id" ? "radar cuaca" : "weather radar") : "radar"; }
  function edges(a, b) {
    var fa = FL(a), fb = FL(b), out = [], gt = function (x, y) { return x != null && y != null && x > y * 1.02; };
    if (gt(pace(a), pace(b))) out.push(t("eSpeed"));
    var rp = rangePair(a, b); if (gt(rp[0], rp[1])) out.push(t("eRange"));
    if (gt(fa.ceilingM, fb.ceilingM)) out.push(t("eCeil"));
    if (isLO(fa.obs) && OBS_RANK[fa.obs] > (OBS_RANK[fb.obs] || 0)) out.push(t("eStealth"));
    if ((fa.radar === "aesa" || fa.radar === "aesaL") && fb.radar !== "aesa" && fb.radar !== "aesaL") out.push(t("eAesa"));
    else if ((RADAR_RANK[fa.radar] || 0) > (RADAR_RANK[fb.radar] || 0) && fa.radar !== "aesa") out.push(t("eRadar"));
    if (fa.arm === "bvr" && fb.arm !== "bvr") out.push(t("eBvr"));
    else if (fa.arm === "wvr" && (!fb.arm || fb.arm === "none")) out.push(t("eArmed"));
    if (gt(fa.payloadKg, fb.payloadKg)) out.push(t("ePay"));
    if (fa.cm && !fb.cm) out.push(t("eCm"));
    return out;
  }
  function raceMetrics(a, b) {
    var cr = FL(a).cruiseKmh && FL(b).cruiseKmh;
    return [cr ? { l: "dfCruiseL", v: function (it) { return FL(it).cruiseKmh; }, s: function (it) { return nf(FL(it).cruiseKmh) + " " + kmh(); } } : { l: "dfSpeedL", v: pace, s: speedS, b: function (it) { var f = FL(it); return f.mach && f.mach >= 1 ? "Mach " + machS(f.mach) : nf(f.maxKmh || f.cruiseKmh || pace(it)) + " " + kmh(); } }, { l: "dfRangeL", v: rangeV, s: rangeS, b: function (it) { return nf(rangeV(it)) + " km"; } }, { l: "dfCeilL", v: function (it) { return FL(it).ceilingM || null; }, s: ceilS },
      { l: "dfPayL", v: function (it) { return FL(it).payloadKg || null; }, s: payS }].filter(function (m) { return m.v(a) != null && m.v(b) != null; });
  }

  var df = { key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, h: 0, dpr: 1, t: 0, last: 0,
    planes: [], parts: [], tracers: [], eng: null, nextAuto: 1.4, attacker: 0, hudKey: "", reduce: false, live: false, scroll: 0, race: false, raceK: 0, raceT: 0, raceP: 0, noWeap: null };
  function dfPair() {
    var sel = state.cmp.map(byId), p = [sel[df.pair[0]], sel[df.pair[1]]];
    return df.swap ? [p[1], p[0]] : p;
  }
  function calloutHTML(it, other, idx) {
    var rows = [[t("dfSpeedL"), speedS(it)], [t("dfRangeL"), rangeS(it)], [t("dfCeilL"), ceilS(it)], [t("dfRadarL"), radarS(it)], [t("dfArmL"), armS(it), 1]];
    var on = df.sel === idx, E2 = edges(it, other);
    return '<div class="df-call df-c' + (idx + 1) + (on ? " on" : "") + '" data-dfsel="' + idx + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
      '<div class="df-call-hd"><span class="df-num" aria-hidden="true">' + (idx + 1) + '</span><div class="df-nm"><strong>' + esc(it.name) + '</strong><span>' + esc(val(it.specs && it.specs.stealth ? it.specs.stealth : it.cls)) + '</span></div></div>' +
      '<div class="df-st">' + statusBadge(it) + '</div>' +
      '<dl class="df-specs">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="w"' : "") + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join("") + '</dl>' +
      '<div class="df-leads"><span class="df-leads-h">' + esc(t("dfEdge")) + '</span>' + (E2.length ? E2.map(function (l) { return '<span class="df-edge">' + esc(l) + '</span>'; }).join("") : '<span class="df-chip muted">' + esc(t("dfNoLead")) + '</span>') + '</div>' +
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
    var race = p.every(function (it) { return FL(it).arm === "none" || !FL(it).arm; }), mix = !race && p.some(function (it) { return FL(it).arm === "none"; });
    var pairs = sel.length === 3 ? [[0, 1], [0, 2], [1, 2]] : [];
    dfStop();
    wrap.hidden = false;
    wrap.innerHTML =
      '<section class="df" aria-label="' + esc(t("dfEyebrow")) + '">' +
      '<div class="df-head"><div class="df-ttl"><span class="df-eb">' + esc(t("dfEyebrow")) + '</span><strong>' + esc(p[0].name) + ' <i>vs</i> ' + esc(p[1].name) + '</strong><span class="df-mode' + (race ? ' un' : mix ? ' mix' : '') + '">' + esc(t(race ? "dfModeRace" : mix ? "dfModeMix" : "dfModeArm")) + '</span></div>' +
      (pairs.length ? '<div class="df-pairs" role="group" aria-label="' + esc(t("dfPairs")) + '">' + pairs.map(function (q) {
        var on = q[0] === df.pair[0] && q[1] === df.pair[1];
        return '<button type="button" data-df="pair" data-dfp="' + q.join(",") + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + (q[0] + 1) + ' vs ' + (q[1] + 1) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="df-tools"><button type="button" class="df-btn df-fire" data-df="fire"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>' + esc(t(race ? "dfRaceNext" : "dfEngage")) + '</button>' +
      '<button type="button" class="df-btn" data-df="play" aria-pressed="' + df.playing + '">' + (df.playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>' + esc(t("dfPause")) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>' + esc(t("dfPlay"))) + '</button>' +
      '<button type="button" class="df-btn" data-df="swap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v16M3 7l4-4 4 4M17 21V5M13 17l4 4 4-4"/></svg>' + esc(t("dfSwap")) + '</button></div></div>' +
      '<div class="df-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(t("dfAria", { a: p[0].name, b: p[1].name })) + '"></canvas>' +
      calloutHTML(p[0], p[1], 0) +
      '<div class="df-hud" id="df-hud" aria-live="polite"></div>' +
      calloutHTML(p[1], p[0], 1) + '</div>' +
      '<p class="df-foot"><span>' + esc(t("dfHint")) + '</span> <span class="df-note">' + esc(t("dfNote")) + '</span></p></section>';
    df.planes = p.map(function (it, i) { return { it: it, cfg: PLANES[it.id], pr: prof(it), i: i, x: 0, y: 0, ang: 0, sx: 1, sz: 100, ph: i ? 2.1 : 0, wph: 0, ev: 0 }; });
    df.race = race; df.raceT = 0; df.raceP = 0; df.noWeap = null; if (race) df.eng = null;
    df.hudKey = "";
    df.cv = $("df-cv"); df.ctx = df.cv.getContext("2d");
    df.cv.addEventListener("click", dfCanvasClick);
    dfResize();
    if (window.ResizeObserver) { df.ro = new ResizeObserver(function () { dfResize(); dfStep(0); dfDraw(); }); df.ro.observe($("df-stage")); }
    df.live = true;
    dfStep(0);
    dfDraw();
    if (df.playing) dfStart();
    window.requestAnimationFrame(function () { if (!df.live) return; dfResize(); dfStep(0); dfDraw(); });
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
      p.sz = Math.max(76, Math.min(colW * 0.82, ch * 0.92, 236));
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
  function armedIdx() { var o = []; df.planes.forEach(function (p, i) { if (p.pr.arm !== "none") o.push(i); }); return o; }
  function lockTime(A, B) {
    var l = A.pr.R.lock || .65, m = 1;
    if (B.pr.obs === "lo") m = 2.6; else if (B.pr.obs === "rcs") m = 1.7;
    else if (isLO(A.pr.obs) && (A.pr.radar === "aesa")) m = 0.6;
    else if (B.pr.heavy) m = 0.85;
    return l * m;
  }
  function engage(a) {
    var arm = armedIdx(); df.noWeap = null;
    if (!arm.length) { df.eng = null; return; }
    if (df.planes[a].pr.arm === "none") { df.noWeap = a; a = arm[0]; }
    var A = df.planes[a], B = df.planes[1 - a], f = A.pr.f, lt = lockTime(A, B);
    var mode = A.pr.arm === "bvr" ? "bvr" : (f.wvr ? "wvr" : "gun");
    var lockAt = 0.35 + lt, fireAt = lockAt + 0.35, dur = mode === "bvr" ? 1.55 : mode === "wvr" ? 0.85 : 0;
    df.attacker = a;
    df.eng = { a: a, b: 1 - a, t: 0, mode: mode, lockAt: lockAt, fireAt: fireAt, dur: dur, hunt: isLO(B.pr.obs), fast: isLO(A.pr.obs) && A.pr.radar === "aesa" && !isLO(B.pr.obs),
      mname: mode === "bvr" ? f.bvr : mode === "wvr" ? f.wvr : f.gun, gun: f.gun, side: Math.random() < .5 ? -1 : 1, def: B.pr.cm ? "flares" : "evade", unB: B.pr.arm === "none",
      defd: false, launched: false, boom: false, lp: null, mp: null, end: fireAt + (mode === "gun" ? 1.9 : dur + 1.3) };
  }
  function dfStep(dt) {
    if (!df.colW) return;
    df.t += dt;
    var t = df.t, P = df.planes;
    df.scroll += dt * (5 + 48 * ((P[0] ? P[0].pr.sn : 0) + (P[1] ? P[1].pr.sn : 0)) / 2);
    P.forEach(function (p, i) {
      var pr = p.pr, ev = p.ev || 0, fq = 0.32 + 0.95 * pr.ag + ev * 0.6;
      p.wph = (p.wph || p.ph) + dt * fq;
      var w = p.wph, amp = df.colW * (0.025 + 0.115 * pr.ag + 0.06 * Math.min(1, ev));
      p.x = p.bx + Math.sin(w) * amp;
      p.y = p.by + Math.sin(t * 0.53 + p.ph) * (pr.heavy ? 3 : 6);
      var vx = Math.cos(w) * amp * fq;
      p.sx = 1 - (0.05 + 0.27 * pr.ag + 0.15 * Math.min(1, ev)) * Math.abs(Math.sin(w));
      var yaw = Math.atan(vx / 260);
      p.ang = i === 0 ? Math.PI - yaw : yaw;
      if (!dt) return;
      p.ev = Math.max(0, ev - dt * 0.6);
      var td = tailDir(p), spd = 60 + 270 * pr.sn, tip = SHAPES[p.cfg.s].tip;
      [[tip[0], tip[1]], [-tip[0], tip[1]]].forEach(function (q) {
        var w2 = L2W(p, q[0], q[1]);
        spawn({ x: w2[0], y: w2[1], vx: td[0] * spd, vy: td[1] * spd, life: 0, max: 0.6 + 0.5 * pr.sn, size: 1.3, type: "vort" });
      });
      if (p.cfg.k === "tp") (SHAPES[p.cfg.s].nac || []).forEach(function (n) { [n[0], -n[0]].forEach(function (nx) { var w5 = L2W(p, nx, n[2] + 2); spawn({ x: w5[0], y: w5[1], vx: td[0] * spd, vy: td[1] * spd, life: 0, max: 0.5, size: 1.1, type: "trail" }); }); });
      exhausts(p.cfg).forEach(function (q) {
        var w3 = L2W(p, q[0], q[1] + 4);
        spawn({ x: w3[0], y: w3[1], vx: td[0] * spd + (Math.random() - .5) * 10, vy: td[1] * spd, life: 0, max: pr.sup ? 0.8 : 0.5, size: pr.sup ? 2.2 + pr.mach * 0.5 : 1.6, type: "trail" });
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
      if (df.race) { df.raceT += dt; df.raceP = Math.min(1, df.raceP + dt * 1.4); if (df.playing && df.raceT > 3.6) { df.raceT = 0; df.raceK++; df.raceP = 0; } }
      else if (!df.eng && t >= df.nextAuto && df.playing) { var arm = armedIdx(); if (arm.length) engage(arm.length === 2 ? 1 - df.attacker : arm[0]); }
    }
    var E = df.eng;
    if (E && dt) {
      E.t += dt;
      var A = P[E.a], B = P[E.b], an = L2W(A, 0, -52), bc = [B.x, B.y];
      var gunOn = E.gun && ((E.mode === "gun" && E.t > E.fireAt && E.t < E.fireAt + 1.1) || (E.mode === "wvr" && E.t > E.fireAt + 0.95 && E.t < E.fireAt + 1.45));
      if (gunOn && Math.random() < 0.8) {
        var dx = bc[0] - an[0] + (Math.random() - .5) * B.sz * .6, dy = bc[1] - an[1], d = Math.hypot(dx, dy) || 1, v = 900;
        df.tracers.push({ x: an[0], y: an[1], vx: dx / d * v, vy: dy / d * v, life: 0, max: d / v * 0.95 });
      }
      if (E.mode !== "gun" && E.t > E.fireAt && !E.launched) { E.launched = true; E.lp = an.slice(); }
      var defAt = E.mode === "gun" ? E.fireAt + 0.3 : E.fireAt + E.dur * 0.42;
      if (E.t > defAt && !E.defd) {
        E.defd = true;
        if (E.def === "flares") {
          B.ev = Math.max(B.ev || 0, 0.8);
          var td = tailDir(B);
          for (var f = 0; f < 12; f++) {
            var sd = (f % 2 ? 1 : -1), w4 = L2W(B, sd * 4, 30);
            spawn({ x: w4[0], y: w4[1], vx: td[0] * (60 + Math.random() * 80) + (-td[1]) * sd * (40 + Math.random() * 90), vy: td[1] * (60 + Math.random() * 80) + td[0] * sd * (40 + Math.random() * 90), life: -f * 0.05, max: 1.7, size: 2.6, type: "flare" });
          }
          for (var c2 = 0; c2 < 30; c2++) { var ang = Math.random() * 6.283, sp = 40 + Math.random() * 120; spawn({ x: B.x, y: B.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0, max: 1.2 + Math.random() * .5, size: 1.2, type: "chaff" }); }
        } else B.ev = 1.8;
      }
      if (E.launched && !E.boom) {
        var u = Math.min(1, (E.t - E.fireAt) / E.dur), e2 = E.mode === "bvr" ? u * u * (3 - 2 * u) : u, td2 = tailDir(B), off = E.def === "flares" ? 0.75 : 1.15;
        var end = [B.x + td2[0] * B.sz * 0.9 * u - td2[1] * E.side * B.sz * off * u, B.y + td2[1] * B.sz * 0.9 * u + td2[0] * E.side * B.sz * off * u];
        var mx = (E.lp[0] + end[0]) / 2, my = (E.lp[1] + end[1]) / 2, ddx = end[0] - E.lp[0], ddy = end[1] - E.lp[1], dl = Math.hypot(ddx, ddy) || 1, lof = E.mode === "bvr" ? 0.6 : 0.15;
        var cp = [mx - ddy / dl * E.side * dl * lof, my + ddx / dl * E.side * dl * lof];
        var q2 = function (s) { var o = 1 - s; return [o * o * E.lp[0] + 2 * o * s * cp[0] + s * s * end[0], o * o * E.lp[1] + 2 * o * s * cp[1] + s * s * end[1]]; };
        var prev = E.mp || E.lp; E.mp = q2(e2); E.mdir = Math.atan2(E.mp[1] - prev[1], E.mp[0] - prev[0]);
        spawn({ x: E.mp[0], y: E.mp[1], vx: (Math.random() - .5) * 8, vy: (Math.random() - .5) * 8, life: 0, max: E.mode === "bvr" ? 1.4 : 0.8, size: 2.2, type: "smoke" });
        if (u >= 1) {
          E.boom = true; E.bp = E.mp.slice(); E.bt = E.t;
          for (var s3 = 0; s3 < 26; s3++) { var a3 = Math.random() * 6.283, v3 = 60 + Math.random() * 180; spawn({ x: E.bp[0], y: E.bp[1], vx: Math.cos(a3) * v3, vy: Math.sin(a3) * v3, life: 0, max: .5 + Math.random() * .5, size: 2, type: "spark" }); }
        }
      }
      if (E.t > E.end) { df.eng = null; df.noWeap = null; df.nextAuto = df.t + 2.4; }
    }
    dfHud();
  }
  function dfHud() {
    var E = df.eng, P = df.planes, k, txt, a1 = 0;
    if (P.length < 2) return;
    var n = function (i) { return SHORT[P[i].it.id] || P[i].it.name; };
    if (df.race) {
      var ms = raceMetrics(P[0].it, P[1].it), m = ms.length ? ms[df.raceK % ms.length] : null;
      k = "race" + df.raceK + lang();
      txt = m ? t("dfRaceHud", { k: t(m.l), a: n(0), va: m.s(P[0].it), b: n(1), vb: m.s(P[1].it) }) : t("dfModeRace");
    } else if (!E) {
      var un = -1; P.forEach(function (p, i) { if (p.pr.arm === "none") un = i; });
      if (un > -1) { k = "idleU"; txt = t(P[un].pr.cm ? "dfIdleUnF" : "dfIdleUn", { b: n(un) }); }
      else { k = "idle"; txt = t("dfMerge", { a: n(0), ra: rClass(0), b: n(1), rb: rClass(1) }); }
    } else {
      var A = E.a, B = E.b, v = { a: n(A), b: n(B), r: rClass(A), m: E.mname || "" };
      a1 = A + 1;
      if (df.noWeap != null && E.t < 1.3) { k = "nw"; txt = t("dfNoWeap", { a: n(df.noWeap), b: n(A) }); }
      else if (E.t < E.lockAt) { if (E.t >= 0.35 && E.hunt) { k = "hunt"; txt = t("dfHunt", v); } else { k = "trk"; txt = t(P[A].pr.radar === "none" ? "dfVis" : "dfTrack", v); } }
      else if (E.t < E.fireAt) { k = "lock"; txt = E.fast ? t(P[B].pr.arm !== "none" ? "dfLockS" : "dfFast", v) : t("dfLock", v); }
      else if (!E.defd) { k = "fire"; txt = t(E.mode === "bvr" ? "dfBvr" : E.mode === "wvr" ? "dfWvr" : "dfGun", v); }
      else if ((E.mode !== "gun" && !E.boom) || (E.mode === "gun" && E.t < E.fireAt + 1.1)) { k = "def"; txt = t(E.def === "flares" ? (E.unB ? "dfFlrU" : "dfFlr") : "dfEvU", v); }
      else { k = "res"; txt = t(E.mode === "gun" ? "dfGunMiss" : E.def === "flares" ? "dfDecoy" : "dfMiss", v); }
      k += A;
    }
    if (k === df.hudKey) return;
    df.hudKey = k;
    var h = $("df-hud");
    if (h) { h.className = "df-hud" + (a1 ? " hot a" + a1 : df.race ? " race" : ""); h.innerHTML = '<span class="df-blip" aria-hidden="true"></span>' + esc(txt); }
  }
  var COL = ["#C8102E", "#38BDF8"], GLOW = ["#FF4D63", "#7DD3FC"];

  // ===== sky / cloud deck (high-altitude daytime, parallax) =====
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mkCanvas(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function cumulusSprite(seed, d) {
    var R = rng(seed), w = 270, h = 190, c = mkCanvas(w * d, h * d), g = c.getContext("2d"), puffs = [], n = 10 + Math.floor(R() * 6), i;
    g.scale(d, d);
    for (i = 0; i < n; i++) { var a = R() * 6.283, rr = Math.sqrt(R()); puffs.push([w / 2 + Math.cos(a) * rr * 64, h / 2 + Math.sin(a) * rr * 26, 18 + R() * 26]); }
    puffs.forEach(function (p) { var gr = g.createRadialGradient(p[0] + 7, p[1] + 9, 0, p[0] + 7, p[1] + 9, p[2] * 1.15); gr.addColorStop(0, "rgba(104,134,172,.5)"); gr.addColorStop(1, "rgba(104,134,172,0)"); g.fillStyle = gr; g.beginPath(); g.arc(p[0] + 7, p[1] + 9, p[2] * 1.15, 0, 6.283); g.fill(); });
    puffs.forEach(function (p) { var gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], p[2]); gr.addColorStop(0, "rgba(232,240,249,.96)"); gr.addColorStop(.62, "rgba(214,228,243,.72)"); gr.addColorStop(1, "rgba(206,222,240,0)"); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 6.283); g.fill(); });
    puffs.forEach(function (p) { var hx = p[0] - p[2] * .3, hy = p[1] - p[2] * .34, gr = g.createRadialGradient(hx, hy, 0, hx, hy, p[2] * .72); gr.addColorStop(0, "rgba(255,255,255,.98)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, p[2] * .72, 0, 6.283); g.fill(); });
    return { c: c, w: w, h: h };
  }
  function cirrusSprite(seed, d) {
    var R = rng(seed), w = 360, h = 130, c = mkCanvas(w * d, h * d), g = c.getContext("2d");
    g.scale(d, d); g.translate(w / 2, h / 2); g.rotate(-0.22 + R() * 0.44);
    for (var i = 0; i < 28; i++) {
      var y = (R() - .5) * 64, x0 = (R() - .5) * 150, len = 60 + R() * 130, th = 1.2 + R() * 4.5;
      var gr = g.createLinearGradient(x0 - len / 2, 0, x0 + len / 2, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(244,249,255," + (.16 + R() * .26).toFixed(2) + ")"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.beginPath(); g.ellipse(x0, y, len / 2, th, 0, 0, 6.283); g.fill();
    }
    return { c: c, w: w, h: h };
  }
  function bankSprite(seed, d) {
    var R = rng(seed), w = 380, h = 220, c = mkCanvas(w * d, h * d), g = c.getContext("2d");
    g.scale(d, d);
    for (var i = 0; i < 14; i++) {
      var px = w / 2 + (R() - .5) * 220, py = h / 2 + (R() - .5) * 80, r = 40 + R() * 50, gr = g.createRadialGradient(px, py, 0, px, py, r);
      gr.addColorStop(0, "rgba(226,238,250,.42)"); gr.addColorStop(1, "rgba(226,238,250,0)"); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, 6.283); g.fill();
    }
    return { c: c, w: w, h: h };
  }
  var SKY = { key: "", d: 0, sp: null, clouds: [] };
  function skyLayout() {
    var W = df.w, H = df.h, key = W + "x" + H + "@" + df.dpr;
    if (SKY.key === key) return;
    SKY.key = key;
    if (!SKY.sp || SKY.d !== df.dpr) {
      var d = Math.min(1.5, df.dpr); SKY.d = df.dpr;
      SKY.sp = { cu: [11, 23, 37, 51, 67].map(function (s) { return cumulusSprite(s, d); }), ci: [7, 19, 29].map(function (s) { return cirrusSprite(s, d); }), bk: [3, 13].map(function (s) { return bankSprite(s, d); }) };
    }
    var R = rng(4242), A = W * H, L = [], n, i;
    n = Math.round(5 + A / 80000);
    for (i = 0; i < n; i++) { var far = R() < .45; L.push({ l: 0, sp: far ? SKY.sp.bk[i % 2] : SKY.sp.ci[i % 3], x: R() * W, y: R() * 2000, s: .7 + R() * .7, a: .5 + R() * .4 }); }
    n = Math.round(4 + A / 65000);
    for (i = 0; i < n; i++) L.push({ l: 1, sp: SKY.sp.cu[i % 5], x: R() * W, y: R() * 2000, s: .42 + R() * .5, a: .82 + R() * .18 });
    for (i = 0; i < 12; i++) L.push({ l: 2, x: R() * W, y: R() * 2000, len: 26 + R() * 70, a: .07 + R() * .1 });
    SKY.clouds = L;
  }
  function drawSky(x, W, H) {
    skyLayout();
    var g = x.createLinearGradient(0, 0, W * .55, H);
    g.addColorStop(0, "#1B4D89"); g.addColorStop(.38, "#2A6CB8"); g.addColorStop(.78, "#5B9BD5"); g.addColorStop(1, "#8EC5EE");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var sun = x.createRadialGradient(W * .12, H * .02, 0, W * .12, H * .02, Math.max(W, H) * .85);
    sun.addColorStop(0, "rgba(214,236,255,.30)"); sun.addColorStop(.5, "rgba(170,210,245,.08)"); sun.addColorStop(1, "rgba(170,210,245,0)");
    x.fillStyle = sun; x.fillRect(0, 0, W, H);
    var s = df.scroll, washed = false;
    SKY.clouds.forEach(function (c) {
      if (c.l === 1 && !washed) { washed = true; x.globalAlpha = 1; x.fillStyle = "rgba(42,108,184,.14)"; x.fillRect(0, 0, W, H); }
      if (c.l === 2) {
        var sl = H + c.len, y2 = ((c.y + s * 5.5) % sl) - c.len;
        x.globalAlpha = 1; x.strokeStyle = "rgba(255,255,255," + c.a.toFixed(3) + ")"; x.lineWidth = 1;
        x.beginPath(); x.moveTo(c.x + .5, y2); x.lineTo(c.x + .5, y2 + c.len); x.stroke();
        return;
      }
      var sp = c.sp, dw = sp.w * c.s, dh = sp.h * c.s, spd = c.l ? 1.5 : .45, span = H + dh, y = ((c.y + s * spd) % span) - dh;
      var xs = c.l ? c.x : (((c.x + s * spd * .18) % (W + dw)) + (W + dw)) % (W + dw) - dw / 2;
      x.globalAlpha = c.a; x.drawImage(sp.c, xs - dw / 2, y, dw, dh);
    });
    x.globalAlpha = 1;
    var hz = x.createLinearGradient(0, H * .55, 0, H); hz.addColorStop(0, "rgba(196,226,250,0)"); hz.addColorStop(1, "rgba(196,226,250,.16)");
    x.fillStyle = hz; x.fillRect(0, H * .55, W, H * .45);
    drawHudTicks(x, W, H);
  }
  function drawHudTicks(x, W, H) {
    x.save(); x.strokeStyle = "rgba(255,255,255,.24)"; x.lineWidth = 1;
    var cx = df.colW / 2, cy = H / 2, n, m;
    x.beginPath();
    for (n = -60; n <= 60; n++) { var tx = Math.round(cx + n * 10) + .5; if (tx < 0 || tx > W) continue; var L = n % 5 ? 4 : 9; x.moveTo(tx, 0); x.lineTo(tx, L); x.moveTo(tx, H); x.lineTo(tx, H - L); }
    for (m = 0; m < H; m += 12) { var L2 = m % 60 ? 4 : 9; x.moveTo(0, m + .5); x.lineTo(L2, m + .5); }
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.13)"; x.setLineDash([1, 6]); x.beginPath(); x.arc(cx, cy, Math.min(df.colW, H) * .46, 0, 6.283); x.stroke(); x.setLineDash([]);
    x.strokeStyle = "rgba(255,255,255,.22)"; x.beginPath(); x.moveTo(cx - 9, cy); x.lineTo(cx - 3, cy); x.moveTo(cx + 3, cy); x.lineTo(cx + 9, cy); x.moveTo(cx, cy - 9); x.lineTo(cx, cy - 3); x.moveTo(cx, cy + 3); x.lineTo(cx, cy + 9); x.stroke();
    x.restore();
  }
  // ===== airframe detail per planform family (right half, nose up at y=-50) =====
  var DETAIL = {
    canard: { fw: 5.4, rings: [-40, -20, 2, 22, 38], cs: [[[9, 31], [28, 28.3]], [[18.5, 29.7], [19, 33.6]], [[6, -4], [7.4, 33]]], intake: [5.4, -24, -10], spine: [-25, 40], rnd: [16, 20], rr: 3.4 },
    stealth: { fw: 8, rings: [-38, -16, 6, 26, 40], cs: [[[17, 21], [33, 17.5]], [[25, 19.6], [25.5, 22.3]], [[13, 41], [26, 41]], [[9, -10], [10, 26]]], intake: [7.6, -22, -12], spine: [-21, 42], rnd: [21, 11], rr: 3.2 },
    heavy: { fw: 9, rings: [-40, -22, 0, 20, 38], cs: [[[16, 19], [39, 17]], [[26, 18], [26.3, 21]], [[13, 41.5], [28, 43]], [[9.5, -10], [12, 40]]], intake: [8.2, -20, -6], spine: [-24, 44], rnd: [26, 8], rr: 3.6 },
    lerx: { fw: 5.6, rings: [-40, -18, 4, 26, 40], cs: [[[11, 20], [30, 22]], [[20, 21], [20, 23.8]], [[8, 40], [22, 41.5]], [[3.6, -33], [8.5, -3]], [[7, -2], [8, 40]]], spine: [-22, 42], rnd: [19, 15], rr: 3 },
    swept: { fw: 6, rings: [-40, -18, 6, 28], cs: [[[10, 12], [31, 17]], [[20, 14.5], [20.6, 17.4]], [[6, 39], [19, 41.5]], [[6.5, -12], [6, 28]]], intake: [5.8, -20, -8], spine: [-22, 44], rnd: [19, 10], rr: 3 },
    tprop: { fw: 4.8, rings: [-36, -14, 10, 28], cs: [[[6, -6.5], [45, -9.5]], [[24, -7.8], [24.2, -4.8]], [[3, 40], [16.5, 40]]], spine: [-15, 40], rnd: [31, -11], rr: 3 },
    quad: { fw: 7.4, rings: [-38, -26, 4, 16, 28], cs: [[[8, -6], [49, -7.5]], [[28, -6.7], [28, -4]], [[3.5, 44], [20.5, 44.5]]], spine: [-40, 44], rnd: [41, -7.7], rr: 2.6 },
    twintp: { fw: 5.8, rings: [-38, -24, 4, 18], cs: [[[6, -6.2], [47, -6.8]], [[26, -6.5], [26, -4.5]], [[3, 44.5], [17.5, 44.5]]], spine: [-40, 44], rnd: [36, -7.3], rr: 2.2 },
    airliner: { fw: 5.2, rings: [-38, -20, 16, 30], cs: [[[17, 6], [43, 11]], [[6, 3.5], [17, 6]], [[3, 43.5], [16.5, 47.3]]], spine: [-40, 44], rnd: [32, 7.8], rr: 2.6 },
    bizjet: { fw: 4.4, rings: [-36, -20, 14, 28], cs: [[[14, 6.5], [39.5, 11]], [[5, 3.8], [14, 6.5]], [[2.5, 42.5], [14.5, 45.5]]], spine: [-40, 42], rnd: [28, 7.9], rr: 2.6 }
  };
  var LIVERY = {
    fighter: { a: "#B4BFCA", b: "#8E9BA8", c: "#5E6B78", seam: "rgba(30,41,59,.42)", rim: "rgba(30,41,59,.6)" },
    stealth: { a: "#5D6775", b: "#4B5563", c: "#2F3742", seam: "rgba(8,12,18,.55)", rim: "rgba(8,12,18,.75)", low: 1 },
    transport: { a: "#8E9682", b: "#6F7765", c: "#4C5345", seam: "rgba(28,32,24,.45)", rim: "rgba(28,32,24,.65)" },
    camo: { a: "#8E936E", b: "#6B7150", c: "#474C33", camo: ["#545A37", "#A09C76"], seam: "rgba(28,32,20,.45)", rim: "rgba(28,32,20,.65)" },
    trainer: { a: "#FFFFFF", b: "#E6EBF1", c: "#A9B3BF", stripe: "#C8102E", tr: 1, seam: "rgba(51,65,85,.32)", rim: "rgba(51,65,85,.55)" },
    vip: { a: "#FFFFFF", b: "#EDF1F5", c: "#B3BDC9", stripe: "#1E3A8A", vip: 1, seam: "rgba(51,65,85,.3)", rim: "rgba(51,65,85,.55)" }
  };
  var LIV_BY_ID = { "kaan": "stealth", "kf-21": "stealth", "super-tucano": "camo", "kt-1b": "trainer", "g120tp": "trainer", "pc-21": "trainer", "a400m": "transport", "c-130j": "transport", "c-130h": "transport",
    "cn235-c295": "transport", "nc212": "transport", "n219": "transport", "cn235-mpa": "vip", "b737-mpa": "vip", "pc-24": "vip", "falcon-8x": "vip" };
  function rrect(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function pent(x, cx, cy, r) { x.beginPath(); for (var n = 0; n < 5; n++) { var a = -Math.PI / 2 + n * 1.2566; x[n ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.closePath(); }
  function dfDraw() {
    var x = df.ctx; if (!x) return;
    if (!df.w || !df.h || !df.colW) dfResize();
    var W = df.w, H = df.h, t = df.t;
    if (!W || !H || !df.colW) return;
    x.setTransform(df.dpr, 0, 0, df.dpr, 0, 0);
    drawSky(x, W, H);
    var P = df.planes; if (P.length < 2) return;
    // merge zone: range rings + separation line
    var mx = (P[0].x + P[1].x) / 2, my = (P[0].y + P[1].y) / 2, sep = Math.hypot(P[0].x - P[1].x, P[0].y - P[1].y);
    x.strokeStyle = "rgba(255,255,255,.28)"; x.lineWidth = 1; x.setLineDash([2, 5]);
    [0.22, 0.38].forEach(function (f) { x.beginPath(); x.arc(mx, my, sep * f, 0, 6.283); x.stroke(); });
    x.setLineDash([4, 6]); x.lineDashOffset = -t * 30; x.strokeStyle = "rgba(255,255,255,.32)";
    x.beginPath(); x.moveTo(P[0].x, P[0].y + P[0].sz * .55); x.lineTo(P[1].x, P[1].y - P[1].sz * .55); x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
    x.fillStyle = "rgba(255,255,255,.78)"; x.font = "700 9px ui-monospace,SFMono-Regular,Menlo,monospace"; x.textAlign = "center";
    if (!df.race) { x.shadowColor = "rgba(4,14,32,.75)"; x.shadowBlur = 3; x.fillText("MERGE", mx, my + 3); x.shadowBlur = 0; }
    // trails / smoke
    df.parts.forEach(function (q) {
      if (q.life < 0) return;
      var a = 1 - q.life / q.max;
      if (q.type === "trail") { x.fillStyle = "rgba(255,255,255," + (a * .55).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size * (1 + q.life * 3.2), 0, 6.283); x.fill(); }
      else if (q.type === "vort") { x.fillStyle = "rgba(255,255,255," + (a * .28).toFixed(3) + ")"; x.fillRect(q.x - .7, q.y - .7, 1.4, 1.4); }
      else if (q.type === "smoke") { x.fillStyle = "rgba(250,251,253," + (a * .62).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
    });
    // radar cones driven by listed radar class (AESA / mechanical / maritime sweep / weather / none)
    var E = df.eng;
    P.forEach(function (p, i) {
      var R = p.pr.R, nose = L2W(p, 0, -50), fwd = Math.atan2(-Math.cos(p.ang), Math.sin(p.ang));
      if (R.sweep) {
        var rr = p.sz * 1.15, sa = t * R.scan + i;
        x.strokeStyle = hexA(GLOW[i], .16); x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.arc(p.x, p.y, rr, 0, 6.283); x.stroke(); x.setLineDash([]);
        var sg = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr); sg.addColorStop(0, hexA(GLOW[i], .02)); sg.addColorStop(1, hexA(GLOW[i], .26));
        x.fillStyle = sg; x.beginPath(); x.moveTo(p.x, p.y); x.arc(p.x, p.y, rr, sa - .5, sa); x.closePath(); x.fill();
        x.strokeStyle = hexA(GLOW[i], .85); x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + Math.cos(sa) * rr, p.y + Math.sin(sa) * rr); x.stroke();
        return;
      }
      if (!R.len && df.sel !== i) return;
      var half = R.half || .3, len = sep * (R.len || .5), al = R.wx ? 0.035 : R.len > 1.1 ? 0.09 : 0.065;
      var dir = fwd + Math.sin(t * R.scan + i * 1.7) * (R.wx ? 0.08 : 0.32);
      if (E && E.a === i && R.len && !R.wx && E.t < E.fireAt + 0.6) {
        var o = P[1 - i]; dir = Math.atan2(o.y - nose[1], o.x - nose[0]);
        var pr2 = Math.min(1, E.t / E.lockAt); half = Math.max(0.05, R.half * (1 - pr2 * 0.85)); len = sep * Math.max(1.1, R.len); al = 0.22;
        if (E.hunt && E.t < E.lockAt) { dir += Math.sin(t * 21) * 0.14 + Math.sin(t * 9) * 0.06; half = Math.max(half, 0.16); al = 0.16; }
      }
      if (df.sel === i) { half = Math.max(half, R.len ? R.half + .08 : .4); len = Math.max(len, sep * 1.2); al = Math.max(al, 0.16); }
      var rg = x.createRadialGradient(nose[0], nose[1], 0, nose[0], nose[1], len);
      rg.addColorStop(0, hexA(GLOW[i], al * 2.6)); rg.addColorStop(1, hexA(GLOW[i], 0));
      x.fillStyle = rg; x.beginPath(); x.moveTo(nose[0], nose[1]); x.arc(nose[0], nose[1], len, dir - half, dir + half); x.closePath(); x.fill();
      if (p.pr.radar === "aesa" || p.pr.radar === "aesaL") {
        x.strokeStyle = hexA(GLOW[i], .62); x.lineWidth = 1;
        [-half, half].forEach(function (h2) { x.beginPath(); x.moveTo(nose[0], nose[1]); x.lineTo(nose[0] + Math.cos(dir + h2) * len * .92, nose[1] + Math.sin(dir + h2) * len * .92); x.stroke(); });
        var bs = dir + Math.sin(t * R.scan * 2.4) * half; x.strokeStyle = hexA(GLOW[i], .85);
        x.beginPath(); x.moveTo(nose[0], nose[1]); x.lineTo(nose[0] + Math.cos(bs) * len * .85, nose[1] + Math.sin(bs) * len * .85); x.stroke();
      }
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
      var mg = x.createRadialGradient(-8, 0, 0, -8, 0, 10); mg.addColorStop(0, "rgba(255,251,235,1)"); mg.addColorStop(.3, "rgba(251,146,60,.9)"); mg.addColorStop(1, "rgba(239,68,68,0)");
      x.fillStyle = mg; x.beginPath(); x.arc(-8, 0, 10, 0, 6.283); x.fill();
      x.fillStyle = "#F8FAFC"; x.strokeStyle = "rgba(15,23,42,.85)"; x.lineWidth = .8; x.beginPath(); x.moveTo(-6, -1.5); x.lineTo(8, -1.5); x.lineTo(11, 0); x.lineTo(8, 1.5); x.lineTo(-6, 1.5); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = "#334155"; x.beginPath(); x.moveTo(-6, -1.5); x.lineTo(-3, -1.5); x.lineTo(-6, -4); x.closePath(); x.moveTo(-6, 1.5); x.lineTo(-3, 1.5); x.lineTo(-6, 4); x.closePath(); x.fill(); x.restore();
    }
    // flares / chaff / sparks (glow on top)
    df.parts.forEach(function (q) {
      if (q.life < 0) return;
      var a = 1 - q.life / q.max;
      if (q.type === "flare") { x.shadowColor = "#F97316"; x.shadowBlur = 16; x.fillStyle = "rgba(255,226,140," + a.toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size + a * 1.5, 0, 6.283); x.fill(); x.shadowBlur = 0; }
      else if (q.type === "chaff") { if (Math.random() < .7) { x.fillStyle = (q.x + q.y) % 2 < 1 ? "rgba(255,255,255," + (a * .95).toFixed(3) + ")" : "rgba(30,41,59," + (a * .8).toFixed(3) + ")"; x.fillRect(q.x, q.y, 1.4, 1.4); } }
      else if (q.type === "spark") { x.fillStyle = "rgba(253,186,116," + a.toFixed(3) + ")"; x.fillRect(q.x - 1, q.y - 1, 2.2, 2.2); }
    });
    if (E && E.boom && E.t - E.bt < 0.5) {
      var bu = (E.t - E.bt) / 0.5; x.strokeStyle = "rgba(254,215,170," + (1 - bu).toFixed(3) + ")"; x.lineWidth = 3 * (1 - bu) + .5;
      x.beginPath(); x.arc(E.bp[0], E.bp[1], 6 + bu * 34, 0, 6.283); x.stroke();
      x.fillStyle = "rgba(255,247,237," + ((1 - bu) * .8).toFixed(3) + ")"; x.beginPath(); x.arc(E.bp[0], E.bp[1], 7 * (1 - bu) + 2, 0, 6.283); x.fill();
    }
    // lock reticle (lock time from radar class x target observability)
    if (E && E.t > 0.1 && E.t < E.fireAt + 1.4) {
      var B = P[E.b], u = Math.min(1, (E.t - 0.1) / Math.max(0.2, E.lockAt - 0.1)), ez = 1 - Math.pow(1 - u, 3), r = B.sz * (1.25 - 0.7 * ez) * 0.75, rot = (1 - ez) * Math.PI / 2;
      var locked = E.t >= E.lockAt, hunting = !locked && E.hunt && E.t > 0.35, colr = locked ? GLOW[E.a] : hunting ? "rgba(251,191,36,.9)" : "rgba(226,232,240,.85)";
      var jx = hunting ? Math.sin(t * 37) * B.sz * .12 : 0, jy = hunting ? Math.cos(t * 29) * B.sz * .1 : 0;
      x.save(); x.translate(B.x + jx, B.y + jy); x.rotate(rot); x.strokeStyle = colr; x.lineWidth = locked ? 2.2 : 1.4;
      if (locked) { x.shadowColor = GLOW[E.a]; x.shadowBlur = 10; }
      for (var k = 0; k < 4; k++) { x.save(); x.rotate(k * Math.PI / 2); x.beginPath(); x.moveTo(-r, -r + r * .35); x.lineTo(-r, -r); x.lineTo(-r + r * .35, -r); x.stroke(); x.restore(); }
      x.beginPath(); x.arc(0, 0, 2.5, 0, 6.283); x.stroke(); x.restore(); x.shadowBlur = 0;
      x.font = "800 10px ui-monospace,SFMono-Regular,Menlo,monospace"; x.textAlign = "center"; x.shadowColor = "rgba(4,14,32,.9)"; x.shadowBlur = 4;
      if (locked && Math.floor(E.t * 8) % 2 === 0) { x.fillStyle = GLOW[E.a]; x.fillText("LOCK", B.x, B.y - r - 6); }
      else if (hunting) { x.fillStyle = "rgba(251,191,36,.95)"; x.fillText("LOW-RCS", B.x + jx, B.y + jy - r - 6); }
      x.shadowBlur = 0;
    }
    // unarmed flight comparison: spec pace bars
    if (df.race) {
      var ms = raceMetrics(P[0].it, P[1].it);
      if (ms.length) {
        var m = ms[df.raceK % ms.length], va = m.v(P[0].it), vb = m.v(P[1].it), mxv = Math.max(va, vb) || 1, bw = Math.max(60, df.colW - 28), bx0 = 14, ez2 = 1 - Math.pow(1 - df.raceP, 3);
        x.fillStyle = "rgba(11,22,38,.84)"; rrect(x, bx0 - 8, my - 34, bw + 16, 64, 6); x.fill();
        x.font = "800 9px ui-monospace,SFMono-Regular,Menlo,monospace"; x.textAlign = "left"; x.fillStyle = "#94A3B8"; x.fillText(String((T[lang()] && T[lang()][m.l]) || m.l).toUpperCase(), bx0, my - 22);
        [va, vb].forEach(function (vv, i) {
          var yy = my - 14 + i * 22, wv = bw * (vv / mxv) * ez2;
          x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(bx0, yy, bw, 8);
          x.fillStyle = COL[i]; x.fillRect(bx0, yy, wv, 8);
          x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 1; x.setLineDash([2, 6]); x.lineDashOffset = -t * (20 + P[i].pr.pace / 12);
          x.beginPath(); x.moveTo(bx0, yy + 4); x.lineTo(bx0 + wv, yy + 4); x.stroke(); x.setLineDash([]); x.lineDashOffset = 0;
          x.fillStyle = "#F1F5F9"; x.font = "700 9.5px ui-monospace,SFMono-Regular,Menlo,monospace"; x.textAlign = "right";
          x.fillText("(" + (i + 1) + ") " + (m.b || m.s)(P[i].it), bx0 + bw, yy - 2);
        });
      }
    }
    // vignette (cool atmospheric edge)
    var vg = x.createRadialGradient(W * .35, H / 2, Math.min(W, H) * .35, W * .35, H / 2, Math.max(W, H) * .8);
    vg.addColorStop(0, "rgba(8,24,52,0)"); vg.addColorStop(1, "rgba(8,24,52,.32)"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  }
  function hexA(h, a) { var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + Math.max(0, Math.min(1, a)).toFixed(3) + ")"; }
  function drawPlane(x, p, i, t) {
    var S = SHAPES[p.cfg.s], D = DETAIL[p.cfg.s], ph = shapePaths(p.cfg.s), k = p.sz / 100, Lv = LIVERY[LIV_BY_ID[p.it.id] || "fighter"];
    var bank = Math.sin(p.wph || 0) * (1 - p.sx), so = p.sz * 0.075;
    // soft drop shadow on the cloud deck below (shifts as the aircraft banks)
    x.save(); x.translate(p.x + so + bank * p.sz * 0.14, p.y + so * 1.35); x.rotate(p.ang); x.scale(p.sx * k * 0.96, k * 0.96);
    x.shadowColor = "rgba(8,30,62,.45)"; x.shadowBlur = Math.max(2, p.sz * 0.05);
    x.fillStyle = "rgba(8,30,62,.24)"; x.fill(ph.body); ph.parts.forEach(function (pp) { x.fill(pp); });
    x.restore();
    x.save(); x.translate(p.x, p.y); x.rotate(p.ang); x.scale(p.sx * k, k);
    // sun (top-left of the screen) expressed in airframe coordinates
    var c0 = Math.cos(-p.ang), s0 = Math.sin(-p.ang), lx = -0.7071 * c0 + 0.7071 * s0, ly = -0.7071 * s0 - 0.7071 * c0, lite = lx < 0;
    var EX = exhausts(p.cfg);
    // exhaust plumes; supersonic jets get a blue core + Mach diamonds
    EX.forEach(function (q, n) {
      var ab = p.pr.sup, fl = ab ? 13 + 10 * (p.pr.mach - 1) + Math.sin(t * 38 + n * 2) * 3 + Math.random() * 2.5 : 4 + Math.random() * 1.5, wd = ab ? 2.5 + p.pr.mach * 0.5 : 1.9, y0 = q[1] + 1;
      var pg = x.createLinearGradient(0, y0, 0, y0 + fl);
      pg.addColorStop(0, ab ? "rgba(255,250,240,.95)" : "rgba(255,237,213,.75)"); pg.addColorStop(.22, ab ? "rgba(253,186,116,.92)" : "rgba(251,146,60,.4)");
      pg.addColorStop(.6, ab ? "rgba(239,68,68,.55)" : "rgba(251,146,60,.12)"); pg.addColorStop(1, "rgba(239,68,68,0)");
      x.fillStyle = pg; x.beginPath(); x.moveTo(q[0] - wd, y0); x.quadraticCurveTo(q[0], y0 + fl * 1.3, q[0] + wd, y0); x.closePath(); x.fill();
      if (ab) {
        var bc = x.createLinearGradient(0, y0, 0, y0 + fl * .45); bc.addColorStop(0, "rgba(191,219,254,.95)"); bc.addColorStop(1, "rgba(96,165,250,0)");
        x.fillStyle = bc; x.beginPath(); x.moveTo(q[0] - wd * .55, y0); x.quadraticCurveTo(q[0], y0 + fl * .6, q[0] + wd * .55, y0); x.closePath(); x.fill();
        x.shadowColor = "#FB923C"; x.shadowBlur = 10;
        for (var j = 1; j <= 4; j++) { var dy = y0 + fl * (0.14 + j * 0.15), rr = wd * (0.62 - j * 0.1); x.fillStyle = "rgba(255,247,237," + (0.88 - j * 0.17).toFixed(2) + ")"; x.beginPath(); x.ellipse(q[0], dy, Math.max(.3, rr), 0.9, 0, 0, 6.283); x.fill(); }
        x.shadowBlur = 0;
      }
    });
    // airframe base paint, lit from the sun direction
    var bg = x.createLinearGradient(lx * 55, ly * 55, -lx * 55, -ly * 55);
    bg.addColorStop(0, Lv.a); bg.addColorStop(.5, Lv.b); bg.addColorStop(1, Lv.c);
    x.shadowColor = hexA(GLOW[i], df.sel === i ? .95 : .55); x.shadowBlur = df.sel === i ? 22 : 8;
    x.fillStyle = bg; x.fill(ph.body); x.shadowBlur = 0;
    x.save(); x.clip(ph.body);
    if (Lv.camo) { var R = rng(97); x.globalAlpha = .55; for (var m = 0; m < 24; m++) { x.fillStyle = Lv.camo[m % 2]; x.beginPath(); x.ellipse((R() - .5) * 96, (R() - .5) * 96, 4 + R() * 9, 2.5 + R() * 5, R() * 3, 0, 6.283); x.fill(); } x.globalAlpha = 1; }
    if (Lv.tr) { x.fillStyle = Lv.stripe; [1, -1].forEach(function (sd) { x.beginPath(); x.arc(sd * S.tip[0], S.tip[1], 6.5, 0, 6.283); x.fill(); }); x.fillRect(-0.9, D.spine[0], 1.8, D.spine[1] - D.spine[0]); }
    var fw = D.fw, fg = x.createLinearGradient(-fw, 0, fw, 0);
    fg.addColorStop(0, "rgba(0,0,0,.28)"); fg.addColorStop(lite ? .3 : .7, "rgba(255,255,255,.28)"); fg.addColorStop(1, "rgba(0,0,0,.3)");
    x.fillStyle = fg; x.fillRect(-fw, -52, fw * 2, 104);
    [1, -1].forEach(function (sd) { var wr = x.createLinearGradient(sd * fw, 0, sd * (fw + 7), 0); wr.addColorStop(0, "rgba(0,0,0,.22)"); wr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = wr; x.fillRect(sd > 0 ? fw : -fw - 7, -40, 7, 92); });
    var ao = x.createRadialGradient(0, 0, 18, 0, 0, 56); ao.addColorStop(0, "rgba(0,0,0,0)"); ao.addColorStop(1, "rgba(0,0,0,.26)"); x.fillStyle = ao; x.fillRect(-56, -56, 112, 112);
    var sh = x.createRadialGradient(lx * 22, ly * 22, 0, lx * 22, ly * 22, 42); sh.addColorStop(0, "rgba(255,255,255,.2)"); sh.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = sh; x.fillRect(-56, -56, 112, 112);
    if (Lv.vip) { x.fillStyle = Lv.stripe; [1, -1].forEach(function (sd) { x.fillRect(sd * (fw - 1.3) - .55, -46, 1.1, 84); }); }
    // panel seams + control-surface hinge lines (engraved: dark line + light lip)
    x.lineWidth = .5; x.strokeStyle = Lv.seam; x.beginPath();
    D.rings.forEach(function (y) { x.moveTo(-fw, y); x.lineTo(fw, y); });
    D.cs.forEach(function (l) { [1, -1].forEach(function (sd) { x.moveTo(sd * l[0][0], l[0][1]); x.lineTo(sd * l[1][0], l[1][1]); }); });
    x.stroke();
    x.strokeStyle = "rgba(255,255,255,.14)"; x.lineWidth = .4; x.beginPath();
    D.cs.forEach(function (l) { [1, -1].forEach(function (sd) { x.moveTo(sd * l[0][0], l[0][1] + .55); x.lineTo(sd * l[1][0], l[1][1] + .55); }); });
    x.stroke();
    (S.lines || []).forEach(function (l) { [1, -1].forEach(function (sd) { x.strokeStyle = Lv.seam; x.lineWidth = .7; x.beginPath(); x.moveTo(sd * l[0][0], l[0][1]); x.lineTo(sd * l[1][0], l[1][1]); x.stroke(); }); });
    if (D.intake) {
      var q0 = D.intake;
      [1, -1].forEach(function (sd) {
        var xa = sd * (q0[0] - 2.2), xb = sd * (q0[0] + 1.6), ig = x.createLinearGradient(xa, 0, xb, 0); ig.addColorStop(0, "rgba(0,0,0,0)"); ig.addColorStop(1, "rgba(0,0,0,.42)");
        x.fillStyle = ig; x.fillRect(Math.min(xa, xb), q0[1], 3.8, q0[2] - q0[1]);
        x.strokeStyle = "rgba(255,255,255,.24)"; x.lineWidth = .45; x.beginPath(); x.moveTo(xa, q0[1]); x.lineTo(xa, q0[2]); x.stroke();
      });
    }
    x.strokeStyle = "rgba(255,255,255,.3)"; x.lineWidth = .7; x.beginPath(); x.moveTo(lite ? -.5 : .5, D.spine[0]); x.lineTo(lite ? -.5 : .5, D.spine[1]); x.stroke();
    x.strokeStyle = Lv.seam; x.lineWidth = .45; x.beginPath(); x.moveTo(lite ? .5 : -.5, D.spine[0]); x.lineTo(lite ? .5 : -.5, D.spine[1]); x.stroke();
    // TNI-AU pentagon roundels (low-visibility on stealth jets)
    [1, -1].forEach(function (sd) {
      pent(x, sd * D.rnd[0], D.rnd[1], D.rr); x.fillStyle = Lv.low ? "rgba(122,48,58,.7)" : "#C8102E"; x.fill();
      pent(x, sd * D.rnd[0], D.rnd[1], D.rr * .52); x.fillStyle = Lv.low ? "rgba(168,176,186,.75)" : "#F8FAFC"; x.fill();
    });
    x.restore();
    // canards / small parts
    ph.parts.forEach(function (pp) { x.fillStyle = bg; x.fill(pp); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke(pp); });
    // engine nacelles
    (S.nac || []).forEach(function (n) { [1, -1].forEach(function (sd) {
      var nx = sd * n[0], w = n[3], y1 = Math.min(n[1], n[2]), y2 = Math.max(n[1], n[2]);
      var ng = x.createLinearGradient(nx - w / 2, 0, nx + w / 2, 0); ng.addColorStop(0, lite ? Lv.a : Lv.c); ng.addColorStop(.45, Lv.b); ng.addColorStop(1, lite ? Lv.c : Lv.a);
      x.fillStyle = ng; rrect(x, nx - w / 2, y1, w, y2 - y1, w / 2); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke();
      x.fillStyle = "rgba(15,23,42,.85)"; x.beginPath(); x.ellipse(nx, y1 + .9, w * .32, .7, 0, 0, 6.283); x.fill();
      x.fillStyle = "rgba(255,255,255,.3)"; x.fillRect(nx + (lite ? -w * .3 : w * .1), y1 + 2, w * .2, y2 - y1 - 4);
    }); });
    // outlines: dark airframe edge + thin team colour rim
    x.lineJoin = "round"; x.strokeStyle = Lv.rim; x.lineWidth = .7; x.stroke(ph.body);
    x.strokeStyle = hexA(COL[i], .9); x.lineWidth = .9 / Math.min(1, k * 1.2); x.stroke(ph.body);
    // vertical tails seen from above (thin blades) with fin flash
    (S.fins || []).forEach(function (f) { (f[0] ? [1, -1] : [1]).forEach(function (sd) {
      var ax = sd * f[0], ay = f[1], bx = sd * f[2], by = f[3], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 1.15, ny = dx / L * 1.15;
      x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx + nx, by + ny); x.lineTo(bx - nx, by - ny); x.closePath();
      var fg2 = x.createLinearGradient(bx - nx, by - ny, bx + nx, by + ny); fg2.addColorStop(0, lite ? Lv.a : Lv.c); fg2.addColorStop(1, lite ? Lv.c : Lv.a);
      x.fillStyle = fg2; x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .45; x.stroke();
      var fx = ax + dx * .8, fy = ay + dy * .8;
      x.fillStyle = Lv.low ? "rgba(122,48,58,.75)" : "#C8102E"; x.beginPath(); x.ellipse(fx, fy - 1.2, .8, 1.2, 0, 0, 6.283); x.fill();
      x.fillStyle = Lv.low ? "rgba(168,176,186,.8)" : "#F8FAFC"; x.beginPath(); x.ellipse(fx, fy + 1.2, .8, 1.2, 0, 0, 6.283); x.fill();
    }); });
    // jet nozzles
    if (p.cfg.k !== "tp") EX.forEach(function (q) {
      var nw = S.jets ? 1.7 : (p.cfg.s === "heavy" ? 3.3 : 2.7);
      var ng2 = x.createLinearGradient(q[0] - nw, 0, q[0] + nw, 0); ng2.addColorStop(0, "#1F2937"); ng2.addColorStop(lite ? .35 : .65, "#6B7280"); ng2.addColorStop(1, "#111827");
      x.fillStyle = ng2; rrect(x, q[0] - nw, q[1] - 3.2, nw * 2, 4.2, 1); x.fill();
      x.strokeStyle = "rgba(0,0,0,.5)"; x.lineWidth = .3; x.beginPath();
      for (var j = 1; j < 4; j++) { x.moveTo(q[0] - nw + j * nw / 2, q[1] - 3); x.lineTo(q[0] - nw + j * nw / 2, q[1] + 1); }
      x.stroke();
      if (p.pr.sup) { x.fillStyle = "rgba(255,206,150,.95)"; x.beginPath(); x.ellipse(q[0], q[1] + .9, nw * .7, .7, 0, 0, 6.283); x.fill(); }
    });
    // glossy tinted canopy with specular highlight
    var cp = S.canopy, cx0 = cp[0], cy0 = cp[1], cw = cp[2], chh = cp[3];
    x.beginPath(); x.moveTo(cx0, cy0 - chh * 1.05);
    x.bezierCurveTo(cx0 + cw * 1.08, cy0 - chh * .75, cx0 + cw * 1.12, cy0 + chh * .55, cx0, cy0 + chh * 1.12);
    x.bezierCurveTo(cx0 - cw * 1.12, cy0 + chh * .55, cx0 - cw * 1.08, cy0 - chh * .75, cx0, cy0 - chh * 1.05);
    x.closePath();
    var cg = x.createRadialGradient(cx0 + lx * cw * .4, cy0 + ly * chh * .4, 0, cx0, cy0, Math.max(cw, chh) * 1.15);
    cg.addColorStop(0, "#3B6A93"); cg.addColorStop(.45, "#15304D"); cg.addColorStop(1, "#050B14");
    x.fillStyle = cg; x.fill(); x.strokeStyle = "rgba(15,23,42,.9)"; x.lineWidth = .7; x.stroke();
    if (chh > 4) { x.strokeStyle = "rgba(15,23,42,.75)"; x.lineWidth = .45; x.beginPath(); x.moveTo(cx0 - cw * .95, cy0 - chh * .15); x.quadraticCurveTo(cx0, cy0 - chh * .3, cx0 + cw * .95, cy0 - chh * .15); x.stroke(); }
    var spx = cx0 + lx * cw * .38, spy = cy0 + ly * chh * .42, spg = x.createRadialGradient(spx, spy, 0, spx, spy, Math.max(cw, chh) * .55);
    spg.addColorStop(0, "rgba(255,255,255,.9)"); spg.addColorStop(.35, "rgba(165,243,252,.45)"); spg.addColorStop(1, "rgba(165,243,252,0)");
    x.fillStyle = spg; x.beginPath(); x.ellipse(spx, spy, cw * .38, chh * .5, 0, 0, 6.283); x.fill();
    x.fillStyle = "rgba(250,204,21,.32)"; x.beginPath(); x.ellipse(cx0 - lx * cw * .35, cy0 - ly * chh * .45, cw * .22, chh * .2, 0, 0, 6.283); x.fill();
    // translucent spinning propeller discs + spinners
    props(p.cfg).forEach(function (q, n) {
      var r = q[2] / 2, a0 = t * (18 + p.pr.pace / 25) + n;
      var dg = x.createLinearGradient(q[0] - r, 0, q[0] + r, 0);
      dg.addColorStop(0, "rgba(226,232,240,0)"); dg.addColorStop(.12, "rgba(226,232,240,.3)"); dg.addColorStop(.5, "rgba(248,250,252,.14)"); dg.addColorStop(.88, "rgba(226,232,240,.3)"); dg.addColorStop(1, "rgba(226,232,240,0)");
      x.fillStyle = dg; x.beginPath(); x.ellipse(q[0], q[1], r, 2.6, 0, 0, 6.283); x.fill();
      x.strokeStyle = "rgba(250,204,21,.4)"; x.lineWidth = .45; x.beginPath(); x.ellipse(q[0], q[1], r * .97, 2.4, 0, 0, 6.283); x.stroke();
      x.strokeStyle = "rgba(30,41,59,.6)"; x.lineWidth = 1.1;
      for (var b = 0; b < 4; b++) { var ba = a0 + b * Math.PI / 2; x.globalAlpha = .3 + .2 * Math.abs(Math.cos(ba)); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] + Math.cos(ba) * r, q[1] + Math.sin(ba) * 2); x.stroke(); }
      x.globalAlpha = 1;
      var sg = x.createRadialGradient(q[0] + lx * .8, q[1] + ly * .8, 0, q[0], q[1], 2.2); sg.addColorStop(0, "#F1F5F9"); sg.addColorStop(1, "#334155");
      x.fillStyle = sg; x.beginPath(); x.arc(q[0], q[1], 2, 0, 6.283); x.fill();
    });
    // nav lights (green starboard, red port) + tail strobe
    [[1, "#4ADE80"], [-1, "#F87171"]].forEach(function (nl) { x.shadowColor = nl[1]; x.shadowBlur = 8; x.fillStyle = nl[1]; x.beginPath(); x.arc(nl[0] * S.tip[0], S.tip[1], 1.3, 0, 6.283); x.fill(); });
    if ((t + i * .55) % 1.3 < .09) { x.shadowColor = "#fff"; x.shadowBlur = 12; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, S.fins && S.fins[0] ? S.fins[0][3] - 1 : 45, 1.2, 0, 6.283); x.fill(); }
    x.shadowBlur = 0;
    x.restore();
    // number tag
    var tx = Math.max(12, p.x - p.sz * .5), ty = p.y - p.sz * .42;
    x.shadowColor = "rgba(4,14,32,.5)"; x.shadowBlur = 6;
    x.fillStyle = COL[i]; x.beginPath(); x.arc(tx, ty, 10, 0, 6.283); x.fill(); x.shadowBlur = 0;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = i ? "#0B1626" : "#fff"; x.font = "800 11px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), tx, ty + .5); x.textBaseline = "alphabetic";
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
      if (df.race) { df.raceK++; df.raceT = 0; df.raceP = 0; df.hudKey = ""; dfHud(); }
      else engage(df.sel !== -1 ? df.sel : (df.eng ? 1 - df.eng.a : 1 - df.attacker));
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
