const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
async function dims(ds, q) {
  const r = await fetch(BASE + ds + "?format=JSON&lang=EN&" + q);
  if (!r.ok) { console.log(ds, "HTTP", r.status, (await r.text()).slice(0, 200)); return; }
  const js = await r.json();
  console.log("\n" + ds + " " + q);
  js.id.forEach((d, k) => { const c = js.dimension[d].category; const lab = c.label || {}; console.log("  " + d + " (" + js.size[k] + "): " + Object.keys(c.index).slice(0, 12).map(x => x + "=" + (lab[x] || "")).join("; ")); });
  console.log("  Werte:", Object.keys(js.value || {}).length);
}
(async () => {
  for (const ds of ["nama_10r_3empers", "nama_10r_2emhrw", "nama_10r_2empers", "nama_10r_2gvagr"]) await dims(ds, "geo=AT13&lastTimePeriod=2");
})();
