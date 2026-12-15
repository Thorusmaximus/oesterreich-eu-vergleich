const fs = require("fs");
const B = JSON.parse(fs.readFileSync("docs/beschluesse.js", "utf8").replace(/^window\.BESCHLUESSE=/, "").replace(/;\s*$/, ""));
const L = B.liste.filter(b => b.d >= "2025-03-03");
(async () => {
  let ohneU = 0; const res = [];
  for (const b of L) {
    const m = (b.u || "").match(/gegenstand\/([A-Z]+)\/([A-Z]+)\/(\d+)/);
    if (!m) { ohneU++; continue; }
    try {
      const r = await fetch("https://www.parlament.gv.at/Filter/api/filter/data/142?js=eval&showAll=true&export=true", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ BEZUG_GP_CODE: [m[1]], BEZUG_ITYP: [m[2]], BEZUG_INR: [+m[3]] }) });
      const j = await r.json(); res.push({ id: b.id, art: b.art, t: b.t.slice(0, 70), n: j.count, d: b.d });
    } catch (e) { res.push({ id: b.id, t: b.t.slice(0, 70), n: "FEHLER " + e.message }); }
    await new Promise(r => setTimeout(r, 150));
  }
  console.log("Einträge", L.length, "ohne URL", ohneU, "abgefragt", res.length);
  const cnt = res.filter(x => typeof x.n === "number"); console.log("mit Zahl", cnt.length, "davon >0:", cnt.filter(x => x.n > 0).length, "Fehler", res.length - cnt.length);
  cnt.sort((a, b) => b.n - a.n); console.log("TOP15"); cnt.slice(0, 15).forEach(x => console.log(x.n, x.art, x.id, x.d, x.t));
  const bin = {}; cnt.forEach(x => { const k = x.n === 0 ? "0" : x.n < 10 ? "1-9" : x.n < 50 ? "10-49" : x.n < 200 ? "50-199" : "200+"; bin[k] = (bin[k] || 0) + 1; }); console.log("Verteilung", JSON.stringify(bin));
  console.log("nach Art >0:", JSON.stringify(["RV", "A", "BUA", "BRA"].map(a => [a, cnt.filter(x => x.art === a && x.n > 0).length + "/" + cnt.filter(x => x.art === a).length])));
})();
