// Einmalige Analyse: Hauptstadtregion gegen Landesschnitt (Arbeitslosenquote, Armutsgefährdung)
const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const CAP = { AT13:"Wien", BE10:"Brüssel", DE30:"Berlin", FR10:"Île-de-France", ES30:"Madrid", ITI4:"Lazio (Rom)", PT17:"Lissabon", NL32:"Noord-Holland (Amsterdam)", DK01:"Hovedstaden (Kopenhagen)", SE11:"Stockholm", FI1B:"Helsinki-Uusimaa", CZ01:"Prag", SK01:"Bratislava", HU11:"Budapest", PL91:"Warschau", RO32:"Bukarest-Ilfov", BG41:"Sofia (Yugozapaden)", EL30:"Attika (Athen)", HR05:"Zagreb", LT01:"Vilnius", IE06:"Eastern & Midland (Dublin)" };
async function hol(ds, q) {
  const r = await fetch(BASE + ds + "?format=JSON&lang=EN&" + q);
  if (!r.ok) throw new Error(ds + " HTTP " + r.status + " " + (await r.text()).slice(0, 200));
  const js = await r.json(), ids = js.id, size = js.size;
  const dim = {}; ids.forEach((d, k) => { const c = js.dimension[d].category; dim[d] = { k, idx: c.index, n: size[k] }; });
  console.log(ds, "Dimensionen:", ids.map((d, k) => d + "=" + size[k]).join(", "));
  const out = {}; // geo -> {jahr: wert}
  const geoK = dim.geo.k, timeK = dim.time.k;
  const mult = size.map((_, k) => size.slice(k + 1).reduce((a, b) => a * b, 1));
  for (const [pos, v] of Object.entries(js.value)) {
    let p = +pos, idx = ids.map((_, k) => Math.floor(p / mult[k]) % size[k]);
    if (idx.some((x, k) => k !== geoK && k !== timeK && x !== 0)) { console.log("WARNUNG: Dimension nicht gefiltert"); }
    const g = Object.keys(dim.geo.idx).find(x => dim.geo.idx[x] === idx[geoK]), t = Object.keys(dim.time.idx).find(x => dim.time.idx[x] === idx[timeK]);
    (out[g] ||= {})[t] = v;
  }
  return out;
}
function tabelle(titel, d, jahre) {
  console.log("\n=== " + titel + " ===");
  const rows = [];
  for (const [code, name] of Object.entries(CAP)) {
    const land = code.slice(0, 2) === "EL" ? "EL" : code.slice(0, 2);
    const y = jahre.find(j => d[code]?.[j] != null && d[land]?.[j] != null);
    if (!y) { rows.push([name, code, "keine Daten"]); continue; }
    const a = d[code][y], b = d[land][y];
    rows.push([name, code, y, a, b, +(a - b).toFixed(1)]);
  }
  rows.sort((x, y) => (y[5] ?? -99) - (x[5] ?? -99));
  rows.forEach(r => console.log(r.join(" | ")));
  console.log("(Name | Code | Jahr | Hauptstadtregion | Land | Differenz in Prozentpunkten)");
}
(async () => {
  try { tabelle("Arbeitslosenquote %", await hol("lfst_r_lfu3rt", "sex=T&age=Y15-74&isced11=TOTAL&unit=PC&lastTimePeriod=4"), ["2025", "2024", "2023"]); } catch (e) { console.log("FEHLER Arbeitslosigkeit: " + e.message); }
  try { tabelle("Armut oder soziale Ausgrenzung %", await hol("ilc_peps11n", "unit=PC&lastTimePeriod=4"), ["2025", "2024", "2023"]); } catch (e) { console.log("FEHLER Armut: " + e.message); }
})();
