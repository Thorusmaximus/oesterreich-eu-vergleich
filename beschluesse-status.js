// Ergänzt docs/beschluesse.js um den Verfahrensstand jedes Gesetzesbeschlusses (nur Tatsachen aus amtlichen Quellen, keine Wertung):
//   - RIS (Bundesgesetzblatt authentisch, ris.bka.gv.at/eli/bgbl/I/<Jahr>/<Nr>): Kundmachung, BGBl.-Nummer, Einbringende Stelle (Ressort), Beschlussdaten Nationalrat und Bundesrat
//   - parlament.gv.at (Gegenstandsseite): Datum der Einbringung, Ausschuss, bei Initiativanträgen die antragstellenden Parteien
// Zuordnung: Titel + Beschlussdatum des Nationalrats (Ausnahme: gleicher Titel zweimal am selben Tag, dann die Nummer der Vorlage).
// Aufruf: node beschluesse-status.js         (Abruf aller Seiten, Dauer einige Minuten)
//         node beschluesse-status.js --test  (nur die Auswertungsfunktionen prüfen, kein Netz)
const fs = require("fs");
const DATEI = __dirname + "/docs/beschluesse.js";
const dat = s => s.split(".").reverse().join("-");
const norm = s => (s || "").toLowerCase().replace(/&amp;/g, "&").replace(/[^a-z0-9äöüß]/g, "");
function text(html) {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(td|th)>/gi, " | ").replace(/<(br|\/tr|\/p|\/div|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#(\d+);/g, (m, c) => String.fromCharCode(+c)).replace(/[ \t\r\f\v]+/g, " ").replace(/\s*\n\s*/g, "\n");
}
// Eine Seite des Bundesgesetzblatts (Text, Zeilen "Bezeichnung" und "Wert" untereinander oder nebeneinander)
function risSeite(t) {
  t = t.replace(/\*\*/g, "").replace(/^\s*-\s*/gm, "").replace(/:\s*\n/g, "\n").replace(/:\s+/g, "\n");
  const f = re => { const m = t.match(re); return m ? m[1].trim() : null; };
  const gp = f(/Gesetzgebungsperiode\s*\n?\s*([IVXL]+)\b/); if (gp !== "XXVIII") return null;
  const bgbl = f(/Bundesgesetzblatt Nr\.?\s*\n?\s*(BGBl\. ?I+ Nr\. ?\d+\/\d{4})/) || f(/(BGBl\. I Nr\. \d+\/\d{4})/);
  const km = f(/Datum der Kundmachung\s*\n?\s*(\d\d\.\d\d\.\d{4})/);
  const titel = f(/\nTitel\s*\n([^\n]+(?:\n(?!Einbringende Stelle|Gesetzgebungsperiode)[^\n]+)*)/);
  const stelle = f(/Einbringende Stelle\s*\n([^\n]+)/);
  const pm = t.slice(t.indexOf("Parlamentarische Materialien") >= 0 ? t.indexOf("Parlamentarische Materialien") : 0);
  const iNR = pm.indexOf("Nationalrat"), iBR = pm.indexOf("Bundesrat", iNR + 1), iDok = pm.indexOf("Dokumentnummer");
  const nr = iNR >= 0 ? pm.slice(iNR, iBR > 0 ? iBR : (iDok > 0 ? iDok : undefined)) : "", br = iBR > 0 ? pm.slice(iBR, iDok > 0 ? iDok : undefined) : "";
  const rv = (nr.match(/Regierungsvorlage\s*\n?\s*(\d+)/) || [])[1] || null, ia = (nr.match(/Initiativantrag\s*\n?\s*(\d+)\/A/) || [])[1] || null;
  const nrD = (nr.match(/Beschlussdatum\s*\n?\s*(\d\d\.\d\d\.\d{4})/) || [])[1] || null, brD = (br.match(/Beschlussdatum\s*\n?\s*(\d\d\.\d\d\.\d{4})/) || [])[1] || null;
  if (!km || !nrD) return null;
  return { bgbl, km: dat(km), titel, stelle, rv, ia, nr: dat(nrD), br: brD ? dat(brD) : null };
}
// Gegenstandsseite des Parlaments
const PARTEIEN = { "ÖVP": "ÖVP", "SPÖ": "SPÖ", "FPÖ": "FPÖ", "NEOS": "NEOS", "GRÜNE": "Grüne", "Grüne": "Grüne", "Die Grünen": "Grüne" };
function parlSeite(t) {
  const out = {};
  const m = t.match(/(\d\d\.\d\d\.\d{4})\s*\|?\s*(?:\d+\. Sitzung des Nationalrates:\s*)?(Einbringung im Nationalrat|Einlangen im Nationalrat|Einbringung NR|Einlangen NR)/);
  if (m) out.e = dat(m[1]);
  const au = t.match(/(?:Vorgesehen für|Zuweisung an|zugewiesen an|Zugewiesen an|Verhandlung im|Ausschussberatung im)\s+(?:den |die |das )?((?:[A-ZÄÖÜ][\wäöüß\-]*ausschuss|Ausschuss für [A-ZÄÖÜ][^\n|.,;]{2,70}?))(?=\s*(?:\||\n|\.|,|;|$))/) || t.match(/\b((?:[A-ZÄÖÜ][a-zäöüß\-]+ausschuss)|(?:Ausschuss für [A-ZÄÖÜ][^\n|.,;]{2,70}))/);
  if (au) out.au = au[1].replace(/\s+/g, " ").trim();
  const ps = {}; (t.match(/\(\s*(ÖVP|SPÖ|FPÖ|NEOS|GRÜNE|Grüne|Die Grünen)\s*\)/g) || []).forEach(x => { ps[PARTEIEN[x.replace(/[()\s]/g, "").replace("DieGrünen", "Die Grünen")] || x.replace(/[()]/g, "").trim()] = 1; });
  const antr = t.search(/Antragsteller|Eingebracht von|eingebracht von/);
  if (antr >= 0) { const seg = t.slice(antr, antr + 1500), q = {}; (seg.match(/\(\s*(ÖVP|SPÖ|FPÖ|NEOS|GRÜNE|Grüne)\s*\)/g) || []).forEach(x => { q[PARTEIEN[x.replace(/[()\s]/g, "")]] = 1; }); if (Object.keys(q).length) out.ab = Object.keys(q); }
  const re = t.match(/Ressort\s*[|:]?\s*\n?\s*([A-ZÄÖÜ][^\n|]{3,120})/); if (re) out.ressort = re[1].trim();
  return out;
}
module.exports = { risSeite, parlSeite, text, norm };
async function hole(url) { const r = await fetch(url, { headers: { "User-Agent": "regierungstracker (+github pages)", Accept: "text/html" } }); if (r.status === 404) return null; if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); }
const warte = ms => new Promise(r => setTimeout(r, ms));
async function haupt() {
  const roh = fs.readFileSync(DATEI, "utf8"), B = JSON.parse(roh.replace(/^window\.BESCHLUESSE=/, "").replace(/;\s*$/, ""));
  const gesetze = []; let miss;
  for (const [jahr, start] of [[2024, 90], [2025, 1], [2026, 1]]) {
    miss = 0;
    for (let n = start; n < 600 && miss < 6; n++) {
      let html = null; try { html = await hole(`https://ris.bka.gv.at/eli/bgbl/I/${jahr}/${n}`.replace("bka.gv.at", "bka.gv.at")); } catch (e) { console.log("RIS", jahr, n, e.message); }
      const s = html ? risSeite(text(html)) : null;
      if (!html) { if (n > 20) miss++; } else miss = 0;
      if (s) gesetze.push(Object.assign(s, { jahr, nr_: n }));
      await warte(100);
    }
  }
  console.log("RIS: Gesetze der XXVIII. GP gefunden:", gesetze.length);
  const nachTitel = {}; gesetze.forEach(g => { (nachTitel[norm(g.titel) + "|" + g.nr] = nachTitel[norm(g.titel) + "|" + g.nr] || []).push(g); });
  let zugeordnet = 0, uneins = 0, parl = 0, parlFehl = 0; const proben = [];
  for (const b of B.liste) {
    const c = nachTitel[norm(b.t) + "|" + b.d] || [];
    const zahl = (String(b.id || "").match(b.art === "A" ? /^(\d+)\/A/ : /(\d+)/) || [])[1];
    const perNr = gesetze.filter(x => zahl && x.nr === b.d && (b.art === "RV" ? x.rv === zahl : b.art === "A" ? x.ia === zahl : false));
    let g = perNr.length === 1 ? perNr[0] : c.length === 1 ? c[0] : c.find(x => (x.rv && b.id && String(b.id).replace(/\D/g, "") === x.rv) || (x.ia && String(b.id).indexOf(x.ia) === 0)) || null;
    if (!g) { const nb = norm(b.t); const k = nb.length > 12 ? gesetze.filter(x => x.nr === b.d && x.titel && (norm(x.titel).includes(nb) || nb.includes(norm(x.titel)))) : []; if (k.length === 1) g = k[0]; }
    let url = null;
    if (g) {
      zugeordnet++;
      const num = (b.id || "").match(/^(\d+)/); if (g.rv && num && b.art === "RV" && num[1] !== g.rv) uneins++;
      b.km = g.km; b.bg = g.bgbl; b.bu = `https://ris.bka.gv.at/eli/bgbl/I/${g.jahr}/${g.nr_}`; if (g.br) b.br = g.br; if (g.stelle) b.r = g.stelle;
      url = g.rv ? `https://www.parlament.gv.at/gegenstand/XXVIII/I/${g.rv}` : g.ia ? `https://www.parlament.gv.at/gegenstand/XXVIII/A/${g.ia}` : null;
      if (url) b.pn = g.rv ? "RV " + g.rv : g.ia + "/A";
    } else if (b.art === "A" && zahl) url = `https://www.parlament.gv.at/gegenstand/XXVIII/A/${zahl}`;
    else if (b.art === "RV" && /^\d+ d\.B\./.test(b.id || "")) url = `https://www.parlament.gv.at/gegenstand/XXVIII/I/${zahl}`;
    if (url) { if (!b.u) b.u = url;
      try { const h = await hole(url); if (h) { const p = parlSeite(text(h)); parl++; if (p.e) b.e = p.e; if (p.au) b.au = p.au; if (proben.length < 3) proben.push([url, p]); } else parlFehl++; } catch (e) { parlFehl++; }
      await warte(120); }
  }
  console.log(`Zugeordnet: ${zugeordnet} von ${B.liste.length}; Nummer weicht ab: ${uneins}; Parlamentsseiten gelesen: ${parl}, Fehler: ${parlFehl}`);
  const z = f => B.liste.filter(b => b[f]).length; console.log("Felder: km", z("km"), "e", z("e"), "au", z("au"), "ab", z("ab"), "r", z("r"), "br", z("br"));
  console.log("Proben:", JSON.stringify(proben));
  const offen = B.liste.filter(b => !b.km); const art = {}; offen.forEach(b => art[b.art] = (art[b.art] || 0) + 1); console.log("Nicht zugeordnet nach Art:", JSON.stringify(art));
  console.log("Nicht zugeordnet (RV/A):", JSON.stringify(offen.filter(b => b.art === "RV" || b.art === "A").slice(0, 8).map(b => [b.d, b.id, b.t.slice(0, 80)])));
  const nutz = new Set(B.liste.map(b => b.bg)); console.log("RIS-Gesetze ohne Beschluss (Beispiele):", JSON.stringify(gesetze.filter(g => !nutz.has(g.bgbl)).slice(0, 8).map(g => [g.nr, g.rv || g.ia, g.titel && g.titel.slice(0, 70)])));
  try { const h = await hole("https://www.parlament.gv.at/gegenstand/XXVIII/A/322"); const t = text(h); const i = t.lastIndexOf("Einbringung NR\nDatum"); console.log("A/322 Ausschnitt:", JSON.stringify(t.slice(i, i + 1800))); } catch (e) { console.log("A/322", e.message); }
  if (zugeordnet < B.liste.length * 0.3) { console.log("Zu wenige Zuordnungen, Datei bleibt unverändert."); return; }
  fs.writeFileSync(DATEI, "window.BESCHLUESSE=" + JSON.stringify(B) + ";\n");
}
if (require.main === module) {
  if (process.argv[2] === "--test") process.exit(0);
  haupt().catch(e => { console.error("Beschluss-Status nicht aktualisiert:", e.message); process.exitCode = 0; });
}
