// Einfache Datenprüfung ohne Abhängigkeiten: node tests/daten.test.js
// Prüft Grundregeln der Zählung auf docs/daten.json. Exit-Code 1 bei Fehlern.
const fs = require("fs");
const d = JSON.parse(fs.readFileSync(__dirname + "/../docs/daten.json", "utf8"));
const fehler = [];
const ok = (b, m) => { if (!b) fehler.push(m); };
const ids = new Set();
d.indikatoren.forEach(i => {
  ok(!ids.has(i.id), `doppelte id: ${i.id}`); ids.add(i.id);
  const o = i.oesterreich;
  // Ohne Wertung darf nie besser oder schlechter vergeben sein
  if (i.typ === "neutral" && o && o.urteil) ok(!["besser", "schlechter"].includes(o.urteil), `${i.id}: ohne Wertung, aber urteil = ${o.urteil}`);
  if (i.typ === "neutral" && i.seitStart && i.seitStart.urteil && i.art !== "nurAT") ok(!["besser", "schlechter"].includes(i.seitStart.urteil), `${i.id}: ohne Wertung, aber Urteil seit Start = ${i.seitStart.urteil}`);
  if (o && o.rang != null && i.anzahlLaender) ok(o.rang >= 1 && o.rang <= i.anzahlLaender, `${i.id}: Platz ${o.rang} außerhalb 1..${i.anzahlLaender}`);
  if (i.beste && i.beste.rank != null) ok(i.beste.rank === 1, `${i.id}: beste Platzierung hat Rang ${i.beste.rank}`);
});
ok(ids.size > 100, `zu wenige Kennzahlen: ${ids.size}`);
if (fehler.length) { console.error("FEHLER:\n- " + fehler.join("\n- ")); process.exit(1); }
console.log(`OK: ${ids.size} Kennzahlen geprüft`);
