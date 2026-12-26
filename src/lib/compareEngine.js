// Top-down HTML5 Canvas Compare engine (Planes, Helicopters, Tanks, Armoured Vehicles, Artillery)
// plus the spec-driven COMPARISON OVERVIEW footer. Ported from the vanilla equipment.js as an ES module:
// the drawing / simulation code is kept verbatim inside a factory so React can mount, re-render and
// dispose it around the Compare modal.
/* eslint-disable */
import { T, lang, t, esc, tr, val, statusBadge, isOrder, isPlanned, ASSET } from "./equipmentCore.js";

export function createCompareEngine(ctx) {
  "use strict";
  var state = ctx.state;          // { cmp: [ids] } — kept in sync by <CompareModal>
  var byId = ctx.byId;            // id -> platform
  var $ = function (id) { return document.getElementById(id); };
  var __listeners = [];
  function __on(type, fn, opt) { document.addEventListener(type, fn, opt); __listeners.push([type, fn, opt]); }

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
    "cessna": { s: "tprop", e: 1, k: "tp" },
    "kc-130b": { s: "quad", e: 4, k: "tp" },
    "c-130b": { s: "quad", e: 4, k: "tp" },
    "l-100": { s: "quad", e: 4, k: "tp" },
    "a340": { s: "airliner", e: 4, k: "tf" },
    "b737-vip": { s: "airliner", e: 2, k: "tf" },
    "archer-dx": { s: "tprop", e: 1, k: "tp" },
    "bonanza-g36": { s: "tprop", e: 1, k: "tp" },
    "baron-g58": { s: "twintp", e: 2, k: "tp" },
    "king-air-350": { s: "twintp", e: 2, k: "tp" },
    "a-viator": { s: "twintp", e: 2, k: "tp" },
    "nc212-navy": { s: "twintp", e: 2, k: "tp" },
    "rafale": { s: "canard", e: 2, k: "ab" }, "j-10ce": { s: "canard", e: 1, k: "ab" },
    "kaan": { s: "stealth", e: 2, k: "ab" }, "kf-21": { s: "stealth", e: 2, k: "ab" },
    "flanker": { s: "heavy", e: 2, k: "ab" },
    "f-16": { s: "lerx", e: 1, k: "ab" }, "t-50i": { s: "lerx", e: 1, k: "ab" },
    "hawk-209": { s: "swept", e: 1, k: "tf" }, "m-346f": { s: "swept", e: 2, k: "tf" },
    "super-tucano": { s: "tprop", e: 1, k: "tp" }, "kt-1b": { s: "tprop", e: 1, k: "tp" }, "g120tp": { s: "tprop", e: 1, k: "tp" }, "pc-21": { s: "tprop", e: 1, k: "tp" },
    "a400m": { s: "quad", e: 4, k: "tp" }, "c-130j": { s: "quad", e: 4, k: "tp" }, "c-130h": { s: "quad", e: 4, k: "tp" },
    "cn235-mpa": { s: "twintp", e: 2, k: "tp" }, "cn235-c295": { s: "twintp", e: 2, k: "tp" }, "nc212": { s: "twintp", e: 2, k: "tp" }, "n219": { s: "twintp", e: 2, k: "tp" },
    "b737-mpa": { s: "airliner", e: 2, k: "tf" }, "pc-24": { s: "bizjet", e: 2, k: "tf" }, "premier-1": { s: "bizjet", e: 2, k: "tf" }, "falcon-8x": { s: "bizjet", e: 3, k: "tf" }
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
  var SHORT = { "cessna": "Cessna", "kc-130b": "KC-130B", "c-130b": "C-130B", "l-100": "L-100-30", "a340": "A340-500", "b737-vip": "B737 VIP", "archer-dx": "Archer DX", "bonanza-g36": "Bonanza G36", "baron-g58": "Baron G58", "king-air-350": "King Air 350i", "a-viator": "A-VIATOR", "nc212-navy": "NC-212 Navy", "rafale": "Rafale", "j-10ce": "J-10CE", "kaan": "KAAN", "kf-21": "KF-21", "flanker": "Flanker", "f-16": "F-16", "t-50i": "T-50i",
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

  // ---- Comparison Overview (spec-driven footer under every top-down Compare view) ----
  var OV_LBL = { en: "Comparison overview", id: "Ringkasan perbandingan" };
  var OV_NOTE = { en: "Spec-based visual illustration — not a real-world combat prediction.", id: "Ilustrasi visual berbasis spesifikasi — bukan prediksi pertempuran nyata." };
  function ovID() { return lang() === "id"; }
  function ovL(o) { return o ? (typeof o === "string" ? o : o[lang()] || o.en || "") : ""; }
  function ovNum(n) { if (!okN(n)) return "—"; var r = Math.round(n * 10) / 10; return dec(r).replace(/\B(?=(\d{3})+(?!\d)(?!\.\d))/g, ovID() ? "." : ","); }
  function okN(n) { return typeof n === "number" && isFinite(n) && n > 0; }
  function ovKm() { return ovID() ? "km/jam" : "km/h"; }
  function ovShort(it) { return SHORT[it.id] || HSHORT[it.id] || TSHORT[it.id] || ASHORT[it.id] || it.name; }
  function ovRole(it) { var r = ovID() ? it.role_id || it.role_en : it.role_en; return r || ""; }
  function ovArt(s) { return /^[aeiou]/i.test(s) && !/^(uni|use|one|util)/i.test(s) ? "an" : "a"; }
  function ovLc(s) { s = String(s || ""); return /^[A-Z]{2}/.test(s) || /^[A-Z][a-z]* ?\d/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); }
  function ovUp(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  // compare a numeric metric: returns {hi, lo, same, d} or null if either missing
  function ovTier(a, b, va, vb) {
    if (typeof va !== "number" || typeof vb !== "number" || !isFinite(va) || !isFinite(vb)) return null;
    if (va === vb) return { same: true, va: va, vb: vb };
    return va > vb ? { hi: a, lo: b, vh: va, vl: vb, d: va - vb, same: false } : { hi: b, lo: a, vh: vb, vl: va, d: vb - va, same: false };
  }
  function ovCmp(a, b, va, vb) {
    if (!okN(va) || !okN(vb)) return null;
    if (Math.abs(va - vb) < 1e-9) return { same: true, va: va, vb: vb };
    return va > vb ? { hi: a, lo: b, vh: va, vl: vb, d: va - vb, same: false } : { hi: b, lo: a, vh: vb, vl: va, d: vb - va, same: false };
  }
  function ovJoinS(list) {
    list = list.filter(function (x) { return x && x.trim(); });
    var sents = [];
    list.forEach(function (x) { (x.match(/.*?[.!?](?=\s|$)|.+$/g) || [x]).forEach(function (q) { sents.push(q.trim()); }); });
    list = sents;
    if (list.length <= 3) return list.join(" ");
    var head = list.slice(0, 2);
    var tail = list.slice(2).map(function (x, i) { if (!i) return x; return /^(On performance|Dalam performa|Sensors|Sensor|Fire control|Kendali tembak|Protection|Perlindungan|Armament|Persenjataan|Rate of fire|Laju tembak|Mobility|Mobilitas|Both|Keduanya|Only|Hanya|Neither)\b/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x; });
    return head.join(" ") + " " + tail.join("; ").replace(/\.;/g, ";");
  }
  function ovClean(s) { return String(s).replace(/\s+/g, " ").replace(/\s+([.,;])/g, "$1").replace(/\.\./g, ".").trim(); }

  // performance clause: list of {en, id, v:fn(it), f:formatter, unit}
  function ovPerf(a, b, metrics) {
    var id = ovID(), parts = [], na = ovShort(a), nb = ovShort(b), miss = [];
    metrics.forEach(function (m) {
      var c = ovCmp(a, b, m.v(a), m.v(b));
      if (!c) { if (okN(m.v(a)) || okN(m.v(b))) { var who = okN(m.v(a)) ? b : a; miss.push(id ? (m.id + " " + ovShort(who) + " belum dipublikasikan") : (ovShort(who) + "'s " + m.en + " is not yet published")); } return; }
      if (c.same) parts.push(id ? m.id + " keduanya sama (" + m.f(c.va) + ")" : "both have the same " + m.en + " (" + m.f(c.va) + ")");
      else parts.push(id ? ovShort(c.hi) + " unggul " + m.id + " (" + m.f(c.vh) + " vs " + m.f(c.vl) + ")" : ovShort(c.hi) + " leads in " + m.en + " (" + m.f(c.vh) + " vs " + m.f(c.vl) + ")");
    });
    var s = "";
    if (parts.length) {
      var j = parts.length > 1 ? parts.slice(0, -1).join(", ") + (id ? ", dan " : ", and ") + parts[parts.length - 1] : parts[0];
      var lead = parts.length > 1 ? (id ? "Dalam performa, " : "On performance, ") : (id ? "Dalam performa, " : "On performance, ");
      s = lead + j + ".";
    }
    if (miss.length) s += (s ? " " : "") + ovUp(miss.join(id ? "; " : "; ")) + ".";
    return s;
  }
  var F_KMH = function (n) { return ovNum(n) + " " + ovKm(); };
  var F_KM = function (n) { return ovNum(n) + " km"; };
  var F_M = function (n) { return nf(n) + " m"; };
  var F_T = function (n) { return ovNum(n) + " t"; };

  // ---- Planes ----
  var OV_OBS = { en: { lo: "5th-generation low-observable design", rcs: "reduced-RCS 4.5-generation design", g45: "4.5-generation design", g4: "4th-generation design", lca: "light combat aircraft", trainer: "trainer", transport: "transport", mpa: "maritime patrol aircraft" },
    id: { lo: "desain low-observable generasi ke-5", rcs: "desain generasi 4.5 dengan RCS rendah", g45: "desain generasi 4.5", g4: "desain generasi ke-4", lca: "pesawat tempur ringan", trainer: "pesawat latih", transport: "pesawat angkut", mpa: "pesawat patroli maritim" } };
  var OV_RAD = { en: { aesa: "AESA radar", aesaL: "lightweight AESA radar", mech: "mechanically scanned radar", maritime: "maritime search radar", wx: "weather/navigation radar", none: "no radar" },
    id: { aesa: "radar AESA", aesaL: "radar AESA ringan", mech: "radar pemindaian mekanis", maritime: "radar pencari maritim", wx: "radar cuaca/navigasi", none: "tanpa radar" } };
  function ovRngNote(list) { if (!list.length) return ""; var id = ovID(); return " " + list.map(function (it) { return id ? "Jangkauan " + ovShort(it) + " belum dipublikasikan." : ovShort(it) + "'s range is not yet published."; }).join(" "); }
  function ovPlaneArmed(it) { var f = FL(it); return !!(f.arm && f.arm !== "none"); }
  function ovUnarmedKind(it) {
    var o = FL(it).obs, id = ovID();
    if (o === "trainer") return id ? "pesawat latih tak bersenjata" : "an unarmed trainer";
    if (o === "mpa") return id ? "pesawat patroli maritim tak bersenjata" : "an unarmed maritime patrol aircraft";
    return id ? "pesawat angkut tak bersenjata" : "an unarmed transport";
  }
  function ovPlaneSpeed(it) { var f = FL(it); return f.maxKmh || (f.mach ? f.mach * 1225 : 0) || f.cruiseKmh || null; }
  function ovPlaneSpeedF(n, it) { var f = FL(it); return f.mach && f.mach >= 1 ? "Mach " + machS(f.mach) : nf(f.maxKmh || f.cruiseKmh || n) + " " + ovKm(); }
  function ovPlane(a, b) {
    var id = ovID(), L = id ? "id" : "en", fa = FL(a), fb = FL(b), na = ovShort(a), nb = ovShort(b), s = [], aa = ovPlaneArmed(a), ab = ovPlaneArmed(b);
    var spd = { en: "top speed", id: "kecepatan puncak", v: ovPlaneSpeed, f: function (n) { var it = ovPlaneSpeed(a) === n ? a : b; return ovPlaneSpeedF(n, it); } };
    // if both list Mach, compare Mach; else use km/h pace
    if (fa.mach && fb.mach && fa.mach >= 1 && fb.mach >= 1) spd = { en: "top speed", id: "kecepatan puncak", v: function (it) { return FL(it).mach; }, f: function (n) { return "Mach " + machS(n); } };
    var rp = rangePair(a, b);
    var rngMiss = [a, b].filter(function (it) { var f = FL(it); return !(okN(f.combatKm) || okN(f.rangeKm) || okN(f.ferryKm)); });
    var rng = { en: "range", id: "jangkauan", v: function (it) { return it === a ? rp[0] : rp[1]; }, f: F_KM };
    var cei = { en: "ceiling", id: "plafon", v: function (it) { return FL(it).ceilingM; }, f: F_M };
    if (aa && ab) {
      var oa = OV_OBS[L][fa.obs] || "", ob = OV_OBS[L][fb.obs] || "", ra = OV_RAD[L][fa.radar] || "", rb = OV_RAD[L][fb.radar] || "";
      var s1;
      if (fa.obs === fb.obs && fa.radar === fb.radar) s1 = id ? na + " dan " + nb + " sama-sama " + oa + " dengan " + ra + "." : na + " and " + nb + " are both a " + oa + " with " + (/^no /.test(ra) ? ra : (/^[aeiouAEIOU]/.test(ra) ? "an " : "a ") + ra) + ".";
      else s1 = id ? na + " adalah " + oa + " dengan " + ra + " (" + (fa.radarName || "—") + "), sedangkan " + nb + " adalah " + ob + " dengan " + rb + " (" + (fb.radarName || "—") + ")."
        : na + " is a " + oa + " with " + (/^no /.test(ra) ? ra : (/^[aeiouAEIOU]/.test(ra) ? "an " : "a ") + ra) + " (" + (fa.radarName || "—") + "), while " + nb + " is a " + ob + " with " + (/^no /.test(rb) ? rb : (/^[aeiouAEIOU]/.test(rb) ? "an " : "a ") + rb) + " (" + (fb.radarName || "—") + ").";
      s.push(s1);
      s.push(ovPerf(a, b, [spd, rng, cei]) + ovRngNote(rngMiss));
      var armTxt = function (it) { var f = FL(it), o = []; if (f.bvr) o.push(f.bvr + " (BVR)"); if (f.wvr) o.push(f.wvr + (id ? " jarak dekat" : " WVR")); if (f.gun) o.push(/pod/.test(f.gun) ? (id ? "pod kanon" : "a gun pod") : f.gun + " " + t(/12\.7/.test(f.gun) ? "dfMG" : "dfCannon")); return o.join(id ? ", " : ", ") || (id ? "persenjataan terbatas" : "limited armament"); };
      var s3;
      if (fa.arm !== fb.arm) { var bv = fa.arm === "bvr" ? a : b, wv = bv === a ? b : a; s3 = id ? ovShort(bv) + " membawa rudal BVR (" + armTxt(bv) + "), sedangkan " + ovShort(wv) + " hanya tercatat dengan senjata jarak dekat (" + armTxt(wv) + ")." : ovShort(bv) + " carries BVR missiles (" + armTxt(bv) + "), while " + ovShort(wv) + " is listed only with short-range weapons (" + armTxt(wv) + ")."; }
      else s3 = id ? "Persenjataan: " + na + " membawa " + armTxt(a) + "; " + nb + " membawa " + armTxt(b) + "." : "Armament: " + na + " carries " + armTxt(a) + "; " + nb + " carries " + armTxt(b) + ".";
      s.push(s3);
    } else if (!aa && !ab) {
      s.push(id ? na + " berperan sebagai " + ovLc(ovRole(a)) + ", sedangkan " + nb + " sebagai " + ovLc(ovRole(b)) + "." : na + " serves as " + ovArt(ovLc(ovRole(a))) + " " + ovLc(ovRole(a)) + ", while " + nb + " serves as " + ovArt(ovLc(ovRole(b))) + " " + ovLc(ovRole(b)) + ".");
      var pay = { en: "listed payload", id: "muatan tercatat", v: function (it) { return FL(it).payloadKg; }, f: function (n) { return n >= 1000 ? ovNum(n / 1000) + " t" : nf(n) + " kg"; } };
      s.push(ovPerf(a, b, [spd, rng, cei, pay]) + ovRngNote(rngMiss));
    } else {
      var ar = aa ? a : b, un = aa ? b : a;
      s.push(id ? ovShort(ar) + " adalah pesawat bersenjata (" + ovLc(ovRole(ar)) + "), sedangkan " + ovShort(un) + " adalah " + ovUnarmedKind(un) + " (" + ovLc(ovRole(un)) + ")." : ovShort(ar) + " is an armed combat aircraft (" + ovLc(ovRole(ar)) + "), while " + ovShort(un) + " is " + ovUnarmedKind(un) + " (" + ovLc(ovRole(un)) + ").");
      s.push(ovPerf(a, b, [spd, rng, cei]) + ovRngNote(rngMiss));
      var f2 = FL(ar), o2 = []; if (f2.bvr) o2.push(f2.bvr); if (f2.wvr) o2.push(f2.wvr); if (f2.gun) o2.push(/pod/.test(f2.gun) ? (id ? "pod kanon" : "gun pod") : f2.gun);
      if (o2.length) s.push(id ? ovShort(ar) + " tercatat membawa " + o2.join(", ") + (FL(un).cm ? "; " + ovShort(un) + " hanya mengandalkan suar pertahanan." : "; " + ovShort(un) + " tidak tercatat membawa senjata.") : ovShort(ar) + " is listed with " + o2.join(", ") + (FL(un).cm ? "; " + ovShort(un) + " relies on defensive flares only." : "; " + ovShort(un) + " is listed with no armament."));
    }
    return s;
  }

  // ---- Helicopters ----
  function ovHeli(a, b) {
    var id = ovID(), ra = a.rotor || {}, rb = b.rotor || {}, na = ovShort(a), nb = ovShort(b), s = [];
    var atkA = ra.cls === "attack", atkB = rb.cls === "attack";
    var spd = { en: "top speed", id: "kecepatan puncak", v: function (it) { var r = it.rotor || {}; return r.maxKmh || r.cruiseKmh; }, f: F_KMH };
    var rng = { en: "range", id: "jangkauan", v: function (it) { return (it.rotor || {}).rangeKm; }, f: F_KM };
    var cei = { en: "ceiling", id: "plafon", v: function (it) { return (it.rotor || {}).ceilingM; }, f: F_M };
    var arms = function (r) { var o = []; if (r.atgm) o.push(r.atgm); if (r.rockets) o.push(r.rockets); if (r.gun) o.push(r.gun); if (r.torpedo) o.push(r.torpedo + (id ? " torpedo" : " torpedo")); return o.join(", "); };
    var HS_ID = { "Weather radar": "Radar cuaca", "Weather radar + FLIR": "Radar cuaca + FLIR", "Dipping sonar + search radar": "Sonar celup + radar pencari" };
    var sens = function (r) { var n = r.radarName || ""; if (ovID() && HS_ID[n]) n = HS_ID[n]; if (id) n = n.replace(/\(no radar\)/, "(tanpa radar)").replace(/^No radar$/, "Tanpa radar"); return n; };
    var paxS = function (it, x) { var r = x, tail = okN(r.pax) && r.paxMax ? (id ? " (maks. " + r.paxMax + ")" : " (up to " + r.paxMax + ")") : ""; return tail; };
    if (atkA && atkB) {
      s.push(id ? "Persenjataan: " + na + " — " + (arms(ra) || "tidak dirinci") + "; " + nb + " — " + (arms(rb) || "tidak dirinci") + ". Sensor: " + na + " " + sens(ra) + ", " + nb + " " + sens(rb) + "."
        : "Armament: " + na + " — " + (arms(ra) || "not detailed") + "; " + nb + " — " + (arms(rb) || "not detailed") + ". Sensors: " + na + " " + sens(ra) + ", " + nb + " " + sens(rb) + ".");
      s.push(ovPerf(a, b, [spd, rng, cei]));
    } else if (!atkA && !atkB) {
      var pa = ra.pax, pb = rb.pax;
      if (typeof pa === "number" && typeof pb === "number") {
        if (pa === pb) s.push(id ? na + " dan " + nb + " sama-sama mengangkut " + pa + " pasukan" + (ra.paxMax || rb.paxMax ? "" : "") + "." : na + " and " + nb + " both carry " + pa + " troops.");
        else { var more = pa > pb ? a : b, less = pa > pb ? b : a, d = Math.abs(pa - pb);
          s.push(id ? ovShort(more) + " mengangkut " + d + " pasukan lebih banyak daripada " + ovShort(less) + " (" + Math.max(pa, pb) + " vs " + Math.min(pa, pb) + ")." : ovShort(more) + " carries " + d + " more troop" + (d === 1 ? "" : "s") + " than " + ovShort(less) + " (" + Math.max(pa, pb) + " vs " + Math.min(pa, pb) + ")."); }
        var mx = [a, b].filter(function (it) { return okN((it.rotor || {}).paxMax); }).map(function (it) { return ovShort(it) + " " + it.rotor.paxMax; });
        if (mx.length) s[0] = s[0].replace(/\.$/, id ? "; kapasitas kepadatan tinggi: " + mx.join(", ") + "." : "; high-density capacity: " + mx.join(", ") + ".");
      }
      s.push(ovPerf(a, b, [spd, rng, cei]));
      if (sens(ra) !== sens(rb)) s.push(id ? "Sensor: " + na + " — " + sens(ra) + "; " + nb + " — " + sens(rb) + "." : "Sensors: " + na + " — " + sens(ra) + "; " + nb + " — " + sens(rb) + ".");
    } else {
      var at = atkA ? a : b, tr = atkA ? b : a, rat = at.rotor || {}, rtr = tr.rotor || {};
      var lift = okN(rtr.pax) ? (id ? " dan dapat mengangkut " + rtr.pax + " pasukan" + (rtr.paxMax ? " (maks. " + rtr.paxMax + ")" : "") : " and lifts " + rtr.pax + " troops" + (rtr.paxMax ? " (up to " + rtr.paxMax + ")" : "")) : "";
      var lift2 = okN(rat.pax) ? (id ? ", dengan ruang kabin untuk " + rat.pax + " pasukan" : ", with cabin space for " + rat.pax + " troops") : "";
      s.push(id ? ovShort(at) + " adalah heli serang bersenjata (" + (arms(rat) || ovLc(ovRole(at))) + ")" + lift2 + ", sedangkan " + ovShort(tr) + " adalah " + ovLc(ovRole(tr)) + lift + "."
        : ovShort(at) + " is an armed attack helicopter (" + (arms(rat) || ovLc(ovRole(at))) + ")" + lift2 + ", while " + ovShort(tr) + " is " + ovArt(ovLc(ovRole(tr))) + " " + ovLc(ovRole(tr)) + lift + ".");
      s.push(ovPerf(a, b, [spd, rng, cei]));
      s.push(id ? "Sensor: " + na + " — " + sens(ra) + "; " + nb + " — " + sens(rb) + "." : "Sensors: " + na + " — " + sens(ra) + "; " + nb + " — " + sens(rb) + ".");
    }
    return s;
  }

  // ---- Tanks ----
  var OV_TKCLS = { en: { mbt: "main battle tank", medium: "medium tank", light: "light tank", amph: "amphibious light tank" }, id: { mbt: "tank tempur utama", medium: "tank medium", light: "tank ringan", amph: "tank ringan amfibi" } };
  function ovTank(a, b) {
    var id = ovID(), L = id ? "id" : "en", ta = a.tank || {}, tb = b.tank || {}, na = ovShort(a), nb = ovShort(b), s = [];
    var ld = function (x) { return x.autoloader ? (id ? "pengisi otomatis" : "an autoloader") : (id ? "pengisi manual" : "a manual loader"); };
    var g = function (x) { return ovL(x.gun) || (x.gunMm ? x.gunMm + " mm" : ""); };
    var s1;
    if (ta.gunMm === tb.gunMm && !!ta.autoloader === !!tb.autoloader) s1 = id ? na + " dan " + nb + " sama-sama memakai meriam " + ta.gunMm + " mm dengan " + ld(ta) + "." : na + " and " + nb + " both mount a " + ta.gunMm + " mm gun with " + ld(ta) + ".";
    else s1 = id ? na + " memakai " + g(ta) + " dengan " + ld(ta) + ", sedangkan " + nb + " memakai " + g(tb) + " dengan " + ld(tb) + "." : na + " mounts a " + g(ta) + " with " + ld(ta) + ", while " + nb + " mounts a " + g(tb) + " with " + ld(tb) + ".";
    if (ta.gunMm !== tb.gunMm && okN(ta.gunMm) && okN(tb.gunMm)) { var big = ta.gunMm > tb.gunMm ? a : b; s1 = s1.replace(/\.$/, id ? " — kaliber lebih besar pada " + ovShort(big) + "." : " — the larger calibre on " + ovShort(big) + "."); }
    s.push(s1);
    var wa = ta.weightT, wb = tb.weightT, wc = ovCmp(a, b, wa, wb);
    var desc = function (it) { var x = it.tank || {}; return id ? (OV_TKCLS[L][x.cls] || "") + " seberat " + ovNum(x.weightT) + " t" : ovNum(x.weightT) + " t " + (OV_TKCLS[L][x.cls] || ""); };
    var s2;
    if (wc && !wc.same && wc.d >= 5) s2 = id ? "Dari sisi perlindungan dan bobot, " + na + " adalah " + desc(a) + " (" + ovL(ta.armourName) + ") dibanding " + nb + " yang " + desc(b) + " (" + ovL(tb.armourName) + ")." : "On protection and weight, " + na + " is a " + desc(a) + " (" + ovL(ta.armourName) + ") against " + nb + ", a " + desc(b) + " (" + ovL(tb.armourName) + ").";
    else s2 = id ? "Perlindungan: " + na + " — " + ovL(ta.armourName) + " (" + ovNum(wa) + " t); " + nb + " — " + ovL(tb.armourName) + " (" + ovNum(wb) + " t)." : "Protection: " + na + " — " + ovL(ta.armourName) + " (" + ovNum(wa) + " t); " + nb + " — " + ovL(tb.armourName) + " (" + ovNum(wb) + " t).";
    if (okN(ta.armour) || okN(tb.armour) || ta.armour === 0 || tb.armour === 0) {
      if (typeof ta.armour === "number" && typeof tb.armour === "number" && ta.armour !== tb.armour) { var bh = ta.armour > tb.armour ? a : b; s2 = s2.replace(/\.$/, id ? "; tingkat lapis baja tercatat lebih tinggi pada " + ovShort(bh) + "." : "; " + ovShort(bh) + " has the higher listed armour tier."); }
    }
    s.push(s2);
    var s3 = "";
    if (ta.fcs !== tb.fcs && typeof ta.fcs === "number" && typeof tb.fcs === "number") { var fh = ta.fcs > tb.fcs ? a : b, fl = fh === a ? b : a; s3 = id ? "Kendali tembak: " + ovShort(fh) + " unggul (" + ovL((fh.tank || {}).fcsName) + ") atas " + ovShort(fl) + " (" + ovL((fl.tank || {}).fcsName) + ")." : "Fire control: " + ovShort(fh) + " has the edge (" + ovL((fh.tank || {}).fcsName) + ") over " + ovShort(fl) + " (" + ovL((fl.tank || {}).fcsName) + ")."; }
    else if (ovL(ta.fcsName) || ovL(tb.fcsName)) s3 = id ? "Kendali tembak: " + na + " — " + ovL(ta.fcsName) + "; " + nb + " — " + ovL(tb.fcsName) + "." : "Fire control: " + na + " — " + ovL(ta.fcsName) + "; " + nb + " — " + ovL(tb.fcsName) + ".";
    var perf = ovPerf(a, b, [{ en: "road speed", id: "kecepatan jalan", v: function (it) { return (it.tank || {}).kmh; }, f: F_KMH }, { en: "range", id: "jangkauan", v: function (it) { return (it.tank || {}).rangeKm; }, f: F_KM }]);
    var tail = s3 + (s3 && perf ? " " : "") + perf;
    if (!!ta.amphib !== !!tb.amphib) { var am = ta.amphib ? a : b, o = ta.amphib ? b : a; tail += (tail ? " " : "") + (id ? "Hanya " + ovShort(am) + " yang amfibi" + (okN((am.tank || {}).waterKmh) ? " (" + ovNum((am.tank || {}).waterKmh) + " km/jam di air)" : "") + "." : "Only " + ovShort(am) + " is amphibious" + (okN((am.tank || {}).waterKmh) ? " (" + ovNum((am.tank || {}).waterKmh) + " km/h in water)" : "") + "."); }
    else if (ta.amphib && tb.amphib) tail += (tail ? " " : "") + (id ? "Keduanya amfibi." : "Both are amphibious.");
    s.push(tail);
    return s;
  }

  // ---- Armoured vehicles ----
  function ovApc(a, b) {
    var id = ovID(), xa = a.apc || {}, xb = b.apc || {}, na = ovShort(a), nb = ovShort(b), s = [];
    var tr = function (it) { var x = it.apc || {}; return typeof x.troops === "number" ? x.troops : null; };
    var pa = tr(a), pb = tr(b);
    var zero = function (it) { return id ? ovShort(it) + " (" + ovLc(ovRole(it)) + ") tidak membawa pasukan turun" : ovShort(it) + " (" + ovLc(ovRole(it)) + ") carries no dismounts"; };
    var s1 = "";
    if (pa != null && pb != null) {
      if (pa === 0 && pb === 0) s1 = id ? "Tidak ada yang membawa pasukan turun: " + na + " adalah " + ovLc(ovRole(a)) + " dan " + nb + " adalah " + ovLc(ovRole(b)) + "." : "Neither carries dismounts: " + na + " is " + ovArt(ovLc(ovRole(a))) + " " + ovLc(ovRole(a)) + " and " + nb + " is " + ovArt(ovLc(ovRole(b))) + " " + ovLc(ovRole(b)) + ".";
      else if (pa === 0 || pb === 0) { var z = pa === 0 ? a : b, o = pa === 0 ? b : a, n = Math.max(pa, pb); s1 = ovUp(zero(z)) + (id ? ", sedangkan " : ", while ") + ovShort(o) + (id ? " menurunkan " : " deploys ") + n + (id ? " pasukan." : " troop" + (n === 1 ? "" : "s") + "."); }
      else if (pa === pb) s1 = id ? na + " dan " + nb + " sama-sama menurunkan " + pa + " pasukan." : na + " and " + nb + " both deploy " + pa + " troop" + (pa === 1 ? "" : "s") + ".";
      else { var m = pa > pb ? a : b, l = pa > pb ? b : a, d = Math.abs(pa - pb); s1 = id ? ovShort(m) + " menurunkan " + d + " pasukan lebih banyak daripada " + ovShort(l) + " (" + Math.max(pa, pb) + " vs " + Math.min(pa, pb) + ")." : ovShort(m) + " deploys " + d + " more troop" + (d === 1 ? "" : "s") + " than " + ovShort(l) + " (" + Math.max(pa, pb) + " vs " + Math.min(pa, pb) + ")."; }
      var note = [a, b].filter(function (it) { return (it.apc || {}).troopsNote; }).map(function (it) { return ovShort(it) + ": " + ovL(it.apc.troopsNote); });
      if (note.length && s1) s1 = s1.replace(/\.$/, " (" + note.join("; ") + ").");
    }
    s.push(s1);
    var drv = function (x) { return x.drive === "tracked" ? (id ? "rantai" : "tracked") : (id ? "beroda" + (x.wheels ? " " + x.wheels + "×" + x.wheels : "") : "wheeled" + (x.wheels ? " " + x.wheels + "×" + x.wheels : "")); };
    var s2 = xa.drive === xb.drive ? (id ? "Keduanya " + (xa.drive === "tracked" ? "berpenggerak rantai." : "berpenggerak roda.") : "Both are " + (xa.drive === "tracked" ? "tracked." : "wheeled."))
      : (id ? na + " berpenggerak " + drv(xa) + ", sedangkan " + nb + " " + drv(xb) + "." : na + " is " + drv(xa) + ", while " + nb + " is " + drv(xb) + ".");
    var arm = ovTier(a, b, xa.arm, xb.arm), armr = ovTier(a, b, xa.armour, xb.armour);
    var bits = [];
    if (arm && !arm.same) bits.push(id ? ovShort(arm.hi) + " membawa persenjataan lebih berat (" + ovL((arm.hi.apc || {}).armament) + " vs " + ovL((arm.lo.apc || {}).armament) + ")" : ovShort(arm.hi) + " carries the heavier armament (" + ovL((arm.hi.apc || {}).armament) + " vs " + ovL((arm.lo.apc || {}).armament) + ")");
    else if (arm && arm.same) bits.push(id ? "tingkat persenjataan setara (" + ovL(xa.armament) + "; " + ovL(xb.armament) + ")" : "armament is comparable (" + ovL(xa.armament) + "; " + ovL(xb.armament) + ")");
    if (armr && !armr.same) bits.push(id ? ovShort(armr.hi) + " punya perlindungan lebih tinggi (" + ovL((armr.hi.apc || {}).armourName) + " vs " + ovL((armr.lo.apc || {}).armourName) + ")" : ovShort(armr.hi) + " has the higher protection (" + ovL((armr.hi.apc || {}).armourName) + " vs " + ovL((armr.lo.apc || {}).armourName) + ")");
    else if (armr && armr.same) bits.push(id ? "tingkat perlindungan setara" : "protection is comparable");
    if (bits.length) s2 += " " + ovUp(bits.join(id ? ", dan " : ", and ")) + ".";
    s.push(s2);
    var s3 = ovPerf(a, b, [{ en: "road speed", id: "kecepatan jalan", v: function (it) { return (it.apc || {}).kmh; }, f: F_KMH }, { en: "range", id: "jangkauan", v: function (it) { return (it.apc || {}).rangeKm; }, f: F_KM }]);
    var wc = ovCmp(a, b, xa.weightT, xb.weightT);
    if (wc) s3 += (s3 ? " " : "") + (wc.same ? (id ? "Bobot keduanya " + ovNum(wc.va) + " t." : "Both weigh " + ovNum(wc.va) + " t.") : (id ? ovShort(wc.hi) + " lebih berat (" + ovNum(wc.vh) + " t vs " + ovNum(wc.vl) + " t)." : ovShort(wc.hi) + " is heavier (" + ovNum(wc.vh) + " t vs " + ovNum(wc.vl) + " t)."));
    if (!!xa.amphib !== !!xb.amphib) { var am = xa.amphib ? a : b; s3 += " " + (id ? "Hanya " + ovShort(am) + " yang amfibi" + (okN((am.apc || {}).waterKmh) ? " (" + ovNum((am.apc || {}).waterKmh) + " km/jam di air)" : "") + "." : "Only " + ovShort(am) + " is amphibious" + (okN((am.apc || {}).waterKmh) ? " (" + ovNum((am.apc || {}).waterKmh) + " km/h in water)" : "") + "."); }
    else if (xa.amphib && xb.amphib) s3 += " " + (id ? "Keduanya amfibi." : "Both are amphibious.");
    s.push(s3);
    return s;
  }

  // ---- Artillery ----
  var OV_ARTYPE = { en: { mlrs: "multiple rocket launcher", sph: "self-propelled howitzer", towed: "towed gun", missile: "missile launcher" }, id: { mlrs: "peluncur roket multilaras", sph: "howitzer swagerak", towed: "meriam tarik", missile: "peluncur rudal" } };
  function ovArty(a, b) {
    var id = ovID(), L = id ? "id" : "en", xa = a.arty || {}, xb = b.arty || {}, na = ovShort(a), nb = ovShort(b), s = [];
    var c = ovCmp(a, b, xa.maxRangeKm, xb.maxRangeKm);
    if (c && c.same) s.push(id ? na + " dan " + nb + " punya jangkauan maksimum tercatat yang sama (" + ovNum(c.va) + " km)." : na + " and " + nb + " have the same listed maximum range (" + ovNum(c.va) + " km).");
    else if (c) s.push(id ? ovShort(c.hi) + " menjangkau " + ovNum(c.d) + " km lebih jauh daripada " + ovShort(c.lo) + " (" + ovNum(c.vh) + " km vs " + ovNum(c.vl) + " km)." : ovShort(c.hi) + " outranges " + ovShort(c.lo) + " by " + ovNum(c.d) + " km (" + ovNum(c.vh) + " km vs " + ovNum(c.vl) + " km).");
    var ty = function (it, x) { return OV_ARTYPE[L][x.type] || ovLc(ovRole(it)); };
    var par = /[()]/.test(ovL(xa.calibre) + ovL(xb.calibre)), o1 = par ? " — " : " (", c1 = par ? "" : ")";
    var s2 = xa.type === xb.type ? (id ? "Keduanya " + ty(a, xa) + ": " : "Both are " + ty(a, xa) + "s: ") + na + " — " + ovL(xa.calibre) + "; " + nb + " — " + ovL(xb.calibre) + "."
      : na + (id ? " adalah " : " is a ") + ty(a, xa) + o1 + ovL(xa.calibre) + c1 + (id ? ", sedangkan " : ", while ") + nb + (id ? " adalah " : " is a ") + ty(b, xb) + o1 + ovL(xb.calibre) + c1 + ".";
    s.push(s2);
    var s3 = id ? "Laju tembak/salvo: " + na + " — " + ovL(xa.rof) + "; " + nb + " — " + ovL(xb.rof) + ". Mobilitas: " + na + " — " + ovL(xa.mobility) + "; " + nb + " — " + ovL(xb.mobility) + "."
      : "Rate of fire / salvo: " + na + " — " + ovL(xa.rof) + "; " + nb + " — " + ovL(xb.rof) + ". Mobility: " + na + " — " + ovL(xa.mobility) + "; " + nb + " — " + ovL(xb.mobility) + ".";
    s.push(s3);
    return s;
  }

  function ovText(kind, p) {
    var a = p[0], b = p[1], arr = [];
    try { arr = kind === "plane" ? ovPlane(a, b) : kind === "heli" ? ovHeli(a, b) : kind === "tank" ? ovTank(a, b) : kind === "apc" ? ovApc(a, b) : kind === "ship" ? ovShip(a, b) : (kind === "uav" || kind === "ad") ? ovUavAd(a, b, kind) : ovArty(a, b); } catch (e) { arr = []; }
    arr = arr.map(ovClean).filter(function (x) { return x && x !== "."; });
    var s = ovJoinS(arr);
    if (/\b(undefined|null|NaN)\b|—\s*(vs|\)|,)/.test(s)) s = s.replace(/\b(undefined|null|NaN)\b/g, "—");
    return s;
  }
  function ovFoot(kind, p) {
    var L = ovID() ? "id" : "en";
    return '<div class="df-foot df-ov"><span class="df-ov-lbl">' + esc(OV_LBL[L]) + '</span><p class="df-ov-txt">' + esc(ovText(kind, p)) + '</p><p class="df-ov-note">' + esc(OV_NOTE[L]) + '</p></div>';
  }
  function dfRender() {
    var wrap = $("df-wrap");
    if (!wrap) return;
    var sel = state.cmp.map(byId);
    if (sel.length >= 2 && sel.every(isHeli)) { dfStop(); df.key = ""; hfRender(wrap, sel); return; }
    if (sel.length >= 2 && sel.every(isTank)) { dfStop(); df.key = ""; tkRender(wrap, sel); return; }
    if (sel.length >= 2 && sel.every(isApc)) { dfStop(); df.key = ""; apRender(wrap, sel); return; }
    if (sel.length >= 2 && sel.every(isArty)) { dfStop(); df.key = ""; arRender(wrap, sel); return; }
    var xk = xvKind(sel);
    if (xk) { dfStop(); df.key = ""; xvRender(wrap, sel, xk); return; }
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
      ovFoot("plane", p) + '</section>';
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
    hfStop(); tkStop(); apStop(); arStop(); xvStop();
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
  var LIV_BY_ID = { "cessna": "trainer", "kc-130b": "transport", "c-130b": "transport", "l-100": "transport", "a340": "vip", "b737-vip": "vip", "archer-dx": "trainer", "bonanza-g36": "trainer", "baron-g58": "trainer", "king-air-350": "vip", "a-viator": "vip", "nc212-navy": "vip", "kaan": "stealth", "kf-21": "stealth", "super-tucano": "camo", "kt-1b": "trainer", "g120tp": "trainer", "pc-21": "trainer", "a400m": "transport", "c-130j": "transport", "c-130h": "transport",
    "cn235-c295": "transport", "nc212": "transport", "n219": "transport", "cn235-mpa": "vip", "b737-mpa": "vip", "pc-24": "vip", "falcon-8x": "vip", "premier-1": "vip" };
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

  // ===== Grok Imagine top-down plane sprites (1-to-1, nose up, longest side = 100 units); procedural fallback until loaded =====
  // ar = width/height, tip = starboard wingtip (nav light) in sprite units, m = largest real dimension (span or length) in metres
  var PSPR = { "cessna": { ar: 1.2403, tip: [49.7,-12.5], m: 11.0 }, "kc-130b": { ar: 1.1896, tip: [49.7,-3.1], m: 40.4 }, "c-130b": { ar: 1.1470, tip: [49.7,-3.4], m: 40.4 }, "l-100": { ar: 1.1429, tip: [49.7,-3.3], m: 40.4 }, "a340": { ar: 1.0063, tip: [49.7,17.0], m: 67.9 }, "b737-vip": { ar: 1.0031, tip: [49.7,18.6], m: 39.5 }, "archer-dx": { ar: 1.3115, tip: [49.7,-6.7], m: 10.8 }, "bonanza-g36": { ar: 1.1388, tip: [49.7,-8.9], m: 10.2 }, "baron-g58": { ar: 1.2698, tip: [49.7,-8.1], m: 11.5 }, "king-air-350": { ar: 1.1150, tip: [49.7,-6.2], m: 17.7 }, "a-viator": { ar: 1.1034, tip: [49.7,-1.9], m: 12.0 }, "nc212-navy": { ar: 1.2030, tip: [49.7,-1.9], m: 19.0 }, "a400m": { ar: 1.0159, tip: [49.8,3.9], m: 45.1 }, "b737-mpa": { ar: 0.9219, tip: [45.9,17.8], m: 30.5 }, "c-130h": { ar: 1.147, tip: [49.8,-2.9], m: 40.4 }, "c-130j": { ar: 1.0667, tip: [49.8,-5.2], m: 40.4 }, "cn235-c295": { ar: 1.0667, tip: [49.5,-1.2], m: 25.8 }, "cn235-mpa": { ar: 1.2261, tip: [49.5,-3.4], m: 25.8 }, "f-16": { ar: 0.8094, tip: [40.2,22], m: 15.1 }, "falcon-8x": { ar: 1.0127, tip: [49.8,29.6], m: 26.3 }, "flanker": { ar: 0.875, tip: [43.6,24.8], m: 21.9 }, "g120tp": { ar: 1.1073, tip: [49.8,-14.8], m: 10.2 }, "hawk-209": { ar: 0.8562, tip: [42.7,20.5], m: 11.4 }, "j-10ce": { ar: 0.6813, tip: [33.9,28.6], m: 16.9 }, "kaan": { ar: 0.775, tip: [38.6,22.7], m: 21 }, "kf-21": { ar: 0.7438, tip: [37,22.4], m: 16.9 }, "kt-1b": { ar: 0.9688, tip: [48.3,1.2], m: 10.6 }, "m-346f": { ar: 0.8031, tip: [40,22.8], m: 11.5 }, "n219": { ar: 1.1228, tip: [49.8,-1.7], m: 19.5 }, "nc212": { ar: 1.0884, tip: [49.8,-3.6], m: 20.3 }, "pc-21": { ar: 1.0356, tip: [49.8,-0.8], m: 11.2 }, "pc-24": { ar: 0.9594, tip: [47.8,15.5], m: 17.2 }, "premier-1": { ar: 0.9938, tip: [49.6,22], m: 14.0 }, "rafale": { ar: 0.7438, tip: [37,31.3], m: 15.3 }, "super-tucano": { ar: 1.0224, tip: [49.8,-8.4], m: 11.4 }, "t-50i": { ar: 0.7375, tip: [36.7,19.7], m: 13.1 } };
  // lazy: only the two airframes on screen are fetched
  function loadPlaneSprites(ids) {
    ids.forEach(function (k) {
      var s = PSPR[k]; if (!s || s.img) return;
      var im = new Image(); s.img = im; s.ok = false;
      im.onload = function () {
        var c = mkCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext("2d");
        g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#081E3E"; g.fillRect(0, 0, c.width, c.height);
        s.sh = c; s.ok = true; if (df.live && !df.raf && df.ctx) { try { dfDraw(); } catch (e) {} }
      };
      im.onerror = function () { s.ok = false; };
      im.src = ASSET + "assets/sprites/plane-" + k + ".png?v=20261212l";
    });
  }
  function planeSprite(id) { var s = PSPR[id]; return s && s.ok ? s : null; }
  // relative size within the pair: biggest airframe fills its slot, the other shrinks (compressed so fighters stay readable next to airlifters)
  function planeScale(p) {
    var me = PSPR[p.it.id], big = 0;
    df.planes.forEach(function (q) { var s = PSPR[q.it.id]; if (s && s.m > big) big = s.m; });
    if (!me || !big) return 1;
    return Math.max(0.56, Math.min(1, Math.pow(me.m / big, 0.55)));
  }
  function drawPlane(x, p, i, t) {
    loadPlaneSprites(df.planes.map(function (q) { return q.it.id; }));
    var SP = planeSprite(p.it.id), Lw = SP ? 100 * Math.min(1, SP.ar) : 0, Lh = SP ? 100 * Math.min(1, 1 / SP.ar) : 0;
    var S = SHAPES[p.cfg.s], D = DETAIL[p.cfg.s], ph = shapePaths(p.cfg.s), k = p.sz / 100 * planeScale(p), Lv = LIVERY[LIV_BY_ID[p.it.id] || "fighter"];
    var bank = Math.sin(p.wph || 0) * (1 - p.sx), so = p.sz * 0.075;
    // soft drop shadow on the cloud deck below (shifts as the aircraft banks)
    x.save(); x.translate(p.x + so + bank * p.sz * 0.14, p.y + so * 1.35); x.rotate(p.ang); x.scale(p.sx * k * 0.96, k * 0.96);
    x.shadowColor = "rgba(8,30,62,.45)"; x.shadowBlur = Math.max(2, p.sz * 0.05);
    if (SP) { x.globalAlpha = .3; x.drawImage(SP.sh, -Lw / 2, -Lh / 2, Lw, Lh); x.globalAlpha = 1; }
    else { x.fillStyle = "rgba(8,30,62,.24)"; x.fill(ph.body); ph.parts.forEach(function (pp) { x.fill(pp); }); }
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
    if (SP) {
      // dedicated top-down sprite with a team-colour glow; sun sheen sits on the sprite via an offscreen-free soft highlight
      x.shadowColor = hexA(GLOW[i], df.sel === i ? .95 : .55); x.shadowBlur = df.sel === i ? 22 : 8;
      x.drawImage(SP.img, -Lw / 2, -Lh / 2, Lw, Lh); x.shadowBlur = 0;
    } else {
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
    }
    // nav lights (green starboard, red port) + tail strobe
    var TIP = SP ? SP.tip : S.tip;
    [[1, "#4ADE80"], [-1, "#F87171"]].forEach(function (nl) { x.shadowColor = nl[1]; x.shadowBlur = 8; x.fillStyle = nl[1]; x.beginPath(); x.arc(nl[0] * TIP[0], TIP[1], 1.3, 0, 6.283); x.fill(); });
    if ((t + i * .55) % 1.3 < .09) { x.shadowColor = "#fff"; x.shadowBlur = 12; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, SP ? Lh / 2 - 2 : (S.fins && S.fins[0] ? S.fins[0][3] - 1 : 45), 1.2, 0, 6.283); x.fill(); }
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
  __on("visibilitychange", function () { if (document.hidden) dfHalt(); else if (df.live && df.playing) dfStart(); });
  __on("keydown", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-dfsel]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); dfSelect(+el.getAttribute("data-dfsel")); }
  });


  /* ================= Top-down helicopter view (helicopters only) ================= */
  var HFT = {
    en: { hfEbA: "Top-down view · Spec-driven helicopter duel", hfEbT: "Top-down view · Air-assault troop lift", hfEbM: "Top-down view · Insertion with gunship overwatch",
      hfModeA: "Attack vs attack", hfModeT: "Troop-lift comparison", hfModeM: "Gunship overwatch + troop insertion",
      hfDeploy: "Replay / Deploy", hfTroopsL: "Troops", hfSensL: "Sensors", hfSpeedL: "Speed", hfRangeL: "Range", hfCeilL: "Ceiling", hfArmL: "Armament",
      hfHintA: "Speed, agility, sensor lock time, ATGMs, rockets, guns and flares all come from each helicopter's listed specs. Tap a helicopter to highlight its sensor envelope.",
      hfHintT: "Each helicopter flies in, flares onto its landing zone and unloads its exact listed troop capacity into a 360° defensive perimeter. Tap Replay / Deploy to run it again.",
      hfHintM: "The gunship flies overwatch with its listed sensor and weapons while the transport inserts its exact listed troop capacity into a defensive perimeter.",
      hfNote: "Spec-based visual illustration of listed figures — not a real-world combat or mission prediction.",
      hfAria: "Animated top-down helicopter comparison over a plain field: {a} (1) and {b} (2).",
      hfTroops: "{n} troops", hfTroopsMax: "{n} troops (max {m})", hfCabin: "{n} in cabin", hfUn: "Unarmed",
      hfDeployed: "{n} troops deployed", hfDis: "{c}/{n} troops out",
      eTroops: "+Troops", eAtgm: "+ATGM", eSonar: "+Sonar", eRadarH: "+Radar", eFcr: "+FCR",
      hfIn: "Inbound to LZ — {a} {na} troops vs {b} {nb} troops", hfLand: "Flare & touchdown — rotor downwash on the LZ",
      hfDis2: "Troops dismounting — {a} {ca}/{na} · {b} {cb}/{nb}", hfSet: "360° perimeter set — {a} {na} vs {b} {nb} troops", hfSetD: "Perimeter set — {w} lands {d} more troops ({a} {na} vs {b} {nb})",
      hfMIn: "{t} inbound to LZ — {g} flying overwatch", hfMFlr: "{t} pops flares on approach — {g} scanning the treeline",
      hfMTrk: "{g} {s} tracking hostile armour near the LZ", hfMLock: "{g} {s} lock on hostile armour", hfMAtgm: "{g} fires {m} — threat neutralised",
      hfMRkt: "{g} rocket salvo — {m} on the threat", hfMGun: "{g} {m} pass on the threat", hfMDis: "{t} touchdown — {c}/{n} troops dismounting", hfMSet: "Perimeter set: {n} troops · {g} holds overwatch",
      hfAIdle: "Low-level merge · {a} {ra} vs {b} {rb}", hfATrk: "{a} {s} tracking {b}", hfALock: "{a} {s} lock on {b}",
      hfAAtgm: "{a} fires {m}", hfARkt: "{a} rocket salvo — {m}", hfAGun: "{a} {m} burst at {b}", hfAFlr: "{b} pops flares & chaff", hfAEv: "{b} no flares listed — jinks hard to evade", hfAEv2: "{b} breaks hard and drops behind terrain",
      hfADec: "{m} decoyed by {b} flares", hfAMiss: "{b} masks behind terrain — shot misses",
      sFcr: "Longbow FCR", sEo: "EO sight", sWx: "weather radar", sAsw: "sonar/radar", sNone: "visual" },
    id: { hfEbA: "Tampak atas · Duel helikopter berbasis spesifikasi", hfEbT: "Tampak atas · Angkut pasukan serbu udara", hfEbM: "Tampak atas · Penyisipan pasukan dengan kawalan heli serang",
      hfModeA: "Serang vs serang", hfModeT: "Perbandingan daya angkut pasukan", hfModeM: "Kawalan heli serang + penyisipan pasukan",
      hfDeploy: "Ulangi / Turunkan", hfTroopsL: "Pasukan", hfSensL: "Sensor", hfSpeedL: "Kecepatan", hfRangeL: "Jangkauan", hfCeilL: "Plafon", hfArmL: "Senjata",
      hfHintA: "Kecepatan, kelincahan, waktu kunci sensor, rudal antitank, roket, senjata, dan flare semuanya berasal dari spesifikasi tercatat tiap helikopter. Ketuk helikopter untuk menyorot jangkauan sensornya.",
      hfHintT: "Setiap helikopter terbang masuk, mendarat di zona pendaratan, lalu menurunkan jumlah pasukan sesuai kapasitas tercatat ke perimeter pertahanan 360°. Ketuk Ulangi / Turunkan untuk memutar lagi.",
      hfHintM: "Heli serang mengawal dengan sensor dan senjata tercatatnya sementara heli angkut menurunkan pasukan sesuai kapasitas tercatat ke perimeter pertahanan.",
      hfNote: "Ilustrasi visual berbasis spesifikasi tercatat — bukan prediksi pertempuran atau misi nyata.",
      hfAria: "Animasi perbandingan helikopter tampak atas di atas padang rumput: {a} (1) dan {b} (2).",
      hfTroops: "{n} pasukan", hfTroopsMax: "{n} pasukan (maks. {m})", hfCabin: "{n} di kabin", hfUn: "Tak bersenjata",
      hfDeployed: "{n} prajurit turun", hfDis: "{c}/{n} prajurit keluar",
      eTroops: "+Pasukan", eAtgm: "+ATGM", eSonar: "+Sonar", eRadarH: "+Radar", eFcr: "+FCR",
      hfIn: "Menuju LZ — {a} {na} pasukan vs {b} {nb} pasukan", hfLand: "Mengerem & mendarat — embusan rotor di LZ",
      hfDis2: "Pasukan turun — {a} {ca}/{na} · {b} {cb}/{nb}", hfSet: "Perimeter 360° terbentuk — {a} {na} vs {b} {nb} pasukan", hfSetD: "Perimeter terbentuk — {w} menurunkan {d} pasukan lebih banyak ({a} {na} vs {b} {nb})",
      hfMIn: "{t} menuju LZ — {g} mengawal dari udara", hfMFlr: "{t} melepas flare saat mendekat — {g} memindai tepi hutan",
      hfMTrk: "{g} {s} melacak kendaraan lapis baja musuh dekat LZ", hfMLock: "{g} {s} mengunci kendaraan lapis baja musuh", hfMAtgm: "{g} menembakkan {m} — ancaman dinetralkan",
      hfMRkt: "{g} salvo roket — {m} ke sasaran", hfMGun: "{g} menembakkan {m} ke sasaran", hfMDis: "{t} mendarat — {c}/{n} pasukan turun", hfMSet: "Perimeter terbentuk: {n} pasukan · {g} tetap mengawal",
      hfAIdle: "Berpapasan rendah · {a} {ra} vs {b} {rb}", hfATrk: "{a} {s} melacak {b}", hfALock: "{a} {s} mengunci {b}",
      hfAAtgm: "{a} menembakkan {m}", hfARkt: "{a} salvo roket — {m}", hfAGun: "{a} menembakkan {m} ke {b}", hfAFlr: "{b} melepas flare & chaff", hfAEv: "{b} tanpa flare tercatat — bermanuver tajam menghindar", hfAEv2: "{b} bermanuver tajam dan turun di balik medan",
      hfADec: "{m} terkecoh flare {b}", hfAMiss: "{b} berlindung di balik medan — tembakan meleset",
      sFcr: "FCR Longbow", sEo: "bidik EO", sWx: "radar cuaca", sAsw: "sonar/radar", sNone: "visual" }
  };
  Object.keys(HFT).forEach(function (l) { Object.keys(HFT[l]).forEach(function (k) { T[l][k] = HFT[l][k]; }); });
  var HSHORT = { "apache": "Apache", "mi-35": "Mi-35P", "mi-17": "Mi-17", "bell-412": "Bell 412", "fennec": "Fennec", "black-hawk": "Black Hawk", "h225m": "Caracal", "super-puma": "Super Puma", "aw189": "AW189", "panther": "Panther", "ec120": "EC120" };
  // top-down model geometry (nose at y=-50, tail at y=+46): fw fuselage half-width, ce cabin end, bw boom half-width, rr rotor radius, ry hub, nw engine cowl half-width
  var HM = {
    aw139: { fw: 8.4, ce: 12, bw: 2.6, can: "wide", sp: 1, nw: 5.0, rr: 44, ry: -10, st: 8, tail: "rotor", nose: "wx" },
    bell505: { fw: 6.4, ce: 5, bw: 1.9, can: "bubble", nw: 3.5, rr: 37, ry: -14, st: 6, tail: "rotor" },
    apache: { fw: 5, ce: 12, bw: 2.6, can: "tandem", wg: 18, wy: -6, py: [[-17, "rkt"], [-11.5, "atgm"], [11.5, "atgm"], [17, "rkt"]], side: 1, nw: 3.2, rr: 41, ry: -10, st: 9, tail: "rotor", nose: "ball", mast: 1 },
    mi35: { fw: 7.2, ce: 16, bw: 2.8, can: "tandem", wg: 20, wy: -2, py: [[-19, "atgm"], [-14.5, "rkt"], [-9.5, "rkt"], [9.5, "rkt"], [14.5, "rkt"], [19, "atgm"]], nw: 5, rr: 48, ry: -6, st: 9, tail: "rotor", nose: "gun" },
    fennec: { fw: 7, ce: 4, bw: 1.8, can: "bubble", wg: 11, wy: -10, py: [[-11, "rkt"], [11, "gun"]], nw: 3.6, rr: 44, ry: -14, st: 7.5, tail: "rotor" },
    mi17: { fw: 10, ce: 22, bw: 3.4, can: "wide", nw: 6.5, rr: 50, ry: -8, st: 8, tail: "rotor", ramp: 1, nose: "wx" },
    h225m: { fw: 9.8, ce: 18, bw: 3.2, can: "wide", sp: 1, nw: 6, rr: 46, ry: -8, st: 9, tail: "rotor", nose: "wx", flir: 1 },
    puma: { fw: 9.4, ce: 18, bw: 3.1, can: "wide", sp: 1, nw: 5.8, rr: 46, ry: -8, st: 9, tail: "rotor", nose: "wx" },
    blackhawk: { fw: 8.4, ce: 14, bw: 2.8, can: "wide", nw: 5.4, rr: 45, ry: -10, st: 11, tail: "rotor", flir: 1 },
    bell412: { fw: 7.8, ce: 12, bw: 2.6, can: "wide", nw: 4.8, rr: 44, ry: -12, st: 8, tail: "rotor" },
    aw189: { fw: 8.8, ce: 14, bw: 2.8, can: "wide", sp: 1, nw: 5.4, rr: 45, ry: -10, st: 8, tail: "rotor", nose: "wx" },
    panther: { fw: 7.4, ce: 10, bw: 2.4, can: "wide", wg: 10, wy: -4, py: [[10, "torp"]], nw: 4.6, rr: 40, ry: -12, st: 6, tail: "fen", nose: "wx" },
    ec120: { fw: 6.6, ce: 6, bw: 2, can: "bubble", nw: 3.6, rr: 40, ry: -14, st: 6, tail: "fen" },
    bo105: { fw: 6.6, ce: 6, bw: 2, can: "bubble", nw: 3.8, rr: 41, ry: -14, st: 6, tail: "rotor" },
    ka32: { fw: 9, ce: 16, bw: 4.2, can: "wide", nw: 5.4, rr: 40, ry: -8, st: 8, tail: "coax", coax: 1 },
    mi8amt: { fw: 10, ce: 22, bw: 3.4, can: "wide", nw: 6.5, rr: 50, ry: -8, st: 8, tail: "rotor", ramp: 1 },
    h300: { fw: 5, ce: 4, bw: 1.2, can: "bubble", nw: 2.8, rr: 36, ry: -20, st: 5, tail: "rotor" }
  };
  var HLIV = {
    armyDark: { a: "#6A7458", b: "#454E39", c: "#272D21", seam: "rgba(0,0,0,.32)", rim: "rgba(10,14,8,.8)" },
    army: { a: "#86905E", b: "#5E683F", c: "#373E26", seam: "rgba(0,0,0,.3)", rim: "rgba(12,16,8,.8)" },
    camo: { a: "#8E8A5E", b: "#64653F", c: "#383A24", seam: "rgba(0,0,0,.3)", rim: "rgba(12,16,8,.8)", camo: ["#2F3A22", "#9C8B5C", "#55603A"] },
    afCamo: { a: "#97A08F", b: "#69745F", c: "#3E473A", seam: "rgba(0,0,0,.28)", rim: "rgba(12,16,12,.8)", camo: ["#4A5546", "#A5AC9C"] },
    afGrey: { a: "#D4D9DE", b: "#A3ACB4", c: "#68717A", seam: "rgba(0,0,0,.22)", rim: "rgba(20,26,32,.75)" },
    vip: { a: "#FFFFFF", b: "#E3E8EE", c: "#A9B4C1", seam: "rgba(0,0,0,.18)", rim: "rgba(20,26,40,.7)", stripe: "#1E3A8A" },
    navy: { a: "#DADFE4", b: "#A5AFB9", c: "#606B76", seam: "rgba(0,0,0,.22)", rim: "rgba(20,26,32,.75)", stripe: "#0F2A4A" },
    trainer: { a: "#FFFFFF", b: "#E7EAEE", c: "#AEB6BF", seam: "rgba(0,0,0,.18)", rim: "rgba(20,26,32,.7)", stripe: "#EA580C" }
  };
  function RT(it) { return (it && it.rotor) || {}; }
  function isHeli(it) { return !!(it && it.rotor && HM[it.rotor.model]); }
  function isAtk(it) { return RT(it).cls === "attack"; }
  function hSpd(it) { var r = RT(it); return r.maxKmh || r.cruiseKmh || 220; }
  var hf = { key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, h: 0, dpr: 1, t: 0, T: 0, last: 0, mode: "T",
    h: [], parts: [], tracers: [], eng: null, nextAuto: 1.2, attacker: 0, hudKey: "", reduce: false, live: false, scroll: 0, tgt: null, colW: 0, flr: [false, false] };
  var PATHS = {};
  function hPath(name) {
    if (PATHS[name]) return PATHS[name];
    var M = HM[name], fw = M.fw, ce = M.ce, bw = M.bw, p = new Path2D();
    var nz = M.can === "tandem" ? 0.55 : 0.8;
    p.moveTo(0, -50); p.bezierCurveTo(fw * nz, -50, fw, -50 + fw * 0.9, fw, -50 + fw * 1.7); p.lineTo(fw, ce - 6); p.quadraticCurveTo(fw, ce, bw, ce + 8);
    p.lineTo(bw * 0.55, 44); p.quadraticCurveTo(0, 47, -bw * 0.55, 44); p.lineTo(-bw, ce + 8); p.quadraticCurveTo(-fw, ce, -fw, ce - 6);
    p.lineTo(-fw, -50 + fw * 1.7); p.bezierCurveTo(-fw, -50 + fw * 0.9, -fw * nz, -50, 0, -50); p.closePath();
    PATHS[name] = p; return p;
  }
  function hfPair() { var sel = state.cmp.map(byId), p = [sel[hf.pair[0]], sel[hf.pair[1]]]; return hf.swap ? [p[1], p[0]] : p; }
  function sensS(it) { var r = RT(it); return r.radarName ? (lang() === "id" ? ({ "Weather radar": "Radar cuaca", "No radar": "Tanpa radar", "Weather radar + FLIR": "Radar cuaca + FLIR", "Dipping sonar + search radar": "Sonar celup + radar pencari", "FLIR / NVG (no radar)": "FLIR / NVG (tanpa radar)", "Day/night sight (no radar)": "Bidik siang/malam (tanpa radar)", "Day/night optics (no radar)": "Optik siang/malam (tanpa radar)" }[r.radarName] || r.radarName) : r.radarName) : "—"; }
  function sensShort(it) { var r = RT(it).radar; return t(r === "fcr" ? "sFcr" : r === "eo" ? "sEo" : r === "wx" ? "sWx" : r === "asw" ? "sAsw" : "sNone"); }
  function hSpeedS(it) { var r = RT(it); return r.maxKmh ? nf(r.maxKmh) + " " + kmh() + " " + t("dfMax") : r.cruiseKmh ? nf(r.cruiseKmh) + " " + kmh() + " " + t("dfCruise") : "—"; }
  function troopS(it) { var r = RT(it); if (!r.pax) return "—"; if (isAtk(it)) return t("hfCabin", { n: r.pax }); return r.paxMax ? t("hfTroopsMax", { n: r.pax, m: r.paxMax }) : t("hfTroops", { n: r.pax }); }
  function hArmS(it) { var r = RT(it), o = []; if (r.atgm) o.push(r.atgm); if (r.rockets) o.push(r.rockets); if (r.gun) o.push(lang() === "id" && r.gun === "Door guns (as fitted)" ? "Senapan pintu (sesuai konfigurasi)" : r.gun); if (r.torpedo) o.push(r.torpedo + (lang() === "id" ? " torpedo" : " torpedo")); var armed = o.length; if (r.cm) o.push(t("dfFlaresS")); if (!armed) o.unshift(t("hfUn")); return o.join(" · "); }
  function hEdges(a, b) {
    var ra = RT(a), rb = RT(b), out = [], gt = function (x, y) { return x != null && y != null && x > y * 1.02; };
    if (gt(hSpd(a), hSpd(b))) out.push(t("eSpeed"));
    if (gt(ra.rangeKm, rb.rangeKm)) out.push(t("eRange"));
    if (gt(ra.ceilingM, rb.ceilingM)) out.push(t("eCeil"));
    if (!isAtk(a) && gt(ra.pax || 0, isAtk(b) ? 0 : rb.pax || 0) && (ra.pax || 0) > 0) out.push(t("eTroops"));
    var rk = { fcr: 3, asw: 2, wx: 1 };
    if (ra.radar === "fcr" && rb.radar !== "fcr") out.push(t("eFcr")); else if (ra.radar === "asw" && rb.radar !== "asw") out.push(t("eSonar")); else if ((rk[ra.radar] || 0) > (rk[rb.radar] || 0)) out.push(t("eRadarH"));
    if (ra.atgm && !rb.atgm) out.push(t("eAtgm"));
    var arm = function (r) { return !!(r.atgm || r.rockets || r.gun || r.torpedo); };
    if (arm(ra) && !arm(rb)) out.push(t("eArmed"));
    if (ra.cm && !rb.cm) out.push(t("eCm"));
    return out;
  }
  function hCallout(it, other, idx) {
    var rows = [[t("hfSpeedL"), hSpeedS(it)], [t("hfRangeL"), RT(it).rangeKm ? nf(RT(it).rangeKm) + " km" : "—"], [t("hfCeilL"), RT(it).ceilingM ? nf(RT(it).ceilingM) + " m" : "—"], [t("hfTroopsL"), troopS(it)], [t("hfSensL"), sensS(it), 1], [t("hfArmL"), hArmS(it), 1]];
    var on = hf.sel === idx, E2 = hEdges(it, other);
    return '<div class="df-call df-c' + (idx + 1) + (on ? " on" : "") + '" data-hfsel="' + idx + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
      '<div class="df-call-hd"><span class="df-num" aria-hidden="true">' + (idx + 1) + '</span><div class="df-nm"><strong>' + esc(it.name) + '</strong><span>' + esc(tr(it, "role") || it.cls) + '</span></div></div>' +
      '<div class="df-st">' + statusBadge(it) + '</div>' +
      '<dl class="df-specs">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="w"' : "") + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join("") + '</dl>' +
      '<div class="df-leads"><span class="df-leads-h">' + esc(t("dfEdge")) + '</span>' + (E2.length ? E2.map(function (l) { return '<span class="df-edge">' + esc(l) + '</span>'; }).join("") : '<span class="df-chip muted">' + esc(t("dfNoLead")) + '</span>') + '</div></div>';
  }
  function playBtn(on) { return on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>' + esc(t("dfPause")) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>' + esc(t("dfPlay")); }
  function hfRender(wrap, sel) {
    var key = state.cmp.join("|");
    if (key !== hf.key) { hf.key = key; hf.pair = [0, 1]; hf.swap = false; hf.sel = -1;
      hf.reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); hf.playing = !hf.reduce; hfReset(); }
    var p = hfPair(), na = isAtk(p[0]) + isAtk(p[1]);
    hf.mode = na === 2 ? "A" : na === 1 ? "M" : "T";
    var pairs = sel.length === 3 ? [[0, 1], [0, 2], [1, 2]] : [];
    hfStop();
    wrap.hidden = false;
    var atk = hf.mode === "A";
    wrap.innerHTML =
      '<section class="df hf hf-' + hf.mode + '" aria-label="' + esc(t("hfEb" + hf.mode)) + '">' +
      '<div class="df-head"><div class="df-ttl"><span class="df-eb">' + esc(t("hfEb" + hf.mode)) + '</span><strong>' + esc(p[0].name) + ' <i>vs</i> ' + esc(p[1].name) + '</strong><span class="df-mode' + (hf.mode === "M" ? " mix" : hf.mode === "T" ? " lift" : "") + '">' + esc(t("hfMode" + hf.mode)) + '</span></div>' +
      (pairs.length ? '<div class="df-pairs" role="group" aria-label="' + esc(t("dfPairs")) + '">' + pairs.map(function (q) {
        var on = q[0] === hf.pair[0] && q[1] === hf.pair[1];
        return '<button type="button" data-hf="pair" data-hfp="' + q.join(",") + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + (q[0] + 1) + ' vs ' + (q[1] + 1) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="df-tools"><button type="button" class="df-btn df-fire" data-hf="fire">' + (atk ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>' + esc(t("dfEngage")) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>' + esc(t("hfDeploy"))) + '</button>' +
      '<button type="button" class="df-btn" data-hf="play" aria-pressed="' + hf.playing + '">' + playBtn(hf.playing) + '</button>' +
      '<button type="button" class="df-btn" data-hf="swap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v16M3 7l4-4 4 4M17 21V5M13 17l4 4 4-4"/></svg>' + esc(t("dfSwap")) + '</button></div></div>' +
      '<div class="df-stage hf-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(t("hfAria", { a: p[0].name, b: p[1].name })) + '"></canvas>' +
      hCallout(p[0], p[1], 0) + '<div class="df-hud" id="df-hud" aria-live="polite"></div>' + hCallout(p[1], p[0], 1) + '</div>' +
      ovFoot("heli", hfPair()) + '</section>';
    hf.h = p.map(function (it, i) { return { it: it, r: RT(it), M: HM[RT(it).model], i: i, x: 0, y: 0, ang: 0, alt: 0.5, rpm: 1, sz: 100, ph: i ? 2.1 : 0, wph: 0, ev: 0, wi: 0, sol: [] }; });
    hf.hudKey = "";
    hf.cv = $("df-cv"); hf.ctx = hf.cv.getContext("2d");
    hf.cv.addEventListener("click", hfClick);
    hfResize();
    if (window.ResizeObserver) { hf.ro = new ResizeObserver(function () { hfResize(); hfStep(0); hfDraw(); }); hf.ro.observe($("df-stage")); }
    hf.live = true;
    if (hf.reduce && !hf.playing && hf.mode !== "A") hf.T = 40;
    hfStep(0); hfDraw();
    if (hf.playing) hfStart();
    window.requestAnimationFrame(function () { if (!hf.live) return; hfResize(); hfStep(0); hfDraw(); });
  }
  function hfReset() { hf.T = 0; hf.eng = null; hf.parts = []; hf.tracers = []; hf.nextAuto = hf.t + 1.2; hf.attacker = 0; hf.flr = [false, false]; hf.tgt = null; hf.hudKey = ""; hf.mEng = 0; }
  function hfResize() {
    var st = $("df-stage"); if (!st || !hf.cv) return;
    var W = st.offsetWidth, H = st.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return;
    var resized = W !== hf.w || H !== hf.hh || dpr !== hf.dpr;
    hf.w = W; hf.hh = H; hf.dpr = dpr;
    if (resized || hf.cv.width !== Math.round(W * dpr)) { hf.cv.width = Math.round(W * dpr); hf.cv.height = Math.round(H * dpr); }
    var c = st.querySelectorAll(".df-call"), colW = c[0] ? c[0].offsetLeft : W / 2;
    hf.colW = colW;
    hf.h.forEach(function (p, i) {
      var top = c[i] ? c[i].offsetTop : (i ? H * .7 : 0), ch = c[i] ? c[i].offsetHeight : H * .3;
      p.bx = colW / 2; p.by = top + ch / 2; p.lh = ch + 16; p.top = top;
      p.ring = Math.max(46, Math.min(colW * 0.42, p.lh * 0.46, 118));
      p.szL = p.ring * 1.62;
      p.szA = Math.max(70, Math.min(colW * 0.72, ch * 0.9, 210));
    });
    if (hf.mode === "M") {
      var gi = isAtk(hf.h[0].it) ? 0 : 1, ti = 1 - gi, gp = hf.h[gi], tp = hf.h[ti];
      hf.tgtPos = [colW * 0.5 + colW * 0.22, (gp.by + tp.by) / 2 + (tp.by - gp.by) * 0.08];
    }
  }
  function hfStart() {
    if (hf.raf || !hf.live) return;
    hf.last = 0;
    var loop = function (ts) {
      if (!hf.live) { hf.raf = 0; return; }
      var dt = hf.last ? Math.min(0.05, (ts - hf.last) / 1000) : 0.016;
      hf.last = ts; hfStep(dt); hfDraw();
      hf.raf = window.requestAnimationFrame(loop);
    };
    hf.raf = window.requestAnimationFrame(loop);
  }
  function hfHalt() { if (hf.raf) window.cancelAnimationFrame(hf.raf); hf.raf = 0; }
  function hfStop() {
    hfHalt(); hf.live = false;
    if (hf.ro) { hf.ro.disconnect(); hf.ro = null; }
    if (hf.cv) hf.cv.removeEventListener("click", hfClick);
    hf.cv = null; hf.ctx = null;
  }
  function hL2W(p, lx, ly) { var k = p.sz / 100 * (1 + p.alt * 0.22), c = Math.cos(p.ang), s = Math.sin(p.ang); return [p.x + (lx * c - ly * s) * k, p.y + (lx * s + ly * c) * k]; }
  function hspawn(o) { if (hf.parts.length < 900) hf.parts.push(o); }
  function ez(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  // ---- landing timeline (deterministic from scene time T) ----
  var FLY = 3.0, DESC = 1.5, DIS0 = 0.7;
  function landTimes(p) { var pax = p.r.pax || 0, st = Math.min(0.13, 2.8 / Math.max(1, pax)), d0 = p.i * 0.7; return { d0: d0, td: d0 + FLY + DESC, s0: d0 + FLY + DESC + DIS0, st: st, end: d0 + FLY + DESC + DIS0 + pax * st + 1.9 }; }
  function poseLand(p, T) {
    var L = landTimes(p), u = T - L.d0, P0 = [-p.szL * 0.75, p.by + (p.i ? 0.32 : -0.32) * p.lh], C = [p.bx - hf.colW * 0.5, p.by], P1 = [p.bx, p.by];
    p.sz = p.szL;
    if (u < FLY) {
      var s = 1 - Math.pow(1 - Math.max(0, u) / FLY, 2.2), o = 1 - s;
      p.x = o * o * P0[0] + 2 * o * s * C[0] + s * s * P1[0]; p.y = o * o * P0[1] + 2 * o * s * C[1] + s * s * P1[1];
      var dx = 2 * o * (C[0] - P0[0]) + 2 * s * (P1[0] - C[0]), dy = 2 * o * (C[1] - P0[1]) + 2 * s * (P1[1] - C[1]);
      p.ang = Math.atan2(dx, -dy) - (1 - s) * 0.12; p.alt = 1 - 0.72 * s; p.rpm = 1; p.pitch = (1 - s) * 0.6;
    } else if (T < L.td) {
      var v = (u - FLY) / DESC; p.x = P1[0] + Math.sin(T * 2.3 + p.i) * 2 * (1 - v); p.y = P1[1] + Math.cos(T * 1.9) * 1.5 * (1 - v); p.ang = Math.PI / 2; p.alt = 0.28 * (1 - ez(v)); p.rpm = 1; p.pitch = 0;
    } else { p.x = P1[0]; p.y = P1[1]; p.ang = Math.PI / 2; p.alt = 0; p.rpm = 1 - 0.42 * ez((T - L.td) / 1.2); p.pitch = 0; }
    return L;
  }
  function soldierSlots(p) {
    var pax = p.r.pax || 0, out = [], R = p.ring, circ = 2 * Math.PI * R, two = circ / Math.max(1, pax) < 14;
    var cr = Math.ceil(pax / 2), cl = pax - cr, M = p.M, k = p.szL / 100;
    for (var j = 0; j < pax; j++) {
      var side = j % 2 ? -1 : 1, m = Math.floor(j / 2), cs = side > 0 ? cr : cl, a = -Math.PI / 2 + Math.PI * (m + 0.5) / Math.max(1, cs);
      var rr = (two && m % 2 ? R * 0.8 : R) / k;
      var ramp = M.ramp && j % 3 === 2;
      out.push({ lx: side * Math.cos(a) * rr, ly: Math.sin(a) * rr, dx: ramp ? 0 : side * M.fw, dy: ramp ? M.ce + 4 : -8 + (m % 3) * 3, ox: ramp ? 0 : side * (M.fw + 7), oy: ramp ? M.ce + 12 : -6 });
    }
    return out;
  }
  function hfStep(dt) {
    if (!hf.colW) return;
    hf.t += dt; if (hf.playing || !dt) hf.T += dt;
    var t = hf.t, T = hf.T, H = hf.h; if (H.length < 2) return;
    if (hf.mode === "A") hf.scroll += dt * (14 + (hSpd(H[0].it) + hSpd(H[1].it)) / 18);
    H.forEach(function (p, i) {
      var atk = isAtk(p.it);
      if (hf.mode === "T" || (hf.mode === "M" && !atk)) {
        var L = poseLand(p, T);
        if (!p.slots || p.slotsR !== p.ring) { p.slots = soldierSlots(p); p.slotsR = p.ring; }
        p.out = 0; p.done = 0;
        p.slots.forEach(function (s, j) { var ts = L.s0 + j * L.st; if (T > ts) p.out++; if (T > ts + 1.75) p.done++; });
        if (dt && p.alt < 0.34 && T < L.td + 0.8 && T > L.d0 + FLY * 0.7) {
          if (Math.random() < dt * 9) hspawn({ type: "ring", x: p.x, y: p.y, r: p.M.rr * p.sz / 100 * 0.6, vr: 60 + 40 * (1 - p.alt), life: 0, max: 1.1, a: 0.5 * (1 - p.alt / 0.34) + 0.15 });
          for (var q = 0; q < 3; q++) { var an = Math.random() * 6.283, sp = 50 + Math.random() * 80; hspawn({ type: "dust", x: p.x + Math.cos(an) * p.sz * .3, y: p.y + Math.sin(an) * p.sz * .3, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: 0, max: .9 + Math.random() * .5, size: 2 + Math.random() * 3 }); }
        }
        if (dt && p.r.cm && !hf.flr[i] && T > L.d0 + 1.6) { hf.flr[i] = true; hFlares(p, 8); }
      } else {
        // attack helicopter: low-level weave in its lane (agility from listed speed)
        var ag = Math.min(1, (hSpd(p.it) - 200) / 140), ev = p.ev || 0, fq = 0.45 + 0.6 * ag + ev * 0.7;
        p.sz = p.szA; p.alt = 0.48 + Math.sin(t * 0.8 + p.ph) * 0.05; p.rpm = 1;
        if (dt) p.wph = (p.wph || p.ph) + dt * fq;
        var amp = hf.colW * (0.07 + 0.08 * ag + 0.07 * Math.min(1, ev)), w = p.wph || p.ph;
        if (hf.mode === "M") {
          p.x = p.bx - hf.colW * 0.12 + Math.sin(w * 0.7) * amp * 0.6; p.y = p.by + Math.sin(t * 0.6 + p.ph) * 4;
          var tg = hf.tgtPos || [p.bx, p.by + 60]; p.ang = Math.atan2(tg[0] - p.x, -(tg[1] - p.y));
        } else {
          p.x = p.bx + Math.sin(w) * amp; p.y = p.by + Math.sin(t * 0.53 + p.ph) * 5;
          var yaw = Math.cos(w) * 0.25; p.ang = i === 0 ? Math.PI + yaw : yaw;
        }
        p.pitch = 0.25; if (dt) p.ev = Math.max(0, ev - dt * 0.6);
      }
    });
    // mixed mode: hostile armour near the LZ for the gunship
    if (hf.mode === "M") {
      if (!hf.tgt) hf.tgt = { alive: true, hit: 0 };
      var gi = isAtk(H[0].it) ? 0 : 1;
      if (dt && hf.playing && !hf.eng && hf.tgt.alive && T > 1.0) hfEngage(gi, true);
    } else if (hf.mode === "A" && dt && !hf.eng && t >= hf.nextAuto && hf.playing) hfEngage(1 - hf.attacker, false);
    // auto replay landing scenes
    if (hf.mode !== "A" && dt && hf.playing) { var endT = Math.max(landTimes(H[0]).end, landTimes(H[1]).end); if (T > endT + 9) hfReset(); }
    if (dt) {
      hf.parts.forEach(function (q) {
        q.life += dt;
        if (q.type === "ring") q.r += q.vr * dt;
        else { if (q.type === "flare") { q.vx *= 1 - 1.6 * dt; q.vy *= 1 - 1.6 * dt; if (Math.random() < .4) hspawn({ x: q.x, y: q.y, vx: 0, vy: 0, life: 0, max: .7, size: 2.6, type: "smoke" }); }
          if (q.type === "dust" || q.type === "chaff" || q.type === "spark") { q.vx *= 1 - 2.2 * dt; q.vy *= 1 - 2.2 * dt; }
          if (q.type === "smoke" || q.type === "dust") q.size += dt * 5;
          q.x += q.vx * dt; q.y += q.vy * dt; }
      });
      hf.parts = hf.parts.filter(function (q) { return q.life < q.max; });
      hf.tracers.forEach(function (q) { q.life += dt; q.x += q.vx * dt; q.y += q.vy * dt; });
      hf.tracers = hf.tracers.filter(function (q) { return q.life < q.max; });
      if (hf.tgt && !hf.tgt.alive && Math.random() < dt * 14 && hf.tgtPos) hspawn({ type: "smoke", x: hf.tgtPos[0] + (Math.random() - .5) * 6, y: hf.tgtPos[1], vx: 14 + Math.random() * 10, vy: -6 - Math.random() * 8, life: 0, max: 2.4, size: 3, dark: 1 });
    }
    var E = hf.eng;
    if (E && dt) hfEngStep(E, dt);
    hfHud();
  }
  function hFlares(B, n) {
    var bk = [Math.sin(B.ang), -Math.cos(B.ang)];
    for (var f = 0; f < n; f++) { var sd = f % 2 ? 1 : -1, w = hL2W(B, sd * 4, 26);
      hspawn({ x: w[0], y: w[1], vx: -bk[0] * (50 + Math.random() * 60) + bk[1] * sd * (40 + Math.random() * 70), vy: -bk[1] * (50 + Math.random() * 60) - bk[0] * sd * (40 + Math.random() * 70), life: -f * 0.06, max: 1.6, size: 2.4, type: "flare" }); }
  }
  function hfEngage(a, ground) {
    var A = hf.h[a], r = A.r, ws = [];
    if (r.atgm) ws.push("atgm"); if (r.rockets) ws.push("rkt"); if (r.gun) ws.push("gun");
    if (!ws.length) return;
    var w = ws[A.wi % ws.length]; A.wi++;
    var lock = r.radar === "fcr" ? 0.55 : 1.15, B = ground ? null : hf.h[1 - a];
    hf.attacker = a;
    var nm = w === "atgm" ? r.atgm.split(" / ")[0] : w === "rkt" ? r.rockets : r.gun;
    hf.eng = { a: a, b: ground ? -1 : 1 - a, ground: ground, t: 0, w: w, m: nm, lockAt: 0.4 + lock, fireAt: 0.7 + lock, dur: w === "atgm" ? 1.2 : w === "rkt" ? 0.8 : 1.0,
      def: B && B.r.cm && w === "atgm" ? "flares" : "evade", side: Math.random() < .5 ? -1 : 1, launched: false, defd: false, boom: false, lp: null, mp: null };
    hf.eng.end = hf.eng.fireAt + hf.eng.dur + (ground ? 2.2 : 1.6);
  }
  function engTarget(E) { if (E.ground) return hf.tgtPos ? hf.tgtPos.slice() : [0, 0]; var B = hf.h[E.b]; return [B.x, B.y]; }
  function hfEngStep(E, dt) {
    E.t += dt;
    var A = hf.h[E.a], an = hL2W(A, 0, -50), tg = engTarget(E), B = E.ground ? null : hf.h[E.b];
    var miss = B ? [tg[0] + E.side * B.sz * 0.75, tg[1] + (E.b ? 1 : -1) * B.sz * 0.25] : tg;
    if (E.w === "gun" && E.t > E.fireAt && E.t < E.fireAt + E.dur && Math.random() < 0.8) {
      var aim = B ? miss : tg, dx = aim[0] - an[0] + (Math.random() - .5) * 14, dy = aim[1] - an[1] + (Math.random() - .5) * 14, d = Math.hypot(dx, dy) || 1, v = 800;
      hf.tracers.push({ x: an[0], y: an[1], vx: dx / d * v, vy: dy / d * v, life: 0, max: d / v });
      if (!B && Math.random() < .5) hspawn({ type: "dust", x: tg[0] + (Math.random() - .5) * 16, y: tg[1] + (Math.random() - .5) * 12, vx: (Math.random() - .5) * 30, vy: (Math.random() - .5) * 30, life: 0, max: .8, size: 2 });
    }
    if (E.w === "rkt" && E.t > E.fireAt && !E.launched) {
      E.launched = true;
      for (var k = 0; k < 6; k++) { var aim2 = B ? miss : tg, ex = aim2[0] + (Math.random() - .5) * 26, ey = aim2[1] + (Math.random() - .5) * 20, dd = Math.hypot(ex - an[0], ey - an[1]) || 1, vv = 520;
        hf.tracers.push({ x: an[0], y: an[1], vx: (ex - an[0]) / dd * vv, vy: (ey - an[1]) / dd * vv, life: -k * 0.07, max: dd / vv, rkt: 1, ex: ex, ey: ey }); }
    }
    if (E.w === "atgm" && E.t > E.fireAt && !E.launched) { E.launched = true; E.lp = an.slice(); }
    if (B && !E.defd && E.t > E.fireAt + E.dur * 0.35) { E.defd = true; if (E.def === "flares") { B.ev = Math.max(B.ev || 0, 0.9); hFlares(B, 10); } else B.ev = 1.8; }
    if (E.w === "atgm" && E.launched && !E.boom) {
      var u = Math.min(1, (E.t - E.fireAt) / E.dur), end = B ? [tg[0] + (miss[0] - tg[0]) * u, tg[1] + (miss[1] - tg[1]) * u] : tg;
      var mx = (E.lp[0] + end[0]) / 2, my = (E.lp[1] + end[1]) / 2, ddx = end[0] - E.lp[0], ddy = end[1] - E.lp[1], dl = Math.hypot(ddx, ddy) || 1;
      var cp = [mx - ddy / dl * E.side * dl * 0.18, my + ddx / dl * E.side * dl * 0.18], o = 1 - u, prev = E.mp || E.lp;
      E.mp = [o * o * E.lp[0] + 2 * o * u * cp[0] + u * u * end[0], o * o * E.lp[1] + 2 * o * u * cp[1] + u * u * end[1]]; E.mdir = Math.atan2(E.mp[1] - prev[1], E.mp[0] - prev[0]);
      hspawn({ x: E.mp[0], y: E.mp[1], vx: (Math.random() - .5) * 6, vy: (Math.random() - .5) * 6, life: 0, max: 1.1, size: 1.8, type: "smoke" });
      if (u >= 1) { E.boom = true; E.bp = E.mp.slice(); E.bt = E.t; hBoom(E.bp, B ? 0.7 : 1.3); if (!B) hf.tgt.alive = false; }
    }
    hf.tracers.forEach(function (q) { if (q.rkt && !q.hit && q.life >= q.max - 0.02) { q.hit = 1; hBoom([q.ex, q.ey], 0.5); if (!B && hf.tgt) hf.tgt.alive = false; } });
    if (E.w === "gun" && !B && E.t > E.fireAt + E.dur * 0.8 && hf.tgt.alive) { hf.tgt.alive = false; hBoom(tg, 0.9); }
    if (E.t > E.end) { hf.eng = null; hf.nextAuto = hf.t + 2.2; }
  }
  function hBoom(pt, s) {
    hf.booms = hf.booms || []; hf.booms.push({ x: pt[0], y: pt[1], t: hf.t, s: s });
    for (var i = 0; i < 20 * s; i++) { var a = Math.random() * 6.283, v = 40 + Math.random() * 140 * s; hspawn({ x: pt[0], y: pt[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: .45 + Math.random() * .5, size: 2, type: "spark" }); }
    for (var j = 0; j < 6 * s; j++) hspawn({ x: pt[0] + (Math.random() - .5) * 8, y: pt[1] + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 20, vy: (Math.random() - .5) * 20, life: 0, max: 1.8, size: 4, type: "smoke", dark: 1 });
  }
  function hfHud() {
    var H = hf.h, T = hf.T, E = hf.eng, k, txt, a1 = 0; if (H.length < 2) return;
    var n = function (i) { return HSHORT[H[i].it.id] || H[i].it.name; };
    if (hf.mode === "T") {
      var L0 = landTimes(H[0]), L1 = landTimes(H[1]), na = H[0].r.pax || 0, nb = H[1].r.pax || 0;
      if (T < Math.min(L0.d0, L1.d0) + FLY) { k = "in"; txt = t("hfIn", { a: n(0), na: na, b: n(1), nb: nb }); }
      else if (T < Math.max(L0.td, L1.td) + 0.3) { k = "land"; txt = t("hfLand"); }
      else if (H[0].done < na || H[1].done < nb) { k = "dis" + H[0].done + "." + H[1].done; txt = t("hfDis2", { a: n(0), ca: H[0].done, na: na, b: n(1), cb: H[1].done, nb: nb }); }
      else { k = "set"; txt = na === nb ? t("hfSet", { a: n(0), na: na, b: n(1), nb: nb }) : t("hfSetD", { w: n(na > nb ? 0 : 1), d: Math.abs(na - nb), a: n(0), na: na, b: n(1), nb: nb }); }
    } else if (hf.mode === "M") {
      var gi = isAtk(H[0].it) ? 0 : 1, ti = 1 - gi, Tp = H[ti], Lt = landTimes(Tp), v = { g: n(gi), t: n(ti), s: sensShort(H[gi].it), n: Tp.r.pax || 0, c: Tp.done, m: E ? E.m : "" };
      a1 = E ? gi + 1 : 0;
      if (E && E.t < E.lockAt) { k = "trk"; txt = t("hfMTrk", v); }
      else if (E && E.t < E.fireAt) { k = "lock"; txt = t("hfMLock", v); }
      else if (E) { k = "fire"; txt = t(E.w === "atgm" ? "hfMAtgm" : E.w === "rkt" ? "hfMRkt" : "hfMGun", v); }
      else if (T < Lt.d0 + 1.5 || (!Tp.r.cm && T < Lt.td)) { k = "min"; txt = t("hfMIn", v); }
      else if (T < Lt.td) { k = "mflr"; txt = t("hfMFlr", v); }
      else if (Tp.done < v.n) { k = "mdis" + Tp.done; txt = t("hfMDis", v); }
      else { k = "mset"; txt = t("hfMSet", v); }
      k += a1;
    } else if (!E) { k = "idle"; txt = t("hfAIdle", { a: n(0), ra: sensShort(H[0].it), b: n(1), rb: sensShort(H[1].it) }); }
    else {
      var A = E.a, B = E.b, w = { a: n(A), b: n(B), s: sensShort(H[A].it), m: E.m };
      a1 = A + 1;
      if (E.t < E.lockAt) { k = "trk"; txt = t("hfATrk", w); }
      else if (E.t < E.fireAt) { k = "lock"; txt = t("hfALock", w); }
      else if (!E.defd) { k = "fire"; txt = t(E.w === "atgm" ? "hfAAtgm" : E.w === "rkt" ? "hfARkt" : "hfAGun", w); }
      else if (E.t < E.fireAt + E.dur) { k = "def"; txt = t(E.def === "flares" ? "hfAFlr" : H[B].r.cm ? "hfAEv2" : "hfAEv", w); }
      else { k = "res"; txt = t(E.def === "flares" ? "hfADec" : "hfAMiss", w); }
      k += A;
    }
    k += lang();
    if (k === hf.hudKey) return;
    hf.hudKey = k;
    var h = $("df-hud");
    if (h) { h.className = "df-hud" + (a1 ? " hot a" + a1 : hf.mode === "T" ? " lift" : ""); h.innerHTML = '<span class="df-blip" aria-hidden="true"></span>' + esc(txt); }
  }

  // ===== Grok Imagine sprites (top-down bodies, nose up) + plain-field terrain; procedural fallback until loaded =====
  // hub/tail: fraction of sprite height where the main rotor mast and the tail rotor sit
  var HSPR = {
    bell505: { f: "heli-bell505.png", hub: .30, tail: .95 },
    aw139: { f: "heli-aw139.png", hub: .33, tail: .95 },
    apache: { f: "heli-apache.png", hub: .41, tail: .93 }, mi35: { f: "heli-mi35.png", hub: .40, tail: .95 },
    bell412: { f: "heli-bell412.png", hub: .36, tail: .93 }, blackhawk: { f: "heli-blackhawk.png", hub: .275, tail: .91 },
    aw189: { f: "heli-aw189.png", hub: .36, tail: .97 }, h225m: { f: "heli-h225m.png", hub: .40, tail: .94 },
    mi17: { f: "heli-mi17.png", hub: .29, tail: .94 }, puma: { f: "heli-superpuma.png", hub: .35, tail: .93 },
    panther: { f: "heli-panther.png", hub: .37, tail: 0 }, fennec: { f: "heli-fennec.png", hub: .32, tail: .95 },
    ec120: { f: "heli-ec120.png", hub: .33, tail: 0 },
    bo105: { f: "heli-bo-105.png", hub: .30, tail: .93 }, ka32: { f: "heli-ka-32.png", hub: .37, tail: 0 },
    mi8amt: { f: "heli-mi-8amt.png", hub: .28, tail: .95 }, h300: { f: "heli-hughes-300.png", hub: .22, tail: .93 }
  };
  // 1-to-1: every helicopter model has its own dedicated sprite
  var HSMAP = { aw139: "aw139", bell505: "bell505", apache: "apache", mi35: "mi35", h225m: "h225m", mi17: "mi17", puma: "puma", blackhawk: "blackhawk", bell412: "bell412", aw189: "aw189", fennec: "fennec", panther: "panther", ec120: "ec120", bo105: "bo105", ka32: "ka32", mi8amt: "mi8amt", h300: "h300" };
  var TERR = { img: null, ok: false, tile: null, tk: "" };
  function assetRedraw() { if (hf.live && !hf.raf && hf.ctx) { try { hfDraw(); } catch (e) {} } }
  function loadHeliAssets() {
    if (TERR.img) return;
    Object.keys(HSPR).forEach(function (k) {
      var s = HSPR[k], im = new Image(); s.img = im; s.ok = false;
      im.onload = function () {
        var c = mkCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext("2d");
        g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#0E1808"; g.fillRect(0, 0, c.width, c.height);
        s.sh = c; s.ar = im.naturalWidth / im.naturalHeight; s.ok = true; assetRedraw();
      };
      im.onerror = function () { s.ok = false; };
      im.src = ASSET + "assets/sprites/" + s.f + "?v=20261212l";
    });
    var t = new Image(); TERR.img = t;
    t.onload = function () { TERR.ok = true; TERR.tk = ""; FIELD.key = ""; assetRedraw(); };
    t.onerror = function () { TERR.ok = false; };
    t.src = ASSET + "assets/sprites/terrain-plain-field.jpg?v=20261212l";
  }
  function heliSprite(model) { var s = HSPR[HSMAP[model]]; return s && s.ok ? s : null; }
  function terrPattern(x, W, H, d) {
    var ts = Math.round(Math.max(360, Math.max(W, H) * 0.95)), key = ts + "@" + d;
    if (TERR.tk !== key) {
      var c = mkCanvas(ts * d, ts * d), g = c.getContext("2d");
      g.imageSmoothingQuality = "high"; g.drawImage(TERR.img, 0, 0, c.width, c.height);
      TERR.tile = c; TERR.ts = ts; TERR.tk = key; TERR.pat = null;
    }
    if (!TERR.pat || TERR.px !== x) { TERR.pat = x.createPattern(TERR.tile, "repeat"); TERR.px = x; }
    return TERR.pat;
  }
  function drawHeliSprite(x, p, i, t, S) {
    var M = p.M, alt = p.alt, k = p.sz / 100 * (1 + alt * 0.22), Lh = 100, Lw = Lh * S.ar, top = -50, hy = top + S.hub * Lh;
    // ground shadow from the sprite silhouette: offset, larger and softer with altitude; tight and sharp on touchdown
    var so = 3 + alt * p.sz * 0.42, ks = k * (1 + alt * .12);
    x.save(); x.translate(p.x + so * .8, p.y + so); x.rotate(p.ang); x.scale(ks, ks);
    x.globalAlpha = Math.max(.12, 0.5 - alt * .26);
    if (alt > .05) { x.filter = "blur(" + (alt * 3.2).toFixed(1) + "px)"; }
    x.drawImage(S.sh, -Lw / 2, top, Lw, Lh);
    x.filter = "none"; x.globalAlpha = Math.max(.04, 0.12 - alt * .06); x.fillStyle = "#0E1808"; x.beginPath(); x.arc(0, hy, M.rr, 0, 6.283); x.fill();
    x.globalAlpha = 1; x.restore();
    // body
    x.save(); x.translate(p.x, p.y); x.rotate(p.ang); x.scale(k, k);
    x.shadowColor = hexA(GLOW[i], hf.sel === i ? .95 : .55); x.shadowBlur = hf.sel === i ? 18 : 6;
    x.drawImage(S.img, -Lw / 2, top, Lw, Lh); x.shadowBlur = 0;
    // directional sun sheen so banking reads
    var c0 = Math.cos(-p.ang), s0 = Math.sin(-p.ang), lx = -0.7071 * c0 + 0.7071 * s0, ly = -0.7071 * s0 - 0.7071 * c0;
    // tail rotor blur (conventional tail only)
    if (S.tail && M.tail !== "fen") {
      var ty0 = top + S.tail * Lh, tx0 = Lw * 0.06 + 1.5, ta = t * 50 * p.rpm;
      x.fillStyle = "rgba(226,232,240," + (.26 * p.rpm).toFixed(2) + ")"; x.beginPath(); x.ellipse(tx0, ty0, 1.4, 7, 0, 0, 6.283); x.fill();
      x.strokeStyle = "rgba(30,34,30,.6)"; x.lineWidth = .9; x.beginPath(); x.moveTo(tx0, ty0 - Math.cos(ta) * 6.6); x.lineTo(tx0, ty0 + Math.cos(ta) * 6.6); x.stroke();
    }
    // beacon
    if ((t + i * .6) % 1.1 < .1) { x.shadowColor = "#EF4444"; x.shadowBlur = 12; x.fillStyle = "#FCA5A5"; x.beginPath(); x.arc(0, hy + 16, 1.3, 0, 6.283); x.fill(); x.shadowBlur = 0; }
    // main rotor: translucent motion-blur disc + live spinning blades on the sprite's mast
    var rr = M.rr, rot = t * 24 * p.rpm + i, nb = p.r.blades || 4;
    var dg = x.createRadialGradient(0, hy, rr * .12, 0, hy, rr);
    dg.addColorStop(0, "rgba(28,32,26,.04)"); dg.addColorStop(.82, "rgba(28,32,26," + (.08 + .08 * p.rpm).toFixed(3) + ")"); dg.addColorStop(.97, "rgba(40,44,36," + (.2 * p.rpm).toFixed(3) + ")"); dg.addColorStop(1, "rgba(28,32,26,0)");
    x.fillStyle = dg; x.beginPath(); x.arc(0, hy, rr, 0, 6.283); x.fill();
    x.strokeStyle = "rgba(255,255,255," + (.12 + .06 * p.rpm).toFixed(3) + ")"; x.lineWidth = .6; x.beginPath(); x.arc(0, hy, rr * .985, 0, 6.283); x.stroke();
    x.lineCap = "butt";
    for (var b = 0; b < nb; b++) for (var g = 3; g >= 0; g--) {
      var ba = rot + b * 6.283 / nb - g * 0.11 * p.rpm;
      x.strokeStyle = "rgba(20,22,18," + (g ? .1 : .55).toFixed(2) + ")"; x.lineWidth = g ? 2.8 : 2.2;
      x.beginPath(); x.moveTo(Math.cos(ba) * 3, hy + Math.sin(ba) * 3); x.lineTo(Math.cos(ba) * rr * .97, hy + Math.sin(ba) * rr * .97); x.stroke();
      if (!g) { x.strokeStyle = "rgba(250,204,21,.6)"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(Math.cos(ba) * rr * .9, hy + Math.sin(ba) * rr * .9); x.lineTo(Math.cos(ba) * rr * .97, hy + Math.sin(ba) * rr * .97); x.stroke(); }
    }
    if (M.coax) for (var b2 = 0; b2 < nb; b2++) for (var g2 = 3; g2 >= 0; g2--) {
      var bb = -rot + .5 + b2 * 6.283 / nb + g2 * 0.11 * p.rpm;
      x.strokeStyle = "rgba(20,22,18," + (g2 ? .1 : .5).toFixed(2) + ")"; x.lineWidth = g2 ? 2.8 : 2.2;
      x.beginPath(); x.moveTo(Math.cos(bb) * 3, hy + Math.sin(bb) * 3); x.lineTo(Math.cos(bb) * rr * .97, hy + Math.sin(bb) * rr * .97); x.stroke();
    }
    var hg4 = x.createRadialGradient(lx * 1.2, hy + ly * 1.2, 0, 0, hy, 3.8); hg4.addColorStop(0, "#E5E7EB"); hg4.addColorStop(1, "#1F2937");
    x.fillStyle = hg4; x.beginPath(); x.arc(0, hy, 3.6, 0, 6.283); x.fill();
    x.restore();
    // number tag
    var tx = Math.max(12, p.x - p.sz * .55), tyy = Math.max(12, p.y - p.sz * .5);
    x.shadowColor = "rgba(4,14,32,.5)"; x.shadowBlur = 6; x.fillStyle = COL[i]; x.beginPath(); x.arc(tx, tyy, 10, 0, 6.283); x.fill(); x.shadowBlur = 0;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = i ? "#0B1626" : "#fff"; x.font = "800 11px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), tx, tyy + .5); x.textBaseline = "alphabetic";
  }
  // ===== plain-field terrain (seeded, cached) =====
  var FIELD = { key: "", c: null };
  function fieldSprite(W, H, d) {
    var key = W + "x" + H + "@" + d;
    if (FIELD.key === key) return FIELD.c;
    var c = mkCanvas(W * d, H * d), g = c.getContext("2d"), R = rng(4242), i;
    g.scale(d, d);
    var bg = g.createLinearGradient(0, 0, W * .6, H); bg.addColorStop(0, "#7E9F48"); bg.addColorStop(.5, "#6B8E3C"); bg.addColorStop(1, "#7A9947");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var wrapDraw = function (fn, y) { fn(y); if (y < 80) fn(y + H); if (y > H - 80) fn(y - H); };
    for (i = 0; i < 26; i++) { var px = R() * W, py = R() * H, pr = 40 + R() * 120, light = R() < .5, al = .08 + R() * .1;
      wrapDraw(function (yy) { var gr = g.createRadialGradient(px, yy, 0, px, yy, pr); gr.addColorStop(0, light ? "rgba(196,206,110," + al + ")" : "rgba(52,84,30," + al + ")"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(px - pr, yy - pr, pr * 2, pr * 2); }, py); }
    // faint mowing bands / contours
    g.strokeStyle = "rgba(255,255,230,.05)"; g.lineWidth = 14;
    for (i = -2; i < 8; i++) { g.beginPath(); for (var xx = 0; xx <= W; xx += 20) { var yv = i * H / 6 + Math.sin(xx / 130 + i) * 18; g[xx ? "lineTo" : "moveTo"](xx, yv); } g.stroke(); }
    // dirt track
    g.strokeStyle = "rgba(168,140,92,.45)"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath();
    for (var yy2 = -10; yy2 <= H + 10; yy2 += 10) { var xv = W * .82 + Math.sin(yy2 / 90) * 30 + Math.sin(yy2 / 37) * 6; g[yy2 > -10 ? "lineTo" : "moveTo"](xv, yy2); } g.stroke();
    g.strokeStyle = "rgba(120,96,60,.25)"; g.lineWidth = 1.2; g.stroke();
    // grass texture
    var n = Math.min(5000, Math.round(W * H / 55));
    for (i = 0; i < n; i++) { var gx = R() * W, gy = R() * H, ga = -1.2 + R() * .5, gl = 2 + R() * 3.5;
      g.strokeStyle = R() < .5 ? "rgba(40,70,22," + (.18 + R() * .2).toFixed(2) + ")" : "rgba(200,214,120," + (.12 + R() * .16).toFixed(2) + ")"; g.lineWidth = .7;
      g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(ga) * gl, gy + Math.sin(ga) * gl); g.stroke(); }
    // bush clusters
    for (i = 0; i < 16; i++) { var bx = R() * W, by = R() * H, bn = 3 + Math.floor(R() * 5), bs = 5 + R() * 8, pts = [];
      for (var j = 0; j < bn; j++) pts.push([bx + (R() - .5) * bs * 2.6, by + (R() - .5) * bs * 1.8, bs * (.6 + R() * .6)]);
      wrapDraw(function (yy) { var dy = yy - by;
        pts.forEach(function (q) { g.fillStyle = "rgba(28,44,16,.35)"; g.beginPath(); g.arc(q[0] + 3, q[1] + dy + 4, q[2], 0, 6.283); g.fill(); });
        pts.forEach(function (q) { var gr = g.createRadialGradient(q[0] - q[2] * .35, q[1] + dy - q[2] * .35, 0, q[0], q[1] + dy, q[2]); gr.addColorStop(0, "#7FA046"); gr.addColorStop(.6, "#4A6B2A"); gr.addColorStop(1, "#2F4A1B"); g.fillStyle = gr; g.beginPath(); g.arc(q[0], q[1] + dy, q[2], 0, 6.283); g.fill(); });
      }, by); }
    FIELD.key = key; FIELD.c = c; return c;
  }
  function drawField(x, W, H) {
    loadHeliAssets();
    if (TERR.ok) {
      var pat = terrPattern(x, W, H, hf.dpr), toff = hf.mode === "A" ? hf.scroll % TERR.ts : 0;
      if (pat) {
        x.save(); x.translate(0, toff); x.scale(1 / hf.dpr, 1 / hf.dpr); x.fillStyle = pat; x.fillRect(0, -toff * hf.dpr, W * hf.dpr, H * hf.dpr); x.restore();
        x.fillStyle = "rgba(28,40,14,.10)"; x.fillRect(0, 0, W, H);
        var sun2 = x.createRadialGradient(W * .1, 0, 0, W * .1, 0, Math.max(W, H) * .9); sun2.addColorStop(0, "rgba(255,246,200,.16)"); sun2.addColorStop(1, "rgba(255,246,200,0)"); x.fillStyle = sun2; x.fillRect(0, 0, W, H);
        return;
      }
    }
    var sp = fieldSprite(W, H, hf.dpr), off = hf.mode === "A" ? hf.scroll % H : 0;
    x.drawImage(sp, 0, off, W, H); if (off) x.drawImage(sp, 0, off - H, W, H);
    var sun = x.createRadialGradient(W * .1, 0, 0, W * .1, 0, Math.max(W, H) * .9); sun.addColorStop(0, "rgba(255,246,200,.22)"); sun.addColorStop(1, "rgba(255,246,200,0)"); x.fillStyle = sun; x.fillRect(0, 0, W, H);
  }
  function drawLZ(x, p) {
    var r = p.ring * 1.1;
    var dg = x.createRadialGradient(p.bx, p.by, r * .15, p.bx, p.by, r); dg.addColorStop(0, "rgba(176,150,100,.55)"); dg.addColorStop(.7, "rgba(160,136,88,.32)"); dg.addColorStop(1, "rgba(150,128,80,0)");
    x.fillStyle = dg; x.beginPath(); x.ellipse(p.bx, p.by, r, r * .92, 0, 0, 6.283); x.fill();
    x.strokeStyle = "rgba(255,255,255,.35)"; x.setLineDash([3, 6]); x.lineWidth = 1; x.beginPath(); x.arc(p.bx, p.by, p.ring, 0, 6.283); x.stroke(); x.setLineDash([]);
    [0, 1, 2, 3].forEach(function (k) { var a = k * Math.PI / 2 + Math.PI / 4, mx = p.bx + Math.cos(a) * p.ring * .62, my = p.by + Math.sin(a) * p.ring * .62; x.fillStyle = "#F97316"; x.fillRect(mx - 3, my - 1.5, 6, 3); });
    x.fillStyle = "rgba(255,255,255,.55)"; x.font = "800 " + Math.round(p.ring * .3) + "px ui-monospace,Menlo,monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("H", p.bx, p.by); x.textBaseline = "alphabetic";
  }
  function drawSoldier(x, px, py, ang, s, run, ph) {
    x.save(); x.translate(px, py); x.rotate(ang);
    x.fillStyle = "rgba(24,36,12,.38)"; x.beginPath(); x.ellipse(s * .6, s * .7, s * 1.6, s * 1.15, 0, 0, 6.283); x.fill();
    var sw = run ? Math.sin(ph) * s * .5 : 0;
    x.strokeStyle = "#16180F"; x.lineWidth = Math.max(.8, s * .42); x.lineCap = "round";
    x.beginPath(); x.moveTo(s * .1, s * .55 + sw * .2); x.lineTo(s * 2.6, s * .3); x.stroke();
    x.fillStyle = "#5E6842"; x.beginPath(); x.ellipse(0, 0, s * .95, s * 1.5, 0, 0, 6.283); x.fill();
    x.fillStyle = "#3B4228"; rrect(x, -s * 1.35, -s * .75, s * .8, s * 1.5, s * .3); x.fill();
    var hg = x.createRadialGradient(-s * .1, -s * .35, 0, s * .1, 0, s * .95); hg.addColorStop(0, "#A3AD78"); hg.addColorStop(1, "#3E4628");
    x.fillStyle = hg; x.beginPath(); x.arc(s * .12, 0, s * .88, 0, 6.283); x.fill();
    x.restore();
  }
  function drawSoldiers(x, p) {
    if (!p.slots) return;
    var L = landTimes(p), T = hf.T, s = Math.max(2, Math.min(3.4, p.ring * 0.034));
    p.slots.forEach(function (sl, j) {
      var ts = L.s0 + j * L.st, u = T - ts; if (u <= 0) return;
      var d = hL2W(p, sl.dx, sl.dy), o = hL2W(p, sl.ox, sl.oy), e = hL2W(p, sl.lx, sl.ly), px, py, ang, run = u < 1.75;
      if (u < 0.35) { var v = u / 0.35; px = d[0] + (o[0] - d[0]) * v; py = d[1] + (o[1] - d[1]) * v; ang = Math.atan2(o[1] - d[1], o[0] - d[0]); }
      else { var w = ez((u - 0.35) / 1.4); px = o[0] + (e[0] - o[0]) * w; py = o[1] + (e[1] - o[1]) * w; ang = w < 1 ? Math.atan2(e[1] - o[1], e[0] - o[0]) : Math.atan2(e[1] - p.y, e[0] - p.x) + Math.sin(hf.t * .7 + j) * .25; }
      drawSoldier(x, px, py, ang, s, run, hf.t * 14 + j);
    });
    var pax = p.r.pax || 0; if (!pax || hf.T < L.s0 - 0.2) return;
    var lbl = p.done >= pax ? t("hfDeployed", { n: pax }) : t("hfDis", { c: p.out, n: pax });
    x.font = "800 10.5px Inter,system-ui,sans-serif"; var tw = x.measureText(lbl).width + 16, bx = Math.max(6, Math.min(hf.colW - tw - 6, p.bx - tw / 2)), by = Math.min(hf.hh - 24, p.by + p.ring + 6);
    x.fillStyle = "rgba(11,22,38,.82)"; rrect(x, bx, by, tw, 18, 9); x.fill(); x.strokeStyle = hexA(COL[p.i], .9); x.lineWidth = 1; x.stroke();
    x.fillStyle = p.done >= pax ? "#86EFAC" : "#F1F5F9"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(lbl, bx + 8, by + 9.5); x.textBaseline = "alphabetic";
  }
  function drawTarget(x) {
    if (!hf.tgt || !hf.tgtPos) return;
    var px = hf.tgtPos[0], py = hf.tgtPos[1], al = hf.tgt.alive, s = Math.max(.8, hf.colW / 260);
    x.save(); x.translate(px, py); x.rotate(-0.5); x.scale(s, s);
    x.fillStyle = "rgba(20,30,10,.4)"; rrect(x, -9, -5, 22, 14, 3); x.fill();
    x.fillStyle = al ? "#6E6448" : "#2A2620"; rrect(x, -11, -7, 22, 14, 3); x.fill(); x.strokeStyle = "rgba(0,0,0,.5)"; x.lineWidth = .8; x.stroke();
    x.fillStyle = al ? "#4F4833" : "#1C1915"; x.fillRect(-11, -8.5, 22, 2.2); x.fillRect(-11, 6.3, 22, 2.2);
    x.beginPath(); x.arc(1, 0, 4.2, 0, 6.283); x.fillStyle = al ? "#857A57" : "#24201B"; x.fill(); x.strokeStyle = al ? "#2E2A1E" : "#000"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(4, 0); x.lineTo(14, 0); x.stroke();
    if (!al) { x.shadowColor = "#F97316"; x.shadowBlur = 12; x.fillStyle = "rgba(251,146,60," + (.5 + .4 * Math.random()).toFixed(2) + ")"; x.beginPath(); x.arc(0, 0, 3 + Math.random() * 2, 0, 6.283); x.fill(); x.shadowBlur = 0; }
    x.restore();
    if (al) { x.strokeStyle = "rgba(239,68,68,.75)"; x.lineWidth = 1; x.setLineDash([2, 3]); x.beginPath(); x.arc(px, py, 16 * s, 0, 6.283); x.stroke(); x.setLineDash([]); }
  }
  function hfDraw() {
    var x = hf.ctx; if (!x) return;
    if (!hf.w || !hf.hh || !hf.colW) hfResize();
    var W = hf.w, H = hf.hh, t = hf.t, P = hf.h;
    if (!W || !H || !hf.colW || P.length < 2) return;
    x.setTransform(hf.dpr, 0, 0, hf.dpr, 0, 0);
    drawField(x, W, H);
    P.forEach(function (p) { if (hf.mode === "T" || (hf.mode === "M" && !isAtk(p.it))) drawLZ(x, p); });
    if (hf.mode === "M") drawTarget(x);
    // downwash rings + dust (ground level)
    hf.parts.forEach(function (q) {
      if (q.life < 0) return; var a = 1 - q.life / q.max;
      if (q.type === "ring") { x.strokeStyle = "rgba(226,214,170," + (a * q.a).toFixed(3) + ")"; x.lineWidth = 2 + 4 * a; x.beginPath(); x.ellipse(q.x, q.y, q.r, q.r * .94, 0, 0, 6.283); x.stroke();
        x.strokeStyle = "rgba(190,214,120," + (a * q.a * .6).toFixed(3) + ")"; x.lineWidth = 1; x.setLineDash([3, 4]); x.beginPath(); x.arc(q.x, q.y, q.r * .82, 0, 6.283); x.stroke(); x.setLineDash([]); }
      else if (q.type === "dust") { x.fillStyle = "rgba(214,196,150," + (a * .4).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
      else if (q.type === "smoke") { x.fillStyle = q.dark ? "rgba(60,58,54," + (a * .55).toFixed(3) + ")" : "rgba(245,246,248," + (a * .6).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
    });
    P.forEach(function (p) { if (hf.mode !== "A" && !isAtk(p.it)) drawSoldiers(x, p); });
    // sensor envelopes (attack helis / selected)
    var E = hf.eng;
    P.forEach(function (p, i) {
      var atk = isAtk(p.it); if (!atk && hf.sel !== i) return;
      var nose = hL2W(p, 0, -50), fwd = Math.atan2(-Math.cos(p.ang), Math.sin(p.ang)), fcr = p.r.radar === "fcr";
      var len = (fcr ? 1.5 : 0.95) * p.sz, half = fcr ? 0.55 : 0.3, al = fcr ? 0.09 : 0.06, dir = fwd + Math.sin(t * 1.4 + i) * 0.25;
      if (E && E.a === i && E.t < E.fireAt + 0.6) { var tg = engTarget(E); dir = Math.atan2(tg[1] - nose[1], tg[0] - nose[0]); half = Math.max(0.05, half * (1 - Math.min(1, E.t / E.lockAt) * 0.85)); len = Math.max(len, Math.hypot(tg[0] - nose[0], tg[1] - nose[1]) * 1.1); al = 0.2; }
      if (hf.sel === i) { half = Math.max(half, .5); len *= 1.25; al = Math.max(al, .16); }
      if (fcr && !(E && E.a === i)) { var mh = hL2W(p, 0, p.M.ry), rr = p.sz * 1.3, sa = t * 2.2; x.strokeStyle = hexA(GLOW[i], .18); x.setLineDash([3, 4]); x.lineWidth = 1; x.beginPath(); x.arc(mh[0], mh[1], rr, 0, 6.283); x.stroke(); x.setLineDash([]);
        var sg = x.createRadialGradient(mh[0], mh[1], 0, mh[0], mh[1], rr); sg.addColorStop(0, hexA(GLOW[i], .02)); sg.addColorStop(1, hexA(GLOW[i], .22)); x.fillStyle = sg; x.beginPath(); x.moveTo(mh[0], mh[1]); x.arc(mh[0], mh[1], rr, sa - .5, sa); x.closePath(); x.fill(); }
      var rg = x.createRadialGradient(nose[0], nose[1], 0, nose[0], nose[1], len); rg.addColorStop(0, hexA(GLOW[i], al * 2.6)); rg.addColorStop(1, hexA(GLOW[i], 0));
      x.fillStyle = rg; x.beginPath(); x.moveTo(nose[0], nose[1]); x.arc(nose[0], nose[1], len, dir - half, dir + half); x.closePath(); x.fill();
    });
    // tracers / rockets
    x.lineCap = "round";
    hf.tracers.forEach(function (q) { if (q.life < 0) return;
      if (q.rkt) { x.strokeStyle = "rgba(255,237,213,.95)"; x.lineWidth = 2; x.shadowColor = "#FB923C"; x.shadowBlur = 8; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x - q.vx * .03, q.y - q.vy * .03); x.stroke();
        hspawn({ x: q.x, y: q.y, vx: 0, vy: 0, life: 0, max: .5, size: 1.4, type: "smoke" }); }
      else { x.strokeStyle = "rgba(253,230,138,.95)"; x.lineWidth = 1.8; x.shadowColor = "#FBBF24"; x.shadowBlur = 7; x.beginPath(); x.moveTo(q.x, q.y); x.lineTo(q.x - q.vx * .02, q.y - q.vy * .02); x.stroke(); } });
    x.shadowBlur = 0;
    // helicopters (lower altitude first)
    P.slice().sort(function (a, b) { return a.alt - b.alt; }).forEach(function (p) { drawHeli(x, p, p.i, t); });
    // ATGM
    if (E && E.mp && !E.boom) {
      x.save(); x.translate(E.mp[0], E.mp[1]); x.rotate(E.mdir || 0);
      var mg = x.createRadialGradient(-7, 0, 0, -7, 0, 9); mg.addColorStop(0, "rgba(255,251,235,1)"); mg.addColorStop(.3, "rgba(251,146,60,.9)"); mg.addColorStop(1, "rgba(239,68,68,0)");
      x.fillStyle = mg; x.beginPath(); x.arc(-7, 0, 9, 0, 6.283); x.fill();
      x.fillStyle = "#E2E8F0"; x.strokeStyle = "rgba(15,23,42,.85)"; x.lineWidth = .8; x.beginPath(); x.moveTo(-5, -1.6); x.lineTo(6, -1.6); x.lineTo(8.5, 0); x.lineTo(6, 1.6); x.lineTo(-5, 1.6); x.closePath(); x.fill(); x.stroke();
      x.restore();
    }
    hf.parts.forEach(function (q) {
      if (q.life < 0) return; var a = 1 - q.life / q.max;
      if (q.type === "flare") { x.shadowColor = "#F97316"; x.shadowBlur = 14; x.fillStyle = "rgba(255,226,140," + a.toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size + a * 1.4, 0, 6.283); x.fill(); x.shadowBlur = 0; }
      else if (q.type === "spark") { x.fillStyle = "rgba(253,186,116," + a.toFixed(3) + ")"; x.fillRect(q.x - 1, q.y - 1, 2.2, 2.2); }
    });
    (hf.booms || []).forEach(function (b) { var bu = (hf.t - b.t) / 0.55; if (bu > 1) return;
      x.strokeStyle = "rgba(254,215,170," + (1 - bu).toFixed(3) + ")"; x.lineWidth = 3 * (1 - bu) + .5; x.beginPath(); x.arc(b.x, b.y, 5 + bu * 30 * b.s, 0, 6.283); x.stroke();
      x.fillStyle = "rgba(255,247,237," + ((1 - bu) * .85).toFixed(3) + ")"; x.beginPath(); x.arc(b.x, b.y, 8 * b.s * (1 - bu) + 2, 0, 6.283); x.fill(); });
    hf.booms = (hf.booms || []).filter(function (b) { return hf.t - b.t < 0.6; });
    // lock reticle
    if (E && E.t > 0.1 && E.t < E.fireAt + 1.2) {
      var tg2 = engTarget(E), sz = E.ground ? 30 : hf.h[E.b].sz, u = Math.min(1, (E.t - 0.1) / Math.max(0.2, E.lockAt - 0.1)), e3 = 1 - Math.pow(1 - u, 3), r = sz * (1.2 - 0.7 * e3) * 0.6, locked = E.t >= E.lockAt;
      x.save(); x.translate(tg2[0], tg2[1]); x.rotate((1 - e3) * Math.PI / 2); x.strokeStyle = locked ? GLOW[E.a] : "rgba(241,245,249,.9)"; x.lineWidth = locked ? 2.2 : 1.4;
      if (locked) { x.shadowColor = GLOW[E.a]; x.shadowBlur = 10; }
      for (var k = 0; k < 4; k++) { x.save(); x.rotate(k * Math.PI / 2); x.beginPath(); x.moveTo(-r, -r + r * .35); x.lineTo(-r, -r); x.lineTo(-r + r * .35, -r); x.stroke(); x.restore(); }
      x.restore(); x.shadowBlur = 0;
      if (locked && Math.floor(E.t * 8) % 2 === 0) { x.font = "800 10px ui-monospace,Menlo,monospace"; x.textAlign = "center"; x.fillStyle = GLOW[E.a]; x.shadowColor = "rgba(4,14,32,.9)"; x.shadowBlur = 4; x.fillText("LOCK", tg2[0], tg2[1] - r - 6); x.shadowBlur = 0; }
    }
    var vg = x.createRadialGradient(W * .35, H / 2, Math.min(W, H) * .35, W * .35, H / 2, Math.max(W, H) * .8);
    vg.addColorStop(0, "rgba(20,30,10,0)"); vg.addColorStop(1, "rgba(20,30,10,.28)"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  }
  function drawHeli(x, p, i, t) {
    var SPR = heliSprite(p.r.model); if (SPR) { drawHeliSprite(x, p, i, t, SPR); return; }
    var M = p.M, ph = hPath(p.r.model), Lv = HLIV[p.r.liv] || HLIV.army, k = p.sz / 100 * (1 + p.alt * 0.22), alt = p.alt;
    // ground shadow: farther, larger and softer with altitude; tight and sharp on touchdown
    var so = 3 + alt * p.sz * 0.42;
    x.save(); x.translate(p.x + so * .8, p.y + so); x.rotate(p.ang); x.scale(k * (1 + alt * .12), k * (1 + alt * .12));
    x.shadowColor = "rgba(14,24,8," + (0.55 - alt * .25).toFixed(2) + ")"; x.shadowBlur = 1 + alt * 14; x.fillStyle = "rgba(14,24,8," + (0.42 - alt * .2).toFixed(2) + ")";
    x.fill(ph); if (M.wg) x.fillRect(-M.wg, M.wy - 2.5, M.wg * 2, 5); x.fillRect(-M.st, 37, M.st * 2, 3);
    x.shadowBlur = 0; x.fillStyle = "rgba(14,24,8," + (0.12 - alt * .06).toFixed(3) + ")"; x.beginPath(); x.arc(0, M.ry, M.rr, 0, 6.283); x.fill();
    x.restore();
    x.save(); x.translate(p.x, p.y); x.rotate(p.ang); x.scale(k, k);
    var c0 = Math.cos(-p.ang), s0 = Math.sin(-p.ang), lx = -0.7071 * c0 + 0.7071 * s0, ly = -0.7071 * s0 - 0.7071 * c0, lite = lx < 0;
    var bg = x.createLinearGradient(lx * 30, ly * 30, -lx * 30, -ly * 30); bg.addColorStop(0, Lv.a); bg.addColorStop(.5, Lv.b); bg.addColorStop(1, Lv.c);
    // stub wings + stores
    if (M.wg) {
      x.fillStyle = bg; rrect(x, -M.wg, M.wy - 2.6, M.wg * 2, 5.2, 1.4); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke();
      (M.py || []).forEach(function (q) { var px = q[0], y0 = M.wy;
        if (q[1] === "atgm") { [-1.3, 1.3].forEach(function (o) { [-1, 1].forEach(function (o2) { x.fillStyle = "#3A3F33"; x.fillRect(px + o - .6 + o2 * 0, y0 - 6 + o2 * .5, 1.2, 9); x.fillStyle = "#C7CCC2"; x.fillRect(px + o - .6, y0 - 6.5, 1.2, 1.4); }); }); }
        else if (q[1] === "rkt") { var rg2 = x.createLinearGradient(px - 2.6, 0, px + 2.6, 0); rg2.addColorStop(0, "#2E3426"); rg2.addColorStop(.5, "#5C6448"); rg2.addColorStop(1, "#22271C"); x.fillStyle = rg2; rrect(x, px - 2.6, y0 - 7, 5.2, 13, 2.6); x.fill(); x.fillStyle = "rgba(0,0,0,.55)"; [-1, 1].forEach(function (o) { x.beginPath(); x.arc(px + o, y0 - 5.6, .6, 0, 6.283); x.fill(); }); }
        else if (q[1] === "gun") { x.fillStyle = "#23261F"; rrect(x, px - 1.6, y0 - 9, 3.2, 14, 1.4); x.fill(); x.fillStyle = "#0B0C0A"; x.fillRect(px - .4, y0 - 12, .8, 3.5); }
        else if (q[1] === "torp") { x.fillStyle = "#9AA3AB"; rrect(x, px - 1.5, y0 - 10, 3, 18, 1.5); x.fill(); x.fillStyle = "#EA580C"; x.beginPath(); x.arc(px, y0 - 9, 1.5, Math.PI, 0); x.fill(); }
      });
    }
    if (M.sp) [1, -1].forEach(function (sd) { x.fillStyle = bg; rrect(x, sd > 0 ? M.fw - 1 : -M.fw - 4.5, -2, 5.5, 15, 2.6); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke(); });
    if (M.side) [1, -1].forEach(function (sd) { var nx = sd * (M.fw + 1.8), ng = x.createLinearGradient(nx - 2.6, 0, nx + 2.6, 0); ng.addColorStop(0, lite ? Lv.a : Lv.c); ng.addColorStop(1, lite ? Lv.c : Lv.a); x.fillStyle = ng; rrect(x, nx - 2.6, -18, 5.2, 20, 2.4); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke(); x.fillStyle = "rgba(12,12,10,.8)"; x.beginPath(); x.ellipse(nx, 1, 1.6, 1, 0, 0, 6.283); x.fill(); });
    // horizontal stabiliser
    x.fillStyle = bg; rrect(x, -M.st, 37, M.st * 2, 3.2, 1.2); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .45; x.stroke();
    // fuselage
    x.shadowColor = hexA(GLOW[i], hf.sel === i ? .9 : .4); x.shadowBlur = hf.sel === i ? 18 : 5;
    x.fillStyle = bg; x.fill(ph); x.shadowBlur = 0;
    x.save(); x.clip(ph);
    if (Lv.camo) { var R = rng(31 + i); x.globalAlpha = .55; for (var m = 0; m < 26; m++) { x.fillStyle = Lv.camo[m % Lv.camo.length]; x.beginPath(); x.ellipse((R() - .5) * 22, -48 + R() * 94, 2 + R() * 4, 3 + R() * 6, R() * 3, 0, 6.283); x.fill(); } x.globalAlpha = 1; }
    if (Lv.stripe) { x.fillStyle = Lv.stripe; x.fillRect(-M.fw, M.ce - 14, M.fw * 2, 2.2); x.fillRect(-.8, M.ce, 1.6, 30); }
    var fg = x.createLinearGradient(-M.fw, 0, M.fw, 0); fg.addColorStop(0, "rgba(0,0,0,.32)"); fg.addColorStop(lite ? .3 : .7, "rgba(255,255,255,.26)"); fg.addColorStop(1, "rgba(0,0,0,.34)");
    x.fillStyle = fg; x.fillRect(-M.fw, -52, M.fw * 2, 100);
    x.strokeStyle = Lv.seam; x.lineWidth = .45; x.beginPath();
    [-30, -18, M.ce - 2, M.ce + 14, 30].forEach(function (y) { x.moveTo(-M.fw, y); x.lineTo(M.fw, y); });
    if (!M.can || M.can !== "tandem") { [1, -1].forEach(function (sd) { x.moveTo(sd * M.fw * .82, -26); x.lineTo(sd * M.fw * .82, M.ce - 6); }); }
    x.stroke();
    // cargo door / ramp outline
    if (!isAtk(p.it)) { x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = .6; [1, -1].forEach(function (sd) { x.strokeRect(sd > 0 ? M.fw - 2.2 : -M.fw + .2, -12, 2, 10); }); if (M.ramp) { x.strokeRect(-M.fw * .6, M.ce - 3, M.fw * 1.2, 7); } }
    // TNI red-white mark on the boom
    x.fillStyle = "#C8102E"; x.fillRect(-1.6, 24, 1.6, 4); x.fillStyle = "#F8FAFC"; x.fillRect(0, 24, 1.6, 4);
    x.restore();
    x.lineJoin = "round"; x.strokeStyle = Lv.rim; x.lineWidth = .7; x.stroke(ph);
    x.strokeStyle = hexA(COL[i], .9); x.lineWidth = .9 / Math.min(1, k * 1.2); x.stroke(ph);
    // engine cowling + exhausts
    var cg2 = x.createLinearGradient(-M.nw, 0, M.nw, 0); cg2.addColorStop(0, lite ? Lv.a : Lv.c); cg2.addColorStop(.5, Lv.b); cg2.addColorStop(1, lite ? Lv.c : Lv.a);
    x.fillStyle = cg2; rrect(x, -M.nw, M.ry - 13, M.nw * 2, 24, M.nw * .9); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke();
    x.strokeStyle = Lv.seam; x.beginPath(); x.moveTo(0, M.ry - 12); x.lineTo(0, M.ry + 10); x.stroke();
    x.fillStyle = "rgba(10,10,8,.85)"; [1, -1].forEach(function (sd) { x.beginPath(); x.ellipse(sd * M.nw * .55, M.ry + 10, M.nw * .3, 1.3, 0, 0, 6.283); x.fill(); });
    if (p.rpm > .6 && alt > 0) { [1, -1].forEach(function (sd) { var hg2 = x.createLinearGradient(0, M.ry + 11, 0, M.ry + 20); hg2.addColorStop(0, "rgba(255,255,255,.18)"); hg2.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = hg2; x.fillRect(sd * M.nw * .55 - 1.5, M.ry + 11, 3, 9); }); }
    // nose sensors
    if (M.nose === "ball") { var sg2 = x.createRadialGradient(-.6, -50.5, 0, 0, -50, 2.6); sg2.addColorStop(0, "#6B7280"); sg2.addColorStop(1, "#111827"); x.fillStyle = sg2; x.beginPath(); x.arc(0, -50, 2.6, 0, 6.283); x.fill(); }
    else if (M.nose === "gun") { x.fillStyle = "#1A1C17"; x.fillRect(M.fw * .55, -46, 1.4, 6); }
    else if (M.nose === "wx") { x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(0, -47.5, M.fw * .45, 1.6, 0, 0, 6.283); x.fill(); }
    if (M.flir) { x.fillStyle = "#1F2937"; x.beginPath(); x.arc(0, -44 + M.fw * .4, 1.8, 0, 6.283); x.fill(); }
    // canopy glass
    var glass = function (cx, cy, rx, ry) { var gg = x.createRadialGradient(cx + lx * rx * .4, cy + ly * ry * .4, 0, cx, cy, Math.max(rx, ry) * 1.15); gg.addColorStop(0, "#5B86AD"); gg.addColorStop(.45, "#1D3A57"); gg.addColorStop(1, "#060D16");
      x.fillStyle = gg; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.283); x.fill(); x.strokeStyle = "rgba(15,23,42,.9)"; x.lineWidth = .6; x.stroke();
      var hx = cx + lx * rx * .35, hy = cy + ly * ry * .4, hg3 = x.createRadialGradient(hx, hy, 0, hx, hy, Math.max(rx, ry) * .55); hg3.addColorStop(0, "rgba(255,255,255,.85)"); hg3.addColorStop(.4, "rgba(165,243,252,.35)"); hg3.addColorStop(1, "rgba(165,243,252,0)");
      x.fillStyle = hg3; x.beginPath(); x.ellipse(hx, hy, rx * .4, ry * .45, 0, 0, 6.283); x.fill(); };
    if (M.can === "tandem") { glass(0, -41, M.fw * .72, 4.6); glass(0, -31, M.fw * .82, 5.4); x.strokeStyle = "rgba(15,23,42,.85)"; x.lineWidth = .5; x.beginPath(); x.moveTo(-M.fw * .7, -36); x.lineTo(M.fw * .7, -36); x.stroke(); }
    else if (M.can === "bubble") { glass(0, -40, M.fw * .9, 9); x.strokeStyle = "rgba(15,23,42,.7)"; x.lineWidth = .5; x.beginPath(); x.moveTo(0, -48); x.lineTo(0, -31); x.stroke(); }
    else { glass(0, -43.5, M.fw * .78, 4.8); x.strokeStyle = "rgba(15,23,42,.85)"; x.lineWidth = .6; x.beginPath(); x.moveTo(0, -48.5); x.lineTo(0, -39); x.stroke(); }
    // tail: rotor blur or Fenestron shroud
    if (M.tail === "fen") { var fg3 = x.createLinearGradient(-3, 0, 3, 0); fg3.addColorStop(0, Lv.c); fg3.addColorStop(.5, Lv.a); fg3.addColorStop(1, Lv.c); x.fillStyle = fg3; rrect(x, -2.6, 37, 5.2, 11, 2.4); x.fill(); x.strokeStyle = Lv.rim; x.lineWidth = .5; x.stroke();
      x.strokeStyle = "rgba(226,232,240,.4)"; x.lineWidth = .9; x.beginPath(); x.ellipse(0, 42.5, 1.1, 4.4, 0, 0, 6.283); x.stroke(); }
    else { var tx0 = M.bw * .55 + 1.4; x.fillStyle = Lv.c; x.fillRect(-.9, 38, 1.8, 8); x.fillStyle = "rgba(226,232,240," + (.22 * p.rpm).toFixed(2) + ")"; x.beginPath(); x.ellipse(tx0, 42, 1.3, 6.6, 0, 0, 6.283); x.fill();
      x.strokeStyle = "rgba(30,34,30,.55)"; x.lineWidth = .8; var ta = t * 50 * p.rpm; x.beginPath(); x.moveTo(tx0, 42 - Math.cos(ta) * 6.4); x.lineTo(tx0, 42 + Math.cos(ta) * 6.4); x.stroke(); }
    // nav lights + beacon
    var ex = M.wg || M.st; [[1, "#4ADE80"], [-1, "#F87171"]].forEach(function (nl) { x.shadowColor = nl[1]; x.shadowBlur = 7; x.fillStyle = nl[1]; x.beginPath(); x.arc(nl[0] * ex, M.wg ? M.wy : 38.6, 1.1, 0, 6.283); x.fill(); });
    if ((t + i * .6) % 1.1 < .1) { x.shadowColor = "#EF4444"; x.shadowBlur = 12; x.fillStyle = "#FCA5A5"; x.beginPath(); x.arc(0, M.ry + 14, 1.2, 0, 6.283); x.fill(); }
    x.shadowBlur = 0;
    // main rotor: translucent motion-blur disc + ghosted blades
    var rr = M.rr, hy = M.ry, rot = t * 24 * p.rpm + i, nb = p.r.blades || 4;
    var dg = x.createRadialGradient(0, hy, rr * .12, 0, hy, rr);
    dg.addColorStop(0, "rgba(28,32,26,.04)"); dg.addColorStop(.82, "rgba(28,32,26," + (.08 + .08 * p.rpm).toFixed(3) + ")"); dg.addColorStop(.97, "rgba(40,44,36," + (.2 * p.rpm).toFixed(3) + ")"); dg.addColorStop(1, "rgba(28,32,26,0)");
    x.fillStyle = dg; x.beginPath(); x.arc(0, hy, rr, 0, 6.283); x.fill();
    x.strokeStyle = "rgba(255,255,255," + (.1 + .06 * p.rpm).toFixed(3) + ")"; x.lineWidth = .6; x.beginPath(); x.arc(0, hy, rr * .985, 0, 6.283); x.stroke();
    x.lineCap = "butt";
    for (var b = 0; b < nb; b++) for (var g = 3; g >= 0; g--) {
      var ba = rot + b * 6.283 / nb - g * 0.11 * p.rpm;
      x.strokeStyle = "rgba(24,26,22," + (g ? .1 : .5).toFixed(2) + ")"; x.lineWidth = g ? 2.6 : 2.1;
      x.beginPath(); x.moveTo(Math.cos(ba) * 3, hy + Math.sin(ba) * 3); x.lineTo(Math.cos(ba) * rr * .97, hy + Math.sin(ba) * rr * .97); x.stroke();
      if (!g) { x.strokeStyle = "rgba(250,204,21,.55)"; x.lineWidth = 2.1; x.beginPath(); x.moveTo(Math.cos(ba) * rr * .9, hy + Math.sin(ba) * rr * .9); x.lineTo(Math.cos(ba) * rr * .97, hy + Math.sin(ba) * rr * .97); x.stroke(); }
    }
    var hg4 = x.createRadialGradient(lx * 1.2, hy + ly * 1.2, 0, 0, hy, 3.6); hg4.addColorStop(0, "#E5E7EB"); hg4.addColorStop(1, "#1F2937");
    x.fillStyle = hg4; x.beginPath(); x.arc(0, hy, 3.4, 0, 6.283); x.fill();
    if (M.mast) { x.fillStyle = "#2B2F27"; x.beginPath(); x.ellipse(0, hy, 3.2, 2.2, 0, 0, 6.283); x.fill(); x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.ellipse(-.8, hy - .6, 1.2, .7, 0, 0, 6.283); x.fill(); }
    x.restore();
    // number tag
    var tx = Math.max(12, p.x - p.sz * .55), ty = Math.max(12, p.y - p.sz * .5);
    x.shadowColor = "rgba(4,14,32,.5)"; x.shadowBlur = 6; x.fillStyle = COL[i]; x.beginPath(); x.arc(tx, ty, 10, 0, 6.283); x.fill(); x.shadowBlur = 0;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = i ? "#0B1626" : "#fff"; x.font = "800 11px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), tx, ty + .5); x.textBaseline = "alphabetic";
  }
  function hfClick(e) {
    if (!hf.cv) return;
    var r = hf.cv.getBoundingClientRect(), sc = r.width / (hf.w || r.width || 1), mx = (e.clientX - r.left) / sc, my = (e.clientY - r.top) / sc, hit = -1;
    hf.h.forEach(function (p, i) { if (Math.hypot(mx - p.x, my - p.y) < p.sz * .55) hit = i; });
    if (hit !== -1) hfSelect(hit);
  }
  function hfSelect(i) {
    hf.sel = hf.sel === i ? -1 : i;
    var st = $("df-stage"); if (!st) return;
    var p = hfPair(), c = st.querySelectorAll(".df-call"), tmp = document.createElement("div");
    [0, 1].forEach(function (j) { tmp.innerHTML = hCallout(p[j], p[1 - j], j); c[j].parentNode.replaceChild(tmp.firstChild, c[j]); });
    hfResize(); if (!hf.raf) hfDraw();
  }
  function hfAction(el) {
    var a = el.getAttribute("data-hf");
    if (a === "fire") {
      if (hf.mode === "A") hfEngage(hf.sel !== -1 ? hf.sel : (hf.eng ? 1 - hf.eng.a : 1 - hf.attacker), false);
      else { hfReset(); if (!hf.playing) { hf.playing = true; var pb = document.querySelector('[data-hf="play"]'); if (pb) { pb.setAttribute("aria-pressed", "true"); pb.innerHTML = playBtn(true); } } }
      if (!hf.raf) hfStart();
    } else if (a === "play") {
      hf.playing = !hf.playing; el.setAttribute("aria-pressed", hf.playing); el.innerHTML = playBtn(hf.playing);
      if (hf.playing) { hf.nextAuto = hf.t + 1; hfStart(); } else hfHalt();
    } else if (a === "swap") {
      hf.swap = !hf.swap; hfReset(); if (hf.sel !== -1) hf.sel = 1 - hf.sel; dfRender();
    } else if (a === "pair") {
      hf.pair = el.getAttribute("data-hfp").split(",").map(Number); hf.swap = false; hf.sel = -1; hfReset(); dfRender();
    }
  }
  __on("visibilitychange", function () { if (document.hidden) hfHalt(); else if (hf.live && hf.playing) hfStart(); });
  __on("keydown", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-hfsel]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); hfSelect(+el.getAttribute("data-hfsel")); }
  });


  /* ================= Top-down tank view (tanks only) ================= */
  var TKT = {
    en: { tkEb: "Top-down view · Armoured engagement", tkMode: "Spec-driven gunnery duel", tkGunL: "Main gun", tkArmL: "Armour", tkSpdL: "Speed", tkRngL: "Range", tkWtL: "Weight", tkFcsL: "Optics / FCS", tkSecL: "Secondary",
      tkHint: "Gun calibre, reload tempo (autoloader or crew), scan time from each fire-control tier, armour reactions, smoke dischargers and amphibious ability all come from each tank's listed specs. Tap a tank to highlight its sight envelope.",
      tkNote: "Spec-based visual illustration of listed figures — not a real-world combat prediction.",
      tkAria: "Animated top-down tank comparison on open terrain: {a} (1) and {b} (2).",
      tkIdle: "Hull-down standoff · {a} {fa} vs {b} {fb}", tkScan: "{a} {s} scanning — searching for {b}", tkLock: "{a} laser range locked on {b}",
      tkFire: "{a} fires {g} {m}", tkDefl: "{g} {m} hits {b} — {r} deflects, sparks & ricochet", tkHit: "{g} {m} strikes {b} — {r} breached (illustrative)", tkHitL: "{g} {m} strikes {b} — {r} absorbs the hit",
      tkSmoke: "{b} smoke screen deployed", tkNoSmoke: "{b} no smoke dischargers listed — reverses to break line of sight", tkReload: "{a} reloading — {r}",
      tkAuto: "autoloader cycle", tkCrew: "loader by hand", tkAmph: "{a} amphibious ({w} km/h swimming)",
      fTherm: "thermal FCS", fDn: "day/night sight", fOpt: "optical sight",
      eGun: "+Main Gun", eArm: "+Armour", eTh: "+Thermal FCS", eAmph: "+Amphibious", eAuto: "+Autoloader", eSmoke: "+Smoke", eLight: "+Lighter",
      tkNoRange: "2A4 hull figure", tkWater: "{n} km/h water" },
    id: { tkEb: "Tampilan atas · Pertempuran tank", tkMode: "Duel tembak berbasis spesifikasi", tkGunL: "Meriam utama", tkArmL: "Lapis baja", tkSpdL: "Kecepatan", tkRngL: "Jangkauan", tkWtL: "Bobot", tkFcsL: "Optik / FCS", tkSecL: "Sekunder",
      tkHint: "Kaliber meriam, tempo isi ulang (pengisi otomatis atau awak), waktu pindai dari tingkat kendali tembak, reaksi lapis baja, pelontar asap, dan kemampuan amfibi semuanya berasal dari spesifikasi tercatat tiap tank. Ketuk tank untuk menyorot jangkauan bidiknya.",
      tkNote: "Ilustrasi visual berbasis spesifikasi tercatat — bukan prediksi pertempuran nyata.",
      tkAria: "Animasi perbandingan tank tampak atas di medan terbuka: {a} (1) dan {b} (2).",
      tkIdle: "Siaga lambung tersembunyi · {a} {fa} vs {b} {fb}", tkScan: "{a} {s} memindai — mencari {b}", tkLock: "{a} mengunci jarak laser ke {b}",
      tkFire: "{a} menembakkan {g} {m}", tkDefl: "{g} {m} mengenai {b} — {r} menangkis, percikan & pantulan", tkHit: "{g} {m} menghantam {b} — {r} tertembus (ilustrasi)", tkHitL: "{g} {m} menghantam {b} — {r} menahan hantaman",
      tkSmoke: "{b} melepas tabir asap", tkNoSmoke: "{b} tanpa pelontar asap tercatat — mundur memutus garis pandang", tkReload: "{a} mengisi ulang — {r}",
      tkAuto: "siklus pengisi otomatis", tkCrew: "diisi manual oleh awak", tkAmph: "{a} amfibi ({w} km/jam di air)",
      fTherm: "FCS termal", fDn: "bidik siang/malam", fOpt: "bidik optik",
      eGun: "+Meriam", eArm: "+Lapis baja", eTh: "+FCS termal", eAmph: "+Amfibi", eAuto: "+Pengisi otomatis", eSmoke: "+Asap", eLight: "+Lebih ringan",
      tkNoRange: "angka lambung 2A4", tkWater: "{n} km/jam di air" }
  };
  Object.keys(TKT).forEach(function (l) { Object.keys(TKT[l]).forEach(function (k) { T[l][k] = TKT[l][k]; }); });
  var TSHORT = { "leopard-2": "Leopard 2RI", "leopard-2a4": "Leopard 2A4+", "harimau": "Harimau", "amx-13": "AMX-13", "scorpion": "Scorpion 90", "pt-76": "PT-76M", "altay": "Altay" };
  var TSPR = {};
  var TTERR = { img: null, ok: false, tile: null, tk: "" };
  function TK(it) { return (it && it.tank) || {}; }
  function isTank(it) { return !!(it && it.tank && it.tank.sprite); }
  function tkL(o) { return o ? (typeof o === "string" ? o : o[lang()] || o.en) : "—"; }
  function dec(n) { return lang() === "id" ? String(n).replace(".", ",") : String(n); }
  var tk = { key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, hh: 0, dpr: 1, t: 0, last: 0,
    v: [], parts: [], shots: [], eng: null, nextAuto: 1.4, attacker: 1, hudKey: "", reduce: false, live: false, colW: 0, booms: [], post: null };
  function tkPair() { var sel = state.cmp.map(byId), p = [sel[tk.pair[0]], sel[tk.pair[1]]]; return tk.swap ? [p[1], p[0]] : p; }
  function fcsShort(it) { var f = TK(it).fcs || 0; return t(f >= 3 ? "fTherm" : f === 2 ? "fDn" : "fOpt"); }
  function tkSpdS(it) { var k = TK(it); return k.kmh ? dec(k.kmh) + " " + kmh() + (k.waterKmh ? " · " + t("tkWater", { n: dec(k.waterKmh) }) : "") : "—"; }
  function tkRngS(it) { var k = TK(it); return k.rangeKm ? (k.rangeTxt || nf(k.rangeKm)) + " km" + (k.rangeNote ? " (" + t("tkNoRange") + ")" : "") : "—"; }
  function reloadS(it) { var k = TK(it); if (k.autoloader) return k.gunMm >= 105 ? 3.2 : 2.6; return k.gunMm >= 120 ? 5.2 : k.gunMm >= 100 ? 4.6 : 4.0; }
  var ARMS = { en: ["aluminium armour", "steel armour", "steel armour", "composite armour", "AMAP composite armour"], id: ["lapis aluminium", "lapis baja", "lapis baja", "lapis komposit", "lapis komposit AMAP"] };
  function armShort(it) { var k = TK(it); if (it.id === "harimau") return lang() === "id" ? "lapis modular STANAG" : "modular STANAG armour"; return (ARMS[lang()] || ARMS.en)[Math.max(0, Math.min(4, k.armour || 0))]; }
  function tkEdges(a, b) {
    var x = TK(a), y = TK(b), o = [], gt = function (p, q) { return p != null && q != null && p > q * 1.02; };
    if (gt(x.gunMm, y.gunMm)) o.push(t("eGun"));
    if ((x.armour || 0) > (y.armour || 0)) o.push(t("eArm"));
    if ((x.fcs || 0) > (y.fcs || 0)) o.push(t("eTh"));
    if (gt(x.kmh, y.kmh)) o.push(t("eSpeed"));
    if (gt(x.rangeKm, y.rangeKm)) o.push(t("eRange"));
    if (x.autoloader && !y.autoloader) o.push(t("eAuto"));
    if (x.smoke && !y.smoke) o.push(t("eSmoke"));
    if (x.amphib && !y.amphib) o.push(t("eAmph"));
    return o;
  }
  function tkCallout(it, other, idx) {
    var k = TK(it), rows = [[t("tkGunL"), tkL(k.gun) + " · " + (k.ammo || ""), 1], [t("tkSpdL"), tkSpdS(it)], [t("tkRngL"), tkRngS(it)], [t("tkWtL"), k.weightT ? dec(k.weightT) + " t" : "—"], [t("crew"), String(k.crew || "—")], [t("tkArmL"), tkL(k.armourName), 1], [t("tkFcsL"), tkL(k.fcsName), 1]];
    var on = tk.sel === idx, E2 = tkEdges(it, other);
    return '<div class="df-call df-c' + (idx + 1) + (on ? " on" : "") + '" data-tksel="' + idx + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
      '<div class="df-call-hd"><span class="df-num" aria-hidden="true">' + (idx + 1) + '</span><div class="df-nm"><strong>' + esc(it.name) + '</strong><span>' + esc(tr(it, "role") || it.cls) + '</span></div></div>' +
      '<div class="df-st">' + statusBadge(it) + '</div>' +
      '<dl class="df-specs">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="w"' : "") + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join("") + '</dl>' +
      '<div class="df-leads"><span class="df-leads-h">' + esc(t("dfEdge")) + '</span>' + (E2.length ? E2.map(function (l) { return '<span class="df-edge">' + esc(l) + '</span>'; }).join("") : '<span class="df-chip muted">' + esc(t("dfNoLead")) + '</span>') + '</div></div>';
  }
  function tkRender(wrap, sel) {
    loadTankAssets(sel);
    var key = state.cmp.join("|");
    if (key !== tk.key) { tk.key = key; tk.pair = [0, 1]; tk.swap = false; tk.sel = -1;
      tk.reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); tk.playing = !tk.reduce; tkReset(); }
    var p = tkPair(), pairs = sel.length === 3 ? [[0, 1], [0, 2], [1, 2]] : [];
    tkStop(); wrap.hidden = false;
    wrap.innerHTML =
      '<section class="df tk" aria-label="' + esc(t("tkEb")) + '">' +
      '<div class="df-head"><div class="df-ttl"><span class="df-eb">' + esc(t("tkEb")) + '</span><strong>' + esc(p[0].name) + ' <i>vs</i> ' + esc(p[1].name) + '</strong><span class="df-mode">' + esc(t("tkMode")) + '</span></div>' +
      (pairs.length ? '<div class="df-pairs" role="group" aria-label="' + esc(t("dfPairs")) + '">' + pairs.map(function (q) {
        var on = q[0] === tk.pair[0] && q[1] === tk.pair[1];
        return '<button type="button" data-tk="pair" data-tkp="' + q.join(",") + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + (q[0] + 1) + ' vs ' + (q[1] + 1) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="df-tools"><button type="button" class="df-btn df-fire" data-tk="fire"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>' + esc(t("dfEngage")) + '</button>' +
      '<button type="button" class="df-btn" data-tk="play" aria-pressed="' + tk.playing + '">' + playBtn(tk.playing) + '</button>' +
      '<button type="button" class="df-btn" data-tk="swap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v16M3 7l4-4 4 4M17 21V5M13 17l4 4 4-4"/></svg>' + esc(t("dfSwap")) + '</button></div></div>' +
      '<div class="df-stage tk-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(t("tkAria", { a: p[0].name, b: p[1].name })) + '"></canvas>' +
      tkCallout(p[0], p[1], 0) + '<div class="df-hud" id="df-hud" aria-live="polite"></div>' + tkCallout(p[1], p[0], 1) + '</div>' +
      ovFoot("tank", tkPair()) + '</section>';
    tk.v = p.map(function (it, i) { return { it: it, k: TK(it), i: i, x: 0, y: 0, ang: i ? 0 : Math.PI, sz: 100, ph: i ? 2.3 : 0, rec: 0, lx: 0, trail: [], dist: 0, back: 0 }; });
    tk.hudKey = "";
    tk.cv = $("df-cv"); tk.ctx = tk.cv.getContext("2d");
    tk.cv.addEventListener("click", tkClick);
    tkResize();
    if (window.ResizeObserver) { tk.ro = new ResizeObserver(function () { tkResize(); tkStep(0); tkDraw(); }); tk.ro.observe($("df-stage")); }
    tk.live = true; tkStep(0); tkDraw();
    if (tk.playing) tkStart();
    window.requestAnimationFrame(function () { if (!tk.live) return; tkResize(); tkStep(0); tkDraw(); });
  }
  function tkReset() { tk.eng = null; tk.parts = []; tk.shots = []; tk.booms = []; tk.post = null; tk.nextAuto = tk.t + 1.4; tk.attacker = 1; tk.hudKey = ""; tk.v.forEach(function (v) { v.trail = []; v.back = 0; }); }
  function tkResize() {
    var st = $("df-stage"); if (!st || !tk.cv) return;
    var W = st.offsetWidth, H = st.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return;
    if (W !== tk.w || H !== tk.hh || dpr !== tk.dpr || tk.cv.width !== Math.round(W * dpr)) { tk.cv.width = Math.round(W * dpr); tk.cv.height = Math.round(H * dpr); }
    tk.w = W; tk.hh = H; tk.dpr = dpr;
    var c = st.querySelectorAll(".df-call"), colW = c[0] ? c[0].offsetLeft : W / 2;
    if (colW < 60) colW = W; tk.colW = colW;
    var big = Math.max.apply(null, tk.v.map(function (v) { return v.k.lenM || 7; }));
    tk.v.forEach(function (v, i) {
      var top = c[i] ? c[i].offsetTop : (i ? H * .6 : 0), ch = c[i] ? c[i].offsetHeight : H * .4;
      v.bx = colW / 2; v.by = top + ch / 2;
      var base = Math.max(96, Math.min(ch * 1.02, colW * 1.4, 290));
      v.sz = base * Math.max(0.62, (v.k.lenM || 7) / big);
    });
  }
  function tkStart() {
    if (tk.raf || !tk.live) return; tk.last = 0;
    var loop = function (ts) { if (!tk.live) { tk.raf = 0; return; } var dt = tk.last ? Math.min(0.05, (ts - tk.last) / 1000) : 0.016; tk.last = ts; tkStep(dt); tkDraw(); tk.raf = window.requestAnimationFrame(loop); };
    tk.raf = window.requestAnimationFrame(loop);
  }
  function tkHalt() { if (tk.raf) window.cancelAnimationFrame(tk.raf); tk.raf = 0; }
  function tkStop() { tkHalt(); tk.live = false; if (tk.ro) { tk.ro.disconnect(); tk.ro = null; } if (tk.cv) tk.cv.removeEventListener("click", tkClick); tk.cv = null; tk.ctx = null; }
  function tL2W(v, lx, ly) { var k = v.sz / 100, c = Math.cos(v.ang), s = Math.sin(v.ang); return [v.x + (lx * c - ly * s) * k, v.y + (lx * s + ly * c) * k]; }
  function tspawn(o) { if (tk.parts.length < 800) tk.parts.push(o); }
  function tkEngage(a) {
    var A = tk.v[a], B = tk.v[1 - a]; if (!A || !B) return;
    var f = A.k.fcs || 1, lock = f >= 3 ? 0.55 : f === 2 ? 0.85 : 1.3;
    var defl = (B.k.armour || 0) >= 3 && (A.k.gunMm || 0) < 120, light = (B.k.armour || 0) <= 1 && (A.k.gunMm || 0) >= 90;
    tk.attacker = a;
    tk.eng = { a: a, b: 1 - a, t: 0, lockAt: 0.35 + lock, fireAt: 0.55 + lock, fly: 0.32, res: defl ? "defl" : light ? "hit" : "hitL", side: Math.random() < .5 ? -1 : 1, fired: false, hit: false, smoke: false };
    tk.eng.end = tk.eng.fireAt + 2.4;
  }
  function tkStep(dt) {
    if (!tk.colW) return;
    tk.t += dt; var t = tk.t, V = tk.v; if (V.length < 2) return;
    V.forEach(function (v, i) {
      var sp = Math.min(1, (v.k.kmh || 50) / 72), amp = tk.colW * (0.05 + 0.07 * sp);
      var nx = v.bx + Math.sin(t * (0.22 + 0.25 * sp) + v.ph) * amp, ny = v.by + (i ? 1 : -1) * v.back * v.sz * 0.25;
      if (dt) { var d = Math.hypot(nx - v.x, ny - v.y); v.dist += d; if (v.dist > 5) { v.dist = 0; var lt = tL2W(v, -32, 40), rt = tL2W(v, 32, 40); v.trail.push({ a: lt, b: rt, t: t }); if (v.trail.length > 90) v.trail.shift(); } }
      v.x = nx; v.y = ny;
      var dx = Math.cos(t * (0.22 + 0.25 * sp) + v.ph) * amp * (0.22 + 0.25 * sp);
      v.ang = (i ? 0 : Math.PI) + (i ? 1 : -1) * Math.atan2(dx, 60) * 0.5;
      if (dt) { v.rec = Math.max(0, v.rec - dt * 5); v.back = Math.max(0, v.back - dt * 0.12); }
      if (dt && Math.random() < dt * 6 * sp) { var e = tL2W(v, (Math.random() - .5) * 60, 46); tspawn({ type: "dust", x: e[0], y: e[1], vx: (Math.random() - .5) * 10, vy: (i ? 1 : -1) * (6 + Math.random() * 10), life: 0, max: 1.4, size: 3 + Math.random() * 3 }); }
    });
    if (dt && tk.playing && !tk.eng && t >= tk.nextAuto) tkEngage(1 - tk.attacker);
    var E = tk.eng;
    if (E && dt) {
      E.t += dt; var A = V[E.a], B = V[E.b];
      if (!E.fired && E.t >= E.fireAt) {
        E.fired = true; A.rec = 1; var m = tL2W(A, 0, -50); E.m0 = m;
        tk.booms.push({ x: m[0], y: m[1], t: t, s: (A.k.gunMm || 90) / 105, flash: 1 });
        for (var q = 0; q < 14; q++) { var an = Math.random() * 6.283, s2 = 30 + Math.random() * 70; tspawn({ type: "dust", x: m[0], y: m[1], vx: Math.cos(an) * s2, vy: Math.sin(an) * s2, life: 0, max: 1.2, size: 3 + Math.random() * 4 }); }
        tspawn({ type: "ring", x: m[0], y: m[1], r: 6, vr: 120, life: 0, max: .6, a: .5 });
        var tg = [B.x + E.side * B.sz * (E.res === "defl" ? 0.12 : 0.05), B.y];
        E.tg = tg; tk.shots.push({ x0: m[0], y0: m[1], x1: tg[0], y1: tg[1], t0: t, dur: E.fly, big: (A.k.gunMm || 90) / 120 });
      }
      if (E.fired && !E.hit && E.t >= E.fireAt + E.fly) {
        E.hit = true; var p0 = E.tg;
        var nsp = E.res === "defl" ? 26 : 16;
        for (var j = 0; j < nsp; j++) { var a2 = (E.res === "defl" ? (E.b ? Math.PI * 1.5 : Math.PI * .5) + E.side * 0.9 : Math.random() * 6.283) + (Math.random() - .5) * 1.4, v2 = 80 + Math.random() * 200; tspawn({ type: "spark", x: p0[0], y: p0[1], vx: Math.cos(a2) * v2, vy: Math.sin(a2) * v2, life: 0, max: .4 + Math.random() * .4 }); }
        if (E.res === "defl") { var ra = (E.b ? -1 : 1) * 0.6, rdx = E.side * 260, rdy = (E.b ? -1 : 1) * 200; tk.shots.push({ x0: p0[0], y0: p0[1], x1: p0[0] + rdx, y1: p0[1] + rdy, t0: t, dur: .35, big: .5, ric: 1 }); }
        else for (var j2 = 0; j2 < 6; j2++) tspawn({ type: "smoke", dark: 1, x: p0[0] + (Math.random() - .5) * 8, y: p0[1] + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 14, vy: (Math.random() - .5) * 14, life: 0, max: 2, size: 4 });
        tk.booms.push({ x: p0[0], y: p0[1], t: t, s: E.res === "defl" ? .55 : .8 });
      }
      if (E.hit && !E.smoke && E.t >= E.fireAt + E.fly + 0.4) {
        E.smoke = true;
        if (B.k.smoke) { for (var n = 0; n < 8; n++) { var sd = n % 2 ? 1 : -1, w = tL2W(B, sd * 18, -18), ang = B.ang - Math.PI / 2 + sd * (0.35 + (n >> 1) * 0.22); var dxs = Math.cos(ang) * (60 + n * 8), dys = Math.sin(ang) * (60 + n * 8);
          tspawn({ type: "screen", x: w[0], y: w[1], vx: dxs, vy: dys, life: -n * 0.04, max: 4.2, size: 6 }); } }
        else B.back = 1;
      }
      if (E.t > E.end) { tk.post = { a: E.a, t: t, until: t + reloadS(A.it) * 0.5 }; tk.eng = null; tk.nextAuto = t + 1.6; }
    }
    if (dt) {
      tk.parts.forEach(function (q) { q.life += dt; if (q.life < 0) return; if (q.type === "ring") q.r += q.vr * dt; else { var dr = q.type === "screen" ? 1.9 : q.type === "spark" ? 1.2 : 2.2; q.vx *= 1 - Math.min(.9, dr * dt); q.vy *= 1 - Math.min(.9, dr * dt); q.x += q.vx * dt; q.y += q.vy * dt; if (q.type !== "spark") q.size += dt * (q.type === "screen" ? 9 : 5); } });
      tk.parts = tk.parts.filter(function (q) { return q.life < q.max; });
      tk.shots = tk.shots.filter(function (s) { return t - s.t0 < s.dur + .25; });
      tk.booms = tk.booms.filter(function (b) { return t - b.t < .7; });
    }
    tkHud();
  }
  function tkHud() {
    var V = tk.v, E = tk.eng, tt = tk.t, k, txt, a1 = 0; if (V.length < 2) return;
    var n = function (i) { return TSHORT[V[i].it.id] || V[i].it.name; };
    if (E) {
      var A = V[E.a], B = V[E.b], w = { a: n(E.a), b: n(E.b), s: fcsShort(A.it), g: (A.k.gunMm || "") + " mm", m: (A.k.ammo || "").split(" / ")[0], r: armShort(B.it) };
      a1 = E.a + 1;
      if (E.t < E.lockAt) { k = "scan"; txt = t("tkScan", w); }
      else if (E.t < E.fireAt) { k = "lock"; txt = t("tkLock", w); }
      else if (!E.hit) { k = "fire"; txt = t("tkFire", w); }
      else if (!E.smoke) { k = "res"; txt = t(E.res === "defl" ? "tkDefl" : E.res === "hit" ? "tkHit" : "tkHitL", w); }
      else { k = "smk"; txt = t(B.k.smoke ? "tkSmoke" : "tkNoSmoke", w); }
      k += E.a;
    } else if (tk.post && tt < tk.post.until) { var P = V[tk.post.a]; a1 = tk.post.a + 1; k = "rl" + tk.post.a; txt = t("tkReload", { a: n(tk.post.a), r: t(P.k.autoloader ? "tkAuto" : "tkCrew") }); }
    else {
      var am = V.map(function (v, i) { return v.k.amphib ? i : -1; }).filter(function (i) { return i >= 0; });
      if (am.length && Math.floor(tt / 4) % 2) { k = "amph" + am[0]; txt = t("tkAmph", { a: n(am[0]), w: dec(V[am[0]].k.waterKmh || 0) }); }
      else { k = "idle"; txt = t("tkIdle", { a: n(0), fa: fcsShort(V[0].it), b: n(1), fb: fcsShort(V[1].it) }); }
    }
    k += lang(); if (k === tk.hudKey) return; tk.hudKey = k;
    var h = $("df-hud"); if (h) { h.className = "df-hud" + (a1 ? " hot a" + a1 : ""); h.innerHTML = '<span class="df-blip" aria-hidden="true"></span>' + esc(txt); }
  }
  function tkAssetRedraw() { if (tk.live && !tk.raf && tk.ctx) { try { tkDraw(); } catch (e) {} } }
  function loadTankAssets(sel) {
    sel.forEach(function (it) {
      var f = TK(it).sprite; if (!f || TSPR[f]) return;
      var s = TSPR[f] = { ok: false }, im = new Image(); s.img = im;
      im.onload = function () { var c = mkCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#16120A"; g.fillRect(0, 0, c.width, c.height); s.sh = c; s.ar = im.naturalWidth / im.naturalHeight; s.ok = true; tkAssetRedraw(); };
      im.onerror = function () { s.ok = false; };
      im.src = ASSET + "assets/sprites/tank-" + f + ".png?v=20261213g";
    });
    if (!TTERR.img) { var ti = new Image(); TTERR.img = ti; ti.onload = function () { TTERR.ok = true; TTERR.tk = ""; tkAssetRedraw(); }; ti.onerror = function () { TTERR.ok = false; }; ti.src = ASSET + "assets/sprites/terrain-tank-field.jpg?v=20261213g"; }
  }
  function tkTerr(x, W, H, d) {
    if (!TTERR.ok) { x.fillStyle = "#6B5E43"; x.fillRect(0, 0, W, H); return; }
    var ts = Math.round(Math.max(340, Math.max(W, H) * 0.8)), key = ts + "@" + d;
    if (TTERR.tk !== key) { var c = mkCanvas(ts * d, ts * d), g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(TTERR.img, 0, 0, c.width, c.height); TTERR.tile = c; TTERR.tk = key; TTERR.pat = null; }
    if (!TTERR.pat || TTERR.px !== x) { TTERR.pat = x.createPattern(TTERR.tile, "repeat"); TTERR.px = x; }
    x.save(); x.scale(1 / d, 1 / d); x.fillStyle = TTERR.pat; x.fillRect(0, 0, W * d, H * d); x.restore();
    x.fillStyle = "rgba(24,20,10,.16)"; x.fillRect(0, 0, W, H);
  }
  function drawTank(x, v, i, t) {
    var S = TSPR[v.k.sprite], k = v.sz / 100, rk = v.rec * 4;
    var ox = Math.sin(v.ang) * rk, oy = -Math.cos(v.ang) * rk;
    if (S && S.ok) {
      var Lh = 100, Lw = Lh * S.ar;
      x.save(); x.translate(v.x - ox + 4, v.y - oy + 5); x.rotate(v.ang); x.scale(k, k); x.globalAlpha = .45; x.filter = "blur(2px)"; x.drawImage(S.sh, -Lw / 2, -50, Lw, Lh); x.filter = "none"; x.globalAlpha = 1; x.restore();
      x.save(); x.translate(v.x - ox, v.y - oy); x.rotate(v.ang); x.scale(k, k);
      x.shadowColor = hexA(GLOW[i], tk.sel === i ? .95 : .5); x.shadowBlur = tk.sel === i ? 16 : 5;
      x.drawImage(S.img, -Lw / 2, -50, Lw, Lh); x.shadowBlur = 0; x.restore();
    } else {
      x.save(); x.translate(v.x - ox, v.y - oy); x.rotate(v.ang); x.scale(k, k);
      x.fillStyle = "rgba(14,18,8,.45)"; x.fillRect(-16 + 3, -26 + 4, 32, 72);
      x.fillStyle = "#4E5636"; x.fillRect(-16, -26, 32, 72); x.fillStyle = "#2B3020"; x.fillRect(-16, -26, 6, 72); x.fillRect(10, -26, 6, 72);
      x.fillStyle = "#5E6842"; x.beginPath(); x.arc(0, 8, 11, 0, 6.283); x.fill(); x.fillRect(-1.6, -50, 3.2, 50); x.restore();
    }
    var tx = Math.max(12, v.x - v.sz * .32), ty = Math.max(12, v.y - v.sz * .4);
    x.shadowColor = "rgba(4,14,32,.5)"; x.shadowBlur = 6; x.fillStyle = COL[i]; x.beginPath(); x.arc(tx, ty, 10, 0, 6.283); x.fill(); x.shadowBlur = 0;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = i ? "#0B1626" : "#fff"; x.font = "800 11px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), tx, ty + .5); x.textBaseline = "alphabetic";
  }
  function tkDraw() {
    var x = tk.ctx; if (!x) return;
    if (!tk.w || !tk.hh || !tk.colW) tkResize();
    var W = tk.w, H = tk.hh, t = tk.t, V = tk.v, E = tk.eng; if (!W || !H || !tk.colW || V.length < 2) return;
    x.setTransform(tk.dpr, 0, 0, tk.dpr, 0, 0);
    tkTerr(x, W, H, tk.dpr);
    // tread tracks
    V.forEach(function (v) { v.trail.forEach(function (s) { var a = Math.max(0, 1 - (t - s.t) / 9); if (a <= 0) return; x.fillStyle = "rgba(48,38,22," + (a * .32).toFixed(3) + ")"; var w = v.sz * .07; x.fillRect(s.a[0] - w / 2, s.a[1] - 1.5, w, 3); x.fillRect(s.b[0] - w / 2, s.b[1] - 1.5, w, 3); }); });
    tk.parts.forEach(function (q) { if (q.life < 0) return; var a = 1 - q.life / q.max;
      if (q.type === "dust") { x.fillStyle = "rgba(196,170,120," + (a * .38).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
      else if (q.type === "ring") { x.strokeStyle = "rgba(230,210,160," + (a * q.a).toFixed(3) + ")"; x.lineWidth = 2 + 3 * a; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 6.283); x.stroke(); } });
    // sight cones (FCS tier)
    V.forEach(function (v, i) {
      var f = v.k.fcs || 1, m = tL2W(v, 0, -50), dir = v.ang - Math.PI / 2, len = v.sz * (f >= 3 ? 1.9 : f === 2 ? 1.45 : 1.05), half = f >= 3 ? 0.32 : f === 2 ? 0.26 : 0.2, al = f >= 3 ? 0.1 : 0.06;
      if (E && E.a === i && E.t < E.fireAt + .3) { var B = V[E.b]; dir = Math.atan2(B.y - m[1], B.x - m[0]); half = Math.max(0.03, half * (1 - Math.min(1, E.t / E.lockAt) * 0.88)); len = Math.max(len, Math.hypot(B.x - m[0], B.y - m[1]) * 1.05); al = 0.2; }
      else dir += Math.sin(t * 0.9 + i * 2) * 0.22;
      if (tk.sel === i) { half = Math.max(half, .45); al = Math.max(al, .16); }
      var col = f >= 3 ? "#FB7185" : GLOW[i];
      var rg = x.createRadialGradient(m[0], m[1], 0, m[0], m[1], len); rg.addColorStop(0, hexA(col, al * 2.4)); rg.addColorStop(1, hexA(col, 0));
      x.fillStyle = rg; x.beginPath(); x.moveTo(m[0], m[1]); x.arc(m[0], m[1], len, dir - half, dir + half); x.closePath(); x.fill();
      if (E && E.a === i && E.t >= E.lockAt && E.t < E.fireAt + .1) { var B2 = V[E.b]; x.strokeStyle = "rgba(248,113,113,.9)"; x.lineWidth = 1; x.setLineDash([4, 3]); x.beginPath(); x.moveTo(m[0], m[1]); x.lineTo(B2.x, B2.y); x.stroke(); x.setLineDash([]); }
    });
    V.forEach(function (v) { drawTank(x, v, v.i, t); });
    // shells
    x.lineCap = "round";
    tk.shots.forEach(function (s) { var u = (t - s.t0) / s.dur; if (u > 1) return; var px = s.x0 + (s.x1 - s.x0) * u, py = s.y0 + (s.y1 - s.y0) * u, bx = s.x0 + (s.x1 - s.x0) * Math.max(0, u - .35), by = s.y0 + (s.y1 - s.y0) * Math.max(0, u - .35);
      x.shadowColor = s.ric ? "#FDE68A" : "#FB923C"; x.shadowBlur = 12; x.strokeStyle = s.ric ? "rgba(254,240,138,.8)" : "rgba(255,237,180,.95)"; x.lineWidth = 2 + s.big * 2; x.beginPath(); x.moveTo(bx, by); x.lineTo(px, py); x.stroke();
      x.fillStyle = "#FFFBEB"; x.beginPath(); x.arc(px, py, 1.6 + s.big * 1.4, 0, 6.283); x.fill(); x.shadowBlur = 0; });
    tk.parts.forEach(function (q) { if (q.life < 0) return; var a = 1 - q.life / q.max;
      if (q.type === "spark") { x.fillStyle = "rgba(253,224,71," + a.toFixed(3) + ")"; x.fillRect(q.x - 1.2, q.y - 1.2, 2.4, 2.4); }
      else if (q.type === "smoke") { x.fillStyle = "rgba(52,48,42," + (a * .55).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
      else if (q.type === "screen") { var al2 = Math.min(1, q.life * 3) * a; x.fillStyle = "rgba(236,238,240," + (al2 * .62).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); } });
    tk.booms.forEach(function (b) { var u = (t - b.t) / .6; if (u > 1) return;
      if (b.flash) { var fg = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, 26 * b.s * (1 - u * .5)); fg.addColorStop(0, "rgba(255,255,240," + (1 - u).toFixed(3) + ")"); fg.addColorStop(.35, "rgba(253,186,116," + ((1 - u) * .85).toFixed(3) + ")"); fg.addColorStop(1, "rgba(239,68,68,0)"); x.fillStyle = fg; x.beginPath(); x.arc(b.x, b.y, 26 * b.s, 0, 6.283); x.fill(); }
      x.strokeStyle = "rgba(254,215,170," + (1 - u).toFixed(3) + ")"; x.lineWidth = 2.5 * (1 - u) + .5; x.beginPath(); x.arc(b.x, b.y, 4 + u * 34 * b.s, 0, 6.283); x.stroke(); });
    var vg = x.createRadialGradient(W * .35, H / 2, Math.min(W, H) * .35, W * .35, H / 2, Math.max(W, H) * .8);
    vg.addColorStop(0, "rgba(20,16,8,0)"); vg.addColorStop(1, "rgba(20,16,8,.3)"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  }
  function tkClick(e) {
    if (!tk.cv) return;
    var r = tk.cv.getBoundingClientRect(), sc = r.width / (tk.w || r.width || 1), mx = (e.clientX - r.left) / sc, my = (e.clientY - r.top) / sc, hit = -1;
    tk.v.forEach(function (v, i) { if (Math.hypot(mx - v.x, my - v.y) < v.sz * .5) hit = i; });
    if (hit !== -1) tkSelect(hit);
  }
  function tkSelect(i) {
    tk.sel = tk.sel === i ? -1 : i;
    var st = $("df-stage"); if (!st) return;
    var p = tkPair(), c = st.querySelectorAll(".df-call"), tmp = document.createElement("div");
    [0, 1].forEach(function (j) { tmp.innerHTML = tkCallout(p[j], p[1 - j], j); c[j].parentNode.replaceChild(tmp.firstChild, c[j]); });
    tkResize(); if (!tk.raf) tkDraw();
  }
  function tkAction(el) {
    var a = el.getAttribute("data-tk");
    if (a === "fire") { if (!tk.eng) tkEngage(tk.sel !== -1 ? tk.sel : 1 - tk.attacker); if (!tk.raf && tk.live) { if (!tk.playing) { tk.playing = true; var pb = document.querySelector('[data-tk="play"]'); if (pb) { pb.setAttribute("aria-pressed", "true"); pb.innerHTML = playBtn(true); } } tkStart(); } }
    else if (a === "play") { tk.playing = !tk.playing; el.setAttribute("aria-pressed", tk.playing); el.innerHTML = playBtn(tk.playing); if (tk.playing) { tk.nextAuto = tk.t + 1; tkStart(); } else tkHalt(); }
    else if (a === "swap") { tk.swap = !tk.swap; tkReset(); if (tk.sel !== -1) tk.sel = 1 - tk.sel; dfRender(); }
    else if (a === "pair") { tk.pair = el.getAttribute("data-tkp").split(",").map(Number); tk.swap = false; tk.sel = -1; tkReset(); dfRender(); }
  }
  __on("visibilitychange", function () { if (document.hidden) tkHalt(); else if (tk.live && tk.playing) tkStart(); });
  __on("keydown", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-tksel]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tkSelect(+el.getAttribute("data-tksel")); }
  });


  /* ================= Top-down armoured-vehicle view (troop dismount) ================= */
  var APT = {
    en: { apEb: "Top-down view · Mechanised troop dismount", apMode: "Roll-in & 360° dismount", apDeploy: "Replay / Deploy",
      apTroopsL: "Dismount troops", apArmL: "Armament", apArmrL: "Armour", apSpdL: "Speed", apRngL: "Range", apWtL: "Weight", apDrvL: "Drive",
      apTracked: "Tracked", apWheeled: "Wheeled {n}×{n}", apAmphOn: "amphibious", apNone: "No dismounts — {c} crew (fire support)",
      apHint: "Each vehicle rolls in at a pace set by its listed road speed, halts, drops its rear ramp/doors and unloads its exact listed dismount count into a 360° defensive perimeter. Tap Replay / Deploy to run it again.",
      apNote: "Spec-based visual illustration of listed figures — not a real-world combat prediction.",
      apAria: "Animated top-down armoured vehicle comparison: {a} (1) and {b} (2) roll in and dismount troops.",
      apIn: "Rolling in — {a} {na} troops vs {b} {nb} troops", apHalt: "Halt — ramps & rear doors open", apDis: "Troops dismounting — {a} {ca}/{na} · {b} {cb}/{nb}",
      apSet: "360° perimeter set — {a} {na} vs {b} {nb} troops", apSetD: "Perimeter set — {w} puts {d} more troops on the ground ({a} {na} vs {b} {nb})",
      apOut: "{c}/{n} troops out", apDone: "{n} troops deployed", apZero: "0 dismounts · {c} crew",
      eTroops: "+Troops", eArmA: "+Armament", eArm: "+Armour", eAmph: "+Amphibious", apWater: "{n} km/h water", apTr: "{n} troops", apTrN: "{n} troops ({m})" },
    id: { apEb: "Tampilan atas · Pendaratan pasukan ranpur", apMode: "Masuk & turun 360°", apDeploy: "Ulangi / Turunkan",
      apTroopsL: "Pasukan turun", apArmL: "Persenjataan", apArmrL: "Lapis baja", apSpdL: "Kecepatan", apRngL: "Jangkauan", apWtL: "Bobot", apDrvL: "Penggerak",
      apTracked: "Rantai", apWheeled: "Roda {n}×{n}", apAmphOn: "amfibi", apNone: "Tanpa pasukan — {c} awak (bantuan tembakan)",
      apHint: "Setiap kendaraan masuk dengan laju sesuai kecepatan jalan tercatat, berhenti, menurunkan rampa/pintu belakang, lalu menurunkan jumlah pasukan sesuai kapasitas tercatat ke perimeter pertahanan 360°. Ketuk Ulangi / Turunkan untuk memutar lagi.",
      apNote: "Ilustrasi visual berbasis spesifikasi tercatat — bukan prediksi pertempuran nyata.",
      apAria: "Animasi perbandingan kendaraan lapis baja tampak atas: {a} (1) dan {b} (2) masuk dan menurunkan pasukan.",
      apIn: "Bergerak masuk — {a} {na} pasukan vs {b} {nb} pasukan", apHalt: "Berhenti — rampa & pintu belakang dibuka", apDis: "Pasukan turun — {a} {ca}/{na} · {b} {cb}/{nb}",
      apSet: "Perimeter 360° terbentuk — {a} {na} vs {b} {nb} pasukan", apSetD: "Perimeter terbentuk — {w} menurunkan {d} pasukan lebih banyak ({a} {na} vs {b} {nb})",
      apOut: "{c}/{n} pasukan turun", apDone: "{n} pasukan siaga", apZero: "0 pasukan · {c} awak",
      eTroops: "+Pasukan", eArmA: "+Persenjataan", eArm: "+Lapis baja", eAmph: "+Amfibi", apWater: "{n} km/jam di air", apTr: "{n} pasukan", apTrN: "{n} pasukan ({m})" }
  };
  var ART = {
    en: { arEb: "Top-down view · Ballistic range strike", arMode: "Listed max range onto a target base", arFireB: "Fire salvo",
      arCalL: "Calibre", arRngL: "Max range", arRofL: "Rate of fire / salvo", arTypeL: "Type", arMobL: "Mobility",
      tySph: "Self-propelled howitzer", tyMlrs: "Multiple rocket launcher", tyTowed: "Towed howitzer", tyMsl: "Missile launcher",
      arHint: "Range rings, the km scale and where each round lands come from each system's listed maximum range; the target base sits near the longer reach. Rocket launchers ripple-fire salvos, howitzers fire heavy rounds, missile launchers fire from their TEL. Tap Fire salvo to run it again.",
      arNote: "Spec-based visual illustration of listed figures — not a real-world combat prediction.",
      arAria: "Animated top-down artillery range comparison: {a} (1) and {b} (2) fire at a target base {d} km away.",
      arIdle: "Laying on target — base at {d} km · {a} {ra} km vs {b} {rb} km", arFire: "{a} fires — {w}", arFly: "Rounds in flight — {a} {ra} km vs {b} {rb} km",
      arBoth: "Impact — both systems strike the base at {d} km", arShort: "Impact — {a} hits the base at {d} km · {b} max {r} km falls {s} km short",
      wMlrs: "{n}-rocket ripple salvo", wSph: "{n}-round {c} volley", wTowed: "{n}-round {c} volley", wMsl: "{n} × {c}", arBase: "TARGET BASE",
      eRange: "+Range", eCal: "+Calibre", eSalvo: "+Salvo", eSp: "+Self-propelled" },
    id: { arEb: "Tampilan atas · Serangan jarak artileri", arMode: "Jarak maksimum tercatat ke sasaran markas", arFireB: "Tembak salvo",
      arCalL: "Kaliber", arRngL: "Jarak maks.", arRofL: "Laju tembak / salvo", arTypeL: "Jenis", arMobL: "Mobilitas",
      tySph: "Howitzer gerak sendiri", tyMlrs: "Peluncur roket multilaras", tyTowed: "Howitzer tarik", tyMsl: "Peluncur rudal",
      arHint: "Cincin jarak, skala km, dan titik jatuh setiap munisi berasal dari jarak maksimum tercatat tiap sistem; sasaran markas berada dekat jangkauan terjauh. Peluncur roket menembakkan salvo beruntun, howitzer menembakkan peluru berat, peluncur rudal menembak dari TEL. Ketuk Tembak salvo untuk memutar lagi.",
      arNote: "Ilustrasi visual berbasis spesifikasi tercatat — bukan prediksi pertempuran nyata.",
      arAria: "Animasi perbandingan jarak artileri tampak atas: {a} (1) dan {b} (2) menembak sasaran markas sejauh {d} km.",
      arIdle: "Membidik sasaran — markas di {d} km · {a} {ra} km vs {b} {rb} km", arFire: "{a} menembak — {w}", arFly: "Munisi melayang — {a} {ra} km vs {b} {rb} km",
      arBoth: "Hantaman — kedua sistem mengenai markas di {d} km", arShort: "Hantaman — {a} mengenai markas di {d} km · {b} maks. {r} km jatuh {s} km sebelum sasaran",
      wMlrs: "salvo beruntun {n} roket", wSph: "rentetan {n} peluru {c}", wTowed: "rentetan {n} peluru {c}", wMsl: "{n} × {c}", arBase: "MARKAS SASARAN",
      eRange: "+Jarak", eCal: "+Kaliber", eSalvo: "+Salvo", eSp: "+Gerak sendiri" }
  };
  [APT, ART].forEach(function (D) { Object.keys(D).forEach(function (l) { Object.keys(D[l]).forEach(function (k) { if (!T[l][k] || /^(ap|ar|ty|w)/.test(k)) T[l][k] = D[l][k]; }); }); });
  var ASHORT = { "dmv-30": "DMV-30", "p2-tiger": "P2 Tiger", "p2-commando": "P2 Commando", "turangga": "Turangga", "brem": "BREM", "k-61": "K-61/PTS", "btr-80a": "BTR-80A", "bmp-2": "BMP-2", "amx-10p": "AMX-10P", "btr-50": "BTR-50P", "bmp-3f": "BMP-3F", "aav7": "AAV7", "btr-4": "BTR-4M", "marder": "Marder", "anoa": "Anoa", "badak": "Badak", "pandur": "Pandur II", "komodo": "Komodo", "m113": "M113", "stormer": "Stormer", "tarantula": "Tarantula", "vab": "VAB", "v-150": "V-150", "amx-vci": "AMX-VCI", "btr-40": "BTR-40", "wz551": "WZ551", "vbl": "VBL", "commando-scout": "Cmdo Scout", "maung": "Maung", "bushmaster": "Bushmaster", "vamtac": "VAMTAC", "sherpa": "Sherpa", "p6-atav": "P6 ATAV", "ilsv": "ILSV", "buffel": "Büffel", "biber": "Biber", "dachs": "Dachs", "m3-rig": "M3 Rig",
    "lg1": "LG1 Mk II", "m-30": "M-30", "type-90b": "Type 90B", "arjuna": "Arjuna", "caesar": "CAESAR", "astros": "Astros", "m109": "M109A4", "kh-179": "KH-179", "rm-70": "RM-70", "brahmos": "BrahMos", "khan": "Khan", "m101": "M101", "amx-mk61": "AMX Mk 61", "fh-2000": "FH-2000", "m-48": "M-48" };
  var XSPR = {};
  function AP(it) { return (it && it.apc) || {}; }
  function AR(it) { return (it && it.arty) || {}; }
  function isApc(it) { return !!(it && it.apc && it.apc.sprite); }
  function isArty(it) { return !!(it && it.arty && it.arty.sprite); }
  function xsh(it) { return ASHORT[it.id] || it.name; }
  function xRedraw() { if (ap.live && !ap.raf && ap.ctx) { try { apDraw(); } catch (e) {} } if (ar.live && !ar.raf && ar.ctx) { try { arDraw(); } catch (e) {} } }
  function xLoad(f) {
    if (XSPR[f]) return XSPR[f];
    var s = XSPR[f] = { ok: false }, im = new Image(); s.img = im;
    im.onload = function () { var c = mkCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#16120A"; g.fillRect(0, 0, c.width, c.height); s.sh = c; s.ar = im.naturalWidth / im.naturalHeight; s.ok = true; xRedraw(); };
    im.onerror = function () { s.ok = false; };
    im.src = ASSET + "assets/sprites/" + f + ".png?v=20261213g";
    return s;
  }
  function xTerr() { loadTankAssets([]); }
  function xHead(cls, eb, p, mode, pre, pairSel, fireLbl) {
    var sel = state.cmp, pairs = sel.length === 3 ? [[0, 1], [0, 2], [1, 2]] : [];
    return '<section class="df tk ' + cls + '" aria-label="' + esc(t(eb)) + '">' +
      '<div class="df-head"><div class="df-ttl"><span class="df-eb">' + esc(t(eb)) + '</span><strong>' + esc(p[0].name) + ' <i>vs</i> ' + esc(p[1].name) + '</strong><span class="df-mode">' + esc(t(mode)) + '</span></div>' +
      (pairs.length ? '<div class="df-pairs" role="group" aria-label="' + esc(t("dfPairs")) + '">' + pairs.map(function (q) {
        var on = q[0] === pairSel[0] && q[1] === pairSel[1];
        return '<button type="button" data-' + pre + '="pair" data-' + pre + 'p="' + q.join(",") + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + (q[0] + 1) + ' vs ' + (q[1] + 1) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="df-tools"><button type="button" class="df-btn df-fire" data-' + pre + '="fire"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>' + esc(t(fireLbl)) + '</button>' +
      '<button type="button" class="df-btn" data-' + pre + '="play" aria-pressed="' + (pre === "ap" ? ap.playing : ar.playing) + '">' + playBtn(pre === "ap" ? ap.playing : ar.playing) + '</button>' +
      '<button type="button" class="df-btn" data-' + pre + '="swap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v16M3 7l4-4 4 4M17 21V5M13 17l4 4 4-4"/></svg>' + esc(t("dfSwap")) + '</button></div></div>';
  }
  function xCall(it, idx, rows, E2, pre, on, sub) {
    return '<div class="df-call df-c' + (idx + 1) + (on ? " on" : "") + '" data-' + pre + 'sel="' + idx + '" role="button" tabindex="0" aria-pressed="' + on + '">' +
      '<div class="df-call-hd"><span class="df-num" aria-hidden="true">' + (idx + 1) + '</span><div class="df-nm"><strong>' + esc(it.name) + '</strong><span>' + esc(sub) + '</span></div></div>' +
      '<div class="df-st">' + statusBadge(it) + '</div>' +
      '<dl class="df-specs">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="w"' : "") + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join("") + '</dl>' +
      '<div class="df-leads"><span class="df-leads-h">' + esc(t("dfEdge")) + '</span>' + (E2.length ? E2.map(function (l) { return '<span class="df-edge">' + esc(l) + '</span>'; }).join("") : '<span class="df-chip muted">' + esc(t("dfNoLead")) + '</span>') + '</div></div>';
  }
  function xResize(o) {
    var st = $("df-stage"); if (!st || !o.cv) return false;
    var W = st.offsetWidth, H = st.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!W || !H) return false;
    if (o.cv.width !== Math.round(W * dpr) || o.cv.height !== Math.round(H * dpr)) { o.cv.width = Math.round(W * dpr); o.cv.height = Math.round(H * dpr); }
    o.w = W; o.hh = H; o.dpr = dpr;
    var c = st.querySelectorAll(".df-call"), colW = c[0] ? c[0].offsetLeft : W / 2; if (colW < 60) colW = W; o.colW = colW;
    o.cards = [0, 1].map(function (i) { return c[i] ? [c[i].offsetTop, c[i].offsetHeight] : [i ? H * .6 : 0, H * .4]; });
    return true;
  }
  function xLoop(o, step, draw) {
    if (o.raf || !o.live) return; o.last = 0;
    var loop = function (ts) { if (!o.live) { o.raf = 0; return; } var dt = o.last ? Math.min(0.05, (ts - o.last) / 1000) : 0.016; o.last = ts; step(dt); draw(); o.raf = window.requestAnimationFrame(loop); };
    o.raf = window.requestAnimationFrame(loop);
  }
  function xHalt(o) { if (o.raf) window.cancelAnimationFrame(o.raf); o.raf = 0; }
  function xL2W(v, lx, ly) { var k = v.sz / 100, c = Math.cos(v.ang), s = Math.sin(v.ang); return [v.x + (lx * c - ly * s) * k, v.y + (lx * s + ly * c) * k]; }
  function xSprite(x, v, i, sel, f) {
    var S = XSPR[f], k = v.sz / 100;
    if (S && S.ok) {
      var Lh = 100, Lw = Lh * S.ar;
      x.save(); x.translate(v.x + 4, v.y + 5); x.rotate(v.ang); x.scale(k, k); x.globalAlpha = .45; x.filter = "blur(2px)"; x.drawImage(S.sh, -Lw / 2, -50, Lw, Lh); x.filter = "none"; x.globalAlpha = 1; x.restore();
      x.save(); x.translate(v.x, v.y); x.rotate(v.ang); x.scale(k, k); x.shadowColor = hexA(GLOW[i], sel ? .95 : .5); x.shadowBlur = sel ? 16 : 5; x.drawImage(S.img, -Lw / 2, -50, Lw, Lh); x.shadowBlur = 0; x.restore();
    } else { x.save(); x.translate(v.x, v.y); x.rotate(v.ang); x.scale(k, k); x.fillStyle = "#4E5636"; x.fillRect(-14, -46, 28, 92); x.restore(); }
  }
  function xNum(x, px, py, i) {
    x.shadowColor = "rgba(4,14,32,.5)"; x.shadowBlur = 6; x.fillStyle = COL[i]; x.beginPath(); x.arc(px, py, 10, 0, 6.283); x.fill(); x.shadowBlur = 0;
    x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = i ? "#0B1626" : "#fff"; x.font = "800 11px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(i + 1), px, py + .5); x.textBaseline = "alphabetic";
  }
  function xBadge(x, lbl, cx, cy, i, done, maxX) {
    x.font = "800 10.5px Inter,system-ui,sans-serif"; var tw = x.measureText(lbl).width + 16, bx = Math.max(6, Math.min(maxX - tw - 6, cx - tw / 2));
    x.fillStyle = "rgba(11,22,38,.84)"; rrect(x, bx, cy, tw, 18, 9); x.fill(); x.strokeStyle = hexA(COL[i], .9); x.lineWidth = 1; x.stroke();
    x.fillStyle = done ? "#86EFAC" : "#F1F5F9"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(lbl, bx + 8, cy + 9.5); x.textBaseline = "alphabetic";
  }
  function xHud(o, k, txt, a1) { k += lang(); if (k === o.hudKey) return; o.hudKey = k; var h = $("df-hud"); if (h) { h.className = "df-hud" + (a1 ? " hot a" + a1 : ""); h.innerHTML = '<span class="df-blip" aria-hidden="true"></span>' + esc(txt); } }
  function xVignette(x, W, H) { var vg = x.createRadialGradient(W * .35, H / 2, Math.min(W, H) * .35, W * .35, H / 2, Math.max(W, H) * .8); vg.addColorStop(0, "rgba(20,16,8,0)"); vg.addColorStop(1, "rgba(20,16,8,.3)"); x.fillStyle = vg; x.fillRect(0, 0, W, H); }

  // ---------- armoured vehicles ----------
  var ap = { key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, hh: 0, dpr: 1, t: 0, T: 0, last: 0, v: [], parts: [], hudKey: "", live: false, colW: 0 };
  var AROLL = 3.2, AHALT = 0.8;
  function apPair() { var sel = state.cmp.map(byId), p = [sel[ap.pair[0]], sel[ap.pair[1]]]; return ap.swap ? [p[1], p[0]] : p; }
  function apDrv(it) { var k = AP(it); return (k.drive === "tracked" ? t("apTracked") : t("apWheeled", { n: k.wheels || 4 })) + (k.amphib ? " · " + t("apAmphOn") : ""); }
  function apTroopS(it) { var k = AP(it); if (!k.troops) return t("apNone", { c: k.crew || "—" }); return k.troopsNote ? t("apTrN", { n: k.troops, m: tkL(k.troopsNote) }) : t("apTr", { n: k.troops }); }
  function apEdges(a, b) {
    var x = AP(a), y = AP(b), o = [], gt = function (p, q) { return p != null && q != null && p > q * 1.02; };
    if ((x.troops || 0) > (y.troops || 0)) o.push(t("eTroops"));
    if ((x.armour || 0) > (y.armour || 0)) o.push(t("eArm"));
    if ((x.arm || 0) > (y.arm || 0)) o.push(t("eArmA"));
    if (gt(x.kmh, y.kmh)) o.push(t("eSpeed"));
    if (gt(x.rangeKm, y.rangeKm)) o.push(t("eRange"));
    if (x.amphib && !y.amphib) o.push(t("eAmph"));
    return o;
  }
  function apCallout(it, other, idx) {
    var k = AP(it), rows = [[t("apTroopsL"), apTroopS(it), 1], [t("apArmL"), tkL(k.armament), 1], [t("apArmrL"), tkL(k.armourName), 1],
      [t("apSpdL"), k.kmh ? dec(k.kmh) + " " + kmh() + (k.waterKmh ? " · " + t("apWater", { n: dec(k.waterKmh) }) : "") : "—"], [t("apRngL"), k.rangeKm ? nf(k.rangeKm) + " km" : "—"],
      [t("apWtL"), k.weightT ? dec(k.weightT) + " t" : "—"], [t("crew"), String(k.crew || "—")], [t("apDrvL"), apDrv(it)]];
    return xCall(it, idx, rows, apEdges(it, other), "ap", ap.sel === idx, tr(it, "role") || it.cls);
  }
  function apRender(wrap, sel) {
    sel.forEach(function (it) { xLoad("apc-" + AP(it).sprite); }); xTerr();
    var key = state.cmp.join("|");
    if (key !== ap.key) { ap.key = key; ap.pair = [0, 1]; ap.swap = false; ap.sel = -1; ap.playing = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); ap.T = ap.playing ? 0 : 99; }
    var p = apPair(); apStop(); wrap.hidden = false;
    wrap.innerHTML = xHead("ap", "apEb", p, "apMode", "ap", ap.pair, "apDeploy") +
      '<div class="df-stage tk-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(t("apAria", { a: p[0].name, b: p[1].name })) + '"></canvas>' +
      apCallout(p[0], p[1], 0) + '<div class="df-hud" id="df-hud" aria-live="polite"></div>' + apCallout(p[1], p[0], 1) + '</div>' +
      ovFoot("apc", apPair()) + '</section>';
    ap.v = p.map(function (it, i) { return { it: it, k: AP(it), i: i, x: 0, y: 0, ang: Math.PI / 2, sz: 100, trail: [], dist: 0, slots: null }; });
    ap.hudKey = ""; ap.parts = []; ap.v.forEach(function (v) { v.trail = []; });
    ap.cv = $("df-cv"); ap.ctx = ap.cv.getContext("2d"); ap.cv.addEventListener("click", apClick);
    apResize();
    if (window.ResizeObserver) { ap.ro = new ResizeObserver(function () { apResize(); apStep(0); apDraw(); }); ap.ro.observe($("df-stage")); }
    ap.live = true; apStep(0); apDraw(); if (ap.playing) xLoop(ap, apStep, apDraw);
    window.requestAnimationFrame(function () { if (!ap.live) return; apResize(); apStep(0); apDraw(); });
  }
  function apStop() { xHalt(ap); ap.live = false; if (ap.ro) { ap.ro.disconnect(); ap.ro = null; } if (ap.cv) ap.cv.removeEventListener("click", apClick); ap.cv = null; ap.ctx = null; }
  function apResize() {
    if (!xResize(ap)) return;
    var big = Math.max.apply(null, ap.v.map(function (v) { return v.k.lenM || 6; }));
    ap.v.forEach(function (v, i) {
      var cd = ap.cards[i]; v.bx = ap.colW * 0.5; v.by = cd[0] + cd[1] / 2;
      var base = Math.max(70, Math.min(cd[1] * 0.62, ap.colW * 0.62, 190));
      v.sz = base * Math.max(0.55, (v.k.lenM || 6) / big);
      v.ring = Math.max(v.sz * 0.58, Math.min(ap.colW * 0.36, cd[1] * 0.4));
      v.slots = null;
    });
  }
  function apTimes(v) { var n = v.k.troops || 0, d0 = v.i * 0.35, sp = Math.min(1, (v.k.kmh || 60) / 100), roll = AROLL * (1.25 - 0.35 * sp), h = d0 + roll, s0 = h + AHALT, st = n ? Math.min(0.16, 3.0 / n) : 0; return { d0: d0, roll: roll, halt: h, s0: s0, st: st, end: s0 + n * st + 1.9 }; }
  function apSlots(v) {
    var n = v.k.troops || 0, out = [], k = v.sz / 100, R = v.ring, two = 2 * Math.PI * R / Math.max(1, n) < 13;
    for (var j = 0; j < n; j++) { var a = Math.PI / 2 + (j + 0.5) / n * 2 * Math.PI, rr = (two && j % 2 ? R * 0.78 : R) / k; out.push({ lx: Math.cos(a) * rr, ly: Math.sin(a) * rr }); }
    return out;
  }
  function apPose(v, T) {
    var L = apTimes(v), u = (T - L.d0) / L.roll, e = 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 2.4);
    v.x = -v.sz * 0.8 + (v.bx + v.sz * 0.8) * e; v.y = v.by; v.ang = Math.PI / 2; v.moving = u > 0 && u < 1; v.spd = u < 1 ? (1 - e) : 0;
    return L;
  }
  function apStep(dt) {
    if (!ap.colW) return; ap.t += dt; if (ap.playing || !dt) ap.T += dt; var T = ap.T, V = ap.v; if (V.length < 2) return;
    var endAll = 0;
    V.forEach(function (v, i) {
      var px = v.x, L = apPose(v, T); endAll = Math.max(endAll, L.end);
      if (!v.slots) v.slots = apSlots(v);
      v.out = 0; v.done = 0; v.slots.forEach(function (s, j) { var ts = L.s0 + j * L.st; if (T > ts) v.out++; if (T > ts + 1.6) v.done++; });
      if (dt && v.moving) {
        v.dist += Math.abs(v.x - px);
        if (v.dist > 5) { v.dist = 0; var w = v.k.drive === "tracked" ? 30 : 34, a = xL2W(v, -w, 30), b = xL2W(v, w, 30); v.trail.push({ a: a, b: b, t: ap.t, tr: v.k.drive === "tracked" }); if (v.trail.length > 120) v.trail.shift(); }
        if (Math.random() < dt * 22 * (0.3 + v.spd)) { var e2 = xL2W(v, (Math.random() - .5) * 60, 48); if (ap.parts.length < 500) ap.parts.push({ x: e2[0], y: e2[1], vx: -20 - Math.random() * 40, vy: (Math.random() - .5) * 18, life: 0, max: 1.5, size: 3 + Math.random() * 4 }); }
      }
    });
    if (dt) { ap.parts.forEach(function (q) { q.life += dt; q.vx *= 1 - Math.min(.9, 2 * dt); q.vy *= 1 - Math.min(.9, 2 * dt); q.x += q.vx * dt; q.y += q.vy * dt; q.size += dt * 6; }); ap.parts = ap.parts.filter(function (q) { return q.life < q.max; }); }
    if (dt && ap.playing && T > endAll + 4.5) { ap.T = 0; ap.v.forEach(function (v) { v.trail = []; }); }
    apHud(endAll);
  }
  function apHud() {
    var V = ap.v, T = ap.T, n0 = V[0].k.troops || 0, n1 = V[1].k.troops || 0, L0 = apTimes(V[0]), L1 = apTimes(V[1]);
    var w = { a: xsh(V[0].it), b: xsh(V[1].it), na: n0, nb: n1, ca: V[0].out, cb: V[1].out }, k, txt;
    if (T < Math.max(L0.halt, L1.halt)) { k = "in"; txt = t("apIn", w); }
    else if (T < Math.min(L0.s0, L1.s0) + 0.1) { k = "halt"; txt = t("apHalt", w); }
    else if (V[0].done < n0 || V[1].done < n1) { k = "dis" + V[0].out + "_" + V[1].out; txt = t("apDis", w); }
    else if (n0 !== n1) { var wi = n0 > n1 ? 0 : 1; k = "setd"; txt = t("apSetD", { w: xsh(V[wi].it), d: Math.abs(n0 - n1), a: w.a, na: n0, b: w.b, nb: n1 }); }
    else { k = "set"; txt = t("apSet", w); }
    xHud(ap, k, txt, 0);
  }
  function apDraw() {
    var x = ap.ctx; if (!x) return; if (!ap.w || !ap.colW) apResize();
    var W = ap.w, H = ap.hh, T = ap.T, V = ap.v; if (!W || !H || !ap.colW || V.length < 2) return;
    x.setTransform(ap.dpr, 0, 0, ap.dpr, 0, 0); tkTerr(x, W, H, ap.dpr);
    V.forEach(function (v) { v.trail.forEach(function (s) { var a = Math.max(0, 1 - (ap.t - s.t) / 14); if (a <= 0) return; x.fillStyle = "rgba(48,38,22," + (a * .34).toFixed(3) + ")"; var w = s.tr ? v.sz * .09 : v.sz * .06; x.fillRect(s.a[0] - 2, s.a[1] - w / 2, 4, w); x.fillRect(s.b[0] - 2, s.b[1] - w / 2, 4, w); }); });
    V.forEach(function (v) { var L = apTimes(v); if (T < L.halt) return; x.strokeStyle = "rgba(255,255,255,.28)"; x.setLineDash([3, 6]); x.lineWidth = 1; x.beginPath(); x.arc(v.bx, v.by, v.ring, 0, 6.283); x.stroke(); x.setLineDash([]); });
    ap.parts.forEach(function (q) { var a = 1 - q.life / q.max; x.fillStyle = "rgba(196,170,120," + (a * .4).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); });
    V.forEach(function (v, i) { xSprite(x, v, i, ap.sel === i, "apc-" + v.k.sprite); });
    V.forEach(function (v, i) {
      var L = apTimes(v), s = Math.max(2.8, Math.min(4.6, v.sz * 0.042));
      (v.slots || []).forEach(function (sl, j) {
        var u = T - (L.s0 + j * L.st); if (u <= 0) return;
        var d = xL2W(v, (j % 2 ? -8 : 8), 50), o = xL2W(v, (j % 2 ? -14 : 14), 64), e = xL2W(v, sl.lx, sl.ly), px, py, ang;
        if (u < 0.3) { var r = u / 0.3; px = d[0] + (o[0] - d[0]) * r; py = d[1] + (o[1] - d[1]) * r; ang = Math.atan2(o[1] - d[1], o[0] - d[0]); }
        else { var w = ez((u - 0.3) / 1.3); px = o[0] + (e[0] - o[0]) * w; py = o[1] + (e[1] - o[1]) * w; ang = w < 1 ? Math.atan2(e[1] - o[1], e[0] - o[0]) : Math.atan2(e[1] - v.y, e[0] - v.x) + Math.sin(ap.t * .7 + j) * .25; }
        x.fillStyle = hexA(GLOW[i], .45); x.beginPath(); x.arc(px, py, s * 2.1, 0, 6.283); x.fill(); x.strokeStyle = hexA(GLOW[i], .9); x.lineWidth = 1; x.stroke();
        drawSoldier(x, px, py, ang, s, u < 1.6, ap.t * 14 + j);
      });
      xNum(x, Math.max(12, v.x - v.sz * .32), Math.max(12, v.y - v.sz * .42), i);
      if (T > L.halt) { var n = v.k.troops || 0, by = Math.min(ap.hh - 24, v.by + v.ring + 8);
        xBadge(x, n ? (v.done >= n ? t("apDone", { n: n }) : t("apOut", { c: v.out, n: n })) : t("apZero", { c: v.k.crew || "—" }), v.bx, by, i, n && v.done >= n, ap.colW); }
    });
    xVignette(x, W, H);
  }
  function apClick(e) { if (!ap.cv) return; var r = ap.cv.getBoundingClientRect(), sc = r.width / (ap.w || 1), mx = (e.clientX - r.left) / sc, my = (e.clientY - r.top) / sc, hit = -1; ap.v.forEach(function (v, i) { if (Math.hypot(mx - v.x, my - v.y) < v.sz * .5) hit = i; }); if (hit !== -1) apSelect(hit); }
  function apSelect(i) { ap.sel = ap.sel === i ? -1 : i; var st = $("df-stage"); if (!st) return; var p = apPair(), c = st.querySelectorAll(".df-call"), tmp = document.createElement("div"); [0, 1].forEach(function (j) { tmp.innerHTML = apCallout(p[j], p[1 - j], j); c[j].parentNode.replaceChild(tmp.firstChild, c[j]); }); apResize(); if (!ap.raf) apDraw(); }
  function apAction(el) {
    var a = el.getAttribute("data-ap");
    if (a === "fire") { ap.T = 0; ap.v.forEach(function (v) { v.trail = []; }); ap.parts = []; if (!ap.playing) { ap.playing = true; var pb = document.querySelector('[data-ap="play"]'); if (pb) { pb.setAttribute("aria-pressed", "true"); pb.innerHTML = playBtn(true); } } xLoop(ap, apStep, apDraw); }
    else if (a === "play") { ap.playing = !ap.playing; el.setAttribute("aria-pressed", ap.playing); el.innerHTML = playBtn(ap.playing); if (ap.playing) xLoop(ap, apStep, apDraw); else xHalt(ap); }
    else if (a === "swap") { ap.swap = !ap.swap; ap.T = 0; if (ap.sel !== -1) ap.sel = 1 - ap.sel; dfRender(); }
    else if (a === "pair") { ap.pair = el.getAttribute("data-app").split(",").map(Number); ap.swap = false; ap.sel = -1; ap.T = 0; dfRender(); }
  }

  // ---------- artillery ----------
  var ar = { key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, hh: 0, dpr: 1, t: 0, T: 0, last: 0, v: [], parts: [], shots: [], booms: [], hudKey: "", live: false, colW: 0, base: null };
  function arPair() { var sel = state.cmp.map(byId), p = [sel[ar.pair[0]], sel[ar.pair[1]]]; return ar.swap ? [p[1], p[0]] : p; }
  function arType(it) { var y = AR(it).type; return t(y === "mlrs" ? "tyMlrs" : y === "towed" ? "tyTowed" : y === "missile" ? "tyMsl" : "tySph"); }
  function arEdges(a, b) {
    var x = AR(a), y = AR(b), o = [], gt = function (p, q) { return p != null && q != null && p > q * 1.02; };
    if (gt(x.maxRangeKm, y.maxRangeKm)) o.push(t("eRange"));
    if (gt(x.calMm, y.calMm)) o.push(t("eCal"));
    if (gt(x.salvo, y.salvo)) o.push(t("eSalvo"));
    if (x.type !== "towed" && y.type === "towed") o.push(t("eSp"));
    if (x.kmh && y.kmh && gt(x.kmh, y.kmh)) o.push(t("eSpeed"));
    return o;
  }
  function arCallout(it, other, idx) {
    var k = AR(it), rows = [[t("arRngL"), tkL(k.rangeTxt), 1], [t("arCalL"), tkL(k.calibre), 1], [t("arRofL"), tkL(k.rof), 1], [t("arTypeL"), arType(it)], [t("arMobL"), tkL(k.mobility)], [t("crew"), String(k.crew || "—")]];
    return xCall(it, idx, rows, arEdges(it, other), "ar", ar.sel === idx, tr(it, "role") || it.cls);
  }
  function arRender(wrap, sel) {
    sel.forEach(function (it) { xLoad("arty-" + AR(it).sprite); }); xLoad("arty-target-base"); xTerr();
    var key = state.cmp.join("|");
    if (key !== ar.key) { ar.key = key; ar.pair = [0, 1]; ar.swap = false; ar.sel = -1; ar.playing = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); ar.T = ar.playing ? 0 : 99; }
    var p = arPair(); arStop(); wrap.hidden = false;
    var dk = arDist(p);
    wrap.innerHTML = xHead("ar", "arEb", p, "arMode", "ar", ar.pair, "arFireB") +
      '<div class="df-stage tk-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(t("arAria", { a: p[0].name, b: p[1].name, d: nf(dk) })) + '"></canvas>' +
      arCallout(p[0], p[1], 0) + '<div class="df-hud" id="df-hud" aria-live="polite"></div>' + arCallout(p[1], p[0], 1) + '</div>' +
      ovFoot("arty", arPair()) + '</section>';
    ar.v = p.map(function (it, i) { return { it: it, k: AR(it), i: i, x: 0, y: 0, ang: 0, sz: 100, rec: 0 }; });
    ar.hudKey = ""; ar.parts = []; ar.shots = []; ar.booms = []; ar.fired = [false, false];
    ar.cv = $("df-cv"); ar.ctx = ar.cv.getContext("2d"); ar.cv.addEventListener("click", arClick);
    arResize();
    if (window.ResizeObserver) { ar.ro = new ResizeObserver(function () { arResize(); arStep(0); arDraw(); }); ar.ro.observe($("df-stage")); }
    ar.live = true; arStep(0); arDraw(); if (ar.playing) xLoop(ar, arStep, arDraw);
    window.requestAnimationFrame(function () { if (!ar.live) return; arResize(); arStep(0); arDraw(); });
  }
  function arDist(p) { var a = AR(p[0]).maxRangeKm || 1, b = AR(p[1]).maxRangeKm || 1; return Math.round(Math.max(a, b) * 0.9 * 10) / 10; }
  function arStop() { xHalt(ar); ar.live = false; if (ar.ro) { ar.ro.disconnect(); ar.ro = null; } if (ar.cv) ar.cv.removeEventListener("click", arClick); ar.cv = null; ar.ctx = null; }
  function arResize() {
    if (!xResize(ar)) return;
    var cw = ar.colW, H = ar.hh, big = Math.max.apply(null, ar.v.map(function (v) { return v.k.lenM || 8; }));
    var bs = Math.max(56, Math.min(cw * 0.3, H * 0.22, 130));
    ar.base = { x: cw - bs * 0.62, y: H / 2, s: bs };
    ar.v.forEach(function (v, i) {
      var cd = ar.cards[i]; v.x = Math.max(cw * 0.15, 34); v.y = cd[0] + cd[1] * (i ? 0.62 : 0.38);
      v.sz = Math.max(60, Math.min(cd[1] * 0.55, cw * 0.36, 150)) * Math.max(0.6, (v.k.lenM || 8) / big);
      v.ang = Math.atan2(ar.base.x - v.x, -(ar.base.y - v.y));
    });
    ar.dk = arDist(ar.v.map(function (v) { return v.it; }));
  }
  function arPlan(v) { // impact point + timings
    var B = ar.base, dx = B.x - v.x, dy = B.y - v.y, P = Math.hypot(dx, dy), m = v.k.maxRangeKm || 1, reach = Math.min(1, m / ar.dk), hit = m >= ar.dk;
    var ux = dx / P, uy = dy / P, d = hit ? P : P * reach, y = v.k.type, n = y === "mlrs" ? Math.min(v.k.salvo || 12, 16) : y === "missile" ? (v.k.salvo || 1) : Math.min(v.k.salvo || 3, 4);
    var gap = y === "mlrs" ? 0.09 : y === "missile" ? 0.9 : y === "towed" ? 0.85 : 0.6, fly = 1.5 + 2.0 * Math.min(1, m / Math.max(60, ar.dk * 1.1));
    return { ux: ux, uy: uy, P: P, d: d, hit: hit, n: n, gap: gap, fly: fly, t0: 0.6 + v.i * 0.9 };
  }
  function arStep(dt) {
    if (!ar.colW || !ar.base) return; ar.t += dt; if (ar.playing || !dt) ar.T += dt; var T = ar.T, V = ar.v; if (V.length < 2) return;
    var end = 0;
    V.forEach(function (v) {
      var pl = arPlan(v); v.pl = pl; end = Math.max(end, pl.t0 + pl.n * pl.gap + pl.fly + 2.6);
      if (dt) v.rec = Math.max(0, v.rec - dt * 4);
      for (var j = 0; j < pl.n; j++) {
        var tf = pl.t0 + j * pl.gap, key = v.i + "_" + j;
        if (dt && T >= tf && T - dt < tf) {
          var m = xL2W(v, (v.k.type === "mlrs" ? ((j % 4) - 1.5) * 5 : v.k.type === "missile" ? (j % 2 ? 7 : -7) : 0), -46), sp = (Math.random() - .5) * 0.05 * pl.d;
          var ix = v.x + pl.ux * pl.d + (-pl.uy) * sp + (Math.random() - .5) * 10, iy = v.y + pl.uy * pl.d + pl.ux * sp + (Math.random() - .5) * 10;
          ar.shots.push({ x0: m[0], y0: m[1], x1: ix, y1: iy, t0: T, dur: pl.fly * (0.92 + Math.random() * .16), ty: v.k.type, i: v.i, hit: pl.hit, done: false, cal: v.k.calMm || 122 });
          v.rec = v.k.type === "mlrs" || v.k.type === "missile" ? .4 : 1;
          ar.booms.push({ x: m[0], y: m[1], t: T, s: v.k.type === "mlrs" ? .45 : v.k.type === "missile" ? .9 : (v.k.calMm || 105) / 140, flash: 1 });
          var nq = v.k.type === "mlrs" ? 3 : 12;
          for (var q = 0; q < nq; q++) { var an = Math.random() * 6.283, s2 = 30 + Math.random() * 70; arSpawn({ type: "dust", x: m[0], y: m[1], vx: Math.cos(an) * s2, vy: Math.sin(an) * s2, life: 0, max: 1.4, size: 3 + Math.random() * 4 }); }
          if (v.k.type !== "mlrs") arSpawn({ type: "ring", x: v.x, y: v.y, r: 6, vr: 110, life: 0, max: .7, a: .55 });
        }
      }
    });
    if (dt) {
      ar.shots.forEach(function (s) {
        var u = (T - s.t0) / s.dur;
        if (!s.done && u < 1 && (s.ty === "mlrs" || s.ty === "missile") && Math.random() < .8) { var p = arPos(s, u); arSpawn({ type: "trail", x: p[0], y: p[1] - p[2], vx: 0, vy: -4, life: 0, max: s.ty === "missile" ? 1.6 : 1.1, size: s.ty === "missile" ? 3 : 2 }); }
        if (!s.done && u >= 1) { s.done = true; var bb = s.hit ? 1 : .55; ar.booms.push({ x: s.x1, y: s.y1, t: T, s: (s.ty === "missile" ? 1.9 : s.ty === "mlrs" ? .75 : s.cal / 120) * bb });
          arSpawn({ type: "ring", x: s.x1, y: s.y1, r: 4, vr: 90 * bb + 40, life: 0, max: .8, a: .6 });
          for (var q = 0; q < (s.hit ? 7 : 4); q++) arSpawn({ type: s.hit ? "smoke" : "dust", x: s.x1 + (Math.random() - .5) * 10, y: s.y1 + (Math.random() - .5) * 10, vx: (Math.random() - .5) * 16, vy: -6 - Math.random() * 14, life: 0, max: s.hit ? 3.2 : 1.6, size: 4 + Math.random() * 3 });
          for (var q2 = 0; q2 < 8; q2++) { var a2 = Math.random() * 6.283, v2 = 60 + Math.random() * 120; arSpawn({ type: "spark", x: s.x1, y: s.y1, vx: Math.cos(a2) * v2, vy: Math.sin(a2) * v2, life: 0, max: .5 }); } }
      });
      ar.parts.forEach(function (q) { q.life += dt; if (q.type === "ring") q.r += q.vr * dt; else { q.vx *= 1 - Math.min(.9, 1.8 * dt); q.vy *= 1 - Math.min(.9, 1.2 * dt); q.x += q.vx * dt; q.y += q.vy * dt; if (q.type !== "spark") q.size += dt * (q.type === "smoke" ? 7 : 4); } });
      ar.parts = ar.parts.filter(function (q) { return q.life < q.max; });
      ar.shots = ar.shots.filter(function (s) { return T - s.t0 < s.dur + .2; });
      ar.booms = ar.booms.filter(function (b) { return T - b.t < .9; });
      if (ar.playing && T > end + 3) { ar.T = 0; ar.shots = []; }
    }
    arHud();
  }
  function arSpawn(o) { if (ar.parts.length < 700) ar.parts.push(o); }
  function arPos(s, u) { var h = Math.sin(Math.PI * u) * Math.hypot(s.x1 - s.x0, s.y1 - s.y0) * (s.ty === "missile" ? .18 : .32); return [s.x0 + (s.x1 - s.x0) * u, s.y0 + (s.y1 - s.y0) * u, h]; }
  function arHud() {
    var V = ar.v, T = ar.T; if (!V[0].pl) return;
    var w = { a: xsh(V[0].it), b: xsh(V[1].it), ra: nf(V[0].k.maxRangeKm), rb: nf(V[1].k.maxRangeKm), d: dec(ar.dk) }, k, txt, a1 = 0;
    var firing = -1; V.forEach(function (v) { var pl = v.pl; if (T >= pl.t0 && T < pl.t0 + pl.n * pl.gap + .5) firing = v.i; });
    var firstImp = Math.min(V[0].pl.t0 + V[0].pl.fly, V[1].pl.t0 + V[1].pl.fly);
    if (T < V[0].pl.t0) { k = "idle"; txt = t("arIdle", w); }
    else if (firing >= 0 && T < firstImp) { var v = V[firing], y = v.k.type, c = (v.k.calMm || "") + " mm"; a1 = firing + 1; k = "fire" + firing;
      txt = t("arFire", { a: xsh(v.it), w: t(y === "mlrs" ? "wMlrs" : y === "missile" ? "wMsl" : y === "towed" ? "wTowed" : "wSph", { n: v.pl.n, c: y === "missile" ? xsh(v.it) : c }) }); }
    else if (T < firstImp + .2) { k = "fly"; txt = t("arFly", w); }
    else { var sh = V.filter(function (v) { return !v.pl.hit; });
      if (!sh.length) { k = "both"; txt = t("arBoth", w); }
      else { var s = sh[0], o = V[1 - s.i]; k = "short" + s.i; txt = t("arShort", { a: xsh(o.it), b: xsh(s.it), d: dec(ar.dk), r: nf(s.k.maxRangeKm), s: dec(Math.round((ar.dk - s.k.maxRangeKm) * 10) / 10) }); } }
    xHud(ar, k, txt, a1);
  }
  function niceStep(km) { var c = [1, 2, 5, 10, 20, 25, 50, 100]; for (var i = 0; i < c.length; i++) if (km / c[i] <= 5) return c[i]; return 100; }
  function arDraw() {
    var x = ar.ctx; if (!x) return; if (!ar.w || !ar.colW) arResize();
    var W = ar.w, H = ar.hh, T = ar.T, V = ar.v, B = ar.base; if (!W || !H || !ar.colW || V.length < 2 || !B) return;
    x.setTransform(ar.dpr, 0, 0, ar.dpr, 0, 0); tkTerr(x, W, H, ar.dpr);
    // range rings, lanes & km scale
    V.forEach(function (v, i) {
      var pl = v.pl || arPlan(v), pxkm = pl.P / ar.dk, R = (v.k.maxRangeKm || 0) * pxkm, a0 = Math.atan2(pl.uy, pl.ux);
      x.strokeStyle = hexA(GLOW[i], .75); x.lineWidth = 1.6; x.setLineDash([6, 5]); x.beginPath(); x.arc(v.x, v.y, R, a0 - .42, a0 + .42); x.stroke(); x.setLineDash([]);
      var lx = v.x + Math.cos(a0 + (i ? .3 : -.3)) * R, ly = v.y + Math.sin(a0 + (i ? .3 : -.3)) * R;
      x.font = "800 10.5px Inter,system-ui,sans-serif"; var lb = nf(v.k.maxRangeKm) + " km", tw = x.measureText(lb).width + 10;
      var bx = Math.max(4, Math.min(ar.colW - tw - 4, lx - tw / 2)), by = Math.max(4, Math.min(H - 20, ly - 8));
      x.fillStyle = "rgba(11,22,38,.82)"; rrect(x, bx, by, tw, 16, 8); x.fill(); x.strokeStyle = hexA(COL[i], .9); x.lineWidth = 1; x.stroke(); x.fillStyle = "#F1F5F9"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(lb, bx + 5, by + 8.5); x.textBaseline = "alphabetic";
      x.strokeStyle = "rgba(255,255,255,.22)"; x.lineWidth = 1; x.setLineDash([2, 5]); x.beginPath(); x.moveTo(v.x, v.y); x.lineTo(B.x, B.y); x.stroke(); x.setLineDash([]);
    });
    // km scale between launchers and base (mid lane)
    var mx0 = V[0].x, my0 = (V[0].y + V[1].y) / 2, P = Math.hypot(B.x - mx0, B.y - my0), stp = niceStep(ar.dk);
    x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(mx0, my0); x.lineTo(B.x - B.s * .42, my0); x.stroke();
    x.font = "700 9.5px ui-monospace,Menlo,monospace"; x.fillStyle = "rgba(255,255,255,.85)"; x.textAlign = "center";
    for (var km = stp; km < ar.dk; km += stp) { var px = mx0 + (B.x - mx0) * (km / ar.dk); if (px > B.x - B.s * .5) break; x.beginPath(); x.moveTo(px, my0 - 4); x.lineTo(px, my0 + 4); x.stroke(); if ((B.x - mx0) * (stp / ar.dk) > 26) x.fillText(nf(km), px, my0 - 7); }
    // target base
    var S = XSPR["arty-target-base"];
    if (S && S.ok) { var bw = B.s, bh = bw / S.ar; x.save(); x.globalAlpha = .4; x.filter = "blur(2px)"; x.drawImage(S.sh, B.x - bw / 2 + 4, B.y - bh / 2 + 5, bw, bh); x.filter = "none"; x.globalAlpha = 1; x.drawImage(S.img, B.x - bw / 2, B.y - bh / 2, bw, bh); x.restore(); }
    else { x.fillStyle = "#8A7A58"; x.fillRect(B.x - B.s / 2, B.y - B.s / 2, B.s, B.s); }
    x.strokeStyle = "rgba(239,68,68,.8)"; x.lineWidth = 1.2; x.setLineDash([3, 3]); x.beginPath(); x.arc(B.x, B.y, B.s * .62, 0, 6.283); x.stroke(); x.setLineDash([]);
    x.font = "800 9.5px Inter,system-ui,sans-serif"; var bl = t("arBase") + " · " + dec(ar.dk) + " km", bt = x.measureText(bl).width + 10, bxx = Math.max(4, Math.min(ar.colW - bt - 4, B.x - bt / 2)), byy = B.y + B.s * .55;
    x.fillStyle = "rgba(127,29,29,.85)"; rrect(x, bxx, byy, bt, 15, 7); x.fill(); x.fillStyle = "#FEE2E2"; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(bl, bxx + 5, byy + 8); x.textBaseline = "alphabetic";
    ar.parts.forEach(function (q) { if (q.type !== "dust" && q.type !== "ring") return; var a = 1 - q.life / q.max;
      if (q.type === "dust") { x.fillStyle = "rgba(196,170,120," + (a * .4).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
      else { x.strokeStyle = "rgba(255,220,170," + (a * q.a).toFixed(3) + ")"; x.lineWidth = 2 + 3 * a; x.beginPath(); x.arc(q.x, q.y, q.r, 0, 6.283); x.stroke(); } });
    V.forEach(function (v, i) { var o = { x: v.x - Math.sin(v.ang) * v.rec * 4, y: v.y + Math.cos(v.ang) * v.rec * 4, ang: v.ang, sz: v.sz }; xSprite(x, o, i, ar.sel === i, "arty-" + v.k.sprite); xNum(x, Math.max(12, v.x - v.sz * .36), Math.max(12, v.y - v.sz * .36), i); });
    ar.parts.forEach(function (q) { if (q.type === "dust" || q.type === "ring") return; var a = 1 - q.life / q.max;
      if (q.type === "trail") { x.fillStyle = "rgba(235,235,230," + (a * .5).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size + q.life * 4, 0, 6.283); x.fill(); }
      else if (q.type === "smoke") { x.fillStyle = "rgba(48,44,40," + (a * .6).toFixed(3) + ")"; x.beginPath(); x.arc(q.x, q.y, q.size, 0, 6.283); x.fill(); }
      else if (q.type === "spark") { x.fillStyle = "rgba(253,224,71," + a.toFixed(3) + ")"; x.fillRect(q.x - 1.2, q.y - 1.2, 2.4, 2.4); } });
    x.lineCap = "round";
    ar.shots.forEach(function (s) { var u = (T - s.t0) / s.dur; if (u > 1 || u < 0) return; var p = arPos(s, u), q = arPos(s, Math.max(0, u - .06));
      x.fillStyle = "rgba(20,16,8,.35)"; x.beginPath(); x.arc(p[0], p[1], 1.8, 0, 6.283); x.fill();
      var col = s.ty === "mlrs" || s.ty === "missile" ? "#FDBA74" : "#FFEDD5"; x.shadowColor = "#FB923C"; x.shadowBlur = 12; x.strokeStyle = hexA(col, .95); x.lineWidth = s.ty === "missile" ? 3.2 : s.ty === "mlrs" ? 2 : 2.6;
      x.beginPath(); x.moveTo(q[0], q[1] - q[2]); x.lineTo(p[0], p[1] - p[2]); x.stroke(); x.fillStyle = "#FFFBEB"; x.beginPath(); x.arc(p[0], p[1] - p[2], s.ty === "missile" ? 2.6 : 1.8, 0, 6.283); x.fill(); x.shadowBlur = 0; });
    ar.booms.forEach(function (b) { var u = (T - b.t) / .8; if (u > 1 || u < 0) return; var r = 24 * b.s;
      var fg = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * (0.6 + u * .6)); fg.addColorStop(0, "rgba(255,255,235," + (1 - u).toFixed(3) + ")"); fg.addColorStop(.35, "rgba(253,186,116," + ((1 - u) * .9).toFixed(3) + ")"); fg.addColorStop(.7, "rgba(234,88,12," + ((1 - u) * .55).toFixed(3) + ")"); fg.addColorStop(1, "rgba(239,68,68,0)");
      x.fillStyle = fg; x.beginPath(); x.arc(b.x, b.y, r * (0.6 + u * .6), 0, 6.283); x.fill();
      x.strokeStyle = "rgba(254,215,170," + (1 - u).toFixed(3) + ")"; x.lineWidth = 2.5 * (1 - u) + .5; x.beginPath(); x.arc(b.x, b.y, 4 + u * 40 * b.s, 0, 6.283); x.stroke(); });
    xVignette(x, W, H);
  }
  function arClick(e) { if (!ar.cv) return; var r = ar.cv.getBoundingClientRect(), sc = r.width / (ar.w || 1), mx = (e.clientX - r.left) / sc, my = (e.clientY - r.top) / sc, hit = -1; ar.v.forEach(function (v, i) { if (Math.hypot(mx - v.x, my - v.y) < v.sz * .5) hit = i; }); if (hit !== -1) arSelect(hit); }
  function arSelect(i) { ar.sel = ar.sel === i ? -1 : i; var st = $("df-stage"); if (!st) return; var p = arPair(), c = st.querySelectorAll(".df-call"), tmp = document.createElement("div"); [0, 1].forEach(function (j) { tmp.innerHTML = arCallout(p[j], p[1 - j], j); c[j].parentNode.replaceChild(tmp.firstChild, c[j]); }); arResize(); if (!ar.raf) arDraw(); }
  function arAction(el) {
    var a = el.getAttribute("data-ar");
    if (a === "fire") { ar.T = 0; ar.shots = []; if (!ar.playing) { ar.playing = true; var pb = document.querySelector('[data-ar="play"]'); if (pb) { pb.setAttribute("aria-pressed", "true"); pb.innerHTML = playBtn(true); } } xLoop(ar, arStep, arDraw); }
    else if (a === "play") { ar.playing = !ar.playing; el.setAttribute("aria-pressed", ar.playing); el.innerHTML = playBtn(ar.playing); if (ar.playing) xLoop(ar, arStep, arDraw); else xHalt(ar); }
    else if (a === "swap") { ar.swap = !ar.swap; ar.T = 0; ar.shots = []; if (ar.sel !== -1) ar.sel = 1 - ar.sel; dfRender(); }
    else if (a === "pair") { ar.pair = el.getAttribute("data-arp").split(",").map(Number); ar.swap = false; ar.sel = -1; ar.T = 0; ar.shots = []; dfRender(); }
  }
  __on("visibilitychange", function () { if (document.hidden) { xHalt(ap); xHalt(ar); xHalt(xv); } else { if (ap.live && ap.playing) xLoop(ap, apStep, apDraw); if (ar.live && ar.playing) xLoop(ar, arStep, arDraw); if (xv.live && xv.playing) xLoop(xv, xvStep, xvDraw); } });
  __on("keydown", function (e) {
    var el = e.target && e.target.closest && e.target.closest("[data-apsel],[data-arsel],[data-xvsel]");
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); if (el.hasAttribute("data-apsel")) apSelect(+el.getAttribute("data-apsel")); else if (el.hasAttribute("data-xvsel")) xvSelect(+el.getAttribute("data-xvsel")); else arSelect(+el.getAttribute("data-arsel")); }
  });



  // ===== Naval / UAV / Air-defence top-down Compare views (ships & submarines on an ocean backdrop, UAVs, air defence & radars) =====
  var NAVCAT = { submarines: 1, frigates: 1, patrol: 1, amphibious: 1, support: 1 };
  function isShip(it) { return !!(it && NAVCAT[it.category]); }
  function isUav(it) { return !!(it && it.category === "uavs"); }
  function isAd(it) { return !!(it && it.category === "airdef"); }
  function xvKind(sel) {
    if (sel.length < 2) return "";
    if (sel.every(isShip)) return "ship";
    if (sel.every(isUav)) return "uav";
    if (sel.every(isAd)) return "ad";
    return "";
  }
  var XVSPR = {};
  function xvSpriteName(it, kind) {
    var k = kind === "ship" ? it.ship : kind === "uav" ? it.uav : it.airdef;
    return k && k.sprite ? k.sprite : "";
  }
  function xvLoad(f) {
    if (!f || XVSPR[f]) return;
    var s = XVSPR[f] = { ok: false }, im = new Image(); s.img = im;
    im.onload = function () {
      var c = mkCanvas(im.naturalWidth, im.naturalHeight), g = c.getContext("2d"); g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#04101C"; g.fillRect(0, 0, c.width, c.height); s.sh = c;
      s.ar = im.naturalWidth / im.naturalHeight; s.ok = true;
      if (xv.live && !xv.raf) { try { xvDraw(); } catch (e) {} }
    };
    im.onerror = function () { s.ok = false; };
    im.src = ASSET + "assets/sprites/" + f + ".png?v=20261226a";
  }
  function xvSpec(it, key) { var v = it.specs && it.specs[key]; if (v == null) return ""; return typeof v === "string" ? v : (v[lang()] || v.en || ""); }
  function xvSpecEn(it, key) { var v = it.specs && it.specs[key]; if (v == null) return ""; return typeof v === "string" ? v : (v.en || ""); }
  function xvNum(s) {
    if (!s) return null;
    s = String(s).replace(/(\d)[.,](\d{3})\b/g, "$1$2").replace(",", ".");
    var m = s.match(/\d+(?:\.\d+)?/); return m ? parseFloat(m[0]) : null;
  }
  function xvLen(it) { var n = xvNum(xvSpecEn(it, "length")); if (n) return n; var d = xvNum(xvSpecEn(it, "displacement")); if (d) return Math.max(12, Math.pow(d, 1 / 3) * 5.2); return it.category === "patrol" ? 30 : 60; }
  function xvArm(it) { return (xvSpecEn(it, "armament") + " " + (it.role_en || "")).toLowerCase(); }
  function xvWeapons(it) {
    var a = xvArm(it), sub = it.category === "submarines";
    var msl = /missile|exocet|c-705|c-802|atmaca|yakhont|mica|mistral|aspide|sea wolf|rudal/.test(a);
    var torp = /torpedo/.test(a) || sub;
    var gun = !sub && /\d+\s*mm|gun|ciws|meriam/.test(a);
    if (!msl && !gun && !torp && it.category !== "support") gun = true;
    return { msl: msl, torp: torp, gun: gun, sub: sub };
  }
  var XVT = {
    en: { shipEb: "Top-down view · Naval engagement", shipMode: "Spec-driven sea engagement", uavEb: "Top-down view · Drone flight comparison", uavMode: "Endurance, range & payload", adEb: "Top-down view · Air-defence engagement", adMode: "Listed engagement range vs incoming raid",
      engage: "Engage", fly: "Fly sortie", fire: "Engage raid", len: "Length", spd: "Speed", disp: "Displacement", arm: "Armament", rng: "Range", end: "Endurance", pay: "Payload", crew: "Crew", role: "Role",
      eLen: "Longer hull", eSpd: "Faster", eDisp: "Larger displacement", eMsl: "Anti-ship missiles", eTorp: "Torpedoes", eRng: "Longer range", eEnd: "Longer endurance", ePay: "Heavier payload",
      hudShip: "Sea engagement", hudUav: "Sortie", hudAd: "Air defence" },
    id: { shipEb: "Tampilan atas · Pertempuran laut", shipMode: "Pertempuran laut berbasis spesifikasi", uavEb: "Tampilan atas · Perbandingan penerbangan drone", uavMode: "Ketahanan, jangkauan & muatan", adEb: "Tampilan atas · Pertempuran pertahanan udara", adMode: "Jarak tembak tercatat vs serangan udara",
      engage: "Serang", fly: "Terbangkan", fire: "Hadapi serangan", len: "Panjang", spd: "Kecepatan", disp: "Bobot benaman", arm: "Persenjataan", rng: "Jangkauan", end: "Ketahanan", pay: "Muatan", crew: "Awak", role: "Peran",
      eLen: "Lambung lebih panjang", eSpd: "Lebih cepat", eDisp: "Bobot benaman lebih besar", eMsl: "Rudal antikapal", eTorp: "Torpedo", eRng: "Jangkauan lebih jauh", eEnd: "Ketahanan lebih lama", ePay: "Muatan lebih berat",
      hudShip: "Pertempuran laut", hudUav: "Sorti", hudAd: "Hanud" }
  };
  function xvT(k) { return XVT[lang() === "id" ? "id" : "en"][k] || k; }
  var xv = { kind: "", key: "", pair: [0, 1], swap: false, sel: -1, playing: true, raf: 0, ro: null, cv: null, ctx: null, w: 0, hh: 0, dpr: 1, t: 0, T: 0, last: 0, v: [], shots: [], fx: [], live: false, colW: 0, cards: [], hudKey: "" };
  function xvPair() { var sel = state.cmp.map(byId), p = [sel[xv.pair[0]], sel[xv.pair[1]]]; return xv.swap ? [p[1], p[0]] : p; }
  function xvStop() { xHalt(xv); xv.live = false; if (xv.ro) { xv.ro.disconnect(); xv.ro = null; } if (xv.cv) xv.cv.removeEventListener("click", xvClick); xv.cv = null; xv.ctx = null; }
  function xvEdges(kind, a, b) {
    var o = [], gt = function (p, q) { return p != null && q != null && p > q * 1.02; };
    if (kind === "ship") {
      if (gt(xvLen(a), xvLen(b))) o.push(xvT("eLen"));
      if (gt(xvNum(xvSpecEn(a, "speed")), xvNum(xvSpecEn(b, "speed")))) o.push(xvT("eSpd"));
      if (gt(xvNum(xvSpecEn(a, "displacement")), xvNum(xvSpecEn(b, "displacement")))) o.push(xvT("eDisp"));
      var wa = xvWeapons(a), wb = xvWeapons(b);
      if (wa.msl && !wb.msl) o.push(xvT("eMsl"));
      if (wa.torp && !wb.torp) o.push(xvT("eTorp"));
    } else {
      if (gt(xvNum(xvSpecEn(a, "range")), xvNum(xvSpecEn(b, "range")))) o.push(xvT("eRng"));
      if (kind === "uav") {
        var ea = xvHours(a), eb = xvHours(b); if (gt(ea, eb)) o.push(xvT("eEnd"));
        if (gt(xvNum(xvSpecEn(a, "payload")), xvNum(xvSpecEn(b, "payload")))) o.push(xvT("ePay"));
      }
    }
    return o.slice(0, 3);
  }
  function xvHours(it) { var s = xvSpecEn(it, "endurance"); var n = xvNum(s); if (n == null) return null; return /min/i.test(s) ? n / 60 : n; }
  function xvCallout(kind, it, other, idx) {
    var rows = [];
    if (kind === "ship") {
      rows = [[xvT("len"), xvSpec(it, "length") || "—"], [xvT("spd"), xvSpec(it, "speed") || "—"], [xvT("disp"), xvSpec(it, "displacement") || "—"], [xvT("crew"), xvSpec(it, "crew") || "—"], [xvT("arm"), xvSpec(it, "armament") || tr(it, "role") || "—", 1]];
    } else if (kind === "uav") {
      rows = [[xvT("rng"), xvSpec(it, "range") || "—", 1], [xvT("end"), xvSpec(it, "endurance") || "—"], [xvT("spd"), xvSpec(it, "speed") || "—"], [xvT("pay"), xvSpec(it, "payload") || xvSpec(it, "weight") || "—"]];
    } else {
      rows = [[xvT("rng"), xvSpec(it, "range") || "—", 1], [xvT("spd"), xvSpec(it, "speed") || "—", 1], [xvT("role"), tr(it, "role") || it.cls, 1]];
    }
    return xCall(it, idx, rows, xvEdges(kind, it, other), "xv", xv.sel === idx, tr(it, "role") || it.cls);
  }
  function xvRender(wrap, sel, kind) {
    var key = state.cmp.join("|");
    if (key !== xv.key || kind !== xv.kind) { xv.key = key; xv.kind = kind; xv.pair = [0, 1]; xv.swap = false; xv.sel = -1; xv.playing = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); xv.T = xv.playing ? 0 : 6; }
    xvStop();
    var p = xvPair();
    p.forEach(function (it) { xvLoad(xvSpriteName(it, kind)); });
    wrap.hidden = false;
    var pairs = sel.length === 3 ? [[0, 1], [0, 2], [1, 2]] : [];
    var fireLbl = kind === "ship" ? "engage" : kind === "uav" ? "fly" : "fire";
    wrap.innerHTML = '<section class="df tk xv xv-' + kind + '" aria-label="' + esc(xvT(kind + "Eb")) + '">' +
      '<div class="df-head"><div class="df-ttl"><span class="df-eb">' + esc(xvT(kind + "Eb")) + '</span><strong>' + esc(p[0].name) + ' <i>vs</i> ' + esc(p[1].name) + '</strong><span class="df-mode">' + esc(xvT(kind + "Mode")) + '</span></div>' +
      (pairs.length ? '<div class="df-pairs" role="group" aria-label="' + esc(t("dfPairs")) + '">' + pairs.map(function (q) {
        var on = q[0] === xv.pair[0] && q[1] === xv.pair[1];
        return '<button type="button" data-xv="pair" data-xvp="' + q.join(",") + '" class="' + (on ? "on" : "") + '" aria-pressed="' + on + '">' + (q[0] + 1) + ' vs ' + (q[1] + 1) + '</button>';
      }).join("") + '</div>' : "") +
      '<div class="df-tools"><button type="button" class="df-btn df-fire" data-xv="fire"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>' + esc(xvT(fireLbl)) + '</button>' +
      '<button type="button" class="df-btn" data-xv="play" aria-pressed="' + xv.playing + '">' + playBtn(xv.playing) + '</button>' +
      '<button type="button" class="df-btn" data-xv="swap"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v16M3 7l4-4 4 4M17 21V5M13 17l4 4 4-4"/></svg>' + esc(t("dfSwap")) + '</button></div></div>' +
      '<div class="df-stage tk-stage" id="df-stage"><canvas id="df-cv" role="img" aria-label="' + esc(p[0].name + " vs " + p[1].name) + '"></canvas>' +
      xvCallout(kind, p[0], p[1], 0) + '<div class="df-hud" id="df-hud" aria-live="polite"></div>' + xvCallout(kind, p[1], p[0], 1) + '</div>' +
      ovFoot(kind, p) + '</section>';
    xv.v = p.map(function (it, i) { return { it: it, i: i, x: 0, y: 0, ang: 0, sz: 100, len: xvLen(it), w: kind === "ship" ? xvWeapons(it) : null, kn: xvNum(xvSpecEn(it, "speed")) }; });
    xv.shots = []; xv.fx = []; xv.fired = {}; xv.hudKey = "";
    xv.cv = $("df-cv"); xv.ctx = xv.cv.getContext("2d"); xv.cv.addEventListener("click", xvClick);
    xvResize();
    if (window.ResizeObserver) { xv.ro = new ResizeObserver(function () { xvResize(); xvDraw(); }); xv.ro.observe($("df-stage")); }
    xv.live = true; xvDraw(); if (xv.playing) xLoop(xv, xvStep, xvDraw);
    window.requestAnimationFrame(function () { if (!xv.live) return; xvResize(); xvDraw(); });
  }
  function xvResize() {
    if (!xResize(xv)) return;
    var cw = xv.colW, big = Math.max.apply(null, xv.v.map(function (v) { return v.len || 60; }));
    xv.v.forEach(function (v, i) {
      var cd = xv.cards[i] || [i ? xv.hh * .6 : 0, xv.hh * .4];
      v.x = cw * (i ? 0.66 : 0.34); v.y = cd[0] + cd[1] * 0.5;
      var base = Math.max(70, Math.min(cd[1] * 0.86, cw * 0.62, 230));
      var rel = xv.kind === "ship" ? Math.max(0.42, Math.sqrt((v.len || 60) / big)) : 1;
      v.sz = base * rel;
      // bow-up sprites: upper ship points down toward the other, lower ship points up
      v.ang = i ? 0 : Math.PI;
      if (xv.kind !== "ship") { v.ang = i ? -0.35 : Math.PI + 0.35; v.x = cw * (i ? 0.68 : 0.32); }
    });
  }
  function xvStep(dt) {
    xv.t += dt; if (xv.playing) xv.T += dt;
    var T = xv.T, cyc = 9;
    if (T > cyc) { xv.T = T - cyc; xv.shots = []; xv.fx = []; xv.fired = {}; T = xv.T; }
    if (xv.v.length < 2) return;
    xv.v.forEach(function (v) {
      var w = v.w || { msl: xv.kind === "ad", torp: false, gun: xv.kind === "ad" };
      var other = xv.v[1 - v.i];
      var plan = [];
      if (xv.kind === "uav") plan = [["scan", 1.0 + v.i * 0.6]];
      else {
        if (w.gun) plan.push(["gun", 1.2 + v.i * 0.5], ["gun", 2.0 + v.i * 0.5]);
        if (w.msl) plan.push(["msl", 2.8 + v.i * 0.7]);
        if (w.torp) plan.push(["torp", 4.2 + v.i * 0.6]);
        if (!plan.length) plan.push(["scan", 1.5]);
      }
      plan.forEach(function (ev, j) {
        var key = v.i + "_" + j;
        if (T >= ev[1] && !xv.fired[key]) {
          xv.fired[key] = true;
          if (ev[0] === "scan") return;
          var dx = other.x - v.x, dy = other.y - v.y, d = Math.hypot(dx, dy) || 1;
          xv.shots.push({ type: ev[0], i: v.i, x0: v.x + dx / d * v.sz * 0.3, y0: v.y + dy / d * v.sz * 0.3, x1: other.x, y1: other.y, t0: T, dur: ev[0] === "gun" ? 0.55 : ev[0] === "torp" ? 2.4 : 1.5, side: j % 2 ? 1 : -1 });
          if (ev[0] === "gun") xv.fx.push({ type: "flash", x: v.x + dx / d * v.sz * 0.42, y: v.y + dy / d * v.sz * 0.42, t0: T });
        }
      });
    });
    xv.shots.forEach(function (s) {
      var u = (T - s.t0) / s.dur;
      if (u >= 1 && !s.hit) { s.hit = true; xv.fx.push({ type: s.type === "torp" ? "splash" : "boom", x: s.x1 + (Math.random() - .5) * 14, y: s.y1 + (Math.random() - .5) * 18, t0: T }); }
    });
  }
  function xvOcean(x, W, H) {
    var g = x.createLinearGradient(0, 0, W, H);
    if (xv.kind === "ship") { g.addColorStop(0, "#062A4A"); g.addColorStop(.55, "#0B4A78"); g.addColorStop(1, "#0E5E8C"); }
    else if (xv.kind === "uav") { g.addColorStop(0, "#6E8A5A"); g.addColorStop(1, "#4E6A42"); }
    else { g.addColorStop(0, "#5E6248"); g.addColorStop(1, "#3E4432"); }
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var tt = xv.t;
    if (xv.kind === "ship") {
      x.lineWidth = 1;
      for (var r = 0; r < 14; r++) {
        x.strokeStyle = "rgba(190,225,255," + (0.05 + (r % 3) * 0.025) + ")";
        x.beginPath();
        var y0 = (r + 0.5) * H / 14;
        for (var px = 0; px <= W; px += 8) { var yy = y0 + Math.sin(px * 0.025 + tt * 0.8 + r) * 3 + Math.sin(px * 0.06 - tt * 0.5 + r * 2) * 1.5; if (px === 0) x.moveTo(px, yy); else x.lineTo(px, yy); }
        x.stroke();
      }
    } else {
      x.fillStyle = "rgba(255,255,255,0.035)";
      for (var k = 0; k < 60; k++) { var gx = ((k * 97) % 100) / 100 * W, gy = ((k * 53) % 100) / 100 * H; x.fillRect(gx, gy, 3, 3); }
    }
  }
  function xvFallback(x, v) {
    if (xv.kind === "ship") {
      var L = 100, W = v.w && v.w.sub ? 15 : 22;
      x.fillStyle = v.w && v.w.sub ? "#3E4650" : "#8C949B";
      x.beginPath(); x.moveTo(0, -L / 2); x.quadraticCurveTo(W / 2, -L / 4, W / 2, L * 0.05); x.lineTo(W / 2.3, L / 2); x.lineTo(-W / 2.3, L / 2); x.lineTo(-W / 2, L * 0.05); x.quadraticCurveTo(-W / 2, -L / 4, 0, -L / 2); x.fill();
      x.fillStyle = "rgba(20,28,36,.55)"; x.fillRect(-W * 0.22, -L * 0.08, W * 0.44, L * 0.22);
      return;
    }
    if (xv.kind === "uav") {
      x.fillStyle = "#C9CCBE"; x.strokeStyle = "#3A4030"; x.lineWidth = 1.2;
      x.beginPath(); x.moveTo(0, -34); x.quadraticCurveTo(6, -20, 5, 10); x.lineTo(3, 30); x.lineTo(-3, 30); x.lineTo(-5, 10); x.quadraticCurveTo(-6, -20, 0, -34); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(-46, 4); x.lineTo(46, 4); x.lineTo(44, -4); x.lineTo(-44, -4); x.closePath(); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(-14, 30); x.lineTo(14, 30); x.lineTo(12, 24); x.lineTo(-12, 24); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = "#2B3140"; x.beginPath(); x.ellipse(0, -22, 3, 6, 0, 0, Math.PI * 2); x.fill();
      return;
    }
    // air defence: launcher / gun on a base
    x.fillStyle = "#5C6244"; x.fillRect(-22, -6, 44, 40);
    x.fillStyle = "#474C34"; x.fillRect(-26, 26, 8, 12); x.fillRect(18, 26, 8, 12);
    x.fillStyle = "#7A8060"; x.fillRect(-16, -12, 32, 22);
    x.fillStyle = "#2E3226";
    var guns = /gun|meriam|mm/.test(xvArm(v.it)) && !/missile|sam|manpads/.test((v.it.role_en || "").toLowerCase());
    if (guns) { x.fillRect(-3, -46, 6, 40); }
    else { for (var q = 0; q < 4; q++) { x.save(); x.translate(-12 + q * 8, -8); x.fillRect(-2.5, -40, 5, 40); x.restore(); } }
    x.fillStyle = "#9AA080"; x.beginPath(); x.arc(0, 8, 7, 0, Math.PI * 2); x.fill();
  }
  function xvDrawUnit(x, v) {
    var f = xvSpriteName(v.it, xv.kind), S = f && XVSPR[f], k = v.sz / 100;
    var bob = xv.kind === "ship" ? Math.sin(xv.t * 1.3 + v.i * 2) * 1.5 : 0;
    // wake (ships) behind the stern
    if (xv.kind === "ship") {
      x.save(); x.translate(v.x, v.y + bob); x.rotate(v.ang);
      var stern = v.sz * 0.5;
      for (var q = 0; q < 7; q++) {
        var yy = stern + q * v.sz * 0.07 + ((xv.t * 18) % (v.sz * 0.07));
        var spread = 3 + q * 2.2;
        x.fillStyle = "rgba(225,240,255," + (0.28 - q * 0.035).toFixed(3) + ")";
        x.beginPath(); x.ellipse(-spread, yy, 2.2 + q * 0.6, 4 + q, 0, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.ellipse(spread, yy, 2.2 + q * 0.6, 4 + q, 0, 0, Math.PI * 2); x.fill();
      }
      x.fillStyle = "rgba(230,245,255,0.18)"; x.beginPath(); x.ellipse(0, stern * 0.9, v.sz * 0.06, v.sz * 0.22, 0, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    // radar sweep
    var sweep = (xv.t * 1.4 + v.i * 1.7) % (Math.PI * 2);
    var R = v.sz * (xv.kind === "ad" ? 1.05 : 0.85);
    x.save(); x.translate(v.x, v.y); x.rotate(sweep);
    var rg = x.createRadialGradient(0, 0, 2, 0, 0, R);
    rg.addColorStop(0, hexA(GLOW[v.i], .28)); rg.addColorStop(1, hexA(GLOW[v.i], 0));
    x.fillStyle = rg; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, -0.55, 0); x.closePath(); x.fill();
    x.strokeStyle = hexA(GLOW[v.i], .18); x.lineWidth = 1; x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.stroke();
    x.restore();
    x.save(); x.translate(v.x, v.y + bob); x.rotate(v.ang); x.scale(k, k);
    if (S && S.ok) {
      var Lh = 100, Lw = Lh * S.ar;
      x.save(); x.translate(4, 5); x.globalAlpha = .4; x.filter = "blur(2px)"; x.drawImage(S.sh, -Lw / 2, -50, Lw, Lh); x.filter = "none"; x.restore();
      x.shadowColor = hexA(GLOW[v.i], xv.sel === v.i ? .95 : .45); x.shadowBlur = xv.sel === v.i ? 16 : 5;
      x.drawImage(S.img, -Lw / 2, -50, Lw, Lh); x.shadowBlur = 0;
    } else xvFallback(x, v);
    x.restore();
    xNum(x, v.x - v.sz * 0.28, v.y - v.sz * 0.42, v.i);
  }
  function xvBez(s, u) {
    var mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2, dx = s.x1 - s.x0, dy = s.y1 - s.y0, d = Math.hypot(dx, dy) || 1;
    var bend = s.type === "msl" ? d * 0.28 * s.side : s.type === "torp" ? d * 0.08 * s.side : 0;
    var cx = mx - dy / d * bend, cy = my + dx / d * bend, a = 1 - u;
    return [a * a * s.x0 + 2 * a * u * cx + u * u * s.x1, a * a * s.y0 + 2 * a * u * cy + u * u * s.y1];
  }
  function xvDraw() {
    var x = xv.ctx; if (!x || !xv.cv) return;
    if (!xv.w) xvResize();
    var W = xv.w, H = xv.hh; if (!W || !H) return;
    x.setTransform(xv.dpr, 0, 0, xv.dpr, 0, 0);
    xvOcean(x, W, H);
    var T = xv.T;
    xv.v.forEach(function (v) { xvDrawUnit(x, v); });
    xv.shots.forEach(function (s) {
      var u = (T - s.t0) / s.dur; if (u < 0 || u > 1.15) return; u = Math.min(1, u);
      var col = GLOW[s.i];
      if (s.type === "gun") {
        var p = [s.x0 + (s.x1 - s.x0) * u, s.y0 + (s.y1 - s.y0) * u], p2 = [s.x0 + (s.x1 - s.x0) * Math.max(0, u - 0.12), s.y0 + (s.y1 - s.y0) * Math.max(0, u - 0.12)];
        x.strokeStyle = "#FFE7A3"; x.lineWidth = 2; x.beginPath(); x.moveTo(p2[0], p2[1]); x.lineTo(p[0], p[1]); x.stroke();
      } else {
        x.lineWidth = s.type === "torp" ? 1.5 : 2; x.strokeStyle = s.type === "torp" ? "rgba(210,240,255,.55)" : hexA(col, .7);
        if (s.type === "torp") x.setLineDash([3, 4]);
        x.beginPath();
        for (var q = 0; q <= 16; q++) { var pp = xvBez(s, u * q / 16); if (q === 0) x.moveTo(pp[0], pp[1]); else x.lineTo(pp[0], pp[1]); }
        x.stroke(); x.setLineDash([]);
        var h = xvBez(s, u);
        x.fillStyle = s.type === "torp" ? "#D7F1FF" : "#FFF4D6"; x.beginPath(); x.arc(h[0], h[1], s.type === "torp" ? 2.2 : 3, 0, Math.PI * 2); x.fill();
        if (s.type === "msl") { x.fillStyle = "rgba(255,170,60,.8)"; x.beginPath(); x.arc(h[0], h[1], 5, 0, Math.PI * 2); x.globalAlpha = .35; x.fill(); x.globalAlpha = 1; }
      }
    });
    xv.fx.forEach(function (f) {
      var a = (T - f.t0); if (a < 0 || a > 0.9) return;
      var u = a / 0.9;
      if (f.type === "flash") { x.fillStyle = "rgba(255,220,120," + (1 - u) + ")"; x.beginPath(); x.arc(f.x, f.y, 4 + u * 6, 0, Math.PI * 2); x.fill(); }
      else { x.strokeStyle = f.type === "splash" ? "rgba(220,245,255," + (1 - u) + ")" : "rgba(255,170,70," + (1 - u) + ")"; x.lineWidth = 2; x.beginPath(); x.arc(f.x, f.y, 4 + u * 18, 0, Math.PI * 2); x.stroke();
        if (f.type === "boom") { x.fillStyle = "rgba(255,120,40," + (0.6 * (1 - u)) + ")"; x.beginPath(); x.arc(f.x, f.y, 3 + u * 9, 0, Math.PI * 2); x.fill(); } }
    });
    var hud = $("df-hud");
    if (hud && xv.v.length === 2) {
      var txt = xvT(xv.kind === "ship" ? "hudShip" : xv.kind === "uav" ? "hudUav" : "hudAd") + " · " + xshSafe(xv.v[0].it) + " vs " + xshSafe(xv.v[1].it);
      if (hud.textContent !== txt) hud.textContent = txt;
    }
  }
  function xshSafe(it) { return (typeof ASHORT !== "undefined" && ASHORT[it.id]) || it.name; }
  function xvClick(e) {
    var r = xv.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, best = -1;
    xv.v.forEach(function (v, i) { if (Math.hypot(px - v.x, py - v.y) < v.sz * 0.55) best = i; });
    if (best >= 0) xvSelect(best);
  }
  function xvSelect(i) { xv.sel = xv.sel === i ? -1 : i; var wrap = $("df-wrap"); if (wrap) xvRender(wrap, state.cmp.map(byId), xv.kind); }
  function xvAction(el) {
    var a = el.getAttribute("data-xv");
    if (a === "fire") { xv.T = 0; xv.shots = []; xv.fx = []; xv.fired = {}; if (!xv.playing) { xv.playing = true; xLoop(xv, xvStep, xvDraw); } }
    else if (a === "play") { xv.playing = !xv.playing; el.setAttribute("aria-pressed", xv.playing); el.innerHTML = playBtn(xv.playing); if (xv.playing) xLoop(xv, xvStep, xvDraw); else xHalt(xv); }
    else if (a === "swap") { xv.swap = !xv.swap; xv.T = 0; xv.shots = []; xv.fired = {}; if (xv.sel !== -1) xv.sel = 1 - xv.sel; dfRender(); }
    else if (a === "pair") { xv.pair = el.getAttribute("data-xvp").split(",").map(Number); xv.swap = false; xv.sel = -1; xv.T = 0; dfRender(); }
  }
  function ovShip(a, b) {
    var id = ovID(), na = ovShort(a), nb = ovShort(b), s = [];
    var la = xvNum(xvSpecEn(a, "length")), lb = xvNum(xvSpecEn(b, "length"));
    if (la && lb) {
      if (Math.abs(la - lb) < 0.5) s.push(id ? na + " dan " + nb + " sama-sama sepanjang sekitar " + ovNum(la) + " m." : na + " and " + nb + " are both about " + ovNum(la) + " m long.");
      else { var L = la > lb ? a : b, S2 = la > lb ? b : a; s.push(id ? ovShort(L) + " lebih panjang " + ovNum(Math.abs(la - lb)) + " m daripada " + ovShort(S2) + " (" + ovNum(Math.max(la, lb)) + " m vs " + ovNum(Math.min(la, lb)) + " m)." : ovShort(L) + " is " + ovNum(Math.abs(la - lb)) + " m longer than " + ovShort(S2) + " (" + ovNum(Math.max(la, lb)) + " m vs " + ovNum(Math.min(la, lb)) + " m)."); }
    }
    var sa = xvNum(xvSpecEn(a, "speed")), sb = xvNum(xvSpecEn(b, "speed"));
    if (sa && sb) s.push(sa === sb ? (id ? "Keduanya tercatat " + ovNum(sa) + " knot." : "Both are listed at " + ovNum(sa) + " knots.") : (id ? ovShort(sa > sb ? a : b) + " lebih cepat (" + ovNum(Math.max(sa, sb)) + " vs " + ovNum(Math.min(sa, sb)) + " knot)." : ovShort(sa > sb ? a : b) + " is faster (" + ovNum(Math.max(sa, sb)) + " vs " + ovNum(Math.min(sa, sb)) + " knots)."));
    var da = xvNum(xvSpecEn(a, "displacement")), db = xvNum(xvSpecEn(b, "displacement"));
    if (da && db && da !== db) s.push(id ? ovShort(da > db ? a : b) + " berbobot benaman lebih besar (" + ovNum(Math.max(da, db)) + " t vs " + ovNum(Math.min(da, db)) + " t)." : ovShort(da > db ? a : b) + " has the larger displacement (" + ovNum(Math.max(da, db)) + " t vs " + ovNum(Math.min(da, db)) + " t).");
    var aa = xvSpec(a, "armament"), ab = xvSpec(b, "armament");
    if (aa || ab) s.push(id ? "Persenjataan: " + na + " — " + (aa || "tidak dirinci") + "; " + nb + " — " + (ab || "tidak dirinci") + "." : "Armament: " + na + " — " + (aa || "not detailed") + "; " + nb + " — " + (ab || "not detailed") + ".");
    if (!s.length) s.push(id ? na + " dan " + nb + " dibandingkan berdasarkan peran dan data publik yang tersedia." : na + " and " + nb + " are compared on role and the public data available.");
    return s;
  }
  function ovUavAd(a, b, kind) {
    var id = ovID(), na = ovShort(a), nb = ovShort(b), s = [];
    var ra = xvSpec(a, "range"), rb = xvSpec(b, "range");
    var va = xvNum(xvSpecEn(a, "range")), vb = xvNum(xvSpecEn(b, "range"));
    if (va && vb && va !== vb) s.push(id ? ovShort(va > vb ? a : b) + " punya jangkauan tercatat lebih jauh (" + ovNum(Math.max(va, vb)) + " vs " + ovNum(Math.min(va, vb)) + " km)." : ovShort(va > vb ? a : b) + " has the longer listed range (" + ovNum(Math.max(va, vb)) + " vs " + ovNum(Math.min(va, vb)) + " km).");
    else if (ra || rb) s.push(id ? "Jangkauan: " + na + " — " + (ra || "tidak dirinci") + "; " + nb + " — " + (rb || "tidak dirinci") + "." : "Range: " + na + " — " + (ra || "not detailed") + "; " + nb + " — " + (rb || "not detailed") + ".");
    if (kind === "uav") {
      var ea = xvSpec(a, "endurance"), eb = xvSpec(b, "endurance");
      if (ea || eb) s.push(id ? "Ketahanan terbang: " + na + " — " + (ea || "tidak dirinci") + "; " + nb + " — " + (eb || "tidak dirinci") + "." : "Endurance: " + na + " — " + (ea || "not detailed") + "; " + nb + " — " + (eb || "not detailed") + ".");
    } else {
      s.push(id ? na + " berperan sebagai " + ovLc(tr(a, "role") || a.cls) + ", sedangkan " + nb + " sebagai " + ovLc(tr(b, "role") || b.cls) + "." : na + " is a " + ovLc(tr(a, "role") || a.cls) + ", while " + nb + " is a " + ovLc(tr(b, "role") || b.cls) + ".");
    }
    return s;
  }

  // Click delegation for the engine's own controls (Engage / Pause / Swap / Next spec / pair switcher / callouts)
  function handleClick(target) {
    var el;
    if (!target || !target.closest) return false;
    if ((el = target.closest("[data-df]"))) { dfAction(el); return true; }
    if ((el = target.closest("[data-hf]"))) { hfAction(el); return true; }
    if ((el = target.closest("[data-tk]"))) { tkAction(el); return true; }
    if ((el = target.closest("[data-ap]"))) { apAction(el); return true; }
    if ((el = target.closest("[data-ar]"))) { arAction(el); return true; }
    if ((el = target.closest("[data-xv]"))) { xvAction(el); return true; }
    if ((el = target.closest("[data-xvsel]"))) { xvSelect(+el.getAttribute("data-xvsel")); return true; }
    if ((el = target.closest("[data-apsel]"))) { apSelect(+el.getAttribute("data-apsel")); return true; }
    if ((el = target.closest("[data-arsel]"))) { arSelect(+el.getAttribute("data-arsel")); return true; }
    if ((el = target.closest("[data-tksel]"))) { tkSelect(+el.getAttribute("data-tksel")); return true; }
    if ((el = target.closest("[data-hfsel]"))) { hfSelect(+el.getAttribute("data-hfsel")); return true; }
    if ((el = target.closest("[data-dfsel]"))) { dfSelect(+el.getAttribute("data-dfsel")); return true; }
    return false;
  }

  return {
    render: dfRender,
    stop: dfStop,
    handleClick: handleClick,
    dispose: function () {
      try { dfStop(); } catch (e) {}
      __listeners.forEach(function (l) { document.removeEventListener(l[0], l[1], l[2]); });
      __listeners = [];
    }
  };
}
