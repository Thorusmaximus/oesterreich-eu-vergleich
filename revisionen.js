// Findet rückwirkend geänderte Werte: vergleicht docs/daten.json (neu) mit dem Stand im letzten Commit (git show HEAD:docs/daten.json)
// und schreibt neue Funde in docs/revisionen.json (neueste zuerst). Aufruf: node revisionen.js [alte-daten.json]
// Läuft im Workflow nach update.js, vor dem Commit. Neue Perioden sind keine Revision, nur Änderungen schon vorhandener Werte.
const fs = require("fs"), { execSync } = require("child_process");
const neu = JSON.parse(fs.readFileSync("docs/daten.json", "utf8"));
let alt;
try { alt = JSON.parse(process.argv[2] ? fs.readFileSync(process.argv[2], "utf8") : execSync("git show HEAD:docs/daten.json", { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString()); }
catch (e) { console.log("Revisionen: kein früherer Stand gefunden, nichts verglichen."); process.exit(0); }
if (alt.aktualisiert === neu.aktualisiert && !process.argv[2]) console.log("Hinweis: gleicher Datenstand wie im letzten Commit, vergleiche trotzdem.");
const vorher = Object.fromEntries(alt.indikatoren.filter(i => i.verlauf && !i.veraltet).map(i => [i.id, i]));
const MAX_JE_KENNZAHL = 12, gefunden = [];
neu.indikatoren.forEach(i => {
  const p = vorher[i.id]; if (!p || !i.verlauf || i.veraltet || i.beispiel) return;
  const pm = new Map(p.verlauf.map(v => [v.t, v.at])); let n = 0;
  i.verlauf.forEach(v => {
    if (!pm.has(v.t) || n >= MAX_JE_KENNZAHL) return;
    const a = pm.get(v.t), b = v.at;
    if (a == null || b == null) return;
    if (Math.abs(a - b) > Math.max(1e-6, Math.abs(a) * 1e-4)) { gefunden.push({ id: i.id, name: i.name, t: v.t, alt: a, neu: b, suffix: i.suffix || "" }); n++; }
  });
});
let bisher = { eintraege: [] }; try { bisher = JSON.parse(fs.readFileSync("docs/revisionen.json", "utf8")); } catch (e) {}
const datum = neu.aktualisiert, schluessel = e => [e.datum, e.id, e.t].join("|"), seen = new Set(bisher.eintraege.map(schluessel));
const neuE = gefunden.map(g => ({ datum, ...g })).filter(e => !seen.has(schluessel(e)));
const alle = neuE.concat(bisher.eintraege).slice(0, 2000);
fs.writeFileSync("docs/revisionen.json", JSON.stringify({ stand: datum, anzahl: alle.length, eintraege: alle }, null, 0).replace(/\},\{/g, "},\n{") + "\n");
console.log(`Revisionen: ${neuE.length} neue, ${alle.length} insgesamt`);
