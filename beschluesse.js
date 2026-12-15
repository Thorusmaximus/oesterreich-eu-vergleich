// Liest die amtliche Liste "Gesetzesbeschlüsse NR XXVIII. GP, Abstimmungsverhalten der Klubs" (parlament.gv.at)
// und schreibt docs/beschluesse.js. Keine Auswahl, keine Wertung: alle Gesetzesbeschlüsse, wie veröffentlicht.
// Aufruf: node beschluesse.js [pfad/zur/av.xml]   (ohne Argument: lädt die PDF und wandelt sie mit pdftotext um)
const fs = require("fs"), cp = require("child_process");
const URL_PDF = "https://www.parlament.gv.at/dokument/unterlagen/Gesetzesbeschluesse-NR-Abstimmungsverhalten-XXVIII.GP.pdf";
const KLUB = { F: "FPÖ", V: "ÖVP", S: "SPÖ", N: "NEOS", G: "Grüne" };
function laden() {
  if (process.argv[2]) return fs.readFileSync(process.argv[2], "utf8");
  cp.execSync(`curl -sfL -o /tmp/av.pdf "${URL_PDF}" && pdftotext -bbox-layout /tmp/av.pdf /tmp/av.xml`);
  return fs.readFileSync("/tmp/av.xml", "utf8");
}
const dec = s => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
function parse(xml) {
  const seiten = xml.split("<page ").slice(1);
  const rx = /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g;
  const stand = (xml.replace(/<[^>]+>/g, " ").match(/Stand:\s+(\d\d\.\d\d\.\d{4})/) || [])[1] || null;
  let spalten = null; const out = [];
  seiten.forEach((pg, pi) => {
    const W = []; let m; rx.lastIndex = 0;
    while ((m = rx.exec(pg))) W.push({ x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], t: dec(m[5]) });
    W.forEach(w => { w.xc = (w.x0 + w.x1) / 2; w.yc = (w.y0 + w.y1) / 2; });
    // Kopf (nur Seite 1): Spalten aus gestapelten Buchstaben
    if (pi === 0) {
      const kopf = W.filter(w => /^[VSNFG]$/.test(w.t) && w.x0 > 560 && w.y0 < 270);
      const cols = [];
      kopf.forEach(w => { let c = cols.find(c => Math.abs(c.xc - w.xc) < 4); if (!c) { c = { xc: w.xc, l: [] }; cols.push(c); } c.l.push(w); });
      cols.sort((a, b) => a.xc - b.xc);
      cols.forEach(c => { c.l.sort((a, b) => a.y0 - b.y0); c.set = c.l.map(w => w.t).join(""); });
      const ein = W.find(w => w.t === "einstimmig"), nam = W.find(w => w.t === "Abstimmung" && w.x0 > 780), tlw = W.find(w => w.t === "Zustimmung" && w.x0 > 780);
      if (!ein || !nam || !tlw || cols.length < 10) throw new Error("Kopfzeile nicht erkannt");
      spalten = { ein: ein.xc, nam: nam.xc, tlw: tlw.xc, cols };
    }
    if (!spalten) throw new Error("keine Spalten");
    const daten = W.filter(w => /^\d\d\.\d\d\.\d{4}$/.test(w.t) && w.x0 > 500 && w.x0 < 540).sort((a, b) => a.yc - b.yc);
    // Titelblöcke: Wörter links der Identifikation, nach Zeilen gruppiert
    const idX = Math.min(...daten.map(d => d.x0)) - 0; // Datum-Spalte beginnt hier
    const links = W.filter(w => w.x1 < 450.5 && w.y0 > (pi === 0 ? 270 : 15) && w.y0 < 545);
    // Zeilen (gleiche y) bilden
    const zeilen = [];
    links.sort((a, b) => a.yc - b.yc || a.x0 - b.x0).forEach(w => { const z = zeilen[zeilen.length - 1]; if (z && Math.abs(z.yc - w.yc) < 3) z.w.push(w); else zeilen.push({ yc: w.yc, w: [w] }); });
    zeilen.forEach(z => { z.w.sort((a, b) => a.x0 - b.x0); z.t = z.w.map(w => w.t).join(" "); });
    // Zeilen den Datumszeilen zuordnen: Das Datum steht senkrecht in der Mitte seiner Zeile. Die Titelzeilen werden
    // in genau so viele zusammenhängende Gruppen geteilt wie Daten, so dass jede Gruppe möglichst mittig zu ihrem Datum liegt (DP).
    const n = zeilen.length, k = daten.length;
    if (n < k) throw new Error("Seite " + (pi + 1) + ": weniger Titelzeilen als Daten");
    const mid = (i, j) => (zeilen[i].yc + zeilen[j - 1].yc) / 2;
    const INF = 1e18, dp = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(INF)), vor = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(-1));
    dp[0][0] = 0;
    for (let r = 1; r <= k; r++) for (let j = r; j <= n; j++) for (let i = r - 1; i < j; i++) {
      if (dp[r - 1][i] >= INF) continue;
      const c = dp[r - 1][i] + Math.abs(mid(i, j) - daten[r - 1].yc);
      if (c < dp[r][j]) { dp[r][j] = c; vor[r][j] = i; }
    }
    const blk = []; { let j = n; for (let r = k; r >= 1; r--) { const i = vor[r][j]; const l = zeilen.slice(i, j); blk.unshift({ l, y0: l[0].yc, y1: l[l.length - 1].yc, t: l.map(z => z.t).join(" ").replace(/\s+/g, " ").replace(/- (?=[a-zäöüß])/g, "-") }); j = i; } }
    daten.forEach((d, i) => {
      const b = blk[i];
      if (d.yc < b.y0 - 8 || d.yc > b.y1 + 8) throw new Error("Seite " + (pi + 1) + " Zeile " + (i + 1) + ": Datum und Titel passen nicht");
      const nah = W.filter(w => Math.abs(w.yc - d.yc) < 5);
      const id = nah.filter(w => w.x0 >= 450.5 && w.x1 <= d.x0 - 0.5 && !/^(A|RV|BUA|VBUA|UA|ANTR|BA|E|BR|AUA|IA|SV)$/.test(w.t)).sort((a, b) => a.x0 - b.x0).map(w => w.t).join(" ");
      const art = (nah.filter(w => w.x0 >= 450.5 && w.x1 <= d.x0 + 1 && /^[A-Z]{1,5}$/.test(w.t) && w.t !== "d.B.").sort((a, b) => a.x0 - b.x0).pop() || {}).t || "";
      const xs = nah.filter(w => w.t.toLowerCase() === "x" && w.x0 > d.x1);
      let ein = false, nam = false, tlw = false; const dafuer = new Set();
      xs.forEach(w => {
        const c = [{ k: "ein", xc: spalten.ein }, { k: "nam", xc: spalten.nam }, { k: "tlw", xc: spalten.tlw }].concat(spalten.cols.map(c => ({ k: "c", set: c.set, xc: c.xc })))
          .sort((a, b) => Math.abs(a.xc - w.xc) - Math.abs(b.xc - w.xc))[0];
        if (c.k === "ein") ein = true; else if (c.k === "nam") nam = true; else if (c.k === "tlw") tlw = true; else c.set.split("").forEach(l => dafuer.add(l));
      });
      const datum = d.t.split(".").reverse().join("-");
      out.push({ d: datum, t: b.t, id: id.replace(/\s+/g, " "), art, ein, nam, tlw, p: ein ? Object.keys(KLUB).map(k => KLUB[k]) : Object.keys(KLUB).filter(k => dafuer.has(k)).map(k => KLUB[k]), n: !ein && dafuer.size === 0 });
    });
  });
  return { stand, liste: out };
}
function link(b) {
  let m;
  if ((m = b.id.match(/^(\d+)\/A$/))) return "https://www.parlament.gv.at/gegenstand/XXVIII/A/" + m[1];
  if (b.art === "RV" && (m = b.id.match(/^(\d+) d\.B\.$/))) return "https://www.parlament.gv.at/gegenstand/XXVIII/I/" + m[1];
  return null;
}
// Anzahl der Stellungnahmen zu einem Gesetzesvorhaben laut Parlament (Begutachtungsverfahren, Ausschussbegutachtung); Abfrage über die offene Filter-Schnittstelle des Parlaments
async function stellungnahmen(u) {
  const m = (u || "").match(/gegenstand\/([A-Z]+)\/([A-Z]+)\/(\d+)/); if (!m) return null;
  const r = await fetch("https://www.parlament.gv.at/Filter/api/filter/data/142?js=eval&showAll=true&export=true", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ BEZUG_GP_CODE: [m[1]], BEZUG_ITYP: [m[2]], BEZUG_INR: [+m[3]] }) });
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json(); return Number.isInteger(j.count) ? j.count : null;
}
if (require.main === module) (async () => {
  try {
    const r = parse(laden());
    if (r.liste.length < 100) throw new Error("zu wenige Einträge: " + r.liste.length);
    r.liste.forEach(b => { b.u = link(b); });
    let alt = {}; try { const o = JSON.parse(fs.readFileSync(__dirname + "/docs/beschluesse.js", "utf8").replace(/^window\.BESCHLUESSE=/, "").replace(/;\s*$/, "")); o.liste.forEach(b => { if (b.sn != null) alt[b.id + "|" + b.d] = b.sn; }); } catch (e) { /* erster Lauf */ }
    let ok = 0, fehl = 0;
    for (const b of r.liste) {
      if (!b.u) continue;
      try { const n = await stellungnahmen(b.u); if (n != null) { b.sn = n; ok++; } } catch (e) { fehl++; if (alt[b.id + "|" + b.d] != null) b.sn = alt[b.id + "|" + b.d]; }
      await new Promise(res => setTimeout(res, 120));
    }
    const aus = { stand: r.stand, quelle: URL_PDF, liste: r.liste };
    fs.writeFileSync(__dirname + "/docs/beschluesse.js", "window.BESCHLUESSE=" + JSON.stringify(aus) + ";\n");
    console.log("Beschlüsse:", r.liste.length, "Stand", r.stand, "| Stellungnahmen abgefragt:", ok, "Fehler:", fehl);
  } catch (e) { console.error("Beschlüsse nicht aktualisiert:", e.message); process.exitCode = 0; }
})();
module.exports = { parse };
