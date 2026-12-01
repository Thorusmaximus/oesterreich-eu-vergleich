// Einmalige Diagnose: zeigt Dimensionen und letzte Jahre von Kandidaten-Datensätzen
const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
const DS = (process.env.DS || "").split(",").filter(Boolean);
(async () => {
  for (const ds of DS) {
    for (const geo of ["AT"]) {
      try {
        const res = await fetch(`${BASE}${ds}?format=JSON&lang=EN&geo=${geo}&sinceTimePeriod=2019`);
        const txt = await res.text();
        if (!res.ok) { console.log(`## ${ds}: HTTP ${res.status} ${txt.slice(0, 160)}`); continue; }
        const js = JSON.parse(txt);
        console.log(`## ${ds}: ${js.label}`);
        for (const d of js.id) { const c = js.dimension[d].category; const k = Object.keys(c.index); console.log(`   ${d}: ${k.slice(0, d === "na_item" || d === "indic_is" ? 400 : 30).map(x => x + (c.label && c.label[x] ? "=" + (d === "na_item" ? "" : String(c.label[x]).slice(0, 40)) : "")).join(" | ")}`); }
      } catch (e) { console.log(`## ${ds}: ${e.message}`); }
    }
  }
})();
