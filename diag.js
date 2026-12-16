// TEMPORÄR: gibt Eurostat-Codes im Log aus (Fehlersuche), wird wieder entfernt
const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
async function holen(ds, q) {
  try {
    const res = await fetch(`${BASE}${ds}?format=JSON&lang=DE&${q}`); const t = await res.text();
    if (!res.ok) { console.error(`DIAG ${ds}: HTTP ${res.status} ${t.slice(0,250)}`); return null; }
    return JSON.parse(t);
  } catch (e) { console.error(`DIAG ${ds}: ${e.message}`); return null; }
}
async function wko() {
  try { const res = await fetch("https://www.wko.at/statistik/indizes/PreiKoOester.pdf"); console.error("DIAG wko HTTP " + res.status);
    if (!res.ok) return; require("fs").writeFileSync("/tmp/wko.pdf", Buffer.from(await res.arrayBuffer()));
    const out = require("child_process").execSync("pdftotext -layout /tmp/wko.pdf - | head -60").toString(); out.split("\n").forEach(l => console.error("DIAG wkotext " + l));
  } catch (e) { console.error("DIAG wko: " + e.message); }
}
(async () => {
  await wko(); return;
  let js = await holen("prc_ppp_ind_1", "geo=AT&sinceTimePeriod=2024");
  if (js) for (const d of js.id) { const c = js.dimension[d].category, l = c.label || {}; console.error(`DIAG ppp1 ${d}: ` + Object.keys(c.index).map(k => k + "=" + (l[k] || "").slice(0, 40)).join("; ")); }
  js = await holen("prc_hicp_minr", "geo=AT&unit=RCH_A&sinceTimePeriod=2026-10");
  if (js) { const c = js.dimension.coicop18.category, l = c.label || {}; console.error("DIAG hicp top: " + Object.keys(c.index).filter(k => /^CP\d\d$|^TOTAL$|^CP04\d$|^CP041|^CP045|^CP07\d$|^CP11\d$/.test(k)).map(k => k + "=" + l[k]).join("; ")); }
  // Probe: Preisniveau-Index Dimensionen testen
  for (const q of ["geo=AT&sinceTimePeriod=2024&lastTimePeriod=1", "geo=AT&geo=MT&lastTimePeriod=1&na_item=PLI_EU27_2020", "geo=AT&geo=MT&lastTimePeriod=1&na_item=PLI_EU27_2020&ppp_cat18=A0101"]) {
    const j = await holen("prc_ppp_ind_1", q); if (j) console.error("DIAG probe " + q + " -> dims " + j.id.join(",") + " size " + j.size.join("x") + " values " + Object.keys(j.value || {}).length);
  }
})();
