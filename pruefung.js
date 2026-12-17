// Plausibilitätsprüfung nach dem Wochenupdate: node pruefung.js [alte-daten.json]
// Liest docs/daten.json (neu) und die Vorversion (Standard: letzter Commit), meldet Auffälligkeiten.
// Schreibt Markdown nach stdout und – falls gesetzt – nach $GITHUB_STEP_SUMMARY; Exit-Code 1 nur bei „Fehler“.
const fs = require("fs"), cp = require("child_process");
const neu = JSON.parse(fs.readFileSync("docs/daten.json", "utf8"));
let alt = null;
try { alt = JSON.parse(process.argv[2] ? fs.readFileSync(process.argv[2], "utf8") : cp.execSync("git show HEAD:docs/daten.json", { maxBuffer: 1 << 28 }).toString()); } catch (e) { /* keine Vorversion */ }
const F = [], W = [], H = [];  // Fehler, Warnungen, Hinweise
const altBy = {}; if (alt) alt.indikatoren.forEach(i => altBy[i.id] = i);
const ende = new Date((neu.aktualisiert || new Date().toISOString().slice(0, 10)) + "T12:00:00");
const monate = t => { const m = /^(\d{4})-(\d{2})/.exec(String(t)); return m ? +m[1] * 12 + +m[2] : null; };
const nowM = ende.getFullYear() * 12 + ende.getMonth() + 1;
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

neu.indikatoren.forEach(i => {
  const o = i.oesterreich, a = altBy[i.id], v = (i.verlauf || []).filter(x => x && typeof x.at === "number");
  // 1. Konsistenz
  if (o) {
    ["wert", "rang"].forEach(k => { if (o[k] != null && !Number.isFinite(o[k])) F.push(`${i.name} (${i.id}): oesterreich.${k} ist keine Zahl (${o[k]})`); });
    if (o.rang != null && i.anzahlLaender && (o.rang < 1 || o.rang > i.anzahlLaender)) F.push(`${i.name} (${i.id}): Platz ${o.rang} liegt außerhalb von 1 bis ${i.anzahlLaender}`);
    if (i.seitStart && i.seitStart.rang != null && i.seitStart.n && (i.seitStart.rang < 1 || i.seitStart.rang > i.seitStart.n)) F.push(`${i.name} (${i.id}): Platz bei Amtsantritt ${i.seitStart.rang} außerhalb von 1 bis ${i.seitStart.n}`);
    if (i.laender && i.anzahlLaender && Math.abs(i.laender.length - i.anzahlLaender) > 1) W.push(`${i.name} (${i.id}): ${i.laender.length} Länder in der Liste, aber anzahlLaender = ${i.anzahlLaender}`);
  } else if (a && a.oesterreich) F.push(`${i.name} (${i.id}): Österreich-Wert fehlt, in der Vorversion war er da`);
  // 2. Sprünge in der Reihe
  if (v.length >= 4) {
    const l = v[v.length - 1], p = v[v.length - 2], d = Math.abs(l.at - p.at);
    const hist = v.slice(-13, -1).map((x, n, arr) => n ? Math.abs(x.at - arr[n - 1].at) : null).filter(x => x != null);
    const m = med(hist), rel = p.at ? d / Math.abs(p.at) : 0;
    if (d > 0 && rel > 0.25 && d > 4 * Math.max(m, 1e-9)) W.push(`${i.name} (${i.id}): Sprung von ${p.at} (${p.t}) auf ${l.at} (${l.t}), ${Math.round(rel * 100)} % und mehr als das Vierfache der üblichen Schwankung`);
  }
  // 3. Veränderungen gegenüber der Vorversion
  if (a && a.oesterreich && o) {
    if (a.periode === i.periode && a.oesterreich.wert != null && o.wert != null && a.oesterreich.wert !== o.wert) {
      const rel = a.oesterreich.wert ? Math.abs(o.wert - a.oesterreich.wert) / Math.abs(a.oesterreich.wert) : 0;
      if (rel > 0.1) W.push(`${i.name} (${i.id}): Wert für ${i.periode} rückwirkend geändert, ${a.oesterreich.wert} auf ${o.wert} (${Math.round(rel * 100)} %)`);
    }
    if (a.oesterreich.rang != null && o.rang != null && Math.abs(a.oesterreich.rang - o.rang) >= 5) W.push(`${i.name} (${i.id}): Platz sprang von ${a.oesterreich.rang} auf ${o.rang}`);
    if (a.anzahlLaender && i.anzahlLaender && Math.abs(a.anzahlLaender - i.anzahlLaender) >= 3) W.push(`${i.name} (${i.id}): Zahl der Länder von ${a.anzahlLaender} auf ${i.anzahlLaender}`);
  }
  // 4. Veraltet
  const lt = monate(v.length ? v[v.length - 1].t : i.periode);
  if (i.takt === "monat" && lt && nowM - lt > 5) W.push(`${i.name} (${i.id}): letzter Monatswert ${v[v.length - 1].t}, über 5 Monate alt`);
  if (i.takt === "jahr" && /^\d{4}$/.test(String(i.periode)) && ende.getFullYear() - +i.periode >= 4) W.push(`${i.name} (${i.id}): letzter Jahreswert ${i.periode}, ${ende.getFullYear() - +i.periode} Jahre alt`);
  if (i.geaendert && i.takt === "monat" && (ende - new Date(i.geaendert + "T12:00:00")) / 864e5 > 120) W.push(`${i.name} (${i.id}): seit über 120 Tagen keine neue Zahl (zuletzt ${i.geaendert})`);
});
if (alt) {
  const jetzt = new Set(neu.indikatoren.map(i => i.id));
  alt.indikatoren.forEach(i => { if (!jetzt.has(i.id)) F.push(`Kennzahl ${i.name} (${i.id}) fehlt in der neuen Datei`); });
  const gesamt = neu.indikatoren.length, vorher = alt.indikatoren.length;
  if (gesamt !== vorher) H.push(`Zahl der Kennzahlen: ${vorher} auf ${gesamt}`);
}
H.push(`${neu.indikatoren.length} Kennzahlen geprüft, Datenstand ${neu.aktualisiert}${alt ? "" : " (keine Vorversion zum Vergleich)"}`);
const blk = (t, a) => a.length ? `### ${t} (${a.length})\n` + a.map(x => "- " + x).join("\n") + "\n\n" : "";
const md = `## Plausibilitätsprüfung\n\n` + blk("Fehler", F) + blk("Warnungen", W) + blk("Hinweise", H);
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
if (process.env.GITHUB_ACTIONS) F.concat(W).slice(0, 20).forEach(x => console.log("::warning::" + x.replace(/\n/g, " ")));
process.exit(F.length ? 1 : 0);
