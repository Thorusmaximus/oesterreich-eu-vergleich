// Einmalige Diagnose: Dimensionen von Datensätzen ("ds") oder Werte mit Filter ("ds|k=v&k=v")
const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const DS = (process.env.DS || "").split(",").filter(Boolean);
(async () => {
  for (const item of DS) {
    const [ds, filter] = item.split("|");
    try {
      if (!filter) {
        const res = await fetch(`${BASE}${ds}?format=JSON&lang=EN&geo=AT&sinceTimePeriod=2019`); const txt = await res.text();
        if (!res.ok) { console.log(`## ${ds}: HTTP ${res.status} ${txt.slice(0, 160)}`); continue; }
        const js = JSON.parse(txt); console.log(`## ${ds}: ${js.label}`);
        for (const d of js.id) { const c = js.dimension[d].category; const k = Object.keys(c.index); console.log(`   ${d}: ${k.slice(0, 40).map(x => x + (c.label && c.label[x] ? "=" + String(c.label[x]).slice(0, 45) : "")).join(" | ")}`); }
      } else {
        const res = await fetch(`${BASE}${ds}?format=JSON&lang=EN&${filter}&sinceTimePeriod=2019`); const txt = await res.text();
        if (!res.ok) { console.log(`## ${item}: HTTP ${res.status} ${txt.slice(0, 200)}`); continue; }
        const js = JSON.parse(txt); const geoI = js.dimension.geo.category.index, timeI = js.dimension.time.category.index;
        const gi = Object.keys(geoI), ti = Object.keys(timeI), nT = ti.length;
        const dimsOther = js.id.filter(d => d !== "geo" && d !== "time" && js.size[js.id.indexOf(d)] > 1);
        const val = (g, t) => { let idx = 0; for (let k = 0; k < js.id.length; k++) { const d = js.id[k]; const p = d === "geo" ? geoI[g] : d === "time" ? timeI[t] : 0; idx = idx * js.size[k] + p; } return js.value[idx]; };
        const out = [];
        for (const t of ti) { const vals = gi.map(g => [g, val(g, t)]).filter(x => x[1] != null); const at = vals.find(x => x[0] === "AT"); out.push(`${t}: n=${vals.length} AT=${at ? at[1] : "-"} min=${vals.length ? Math.min(...vals.map(x => x[1])) : "-"} max=${vals.length ? Math.max(...vals.map(x => x[1])) : "-"}`); }
        console.log(`## ${item}${dimsOther.length ? "  (MEHRDEUTIG: " + dimsOther.join(",") + ")" : ""}\n   ${out.join("\n   ")}`);
      }
    } catch (e) { console.log(`## ${item}: ${e.message}`); }
  }
})();
