// TEMPORÄR: gibt Eurostat-Codes im Log aus (Fehlersuche), wird wieder entfernt
const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";
async function dim(ds, q) {
  try {
    const res = await fetch(`${BASE}${ds}?format=JSON&lang=DE&${q}`); const t = await res.text();
    if (!res.ok) { console.error(`DIAG ${ds}: HTTP ${res.status} ${t.slice(0,200)}`); return; }
    const js = JSON.parse(t);
    for (const d of js.id) { const c = js.dimension[d].category, l = c.label || {}; console.error(`DIAG ${ds} ${d}: ` + Object.keys(c.index).map(k => k + (l[k] ? "=" + l[k].slice(0, 45) : "")).join("; ")); }
    return js;
  } catch (e) { console.error(`DIAG ${ds}: ${e.message}`); }
}
(async () => {
  await dim("prc_ppp_ind_1", "geo=AT&na_item=PLI_EU27_2020&sinceTimePeriod=2023");
  await dim("prc_hicp_minr", "geo=AT&unit=RCH_A&sinceTimePeriod=2026-01");
  const js = await dim("prc_ppp_ind_1", "geo=AT&geo=MT&na_item=PLI_EU27_2020&ppp_cat=A010101&sinceTimePeriod=2023");
  if (js) console.error("DIAG wert " + JSON.stringify(js.value).slice(0, 300) + " status " + JSON.stringify(js.status || {}).slice(0, 100));
})();
