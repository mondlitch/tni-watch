// Equipment page UI strings (EN | ID), category list, spec order and light-touch
// Indonesian translation of unit words inside spec values. Ported verbatim from equipment.js.
/* eslint-disable */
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

export { T, ALLCATS, SPEC_ORDER, VAL_ID };
