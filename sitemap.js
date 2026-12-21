// Erzeugt docs/sitemap.xml aus daten.json und bl-daten.json (Aufruf: node sitemap.js). Läuft im Workflow nach update.js.
const fs = require("fs");
const BASIS = process.env.SEITE_URL || "https://thorusmaximus.github.io/oesterreich-eu-vergleich/";
const d = JSON.parse(fs.readFileSync("docs/daten.json", "utf8"));
let bl = null; try { bl = JSON.parse(fs.readFileSync("docs/bl-daten.json", "utf8")); } catch (e) {}
const stand = d.aktualisiert;
const urls = [["", 1.0], ["bundeslaender.html", 0.8], ["massnahmen.html", 0.6], ["methodik.html", 0.6], ["daten.html", 0.5], ["impressum.html", 0.2]].map(([p, prio]) => ({ loc: BASIS + p, prio }));
d.indikatoren.filter(i => i.oesterreich && !i.ausgeblendet).forEach(i => urls.push({ loc: BASIS + "indikator.html?id=" + encodeURIComponent(i.id), prio: 0.5 }));
if (bl) {
  bl.indikatoren.filter(i => !i.ausgeblendet).forEach(i => urls.push({ loc: BASIS + "bundesland.html?id=" + encodeURIComponent(i.id), prio: 0.4 }));
  (bl.laender || []).forEach(l => urls.push({ loc: BASIS + "land.html?code=" + encodeURIComponent(l.code), prio: 0.4 }));
}
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(u => `  <url><loc>${esc(u.loc)}</loc><lastmod>${stand}</lastmod><priority>${u.prio.toFixed(1)}</priority></url>`).join("\n") + "\n</urlset>\n";
fs.writeFileSync("docs/sitemap.xml", xml);
console.log(`sitemap.xml: ${urls.length} Adressen (Stand ${stand})`);
