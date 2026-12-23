// Holt Kennzahlen von Eurostat, berechnet EU-Ranking und Trend
// und schreibt docs/daten.js + docs/daten.json.
// Aufruf: node update.js          (echte Daten, braucht Internet)
//         node update.js --test   (Beispieldaten, ohne Internet)
const fs = require("fs");
const TEST = process.argv.includes("--test");
const BASE = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/";

// Eurostat liefert gelegentlich kurzzeitig eine HTML-Fehlerseite statt JSON: bis zu 4 Versuche mit Wartezeit
const _fetch = globalThis.fetch;
// Quellenprotokoll: pro Eurostat-Tabelle (und pro sonstiger Quelle) Zahl der Abrufe und der von Eurostat gemeldete Aktualisierungsstand
const PROTOKOLL = {};
async function notiere(url, res) {
  try {
    const u = String(url), m = u.match(/\/data\/([A-Za-z0-9_]+)\?/), eu = !!m, key = eu ? m[1] : new URL(u).host;
    const e = PROTOKOLL[key] || (PROTOKOLL[key] = { code: key, quelle: eu ? "Eurostat" : "sonstige", anfragen: 0, fehler: 0, eurostatAktualisiert: null });
    e.anfragen++; if (!res.ok) { e.fehler++; return; }
    if (eu) { const j = await res.clone().json(); if (j && j.updated && (!e.eurostatAktualisiert || j.updated > e.eurostatAktualisiert)) e.eurostatAktualisiert = j.updated; }
  } catch (e) { /* Protokoll ist nur Beiwerk, ein Fehler darf den Lauf nicht stören */ }
}
globalThis.fetch = async (url, opt) => {
  const eurostat = String(url).includes("ec.europa.eu/eurostat");
  for (let n = 1; ; n++) {
    try {
      if (eurostat) await new Promise(r => setTimeout(r, 350)); // Eurostat nicht mit Anfragen überfluten
      const res = await _fetch(url, opt);
      const ct = res.headers.get("content-type") || "";
      if (!eurostat || n >= 4 || (res.status < 500 && !/text\/html/i.test(ct))) { if (!TEST) await notiere(url, res); return res; }
      console.error(`   (Eurostat antwortet mit ${res.status} ${ct.split(";")[0]}, Versuch ${n}/4, warte ...)`);
    } catch (e) { if (!eurostat || n >= 4) throw e; console.error(`   (Netzwerkfehler: ${e.message}, Versuch ${n}/4, warte ...)`); }
    await new Promise(r => setTimeout(r, 4000 * n));
  }
};
const NAMES = {AT:"Österreich",BE:"Belgien",BG:"Bulgarien",CY:"Zypern",CZ:"Tschechien",DE:"Deutschland",
  DK:"Dänemark",EE:"Estland",EL:"Griechenland",ES:"Spanien",FI:"Finnland",FR:"Frankreich",HR:"Kroatien",
  HU:"Ungarn",IE:"Irland",IT:"Italien",LT:"Litauen",LU:"Luxemburg",LV:"Lettland",MT:"Malta",NL:"Niederlande",
  PL:"Polen",PT:"Portugal",RO:"Rumänien",SE:"Schweden",SI:"Slowenien",SK:"Slowakei"};
let MIN_LAENDER = 24; // Berichtsperiode: neueste Periode mit mindestens so vielen Ländern

// Zeitraster: monatlich ("2026-08"), quartalsweise ("2026-Q3"), halbjährlich ("2026-S1") oder jährlich ("2025")
//  seit: ab wann Daten geholt werden, glaettung: Zahl der Perioden für den Trend-Durchschnitt,
//  rueckblick: wie viele Perioden zurück verglichen wird, verlaufN: Länge des Diagramms (10 Jahre, die Seite zeigt standardmäßig 5),
//  maxAlter: ab wie vielen Monaten Verzögerung eine Warnung erscheint
const TAKT = {
  monat:   { seit: "2016-01", glaettung: 3, rueckblick: 3, verlaufN: 120, maxAlter: 4 },
  quartal: { seit: "2016-Q1", glaettung: 1, rueckblick: 1, verlaufN: 40, maxAlter: 8 },
  halbjahr:{ seit: "2016-S1", glaettung: 1, rueckblick: 2, verlaufN: 20, maxAlter: 12 },
  jahr:    { seit: "2014",    glaettung: 1, rueckblick: 1, verlaufN: 10, maxAlter: 18 }
};

// ===== Neuer Kennzahl = neuer Eintrag in dieser Liste =====
// takt: "monat", "quartal", "halbjahr" oder "jahr".  typ "niedrig": niedriger Wert ist besser.  typ "hoch": höherer Wert ist besser.
// schwelle: feste Rückfallschwelle (in der Einheit der Kennzahl). Normalerweise gilt 3 % des EU-Durchschnitts (siehe SCHWELLE_ANTEIL), schwelleFix: true erzwingt die feste Schwelle.
// Themengruppen der Startseite (Reihenfolge = Reihenfolge auf der Seite)
const GRUPPEN = ["Preise und Kosten", "Wirtschaft", "Staatsfinanzen", "Sicherheit und Recht", "Gesellschaft", "Pensionen und Alter", "Energie und Klima", "Infrastruktur", "Bildung und Gesundheit", "Wohnen", "Arbeitsmarkt", "Einkommen und Vermögen"];
// Anzeigereihenfolge auf der Seite (die Zahlen in GRUPPE_VON beziehen sich auf die Reihenfolge oben): Wohnen steht direkt nach Preise und Kosten, danach die Wirtschaftsbereiche
const GRUPPEN_ANZEIGE = ["Preise und Kosten", "Wohnen", "Wirtschaft", "Arbeitsmarkt", "Einkommen und Vermögen"].concat(GRUPPEN.filter(g => !["Preise und Kosten", "Wohnen", "Wirtschaft", "Arbeitsmarkt", "Einkommen und Vermögen"].includes(g)));
const GRUPPE_VON = {
  heizen: 4, armutTrotzArbeit: 4, offeneStellen: 10, langzeitAL: 10, pisaLesen: 8, pisaMathe: 8, pisaNaturwissenschaft: 8, korruptionswahrnehmung: 3, rechtsstaat: 3, regierungswirksamkeit: 3, mitsprache: 3, neubau: 9, wohnbauinvestitionen: 9, verkehrstote: 7, leistungsbilanz: 1, unternehmensinvestitionen: 1, egovernment: 7, gesundheitsausgaben: 8, aerzte: 8, pflegekraefte: 8, krankenhausbetten: 8, ueberbelegung: 9, weiterbildung: 8, zinsen: 2, beschaeftigungsluecke: 4, energieintensitaet: 6,
  schulabbrecher: 8, sekundarabschluss: 8, hochschulabschluss: 8, ungedeckterBedarf: 8, vermeidbareSterblichkeit: 8, digitalkompetenz: 8, einkommensverhaeltnis: 4, recycling: 6, feinstaubTode: 6, produktivitaet: 1, exporte: 1, verfahrensdauer: 3, kinderbetreuung: 4, wartezeitVerzicht: 8, verguenstigtesWohnen: 9,
  wachstum: 1, "wachstum-pro-kopf": 1, "wachstum-privat": 1, arbeitslosigkeit: 10, beschaeftigung: 10, insolvenzen: 1, insolvenzenEU: 1, einkommen: 11, durchschnittseinkommen: 11, lohnanpassungen: 11, zivilgesellschaft: 3, parteifoerderung: 2, kaufkraft: 11,
  teilzeit: 10, industrie: 1, unternehmen: 1, gruendungen: 1,
  schulden: 2, defizit: 2, staatsquote: 2, abgabenquote: 2, abgabenArbeit: 2, vermoegenssteuern: 2, rating: 2,
  inflation: 0, kerninflation: 0, warenkorb: 0, preisLebensmittel: 0, preisWohnen: 0, preisVerkehr: 0, preisRestaurants: 0, inflationLebensmittel: 0, inflationWohnen: 0, inflationVerkehr: 0, benzin: 0, diesel: 0, lebenshaltung: 0, immobilien: 9, strompreis: 0, "strompreis-industrie": 0, heizoel: 0, gaspreis: 0,
  alNat: 10, alEU: 10, alNichtEU: 10, investitionen: 7, breitband: 7, bahn: 7, oepnv: 7, autobahn: 7,
  bevoelkerung: 4, geburtenrate: 4, treibhausgase: 6, erneuerbare: 6, terror: 3, betrug: 3, diebstahl: 3, computerdelikte: 3, korruption: 3, bestechung: 3, geldwaesche: 3, aktionaersquote: 11, nettovermoegen: 11, nettovermoegenMedian: 11, vermoegenAlter: 11, eigentumsquote: 9, kapitalmarkt: 1, armut: 4, ausgrenzung: 4, wohnkosten: 9, mieten: 9, jugendarbeitslosigkeit: 10, neet: 10, forschung: 1, ausgabenBildung: 2, ausgabenGesundheit: 2, ausgabenVerteidigung: 2, ausgabenSoziales: 2, genderPayGap: 4, energieabhaengigkeit: 6, nettozuwanderung: 4, asyl: 4, asylOffen: 4, asylRueckstau: 4, lebenszufriedenheit: 4, kapitalNichtBoerse: 1, kapitalGesamt: 1, religion: 4, durchschnittsalter: 5, lebenserwartung: 5, gesundeJahre: 5, abhaengigkeit: 5, pensionsantrittsalter: 5, marsh: 5, erwerbsdauer: 5, pensionsausgaben: 5, ersatzquote: 5, altersarmut: 5, beschaeftigung5564: 5, sicherheitsgefuehl: 3, toetung: 3, koerperverletzung: 3, sexualdelikte: 3, raub: 3, einbruch: 3, gefaengnis: 3, verurteilungen: 3 };
// Kurze Erklärung je Kennzahl (wird auf der Detailseite gezeigt)
const ERKLAERUNG = {
  warenkorb: "Wie sich die Preise des täglichen Einkaufs (Mikrowarenkorb, etwa 20 Waren und Dienstleistungen) und des wöchentlichen Einkaufs (Miniwarenkorb) gegenüber dem Vorjahresmonat verändert haben. Das ist näher an dem, was man im Alltag spürt, als die Gesamtinflation. Nur Österreich, ohne Wertung und ohne EU-Vergleich.",
  preisLebensmittel: "Wie teuer für Nahrungsmittel und alkoholfreie Getränke im Land im Vergleich zum EU-Durchschnitt sind. 100 ist der EU-Schnitt, 120 heißt: 20 % teurer als im Schnitt. Es werden die Preise desselben Warenkorbs verglichen, nicht die Teuerung. Ohne Wertung, weil hohe Preise oft mit hohen Einkommen einhergehen. Jahreswert von Eurostat.",
  kerninflation: "Um wie viel Prozent die Preise ohne Energie, Lebensmittel, Alkohol und Tabak höher sind als vor einem Jahr (harmonisierte Inflation von Eurostat). Energie und Lebensmittel schwanken stark und hängen oft vom Weltmarkt ab. Die Kerninflation zeigt deshalb besser, wie hartnäckig die Teuerung im Rest der Wirtschaft ist, etwa bei Dienstleistungen.",
  inflationLebensmittel: "Um wie viel Prozent die Preise für Nahrungsmittel und alkoholfreie Getränke höher sind als vor einem Jahr (harmonisierte Inflation von Eurostat). Ohne Wertung, weil der Teilbereich schon in der Inflation insgesamt steckt.",
  preisWohnen: "Wie teuer für Wohnen (inklusive Mieten), Wasser, Strom und Gas im Land im Vergleich zum EU-Durchschnitt sind. 100 ist der EU-Schnitt, 120 heißt: 20 % teurer als im Schnitt. Es werden die Preise desselben Warenkorbs verglichen, nicht die Teuerung. Ohne Wertung, weil hohe Preise oft mit hohen Einkommen einhergehen. Jahreswert von Eurostat.",
  inflationWohnen: "Um wie viel Prozent die Preise für Wohnen (inklusive Mieten), Wasser, Strom und Gas höher sind als vor einem Jahr (harmonisierte Inflation von Eurostat). Ohne Wertung, weil der Teilbereich schon in der Inflation insgesamt steckt.",
  preisVerkehr: "Wie teuer für Verkehr (Fahrzeuge, Treibstoffe, Verkehrsdienste) im Land im Vergleich zum EU-Durchschnitt sind. 100 ist der EU-Schnitt, 120 heißt: 20 % teurer als im Schnitt. Es werden die Preise desselben Warenkorbs verglichen, nicht die Teuerung. Ohne Wertung, weil hohe Preise oft mit hohen Einkommen einhergehen. Jahreswert von Eurostat.",
  inflationVerkehr: "Um wie viel Prozent die Preise für Verkehr (Fahrzeuge, Treibstoffe, Verkehrsdienste) höher sind als vor einem Jahr (harmonisierte Inflation von Eurostat). Ohne Wertung, weil der Teilbereich schon in der Inflation insgesamt steckt.",
  preisRestaurants: "Wie teuer für Restaurants und Beherbergung im Land im Vergleich zum EU-Durchschnitt sind. 100 ist der EU-Schnitt, 120 heißt: 20 % teurer als im Schnitt. Es werden die Preise desselben Warenkorbs verglichen, nicht die Teuerung. Ohne Wertung, weil hohe Preise oft mit hohen Einkommen einhergehen. Jahreswert von Eurostat.",
  neubau: "Wie viel Wohnfläche in neuen Wohngebäuden im Jahr je 1.000 Einwohner genehmigt wurde. Genehmigt ist nicht gebaut. Ohne Wertung, weil der Bedarf von Land zu Land verschieden ist.",
  wohnbauinvestitionen: "Wie viel Prozent der Wirtschaftsleistung in Neubau, Umbau und größere Sanierungen von Wohnungen investiert werden. Ohne Wertung, weil der Bedarf von Land zu Land verschieden ist.",
  pisaLesen: "Wie viele von 100 15-Jährigen beim PISA-Test der OECD im Lesen unter der Mindestkompetenz (Stufe 2) bleiben. Weniger ist besser. Stichprobe alle drei Jahre, kleine Unterschiede zwischen Ländern sind nicht aussagekräftig.",
  pisaMathe: "Wie viele von 100 15-Jährigen beim PISA-Test der OECD in Mathematik unter der Mindestkompetenz (Stufe 2) bleiben. Weniger ist besser. Stichprobe alle drei Jahre, kleine Unterschiede zwischen Ländern sind nicht aussagekräftig.",
  pisaNaturwissenschaft: "Wie viele von 100 15-Jährigen beim PISA-Test der OECD in Naturwissenschaft unter der Mindestkompetenz (Stufe 2) bleiben. Weniger ist besser. Stichprobe alle drei Jahre, kleine Unterschiede zwischen Ländern sind nicht aussagekräftig.",
  korruptionswahrnehmung: "Wie sauber ein Land laut Transparency International wahrgenommen wird, auf einer Skala von 0 (sehr korrupt) bis 100 (sehr sauber). Der Index beruht auf Einschätzungen von Fachleuten und Führungskräften, nicht auf gezählten Fällen.",
  rechtsstaat: "Wie stark Menschen und Fachleute Regeln, Verträgen, Polizei und Gerichten eines Landes vertrauen (Weltbank, ca. -2,5 bis +2,5). Höher ist besser. Der Wert ist eine Schätzung aus vielen Umfragen.",
  regierungswirksamkeit: "Wie gut Verwaltung, öffentliche Dienste und die Umsetzung von Politik laut Umfragen und Expertenbewertungen funktionieren (Weltbank, ca. -2,5 bis +2,5). Höher ist besser. Der Wert ist eine Schätzung.",
  mitsprache: "Wie stark Menschen laut Umfragen und Expertenbewertungen bei Wahlen mitbestimmen können und Meinungs-, Vereinigungs- und Medienfreiheit genießen (Weltbank, ca. -2,5 bis +2,5). Höher ist besser. Der Wert ist eine Schätzung.",
  verkehrstote: "Wie viele Menschen je 100.000 Einwohner im Jahr bei Unfällen im Straßenverkehr ums Leben kommen (Tod innerhalb von 30 Tagen). Weniger ist besser. Die Zahl hängt auch von Verkehrsmenge und Straßennetz ab.",
  leistungsbilanz: "Der Saldo aus Waren, Dienstleistungen und Einkommen mit dem Ausland in Prozent der Wirtschaftsleistung. Plus heißt Überschuss, minus Defizit. Ohne Wertung, weil beides je nach Lage des Landes sinnvoll sein kann.",
  unternehmensinvestitionen: "Wie viel Prozent der Wirtschaftsleistung die Unternehmen in Maschinen, Gebäude und Ausrüstung investieren. Mehr Investitionen können künftiges Wachstum stärken, die Quote hängt aber stark von der Branchenstruktur ab.",
  egovernment: "Wie viele von 100 Menschen zwischen 16 und 74 Jahren in den letzten zwölf Monaten Behörden im Internet genutzt haben, etwa für Informationen, Formulare oder Anträge. Befragung, sagt nichts über die Qualität der Angebote.",
  gesundheitsausgaben: "Wie viel Geld je Einwohner für Gesundheit ausgegeben wird, öffentlich und privat, bereinigt um Preisunterschiede. Ohne Wertung, weil hohe Ausgaben sowohl gute Versorgung als auch hohe Kosten bedeuten können.",
  langzeitAL: "Wie viele von 100 Erwerbspersonen seit mindestens zwölf Monaten arbeitslos sind. Eine hohe Langzeitarbeitslosigkeit ist für die Betroffenen besonders belastend, weil der Wiedereinstieg mit der Dauer schwerer wird.",
  aerzte: "Wie viele praktizierende Ärztinnen und Ärzte es je 100.000 Einwohner gibt. Die Zahl sagt etwas über das Angebot, nicht über die Qualität der Versorgung oder die Wartezeiten.",
  pflegekraefte: "Wie viele praktizierende Pflegefachkräfte es je 100.000 Einwohner gibt. Die Länder zählen unterschiedlich, zum Beispiel nur Spitalspersonal oder auch Pflege außerhalb des Spitals, deshalb ist der Vergleich nur grob.",
  krankenhausbetten: "Wie viele Betten die Krankenhäuser je 100.000 Einwohner haben. Viele Betten können gute Versorgung heißen, aber auch hohe Kosten und viele Spitalsaufenthalte, deshalb steht die Kennzahl ohne Wertung.",
  heizen: "Wie viele von 100 Menschen in einem Haushalt leben, der es sich nach eigener Angabe nicht leisten kann, die Wohnung ausreichend warm zu halten. Befragung (EU-SILC). Dahinter stehen Einkommen, Energiepreise und der Zustand der Gebäude. In warmen Ländern ist der Anteil oft hoch, weil viele Wohnungen schlecht gedämmt sind und keine Heizung haben.",
  armutTrotzArbeit: "Wie viele von 100 Erwerbstätigen zwischen 18 und 64 Jahren weniger als 60 % des mittleren Einkommens im eigenen Land zur Verfügung haben (nach Sozialleistungen). Entscheidend ist das Einkommen des ganzen Haushalts, nicht nur der eigene Lohn. Gründe sind zum Beispiel niedrige Löhne, Teilzeit oder nur ein Einkommen für mehrere Personen.",
  offeneStellen: "Wie viele von 100 Arbeitsplätzen unbesetzt sind und besetzt werden sollen (ohne Landwirtschaft). Ohne Wertung: Viele offene Stellen heißen gute Chancen für Arbeitsuchende, aber auch, dass Betrieben Personal fehlt. Die Werte sind nicht saisonbereinigt, weil bereinigte Zahlen für mehrere Länder fehlen.",
  ueberbelegung: "Wie viele von 100 Menschen in einer überbelegten Wohnung leben, also in einer Wohnung mit zu wenigen Räumen für die Haushaltsmitglieder. Die Zahl zeigt, wie knapp Wohnraum für den Einzelnen ist.",
  weiterbildung: "Wie viele von 100 Menschen zwischen 25 und 64 Jahren in den letzten vier Wochen an einer Aus- oder Weiterbildung teilgenommen haben. Dazu zählen auch kurze Kurse und Weiterbildung im Betrieb.",
  zinsen: "Welche Zinsen ein Staat am Markt für zehnjährige Anleihen zahlen muss. Höhere Zinsen heißen, dass Geldgeber mehr Risiko sehen, und sie verteuern neue Schulden.",
  beschaeftigungsluecke: "Um wie viel Prozent die Beschäftigungsquote der Männer (20 bis 64 Jahre) über der der Frauen liegt. Hinter der Lücke stehen viele Gründe, zum Beispiel Kinderbetreuung, Teilzeit und persönliche Entscheidungen, deshalb steht sie ohne Wertung.",
  energieintensitaet: "Wie viel Energie eine Volkswirtschaft für einen Euro Wirtschaftsleistung braucht (kaufkraftbereinigt). Weniger ist effizienter. Länder mit viel Schwerindustrie haben es dabei strukturell schwerer.",
  kinderbetreuung: "Wie viele von 100 Kindern unter 3 Jahren mindestens 25 Stunden pro Woche in formaler Betreuung sind, etwa in Krippe, Kindergruppe oder bei Tageseltern. Befragung (EU-SILC).",
  wartezeitVerzicht: "Wie viele von 100 Menschen ab 16 Jahren in den letzten zwölf Monaten auf nötige ärztliche Untersuchungen verzichtet haben, weil die Wartezeit zu lang war. Ein niedriger Wert ist besser. Die Zahl ist ein Teil von „Verzicht auf Arztbesuch“, im Durchschnittsranking zählen beide zusammen als eine Kennzahl. Befragung (EU-SILC).",
  verguenstigtesWohnen: "Wie viele von 100 Menschen zur Miete wohnen, aber nur einen reduzierten Preis zahlen oder mietfrei wohnen. Dazu zählen unter anderem Gemeinde- und geförderte Wohnungen, aber auch mietfreies Wohnen bei Verwandten. Ohne Wertung, weil es nur eine Näherung für „geförderte Wohnungen“ ist.",
  verfahrensdauer: "Wie viele Tage ein Zivil- oder Handelsstreit im Schnitt in erster Instanz bis zum Urteil braucht (Daten 2023, EU Justice Scoreboard). Kürzer ist besser, weil Betroffene schneller Rechtssicherheit haben. Zypern, Irland und die Niederlande melden keine Werte.",
  exporte: "Wie viel Euro an Waren und Dienstleistungen ein Land je 100 Euro Wirtschaftsleistung ins Ausland verkauft. Ohne Wertung, weil kleine Länder fast immer höhere Anteile haben und ein hoher Wert auch Abhängigkeit vom Ausland bedeuten kann.",
  schulabbrecher: "Wie viele von 100 jungen Menschen zwischen 18 und 24 Jahren höchstens die Pflichtschule abgeschlossen haben und nicht mehr in Aus- oder Weiterbildung sind. Ein niedriger Wert ist besser.",
  sekundarabschluss: "Wie viele von 100 Menschen zwischen 25 und 64 Jahren mindestens einen Abschluss der Sekundarstufe II haben, etwa Lehre, Matura, Fachschule oder höher. Gezählt wird also alles über der Pflichtschule, nicht nur die Matura.",
  hochschulabschluss: "Wie viele von 100 Menschen zwischen 25 und 34 Jahren einen Hochschulabschluss haben. Ohne Wertung, weil ein höherer Akademikeranteil nicht automatisch besser ist, etwa wenn Berufsbildung wie die Lehre viele Fachkräfte ausbildet.",
  ungedeckterBedarf: "Wie viele von 100 Menschen ab 16 Jahren in den letzten zwölf Monaten auf nötige ärztliche Untersuchungen verzichtet haben, weil sie zu teuer waren, zu weit entfernt lagen oder die Wartezeit zu lang war. Befragung (EU-SILC).",
  vermeidbareSterblichkeit: "Wie viele Menschen je 100.000 Einwohner an Ursachen sterben, die sich durch Vorsorge, Impfungen, Gesundheitspolitik und gesündere Lebensweise vermeiden lassen. Altersstandardisiert, damit Länder mit unterschiedlicher Altersstruktur vergleichbar sind.",
  digitalkompetenz: "Wie viele von 100 Menschen zwischen 16 und 74 Jahren mindestens grundlegende digitale Fähigkeiten haben, etwa Informationen finden, kommunizieren, Inhalte erstellen und sicher im Netz unterwegs sein. Erhebung alle zwei Jahre.",
  einkommensverhaeltnis: "Wie viel mehr die reichsten 20 % der Bevölkerung im Vergleich zu den ärmsten 20 % verdienen (verfügbares Einkommen nach Steuern und Sozialleistungen). Ein Wert von 4 heißt: viermal so viel. Ohne Wertung.",
  recycling: "Welcher Anteil des Siedlungsabfalls (Haushalts- und ähnlicher Abfall) recycelt oder kompostiert wird statt verbrannt oder deponiert. Die Länder messen nicht ganz einheitlich.",
  feinstaubTode: "Wie viele Menschen je 100.000 Einwohner vorzeitig an den Folgen von Feinstaub (PM2,5) in der Luft sterben. Berechnet aus Messdaten der Europäischen Umweltagentur, ein Maß für die Luftqualität.",
  produktivitaet: "Wie viel Wirtschaftsleistung in einer Arbeitsstunde entsteht, bereinigt um Preisunterschiede (EU-27 = 100). Zeigt, wie effizient Arbeit eingesetzt wird, sagt aber nichts über die Arbeitsbedingungen.",
  alNat: "Wie viele von 100 Erwerbspersonen mit der Staatsbürgerschaft des Landes (20 bis 64 Jahre) arbeitslos sind. Gemessen wird nach internationaler Definition (Arbeitskräfteerhebung), nicht nach der Zahl der beim AMS Gemeldeten.",
  alEU: "Wie viele von 100 Erwerbspersonen mit der Staatsbürgerschaft eines anderen EU-Landes (20 bis 64 Jahre), die im jeweiligen Land leben, arbeitslos sind. Gemessen wird nach internationaler Definition (Arbeitskräfteerhebung).",
  alNichtEU: "Wie viele von 100 Erwerbspersonen mit der Staatsbürgerschaft eines Landes außerhalb der EU (20 bis 64 Jahre), die im jeweiligen Land leben, arbeitslos sind. Gemessen wird nach internationaler Definition (Arbeitskräfteerhebung).",
  investitionen: "Wie viel der Staat (Bund, Länder, Gemeinden, Sozialversicherung) in einem Jahr in Bauten und Anlagen investiert, etwa Straßen, Schienen, Schulen, Spitäler und Netze, im Verhältnis zur Wirtschaftsleistung. 3 % heißt: Von je 100 Euro, die im Land erwirtschaftet werden, gehen 3 Euro in neue Anlagen des Staates. Nicht enthalten sind Instandhaltung und laufende Kosten.",
  breitband: "Wie viele von 100 Unternehmen (ab 10 Beschäftigten) einen Festnetz-Internetanschluss mit mindestens 1 Gigabit pro Sekunde gebucht haben. Das zeigt, wie weit sehr schnelle Netze bei Betrieben ankommen.",
  bahn: "Wie viele Kilometer jeder Einwohner im Schnitt pro Jahr mit der Bahn fährt (alle Fahrgäste im Land, geteilt durch die Einwohnerzahl). Ein Fahrgast, der 100 km fährt, zählt 100 Kilometer.",
  oepnv: "Welcher Anteil der Personenkilometer im Inland (Pkw, Bus, Bahn) auf Bahn und Bus entfällt. 20 % heißt: Von 100 gefahrenen Personenkilometern entfallen 20 auf Bahn oder Bus und 80 auf das Auto.",
  autobahn: "Wie viele Kilometer Autobahn es im Land je 100.000 Einwohner gibt. Die Zahl sagt nichts über Zustand und Auslastung.",
  arbeitslosigkeit: "Wie viele von 100 Menschen, die arbeiten könnten und wollen, keine Arbeit haben, obwohl sie aktiv suchen. Gezählt werden Beschäftigte und Arbeitssuchende zusammen. Die Zahl folgt der internationalen ILO-Definition und ist damit in allen EU-Ländern gleich berechnet. Deshalb weicht sie von der AMS-Arbeitslosenquote ab, die auch Menschen in Schulungen und andere Gruppen anders zählt.",
  inflation: "Wie viel mehr man heute für einen typischen Einkauf bezahlt als vor einem Jahr. Gemessen wird der Preisanstieg im Vergleich zum gleichen Monat des Vorjahres, über Lebensmittel, Wohnen, Verkehr und Dienstleistungen hinweg (harmonisierter Verbraucherpreisindex). 3 % bedeutet: Was letztes Jahr 100 Euro gekostet hat, kostet jetzt im Schnitt 103 Euro.",
  wachstum: "Um wie viel Prozent die gesamte Wirtschaft (alles, was im Land an Waren und Dienstleistungen hergestellt wird, das BIP) im Vergleich zum gleichen Quartal des Vorjahres gewachsen ist. Preissteigerungen sind herausgerechnet, es zählt also die echte Mehrleistung. Ein Minus bedeutet, dass die Wirtschaft schrumpft.",
  schulden: "Wie hoch die Schulden des Staates (Bund, Länder, Gemeinden und Sozialversicherung) im Verhältnis zur Wirtschaftsleistung eines ganzen Jahres sind. 80 % heißt: Die Schulden entsprechen 80 % dessen, was das Land in einem Jahr erwirtschaftet. In den EU-Verträgen steht 60 % als Richtwert.",
  defizit: "Wie viel mehr der Staat in einem Jahr ausgibt als er einnimmt, im Verhältnis zur Wirtschaftsleistung. Ein Minus bedeutet ein Defizit, das mit neuen Schulden bezahlt wird. Ein Plus wäre ein Überschuss. Die EU-Regeln sehen höchstens 3 % Defizit vor.",
  geburtenrate: "Wie viele Kinder eine Frau im Schnitt bekommt (Gesamtfertilitätsrate). Etwa 2,1 Kinder wären nötig, damit die Bevölkerung ohne Zuwanderung gleich groß bleibt. Liegt der Wert darunter, wird sie ohne Zuwanderung kleiner.",
  staatsquote: "Wie groß der Anteil des Staates an der gesamten Wirtschaft ist: Alle Staatsausgaben (Verwaltung, Pensionen, Gesundheit, Bildung, Soziales, Zinsen) im Verhältnis zur Wirtschaftsleistung. 50 % heißt: Von jedem erwirtschafteten Euro gibt der Staat 50 Cent aus.",
  abgabenArbeit: "Wie stark Arbeit mit Abgaben belastet wird: Einkommensteuer, Sozialversicherungsbeiträge (Arbeitnehmer und Arbeitgeber) und Lohnsummenabgaben zusammen, im Verhältnis zur gesamten Wirtschaftsleistung. 28 % heißt: Von je 100 Euro Wirtschaftsleistung gehen 28 Euro als Abgaben auf Arbeit an Staat und Sozialversicherung. Das ist nicht der Steuersatz, den ein einzelner Beschäftigter zahlt.",
  abgabenquote: "Wie viel von der Wirtschaftsleistung als Steuern und Sozialversicherungsbeiträge beim Staat landet. 43 % heißt: Von je 100 Euro, die im Land erwirtschaftet werden, gehen 43 Euro als Abgaben an Staat und Sozialversicherung. Gebühren für bestimmte Leistungen zählen nicht dazu.",
  beschaeftigung: "Wie viele von 100 Menschen zwischen 20 und 64 Jahren erwerbstätig sind. Teilzeit zählt wie Vollzeit. Die Quote sagt also nichts darüber, wie viele Stunden gearbeitet werden. Länder mit vielen Teilzeitjobs können eine hohe Quote haben, obwohl insgesamt weniger Stunden gearbeitet wird.",
  bevoelkerung: "Um wie viel Prozent die Einwohnerzahl im Vergleich zum Vorjahr (jeweils zum 1. Jänner) gewachsen oder geschrumpft ist. Das Wachstum entsteht aus Geburten, Sterbefällen und der Zuwanderung abzüglich der Abwanderung. Die Einwohnerzahl selbst steht darunter.",
  "wachstum-pro-kopf": "Wie viel die Wirtschaft pro Einwohner gewachsen ist, ohne Preissteigerungen. Das zeigt, ob jeder Einzelne im Durchschnitt mehr erwirtschaftet. Das ist ein anderes Bild als das Gesamtwachstum: Wächst die Wirtschaft um 1 %, die Bevölkerung aber um 1,5 %, ist es pro Kopf ein Rückgang.",
  lebenshaltung: "Wie teuer das Leben in einem Land im Vergleich zum EU-Durchschnitt ist. Der EU-Durchschnitt ist 100. Bei 120 sind die Preise für einen typischen Warenkorb um 20 % höher als im EU-Schnitt, bei 80 um 20 % niedriger. Der Wert zeigt das Preisniveau und nicht, wie schnell die Preise steigen. Das zeigt die Inflation.",
  strompreis: "Was ein normaler Haushalt (2.500 bis 5.000 kWh Verbrauch pro Jahr) inklusive Steuern und Abgaben für eine Kilowattstunde Strom bezahlt, in Cent. Die Werte kommen halbjährlich. Verglichen wird mit dem gleichen Halbjahr des Vorjahres, damit Jahreszeiten den Vergleich nicht verzerren.",
  heizoel: "Was ein Liter Heizöl im Schnitt kostet, in Cent, inklusive Steuern. Die Werte kommen aus dem Weekly Oil Bulletin der EU-Kommission und sind der Monatsdurchschnitt der gemeldeten Wochenpreise.",
  gaspreis: "Was eine Kilowattstunde Erdgas für einen Haushalt mit durchschnittlichem Verbrauch inklusive Steuern und Abgaben kostet, in Cent (Halbjahreswerte). Fernwärme ist nicht erfasst.",
  "strompreis-industrie": "Was ein mittelgroßer Industriebetrieb (2 bis 20 Millionen kWh pro Jahr) ohne Mehrwertsteuer für eine Kilowattstunde Strom bezahlt, in Cent. Die Werte kommen halbjährlich. Verglichen wird mit dem gleichen Halbjahr des Vorjahres. Der Preis ist ein Kostenfaktor für die Unternehmen im Land.",
  immobilien: "Wie stark sich die Preise für gekaufte Wohnungen und Häuser (neu und gebraucht) seit dem Amtsantritt der Regierung verändert haben. Gezeigt wird die Veränderung, nicht der Preis pro Quadratmeter. 10 % heißt: Eine Immobilie kostet im Schnitt 10 % mehr als zu Beginn. Die Preise sind nicht um die Inflation bereinigt.",
  einkommen: "Das mittlere Einkommen: Die eine Hälfte der Menschen im Land hat weniger, die andere mehr als diesen Betrag. Gemeint ist das Nettoeinkommen nach Steuern und Abgaben, einschließlich Pensionen und Sozialleistungen, je Person. Haushalte werden nach ihrer Größe gewichtet. Es ist kein reiner Lohn. Die Erhebung beschreibt das Einkommen des Vorjahres. Der Trend wird um die Inflation bereinigt: Das Einkommen muss stärker steigen als die Preise, damit er als besser gilt.",
  "wachstum-privat": "Wie stark die Wirtschaft ohne den Beitrag des Staates gewachsen wäre. Vom Wirtschaftswachstum wird abgezogen, was der Staat selbst durch seine Ausgaben für Verwaltung, Gesundheit und Bildung dazu beigetragen hat. Spart der Staat, steigt der Wert. Das ist eine eigene Berechnung auf Basis von Eurostat-Daten und keine amtliche Kennzahl.",
  benzin: "Was ein Liter Eurosuper 95 durchschnittlich an der Tankstelle kostet, inklusive Mineralölsteuer, CO2-Abgaben und Mehrwertsteuer, in Cent. Grundlage sind die wöchentlichen Preise des Ölbulletins der EU-Kommission, hier als Monatsdurchschnitt. Der Preis hängt vom Ölpreis und von den Steuern des jeweiligen Landes ab.",
  diesel: "Was ein Liter Diesel durchschnittlich an der Tankstelle kostet, inklusive Mineralölsteuer, CO2-Abgaben und Mehrwertsteuer, in Cent. Grundlage sind die wöchentlichen Preise des Ölbulletins der EU-Kommission, hier als Monatsdurchschnitt. Der Preis hängt vom Ölpreis und von den Steuern des jeweiligen Landes ab.",
  sicherheitsgefuehl: "Wie viele von 100 Menschen in einer Befragung (EU-SILC) angeben, dass es in ihrer Wohngegend Kriminalität, Gewalt oder Vandalismus gibt. Es ist ein Empfinden und sagt nichts darüber, wie viele Straftaten tatsächlich passieren. Es hängt zum Beispiel davon ab, ob jemand in der Stadt oder auf dem Land lebt.",
  toetung: "Wie viele vorsätzliche Tötungen (Mord, Totschlag) die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Bei kleinen Ländern können einzelne Fälle den Wert stark verändern.",
  raub: "Wie viele Raubdelikte (Wegnahme von Sachen mit Gewalt oder Drohung) die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Gezählt werden angezeigte Fälle. Wie leicht jemand Anzeige erstattet, ist in den Ländern unterschiedlich.",
  einbruch: "Wie viele Einbrüche in Privatwohnungen die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Gezählt werden angezeigte Fälle.",
  kapitalmarkt: "Wie viel die börsennotierten Unternehmen eines Landes an der Börse zusammen wert sind (Börsenwert aller ihrer Aktien), geteilt durch die Zahl der Einwohner. Gezählt werden Unternehmen mit Sitz im Land, einschließlich Banken und Versicherungen. Die Zahl sagt nicht, wie viel davon den Einwohnern gehört, denn viele Aktien halten Anleger aus dem Ausland.",
  kapitalNichtBoerse: "Wie viel Unternehmen wert sind, die nicht an der Börse gehandelt werden (zum Beispiel Familienunternehmen, GmbHs und Firmen im Staatsbesitz), geteilt durch die Zahl der Einwohner. Weil diese Firmen keinen Börsenkurs haben, schätzen die Statistikämter den Wert nach eigenen Verfahren. Der Vergleich zwischen den Ländern ist deshalb weniger genau als beim Börsenwert.",
  gruendungen: "Wie viele neue Unternehmen im Jahr gegründet wurden, im Verhältnis zu allen aktiven Unternehmen (Gründungsrate). Ein höherer Wert steht für mehr Gründergeist und Dynamik. Gezählt werden echte Neugründungen mit eigener Geschäftstätigkeit, Umgründungen und Rechtsformwechsel zählen nicht. Was ein Startup ist, ist statistisch nicht definiert, deshalb sind hier alle Neugründungen gemeint, vom Einzelunternehmen bis zum Technologie-Start-up.",
  unternehmen: "Wie viele aktive Unternehmen es im Land je 1.000 Einwohner gibt, einschließlich Einzelunternehmen und Selbständigen ohne Beschäftigte (ohne Landwirtschaft). Ein höherer Wert gilt hier als besser, weil er für viel unternehmerische Aktivität steht. Er kann aber auch bedeuten, dass viele Menschen selbständig arbeiten, weil es wenige Angestelltenstellen gibt.",
  kapitalGesamt: "Der Wert aller Kapitalgesellschaften eines Landes, börsennotiert und nicht börsennotiert zusammen, geteilt durch die Zahl der Einwohner. Der nicht börsennotierte Teil beruht auf Schätzungen der Statistikämter und ist weniger genau als der Börsenwert.",
  armut: "Wie viele von 100 Menschen weniger als 60 % des mittleren Einkommens im eigenen Land zur Verfügung haben und deshalb als armutsgefährdet gelten (nach Sozialleistungen). Das misst vor allem Ungleichheit im Land, nicht den absoluten Lebensstandard: In einem reichen Land mit großen Einkommensunterschieden kann die Quote hoch sein.",
  ausgrenzung: "Wie viele von 100 Menschen von Armut oder sozialer Ausgrenzung bedroht sind. Dazu zählt, wer armutsgefährdet ist, wer sich grundlegende Dinge nicht leisten kann (zum Beispiel eine Woche Urlaub oder unerwartete Ausgaben) oder wer in einem Haushalt mit sehr wenig Erwerbsarbeit lebt. Die Zahl ist weiter gefasst als die Armutsgefährdung allein.",
  wohnkosten: "Wie viele von 100 Menschen in Haushalten leben, die mehr als 40 % ihres verfügbaren Einkommens für Wohnen ausgeben (Miete oder Kredit, Betriebskosten, Heizung und Strom). Der Wert zeigt, wie stark das Wohnen das Haushaltsbudget belastet.",
  mieten: "Wie stark die tatsächlich gezahlten Mieten im Vergleich zum gleichen Monat des Vorjahres gestiegen sind (harmonisierter Verbraucherpreisindex, Position tatsächliche Mieten). Das ist die Preisentwicklung bestehender Mietverhältnisse, nicht die Höhe der Miete.",
  jugendarbeitslosigkeit: "Wie viele von 100 jungen Menschen unter 25, die arbeiten könnten und wollen, keine Arbeit haben, obwohl sie aktiv suchen. Schüler und Studierende, die nicht arbeiten wollen, zählen nicht mit. Die Quote schwankt stärker als die allgemeine Arbeitslosenquote, weil die Gruppe kleiner ist.",
  neet: "Wie viele von 100 jungen Menschen zwischen 15 und 29 weder in einem Job noch in Schule, Lehre oder Studium sind (NEET steht für „not in employment, education or training“). Das zeigt, wie viele junge Menschen am Übergang in den Beruf nicht ankommen.",
  forschung: "Wie viel Geld in Forschung und Entwicklung fließt, in Prozent der gesamten Wirtschaftsleistung. Gezählt werden Ausgaben von Unternehmen, Hochschulen und Staat zusammen. Der EU-Zielwert liegt bei 3 % des BIP.",
  ausgabenBildung: "Wie viel der Staat für Bildung ausgibt (Schulen, Hochschulen, Kindergärten, Verwaltung), in Prozent der Wirtschaftsleistung. Bund, Länder und Gemeinden sind zusammengezählt. Die Zahl sagt nichts über die Qualität.",
  ausgabenGesundheit: "Wie viel der Staat für Gesundheit ausgibt (Spitäler, Ärzte, Medikamente, Prävention), in Prozent der Wirtschaftsleistung. Ausgaben der Sozialversicherung zählen dazu, private Zahlungen der Patienten nicht.",
  ausgabenVerteidigung: "Wie viel der Staat für Verteidigung ausgibt (Militär, Rüstung, militärische Hilfe), in Prozent der Wirtschaftsleistung. Das ist nach der internationalen Staatsausgaben-Gliederung (COFOG) berechnet und kann von NATO-Angaben abweichen.",
  ausgabenSoziales: "Wie viel der Staat für soziale Sicherung ausgibt (Pensionen, Arbeitslosengeld, Familienleistungen, Pflege), in Prozent der Wirtschaftsleistung. Das ist meist der größte Ausgabenblock des Staates.",
  genderPayGap: "Um wie viel Prozent der durchschnittliche Brutto-Stundenverdienst von Frauen unter dem der Männer liegt (unbereinigt, Unternehmen ab 10 Beschäftigten). Weil Stundenverdienste verglichen werden, wirken unterschiedliche Arbeitszeiten nicht direkt auf den Wert. Nicht herausgerechnet sind aber Unterschiede bei Branche, Beruf, Position und Berufserfahrung. Auch die Teilzeit hängt damit zusammen, denn Teilzeit ist häufiger in Branchen und Positionen mit niedrigerem Stundenlohn. Der Wert sagt daher nicht, ob für gleiche Arbeit unterschiedlich bezahlt wird.",
  treibhausgase: "Wie viele Treibhausgase (vor allem CO2, Methan und Lachgas, umgerechnet in CO2-Äquivalent) im Land im Jahr pro Einwohner ausgestoßen werden, in Tonnen. Ein niedrigerer Wert ist besser. Gezählt wird, was im Land entsteht, nicht was in importierten Waren steckt.",
  erneuerbare: "Wie groß der Anteil von Strom, Wärme und Treibstoff aus erneuerbaren Quellen (Wasser, Wind, Sonne, Biomasse) am gesamten Energieverbrauch ist. Wasserkraft macht in Österreich einen großen Teil aus. Ohne Wertung: Ob ein höherer Anteil besser ist, hängt davon ab, wie man Klimaschutz, Kosten und Versorgungssicherheit gewichtet. Dazu gibt es eigene Kennzahlen: Treibhausgasemissionen, Strompreise und Energieabhängigkeit.",
  energieabhaengigkeit: "Wie viel Prozent des Energiebedarfs eines Landes aus dem Ausland eingeführt werden müssen. Ein hoher Wert heißt: Das Land hängt stark von Importen ab, und Preise und Lieferungen liegen zum Teil in fremder Hand. Deshalb gilt ein niedrigerer Wert als besser. Ein Wert über 100 % ist möglich, wenn Vorräte aufgebaut werden.",
  nettozuwanderung: "Wie viele Menschen pro 1.000 Einwohner mehr zu- als wegziehen (Zuzüge minus Wegzüge, einschließlich statistischer Korrekturen). Ein negativer Wert heißt: Es ziehen mehr Menschen weg, als zuziehen.",
  asyl: "Wie viele Menschen pro 100.000 Einwohner in einem Jahr erstmals oder wiederholt einen Antrag auf Asyl stellen. Das zählt Anträge, nicht Entscheidungen und nicht, wie viele Menschen tatsächlich bleiben.",
  lebenszufriedenheit: "Wie zufrieden Menschen ab 16 mit ihrem Leben insgesamt sind, auf einer Skala von 0 (gar nicht zufrieden) bis 10 (völlig zufrieden), laut Befragung. Die Erhebung findet nur alle paar Jahre statt.",
  asylRueckstau: "Wie viele Monate es dauern würde, alle laufenden Asylverfahren zu entscheiden, wenn pro Monat so viele neue Anträge eingehen wie im aktuellen Monat. Das zeigt, wie schnell die Behörden Anträge abarbeiten, unabhängig davon, wie viele Menschen Anträge stellen. Nach einem plötzlichen Anstieg der Anträge steigt der Wert vorübergehend.",
  asylOffen: "Wie viele Menschen pro 100.000 Einwohner am Monatsende auf eine Entscheidung über ihren Asylantrag im Land warten. Gezählt wird, wo der Antrag gestellt wurde. Wer schon Schutz erhalten hat oder abgelehnt wurde, zählt nicht mehr dazu.",
  gefaengnis: "Wie viel Prozent der vorhandenen Haftplätze belegt sind. Über 100 % heißt, dass mehr Menschen inhaftiert sind, als Plätze vorhanden sind (Überbelegung). Das zeigt, wie ausgelastet das Strafvollzugssystem ist.",
  verurteilungen: "Wie viele Delikte in Österreich pro Jahr zu einer rechtskräftigen Verurteilung geführt haben, getrennt nach Mord, Körperverletzung, Sexualdelikten und Raub. Weniger Verurteilungen gelten hier als besser, in der Gesamtbilanz auf der Startseite zählt die Kennzahl aber nicht mit.",
  koerperverletzung: "Wie viele Fälle schwerer Körperverletzung die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Der Vergleich zwischen den Ländern ist schwierig: Die Zählweise und die Bereitschaft, Anzeige zu erstatten, unterscheiden sich stark. Die Zahl zeigt also nur bedingt, wo mehr Gewalt passiert.",
  betrug: "Wie viele Betrugsfälle die Polizei pro 100.000 Einwohner und Jahr erfasst hat, gleich ob Privatpersonen, Unternehmen oder der Staat betroffen sind. Die Länder definieren und zählen Betrug unterschiedlich, und gerade bei Internetbetrug ist die Anzeigebereitschaft verschieden. Ein höherer Wert heißt nicht automatisch mehr Taten.",
  diebstahl: "Wie viele Diebstähle ohne Gewalt und ohne Einbruch (zum Beispiel Taschen-, Fahrrad-, Laden- und Autodiebstahl) die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Das ist die häufigste Deliktart. Länder zählen unterschiedlich, und bei kleinen Diebstählen entscheidet oft die Anzeigebereitschaft. Ein höherer Wert heißt nicht automatisch mehr Taten.",
  computerdelikte: "Wie viele Delikte gegen Computersysteme (zum Beispiel unbefugter Zugriff, Hacking und Schadsoftware) die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Länder fassen den Begriff unterschiedlich weit, und viele Taten werden nicht angezeigt. Ein höherer Wert heißt nicht automatisch mehr Taten.",
  korruption: "Wie viele Korruptionsdelikte die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Die Länder fassen Korruption unterschiedlich weit, und Taten werden oft nur durch Ermittlungen entdeckt, nicht durch Anzeigen. Ein höherer Wert kann auch heißen, dass intensiver ermittelt wird.",
  bestechung: "Wie viele Fälle von Bestechung und Bestechlichkeit die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Es ist ein Teil der Korruptionsdelikte. Die Zahlen sind klein und schwanken stark, ein höherer Wert kann auch heißen, dass intensiver ermittelt wird.",
  geldwaesche: "Wie viele Fälle von Geldwäsche die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Die Zahlen hängen stark davon ab, wie intensiv kontrolliert und ermittelt wird und wie Banken Verdachtsfälle melden. Ein höherer Wert heißt nicht automatisch mehr Geldwäsche.",
  sexualdelikte: "Wie viele Fälle sexueller Gewalt (zum Beispiel Vergewaltigung und sexuelle Übergriffe) die Polizei pro 100.000 Einwohner und Jahr erfasst hat. Definitionen, Zählweise und Anzeigebereitschaft unterscheiden sich zwischen den Ländern stark, und viele Fälle werden nie angezeigt. Ein hoher Wert kann daher auch bedeuten, dass mehr angezeigt wird.",
  parteifoerderung: "Wie viel Geld Bund und Länder in einem Jahr an Parteien, ihre Parlaments- und Landtagsklubs und politische Akademien zahlen, in Millionen Euro. Die Höhe steigt meist mit der Inflation und den Beamtengehältern, nach Wahlen verschieben sich die Beträge zwischen den Parteien.",
  zivilgesellschaft: "Wie frei und unabhängig vom Staat Vereine, Bürgerinitiativen, Gewerkschaften und andere Organisationen arbeiten können und wie stark sie in der Politik angehört werden. Der Wert reicht von 0 (schwach) bis 1 (sehr stark) und beruht auf Einschätzungen von Fachleuten.",
  lohnanpassungen: "Um wie viel Prozent die Löhne und Gehälter je geleisteter Arbeitsstunde im Vergleich zum Vorjahr gestiegen sind, ohne Abzug der Inflation. Die Höhe der Lohnabschlüsse verhandeln die Sozialpartner, der Bund bestimmt direkt nur die Gehälter im öffentlichen Dienst.",
  durchschnittseinkommen: "Das durchschnittliche Nettoeinkommen je Person nach Steuern und Abgaben, einschließlich Pensionen und Sozialleistungen. Sehr hohe Einkommen ziehen den Durchschnitt nach oben, deshalb liegt er über dem mittleren Einkommen (Median). Der Trend wird um die Inflation bereinigt: Das Einkommen muss stärker steigen als die Preise, damit er als besser gilt.",
  kaufkraft: "Das mittlere Nettoeinkommen, umgerechnet in Kaufkraftstandards. Ein Euro ist nicht überall gleich viel wert: In einem teuren Land kauft man dafür weniger als in einem günstigen. Kaufkraftstandards rechnen das heraus und zeigen, was man sich mit dem Einkommen tatsächlich leisten kann, gemessen an einem EU-weiten Warenkorb. Der Trend wird um die EU-Inflation bereinigt.",
  terror: "Wie viele Terroranschläge (vollendete, gescheiterte und von den Behörden vereitelte) ein Land pro Jahr an Europol gemeldet hat, umgerechnet auf 10 Millionen Einwohner. Die Zahlen stammen aus dem jährlichen EU-Lagebericht zum Terrorismus (TE-SAT) und werden von Hand eingetragen. Die Zahlen sind klein, einzelne Anschläge verändern den Platz stark.",
  rating: "Wie zuverlässig ein Staat nach Einschätzung der Ratingagenturen S&P, Moody's und Fitch seine Schulden zurückzahlt. AAA ist die beste Note. Je besser die Note, desto niedriger sind die Zinsen, die das Land für seine Schulden zahlen muss. Der Platz beruht auf dem Durchschnitt der drei Agenturen.",
  erwerbsdauer: "Wie viele Jahre ein heute 15-Jähriger nach der Statistik im Lauf seines Lebens voraussichtlich am Arbeitsmarkt aktiv ist, also erwerbstätig oder arbeitssuchend. Das Ergebnis hängt vom Pensionsantritt, vom Berufseinstieg und von Unterbrechungen ab. Es ist nicht das gesetzliche Pensionsantrittsalter. Ob ein längeres Erwerbsleben besser ist, ist Ansichtssache: Es entlastet die Pensionskassen, bedeutet aber mehr Arbeitsjahre für den Einzelnen.",
  pensionsausgaben: "Wie viel Prozent der Wirtschaftsleistung ein Land für Pensionen und ähnliche Alters- und Hinterbliebenenleistungen ausgibt. 15 % heißt: Von jedem erwirtschafteten Euro gehen 15 Cent in Pensionen. Der Wert hängt davon ab, wie alt die Bevölkerung ist und wie hoch die Pensionen sind.",
  ersatzquote: "Wie hoch die Pensionen der 65- bis 74-Jährigen im Vergleich zu den Einkommen der 50- bis 59-Jährigen sind (Ersatzquote). 60 % heißt: Die Pension beträgt im Schnitt 60 % des Einkommens, das man vor der Pension hatte, vor Steuern.",
  altersarmut: "Wie viele von 100 Menschen ab 65 weniger als 60 % des mittleren Einkommens im Land zur Verfügung haben und deshalb nach EU-Definition armutsgefährdet sind. Das ist ein Maß dafür, wie weit Pensionen am unteren Rand vom Rest des Landes entfernt sind, nicht für absolute Armut.",
  industrie: "Wie stark die Industrie (Produktion, Bergbau, Energie- und Wasserversorgung, ohne Bau) real gewachsen ist, verglichen mit dem gleichen Quartal des Vorjahres. Die Inflation ist schon herausgerechnet. Die Industrie ist ein Teil der gesamten Wirtschaft und reagiert stärker auf Konjunktur und Exporte.",
  teilzeit: "Wie viele von 100 Erwerbstätigen zwischen 20 und 64 Jahren in Teilzeit arbeiten. Teilzeit heißt hier weniger als die übliche volle Wochenarbeitszeit. Eine hohe Quote kann freiwillig gewählt sein, etwa wegen Kinderbetreuung oder Work-Life-Balance, oder aus Mangel an Vollzeitstellen. Die Statistik unterscheidet das nicht, deshalb gibt es keine Wertung, nur den Vergleich.",
  beschaeftigung5564: "Wie viele von 100 Menschen zwischen 55 und 64 Jahren erwerbstätig sind. Der Wert zeigt, wie viele Ältere bis zur Pension im Arbeitsleben bleiben. Er hängt unter anderem davon ab, ab wann man in Pension gehen kann, ob die Arbeit gesundheitlich bis ins höhere Alter machbar ist und ob Betriebe ältere Beschäftigte einstellen und halten.",
  pensionsantrittsalter: "Ab welchem Alter man in dem jeweiligen Land nach dem Gesetz die reguläre Alterspension bekommt, hier für Männer. Das tatsächliche Antrittsalter liegt häufig darunter. Für Frauen gilt in Österreich, Polen, Kroatien und Rumänien noch ein niedrigeres Alter. In Österreich steigt es bis 2033 schrittweise auf 65.",
  marsh: "Wie gut ein Pensionssystem langfristig bezahlbar ist, laut dem Marsh CFA Institute Global Pension Index (Teilindex Nachhaltigkeit). Berücksichtigt werden unter anderem angespartes Pensionsvermögen, Altersstruktur, Staatsschulden und die Erwerbsquote Älterer. Der Index ist eine Bewertung einer Studie, keine amtliche Statistik, und enthält nur 14 der 27 EU-Länder.",
  durchschnittsalter: "Das Alter, das die Bevölkerung in zwei gleich große Hälften teilt (Medianalter, zum 1. Jänner): Die eine Hälfte der Menschen ist jünger, die andere älter. Ein höherer Wert heißt: Die Bevölkerung ist im Schnitt älter.",
  lebenserwartung: "Wie alt ein heute geborenes Kind im Durchschnitt wird, wenn die Sterberaten des Jahres sein Leben lang gelten würden. Frauen und Männer werden zusammen betrachtet. Frauen leben statistisch länger als Männer, das hebt den gemeinsamen Wert.",
  gesundeJahre: "Wie viele Jahre ein neugeborenes Kind im Durchschnitt ohne gesundheitliche Einschränkungen im Alltag leben wird (Healthy Life Years). Beruht auf Umfrageantworten in einer EU-Befragung. Das sind meist deutlich weniger Jahre als die Lebenserwartung insgesamt.",
  abhaengigkeit: "Wie viele Menschen ab 65 auf 100 Menschen zwischen 15 und 64 Jahren kommen. 30 heißt: Auf 100 Menschen im erwerbsfähigen Alter kommen 30 über 65. Je höher der Wert, desto mehr Ältere müssen von den Jüngeren mitgetragen werden, etwa über das Pensionssystem.",
  aktionaersquote: "Wie viele von 100 Haushalten börsennotierte Aktien besitzen (direkt gehalten, ohne Fonds), laut der Haushaltsbefragung der EZB und der Notenbanken. Die Erhebung gibt es nur alle paar Jahre und nicht für alle EU-Länder. Der Wert zeigt, wie verbreitet das Investieren in Aktien ist.",
  vermoegenssteuern: "Wie viel der Staat über Vermögenssteuern im weiteren Sinn einnimmt: Grundsteuern, Steuern auf Vermögen und Kapitalsteuern wie die Erbschafts- und Schenkungssteuer, gemessen an der Wirtschaftsleistung (BIP). Platz 1 hat die höchsten Steuern auf Vermögen. Ob das gut oder schlecht ist, hängt von der politischen Sicht ab.",
  eigentumsquote: "Wie viele von 100 Menschen in der eigenen Wohnung oder im eigenen Haus leben (Eigentum, auch mit laufendem Kredit). Der Rest wohnt zur Miete oder mietfrei. Gemessen wird der Anteil der Personen, nicht der Haushalte.",
  nettovermoegen: "Was ein Haushalt im Schnitt besitzt, nachdem alle Schulden abgezogen sind: Immobilien, Konten, Wertpapiere, Fahrzeuge und Firmenanteile. Der Durchschnitt wird von sehr reichen Haushalten stark nach oben gezogen und liegt deshalb deutlich über dem Median. Die Zahlen stammen aus der Haushaltsbefragung der EZB und der Notenbanken (22 EU-Länder, Welle 2023).",
  nettovermoegenMedian: "Das Nettovermögen (Besitz minus Schulden) des mittleren Haushalts: Die Hälfte der Haushalte hat weniger, die Hälfte mehr. Der Median zeigt die typische Lage besser als der Durchschnitt, weil sehr reiche Haushalte ihn nicht verzerren. Quelle ist die Haushaltsbefragung der EZB und der Notenbanken (22 EU-Länder, Welle 2023).",
  vermoegenAlter: "Wie sich das Nettovermögen (Besitz minus Schulden) eines Haushalts mit dem Alter der Referenzperson unterscheidet. Meist steigt es bis zur Pension und sinkt danach wieder. Es sind Momentaufnahmen verschiedener Jahrgänge, nicht der Lebensweg einzelner Menschen.",
  religion: "Wie sich Schülerinnen und Schüler (Wiener Pflichtschulen) und die Bevölkerung Österreichs auf Religionen und Konfessionen verteilen. Die Religion wird in Österreich nur an den Schulen laufend erfasst. Bundesweit gibt es nur eine Befragung von 2021. Die Zahlen sind eine reine Übersicht.",
  insolvenzenEU: "Wie stark sich die Zahl der Unternehmensinsolvenzen seit 2015 verändert hat (Index, 2015 = 100). Bei 200 gibt es doppelt so viele Insolvenzen wie 2015. Der Index zeigt nur die Entwicklung, keine absoluten Zahlen, denn die sind wegen unterschiedlicher Insolvenzrechte nicht vergleichbar. Als Startpunkt dient 2015, ein Jahr vor Corona-Hilfen und Zinswende. Jeder Startpunkt beeinflusst den Vergleich.",
  insolvenzen: "Wie viele Unternehmen in Österreich pro Jahr insolvent werden, laut KSV1870. Ein Vergleich mit anderen Ländern ist hier nicht möglich."
};

const INDICATORS = [
  { id: "arbeitslosigkeit", name: "Arbeitslosenquote", pfeilModus: "wert", takt: "monat", dataset: "une_rt_m",
    filter: "s_adj=SA&age=TOTAL&unit=PC_ACT&sex=T", absolut: { art: "personen", filter: "s_adj=SA&age=TOTAL&unit=THS_PER&sex=T" },
    einheit: "% der Erwerbspersonen, saisonbereinigt", rangText: "Platz 1 = niedrigste Arbeitslosenquote",
    typ: "niedrig", schwelle: 0.1, mock: { base: 3, step: 0.7 } },
  { id: "inflation", name: "Inflation", takt: "monat",
    dataset: "prc_hicp_minr", // ab Jan 2026 ECOICOP 2 (Dimension coicop18); der alte Datensatz prc_hicp_manr endet im Dez 2025
    filter: "unit=RCH_A&coicop18=TOTAL",
    einheit: "% Veränderung zum Vorjahresmonat", rangText: "Platz 1 = niedrigste Inflation",
    typ: "niedrig", schwelle: 0.2, mock: { base: 0.2, step: 0.35 } },
  { id: "wachstum", name: "Wirtschaftswachstum", takt: "quartal", dataset: "namq_10_gdp",
    filter: "unit=CLV_PCH_SM&s_adj=SCA&na_item=B1GQ", // BIP, preisbereinigt, saison- und kalenderbereinigt, Veränderung zum Vorjahresquartal
    einheit: "% Veränderung des BIP zum Vorjahresquartal (preis-, saison- und kalenderbereinigt)",
    rangText: "Platz 1 = höchstes Wirtschaftswachstum",
    typ: "hoch", schwelle: 0.2, mock: { base: -0.4, step: 0.35 } },
  { id: "industrie", name: "Industriewachstum", takt: "quartal", dataset: "namq_10_a10",
    filter: "nace_r2=B-E&na_item=B1G&unit=CLV_PCH_SM&s_adj=SCA", // Bruttowertschöpfung Industrie (inkl. Energie, ohne Bau), preisbereinigt, Veränderung zum Vorjahresquartal
    alternativen: [ { dataset: "namq_10_a10", filter: "nace_r2=B-E&na_item=B1G&unit=CLV_PCH_SM&s_adj=SCA" }, { dataset: "namq_10_a10", filter: "nace_r2=B-E&na_item=B1G&unit=CLV_PCH_SM&s_adj=SA" }, { dataset: "namq_10_a10", filter: "nace_r2=B-E&na_item=B1G&unit=CLV_PCH_SM" } ],
    einheit: "% Veränderung der Wertschöpfung der Industrie zum Vorjahresquartal (preis-, saison- und kalenderbereinigt)",
    rangText: "Platz 1 = höchstes Industriewachstum", maxAlter: 8, minLaender: 20,
    hinweis: "Ohne Wertung, weil das Industriewachstum schon im Wirtschaftswachstum steckt. Gemessen wird die Wertschöpfung von Bergbau, Industrie, Energie- und Wasserversorgung (ohne Bau). In kleinen Ländern können einzelne Großbetriebe die Zahl stark bewegen.",
    typ: "neutral", schwelle: 0.3, mock: { base: -1.2, step: 0.4 } },
  { id: "schulden", name: "Schuldenstand", takt: "quartal", dataset: "gov_10q_ggdebt", // Quartalsdaten sind aktueller als die Jahresdaten (gov_10dd_edpt1)
    filter: "unit=PC_GDP&sector=S13&na_item=GD", absolut: {}, // Maastricht-Schuldenstand des Staates
    einheit: "% des BIP, Staat insgesamt, Stand am Quartalsende", rangText: "Platz 1 = niedrigster Schuldenstand",
    typ: "niedrig", schwelle: 0.5, schwelleFix: true, mock: { base: 40, step: 5 } },
  { id: "defizit", name: "Defizit", takt: "jahr", dataset: "gov_10dd_edpt1",
    filter: "unit=PC_GDP&sector=S13&na_item=B9", absolut: { hochrechnen: true }, // Finanzierungssaldo des Staates, negativ = Defizit
    einheit: "% des BIP, Staat insgesamt (negativ = Defizit)",
    rangText: "Platz 1 = bester Budgetsaldo (höchster Überschuss bzw. kleinstes Defizit)",
    typ: "hoch", schwelle: 0.5, schwelleFix: true, mock: { base: -6, step: 0.6 } },
  { id: "geburtenrate", name: "Geburtenrate", takt: "jahr", dataset: "demo_find",
    filter: "indic_de=TOTFERRATE", // Gesamtfertilitätsrate: durchschnittliche Kinderzahl pro Frau
    alternativen: [ // falls Eurostat Datensatz oder Code anders benennt, werden diese der Reihe nach probiert
      { dataset: "demo_find", filter: "indic_de=TOTFERRT" },
      { dataset: "tps00199", filter: "indic_de=TOTFERRATE" },
      { dataset: "tps00199", filter: "indic_de=TOTFERRT" } ],
    maxAlter: 26, // Jahresdaten erscheinen mit 1 bis 2 Jahren Verzögerung
    einheit: "Kinder pro Frau (Gesamtfertilitätsrate)", suffix: "", diffEinheit: "Kinder pro Frau", dez: 2,
    rangText: "Platz 1 = höchste Geburtenrate (ohne Wertung, ob eine höhere oder niedrigere Geburtenrate besser ist)",
    typ: "neutral", schwelle: 0.03, zusatzDatei: "zusatz-geburten.json", mock: { base: 1.1, step: 0.05 } },
  { id: "staatsquote", name: "Staatsquote", takt: "jahr", dataset: "gov_10a_main",
    alternativen: [ { dataset: "gov_10a_exp", filter: "unit=PC_GDP&sector=S13&cofog99=TOTAL&na_item=TE" } ],
    filter: "unit=PC_GDP&sector=S13&na_item=TE", // Gesamtausgaben des Staates in % des BIP (gov_10a_main ist aktueller als gov_10a_exp)
    einheit: "% des BIP: gesamte Staatsausgaben", diffEinheit: "%",
    rangText: "Platz 1 = niedrigste Staatsquote (ohne Wertung, ob eine höhere oder niedrigere Quote besser ist)",
    typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, // Trend und Ranking ohne Wertung
    umstritten: true, // Wertung ist politisch umstritten: Hinweis wird angezeigt. typ "neutral" statt "niedrig" schaltet die Wertung ab.
    hinweis: "Der Trend wird neutral als höher oder niedriger angezeigt. Andere sehen einen hohen Staatsanteil als Vorteil, etwa für soziale Absicherung, Gesundheit und Bildung. Die Staatsquote zeigt, welcher Anteil der Wirtschaftsleistung (BIP) über den Staat ausgegeben wird.",
    maxAlter: 26, schwelle: 0.5, schwelleFix: true, mock: { base: 42, step: 1.6 } }
  ,{ id: "abgabenquote", name: "Steuer- und Abgabenquote", takt: "jahr", dataset: "gov_10a_taxag",
    filter: "unit=PC_GDP&sector=S13_S212&na_item=D2_D5_D91_D61_M_D995", // Steuern und Sozialbeiträge in % des BIP (Staat inklusive EU-Institutionen)
    alternativen: [ // falls Eurostat die Codes anders benennt, werden diese der Reihe nach probiert
      { dataset: "gov_10a_taxag", filter: "unit=PC_GDP&sector=S13&na_item=D2_D5_D61_D91_D995" },
      { dataset: "gov_10a_taxag", filter: "unit=PC_GDP&sector=S13_S212&na_item=D2_D5_D61_D91_D995_XD995" } ],
    quote: { dataset: "gov_10q_ggnfa", filter: "sector=S13&unit=MIO_EUR&s_adj=NSA", items: ["D2REC", "D5REC", "D61REC", "D91REC"], pflicht: ["D2REC", "D5REC", "D61REC"], // Summe: Steuern auf Produktion/Import, Einkommen/Vermögen, Sozialbeiträge, Vermögensteuern
      bipDataset: "namq_10_gdp", bipFilter: "unit=CP_MEUR&s_adj=NSA&na_item=B1GQ" },
    vorab: { dataset: "gov_10q_ggnfa", takt: "quartal", rueckblick: 4, maxAlter: 8, plausibel: [25, 60], basis: "unit=PC_GDP&s_adj=NSA", sektoren: ["S13"], // Quartalsdaten (Vorjahresquartal als Vergleich, wegen Saisoneffekten)
      passt: c => /D2/.test(c) && /D5/.test(c) && /D61/.test(c) },
    entdecke: { basis: "unit=PC_GDP", sektoren: ["S13_S212", "S13"], // Notlösung: Codes bei Eurostat nachschlagen (Summe aus Steuern D2, D5 und Sozialbeiträgen D61)
      passt: c => /D2/.test(c) && /D5/.test(c) && /D61/.test(c) } ,
    einheit: "% des BIP: Steuern und Sozialbeiträge (Quartalswerte: Summe der letzten 4 Quartale, ohne EU-Steuern)",
    rangText: "Platz 1 = niedrigste Steuer- und Abgabenquote (ohne Wertung, ob eine höhere oder niedrigere Quote besser ist)",
    typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, // Trend und Ranking ohne Wertung
    umstritten: true,
    hinweis: "Der Trend wird neutral als höher oder niedriger angezeigt. Andere sehen hohe Abgaben als Voraussetzung für Leistungen wie Pensionen, Gesundheit und Bildung. Die Quote zeigt, welcher Anteil der Wirtschaftsleistung (BIP) als Steuern und Sozialbeiträge an den Staat geht.",
    maxAlter: 26, schwelle: 0.5, schwelleFix: true, mock: { base: 33, step: 1.1, ohneCH: true } }
  ,{ id: "beschaeftigung", name: "Beschäftigungsquote", takt: "quartal", dataset: "lfsi_emp_q",
    filter: "indic_em=EMP_LFS&sex=T&age=Y20-64&unit=PC_POP&s_adj=SA", // Erwerbstätige 20 bis 64 Jahre in % der Bevölkerung, saisonbereinigt
    alternativen: [
      { dataset: "lfsi_emp_q", filter: "indic_em=EMP_LFS&sex=T&age=Y20-64&unit=PC_POP&s_adj=SA" },
      { dataset: "lfsi_emp_a", filter: "indic_em=EMP_LFS&sex=T&age=Y20-64&unit=PC_POP" } ],
    einheit: "% der 20- bis 64-Jährigen, saisonbereinigt", rangText: "Platz 1 = höchste Beschäftigungsquote",
    maxAlter: 12, typ: "hoch", schwelle: 0.2, schwelleFix: true, mock: { base: 66, step: 1.2 } }
  ,{ id: "bevoelkerung", name: "Bevölkerungswachstum", takt: "jahr", dataset: "demo_gind",
    filter: "indic_de=JAN", // Einwohner am 1. Jänner (demo_gind ist aktueller als demo_pjan); daraus wird das Wachstum zum Vorjahr berechnet
    alternativen: [ { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ],
    wachstum: true, dez: 2, suffix: " %", diffEinheit: "%",
    einheit: "% Veränderung der Einwohnerzahl (1. Jänner gegenüber 1. Jänner des Vorjahres)", rangText: "Platz 1 = stärkstes Bevölkerungswachstum",
    maxAlter: 26, typ: "neutral", schwelle: 0.15, mock: { base: 5000000, step: 1900000 } }
  ,{ id: "wachstum-pro-kopf", name: "Wachstum pro Kopf", takt: "jahr", dataset: "nama_10_pc",
    filter: "unit=CLV_PCH_PRE_HAB&na_item=B1GQ", // reales BIP je Einwohner (preisbereinigt), Veränderung zum Vorjahr
    einheit: "% Veränderung des realen BIP je Einwohner zum Vorjahr (preisbereinigt)", rangText: "Platz 1 = höchstes Wachstum pro Kopf",
    maxAlter: 26, typ: "hoch", schwelle: 0.3, mock: { base: -1, step: 0.4 } }
  ,{ id: "lebenshaltung", name: "Lebenshaltungskosten", takt: "jahr", dataset: "prc_ppp_ind",
    filter: "na_item=PLI_EU27_2020&ppp_cat=A01", // Preisniveau-Index: EU-27 = 100, gesamte Wirtschaftsleistung
    alternativen: [
      { dataset: "prc_ppp_ind", filter: "na_item=PLI_EU27_2020&ppp_cat=A0101" },
      { dataset: "prc_ppp_ind", filter: "na_item=PLI_EU27_2020&ppp_cat=A0102" },
      { dataset: "prc_ppp_ind_1", filter: "na_item=PLI_EU27_2020&ppp_cat=A01" } ],
    einheit: "Preisniveau-Index, EU-27 = 100 (Preise gegenüber dem EU-Durchschnitt)", suffix: "", diffEinheit: "Indexpunkte", dez: 1,
    rangText: "Platz 1 = niedrigstes Preisniveau", maxAlter: 26,
    ausblenden2025: true, // Kennzahl verschwindet, solange Eurostat keine Daten ab 2025 hat (ein Nachtrag fehlt)
    umstritten: true, // Wertung: höheres Preisniveau = schlechter (auch im Trend), aber mit Hinweis
    hinweis: "Ein höheres Preisniveau gilt hier als schlechter (höhere Lebenshaltungskosten). Es geht aber oft mit hohen Einkommen einher, und ein Anstieg gegenüber dem EU-Schnitt kann auch Aufholen bedeuten. Der Index vergleicht die Preise zwischen den Ländern, nicht die Teuerung über die Zeit (dafür siehe Inflation).",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 1, schwelleFix: true, mock: { base: 70, step: 3.5 } }
,{ id: "preisLebensmittel", name: "Preisniveau Lebensmittel", takt: "jahr", dataset: "prc_ppp_ind_1",
    filter: "indic_ppp=PLI_EU27_2020&ppp_cat18=A0101", // Preisniveau-Index, EU-27 = 100, Kategorie Nahrungsmittel und alkoholfreie Getränke
    einheit: "Preisniveau-Index, EU-27 = 100 (Preise für Nahrungsmittel und alkoholfreie Getränke gegenüber dem EU-Durchschnitt)", suffix: "", diffEinheit: "Indexpunkte", dez: 1,
    rangText: "Platz 1 = niedrigstes Preisniveau", maxAlter: 26,
    hinweis: "Verglichen werden Preise für denselben Warenkorb in Euro, nicht die Teuerung über die Zeit (dafür siehe Inflation). Hohe Preise gehen oft mit hohen Einkommen einher, deshalb zählt die Kennzahl nicht im Ranking, außer du wertest sie unter „Meine Sicht“ selbst.",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 1, schwelleFix: true, mock: { base: 80, step: 4 } }
,{ id: "preisWohnen", name: "Preisniveau Wohnen und Energie", takt: "jahr", dataset: "prc_ppp_ind_1",
    filter: "indic_ppp=PLI_EU27_2020&ppp_cat18=A0104", // Preisniveau-Index, EU-27 = 100, Kategorie Wohnung, Wasser, Strom, Gas und andere Brennstoffe (inklusive Mieten)
    einheit: "Preisniveau-Index, EU-27 = 100 (Preise für Wohnung, Wasser, Strom, Gas und andere Brennstoffe (inklusive Mieten) gegenüber dem EU-Durchschnitt)", suffix: "", diffEinheit: "Indexpunkte", dez: 1,
    rangText: "Platz 1 = niedrigstes Preisniveau", maxAlter: 26,
    hinweis: "Verglichen werden Preise für denselben Warenkorb in Euro, nicht die Teuerung über die Zeit (dafür siehe Inflation). Hohe Preise gehen oft mit hohen Einkommen einher, deshalb zählt die Kennzahl nicht im Ranking, außer du wertest sie unter „Meine Sicht“ selbst.",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 1, schwelleFix: true, mock: { base: 80, step: 4 } }
,{ id: "preisVerkehr", name: "Preisniveau Verkehr", takt: "jahr", dataset: "prc_ppp_ind_1",
    filter: "indic_ppp=PLI_EU27_2020&ppp_cat18=A0107", // Preisniveau-Index, EU-27 = 100, Kategorie Verkehr (Fahrzeuge, Treibstoffe, Verkehrsdienste)
    einheit: "Preisniveau-Index, EU-27 = 100 (Preise für Verkehr (Fahrzeuge, Treibstoffe, Verkehrsdienste) gegenüber dem EU-Durchschnitt)", suffix: "", diffEinheit: "Indexpunkte", dez: 1,
    rangText: "Platz 1 = niedrigstes Preisniveau", maxAlter: 26,
    hinweis: "Verglichen werden Preise für denselben Warenkorb in Euro, nicht die Teuerung über die Zeit (dafür siehe Inflation). Hohe Preise gehen oft mit hohen Einkommen einher, deshalb zählt die Kennzahl nicht im Ranking, außer du wertest sie unter „Meine Sicht“ selbst.",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 1, schwelleFix: true, mock: { base: 80, step: 4 } }
,{ id: "preisRestaurants", name: "Preisniveau Restaurants und Hotels", takt: "jahr", dataset: "prc_ppp_ind_1",
    filter: "indic_ppp=PLI_EU27_2020&ppp_cat18=A0111", // Preisniveau-Index, EU-27 = 100, Kategorie Restaurants und Beherbergung
    einheit: "Preisniveau-Index, EU-27 = 100 (Preise für Restaurants und Beherbergung gegenüber dem EU-Durchschnitt)", suffix: "", diffEinheit: "Indexpunkte", dez: 1,
    rangText: "Platz 1 = niedrigstes Preisniveau", maxAlter: 26,
    hinweis: "Verglichen werden Preise für denselben Warenkorb in Euro, nicht die Teuerung über die Zeit (dafür siehe Inflation). Hohe Preise gehen oft mit hohen Einkommen einher, deshalb zählt die Kennzahl nicht im Ranking, außer du wertest sie unter „Meine Sicht“ selbst.",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 1, schwelleFix: true, mock: { base: 80, step: 4 } }
,{ id: "kerninflation", name: "Kerninflation", takt: "monat", dataset: "prc_hicp_minr",
    filter: "unit=RCH_A&coicop18=TOT_X_NRG_FOOD", // harmonisierte Inflation ohne Energie, Lebensmittel, Alkohol und Tabak
    einheit: "% Veränderung der Verbraucherpreise ohne Energie, Lebensmittel, Alkohol und Tabak zum Vorjahresmonat", rangText: "Platz 1 = niedrigste Kerninflation",
    hinweis: "Ohne Wertung, weil sie schon in der Inflation insgesamt steckt. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit der Inflation zusammen als eine Kennzahl (Mittel der Plätze).",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.2, mock: { base: 0.4, step: 0.25 } }
,{ id: "inflationLebensmittel", name: "Inflation Lebensmittel", takt: "monat", dataset: "prc_hicp_minr",
    filter: "unit=RCH_A&coicop18=CP01", // harmonisierte Inflation, Hauptgruppe Nahrungsmittel und alkoholfreie Getränke
    einheit: "% Veränderung der Preise für Nahrungsmittel und alkoholfreie Getränke zum Vorjahresmonat", rangText: "Platz 1 = niedrigste Teuerung",
    hinweis: "Ohne Wertung, weil der Teilbereich schon in der Inflation insgesamt steckt. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit der Inflation zusammen als eine Kennzahl (Mittel der Plätze).",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.2, mock: { base: 0.5, step: 0.4 } }
,{ id: "inflationWohnen", name: "Inflation Wohnen und Energie", takt: "monat", dataset: "prc_hicp_minr",
    filter: "unit=RCH_A&coicop18=CP04", // harmonisierte Inflation, Hauptgruppe Wohnung, Wasser, Strom, Gas und andere Brennstoffe (inklusive Mieten)
    einheit: "% Veränderung der Preise für Wohnung, Wasser, Strom, Gas und andere Brennstoffe (inklusive Mieten) zum Vorjahresmonat", rangText: "Platz 1 = niedrigste Teuerung",
    hinweis: "Ohne Wertung, weil der Teilbereich schon in der Inflation insgesamt steckt. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit der Inflation zusammen als eine Kennzahl (Mittel der Plätze).",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.2, mock: { base: 0.5, step: 0.4 } }
,{ id: "inflationVerkehr", name: "Inflation Verkehr", takt: "monat", dataset: "prc_hicp_minr",
    filter: "unit=RCH_A&coicop18=CP07", // harmonisierte Inflation, Hauptgruppe Verkehr (Fahrzeuge, Treibstoffe, Verkehrsdienste)
    einheit: "% Veränderung der Preise für Verkehr (Fahrzeuge, Treibstoffe, Verkehrsdienste) zum Vorjahresmonat", rangText: "Platz 1 = niedrigste Teuerung",
    hinweis: "Ohne Wertung, weil der Teilbereich schon in der Inflation insgesamt steckt. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit der Inflation zusammen als eine Kennzahl (Mittel der Plätze).",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.2, mock: { base: 0.5, step: 0.4 } }

  ,{ id: "immobilien", name: "Immobilienpreis-Entwicklung", takt: "quartal", dataset: "prc_hpi_q",
    filter: "unit=I15_Q&purchase=TOTAL", // Preisindex für Wohnimmobilien (gekaufte Wohnungen und Häuser, neu und gebraucht), 2015 = 100
    alternativen: [ { dataset: "prc_hpi_q", filter: "unit=I15_Q&purchase=DW_EXST" } ],
    seitRegierung: true, // gezeigt wird die Preisänderung seit dem Amtsantritt der Regierung (Basis: Quartal des Amtsantritts = 0 %)
    keinStart: true, // der Platz beim Amtsantritt wäre für alle gleich, deshalb kein Vergleich "seit Amtsantritt"
    maxAlter: 8, dez: 1, suffix: " %", diffEinheit: "%",
    einheit: "% Preisänderung von Wohnimmobilien seit dem Quartal des Amtsantritts (Preisindex, ohne Inflationsbereinigung)",
    rangText: "Platz 1 = geringster Preisanstieg seit Amtsantritt",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true,
    hinweis: "Steigende Immobilienpreise nützen Eigentümern und belasten Käufer, Mieter und Familien, die erst kaufen wollen. Gezeigt wird die Veränderung des Preisindex der Wohnimmobilien (Wohnungen und Häuser, neu und gebraucht) gegenüber dem Quartal des Amtsantritts.",
    schwelle: 0.5, mock: { base: 100, step: 3 } }
  ,{ id: "einkommen", name: "Medianeinkommen", takt: "jahr", dataset: "ilc_di03", real: true,
    filter: "statinfo=MED_EI&age=TOTAL&sex=T&unit=EUR", // mittleres (Median-)Nettoeinkommen je Person, nach Haushaltsgröße gewichtet (EU-SILC)
    alternativen: [
      { dataset: "ilc_di03", filter: "statinfo=MED_EI&age=Y_GE16&sex=T&unit=EUR" },
      { dataset: "ilc_di03", filter: "statinfo=MED_EI&age=Y_GE18&sex=T&unit=EUR" } ],
    maxAlter: 26, dez: 0, suffix: " €", diffEinheit: "Euro",
    einheit: "Euro pro Jahr: Median des verfügbaren Nettoeinkommens je Person (nach Haushaltsgröße gewichtet), EU-SILC-Erhebung",
    rangText: "Platz 1 = höchstes Medianeinkommen (in Euro)", typ: "hoch", schwelle: 250, schwelleFix: true, mock: { base: 8000, step: 2400 } }
  ,{ id: "durchschnittseinkommen", name: "Durchschnittseinkommen", takt: "jahr", dataset: "ilc_di03", real: true,
    filter: "statinfo=MEAN_EI&age=TOTAL&sex=T&unit=EUR", // durchschnittliches Nettoeinkommen je Person (EU-SILC), nach Haushaltsgröße gewichtet
    alternativen: [ { dataset: "ilc_di03", filter: "statinfo=MEAN_EI&age=Y_GE16&sex=T&unit=EUR" } ],
    maxAlter: 26, dez: 0, suffix: " €", diffEinheit: "Euro",
    einheit: "Euro pro Jahr: Durchschnitt des verfügbaren Nettoeinkommens je Person (nach Haushaltsgröße gewichtet), EU-SILC-Erhebung",
    rangText: "Platz 1 = höchstes Durchschnittseinkommen (in Euro)", typ: "hoch", schwelle: 300, schwelleFix: true,
    hinweis: "Der Durchschnitt liegt meist über dem Median, weil wenige sehr hohe Einkommen ihn nach oben ziehen. Je größer der Abstand zum Median, desto ungleicher sind die Einkommen verteilt. Beide Werte stehen als eigene Kennzahlen bereit.",
    mock: { base: 9000, step: 2500 } }
  ,{ id: "lohnanpassungen", name: "Lohnanpassungen", takt: "jahr", dataset: "lc_lci_r2_a",
    filter: "lcstruct=D11&nace_r2=B-S&unit=PCH_PRE", // Löhne und Gehälter je geleistete Stunde, Industrie, Bau und Dienstleistungen, Veränderung zum Vorjahr
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "Prozentpunkte",
    einheit: "% Veränderung der Löhne und Gehälter je geleistete Stunde gegenüber dem Vorjahr (Industrie, Bau und Dienstleistungen)",
    rangText: "Platz 1 = höchstes Lohnwachstum", typ: "neutral", trendNeutral: true, umstritten: true, schwelle: 0.5, schwelleFix: true,
    hinweis: "Gezeigt wird der nominale Lohnanstieg ohne Abzug der Inflation. In Ländern mit hoher Inflation ist er meist höher, ohne dass die Löhne real stärker steigen. Er sagt auch nichts darüber, ob der Anstieg für Beschäftigte und für die Wettbewerbsfähigkeit der Betriebe gut ist, deshalb gibt es keine Wertung. Es sind Stundenlöhne, die Jahreseinkommen können sich wegen geänderter Arbeitszeit anders entwickeln.",
    mock: { base: 4, step: 0.4 } }
  ,{ id: "kaufkraft", name: "Kaufkraft", takt: "jahr", dataset: "ilc_di03", real: "EU",
    filter: "statinfo=MED_EI&age=TOTAL&sex=T&unit=PPS", // Median-Nettoeinkommen in Kaufkraftstandards (PPS)
    alternativen: [ { dataset: "ilc_di03", filter: "statinfo=MED_EI&age=Y_GE16&sex=T&unit=PPS" } ],
    maxAlter: 26, dez: 0, suffix: " PPS", diffEinheit: "PPS",
    einheit: "PPS (Kaufkraftstandard) pro Jahr: Median des verfügbaren Nettoeinkommens je Person, bereinigt um die Preisunterschiede zwischen den Ländern",
    rangText: "Platz 1 = höchste Kaufkraft", typ: "hoch", schwelle: 250, schwelleFix: true, mock: { base: 8500, step: 2000 } }
  ,{ id: "wachstum-privat", name: "Wachstum ohne Staat", takt: "quartal", dataset: "namq_10_gdp",
    filter: "unit=CLV_PCH_SM&s_adj=SCA&na_item=B1GQ", // Platzhalter (im Test), echte Berechnung: berechnePrivat()
    privat: true, // BIP-Wachstum minus Beitrag des Staatskonsums (Anteil am BIP x Wachstum des Staatskonsums)
    einheit: "%: BIP-Wachstum zum Vorjahresquartal minus Wachstumsbeitrag des Staatskonsums (preis- und saisonbereinigt)", suffix: " %", diffEinheit: "%",
    rangText: "Platz 1 = höchstes Wachstum ohne den Beitrag des Staates", maxAlter: 8,
    umstritten: true,
    hinweis: "Die Rechnung ist eine Näherung: Der Beitrag des Staates wird über die Kosten gemessen (Gehälter und Käufe des Staates), nicht über den Nutzen von Schulen, Spitälern oder Polizei. Staatsinvestitionen sind in den Quartalsdaten nicht getrennt ausgewiesen und fehlen deshalb. Pensionen und andere Sozialleistungen zählen nicht als Staatsausgaben im BIP, sie wirken erst über den Konsum der Empfänger.",
    typ: "neutral", schwelle: 0.3, mock: { base: -0.6, step: 0.3 } }
  ,{ id: "benzin", name: "Benzinpreise", takt: "monat", dataset: "une_rt_m", filter: "x=y", // Platzhalter, echte Quelle: Ölbulletin (berechneOel)
    oel: { produkt: "euro95" }, // Euro-super 95
    einheit: "Cent pro Liter Euro-super 95 an der Tankstelle, inklusive Steuern, Monatsdurchschnitt", suffix: " ct", diffEinheit: "Cent pro Liter", dez: 1,
    rangText: "Platz 1 = niedrigster Benzinpreis", maxAlter: 3,
    hinweis: "Ohne Wertung: Niedrige Preise entlasten Haushalte, hohe sollen beim Klimaschutz helfen. Quelle ist das Weekly Oil Bulletin der EU-Kommission (Wochenpreise, hier als Monatsdurchschnitt). Ein großer Teil des Preises sind Steuern und Abgaben, die sich zwischen den Ländern stark unterscheiden. Der laufende Monat ist ein Durchschnitt der bisher gemeldeten Wochen.",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 2, mock: { base: 130, step: 4 } }
  ,{ id: "diesel", name: "Dieselpreise", takt: "monat", dataset: "une_rt_m", filter: "x=y",
    oel: { produkt: "diesel" },
    einheit: "Cent pro Liter Diesel an der Tankstelle, inklusive Steuern, Monatsdurchschnitt", suffix: " ct", diffEinheit: "Cent pro Liter", dez: 1,
    rangText: "Platz 1 = niedrigster Dieselpreis", maxAlter: 3,
    hinweis: "Ohne Wertung: Niedrige Preise entlasten Haushalte, hohe sollen beim Klimaschutz helfen. Quelle ist das Weekly Oil Bulletin der EU-Kommission (Wochenpreise, hier als Monatsdurchschnitt). Ein großer Teil des Preises sind Steuern und Abgaben, die sich zwischen den Ländern stark unterscheiden. Der laufende Monat ist ein Durchschnitt der bisher gemeldeten Wochen.",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 2, mock: { base: 135, step: 4 } }
  ,{ id: "heizoel", name: "Heizölpreise", takt: "monat", dataset: "une_rt_m", filter: "x=y",
    oel: { produkt: "heating_oil" },
    einheit: "Cent pro Liter Heizöl (extraleicht), inklusive Steuern, Monatsdurchschnitt", suffix: " ct", diffEinheit: "Cent pro Liter", dez: 1,
    rangText: "Platz 1 = niedrigster Heizölpreis", maxAlter: 3,
    hinweis: "Ohne Wertung: Niedrige Preise entlasten Haushalte, hohe sollen beim Klimaschutz helfen. Quelle ist das Weekly Oil Bulletin der EU-Kommission (Wochenpreise, hier als Monatsdurchschnitt). Steuern und Abgaben unterscheiden sich zwischen den Ländern stark. Wie wichtig Heizöl ist, ist von Land zu Land sehr verschieden: Bei den Ländern in der Tabelle zeigt ein Tipp auf den Wert, wie viel Prozent des Energieverbrauchs der Haushalte auf Erdöl und Erdölprodukte (überwiegend Heizöl) entfallen.",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 2, mock: { base: 100, step: 4 } }
  ,{ id: "gaspreis", name: "Gaspreise für Haushalte", takt: "halbjahr", dataset: "nrg_pc_202",
    filter: "siec=G3000&nrg_cons=GJ20-199&unit=KWH&tax=I_TAX&currency=EUR", // Haushalte mit 20 bis 200 GJ Jahresverbrauch, inklusive aller Steuern und Abgaben
    faktor: 100, dez: 1, suffix: " ct", diffEinheit: "Cent pro kWh",
    einheit: "Cent pro kWh, Haushalte mit 20 bis 200 Gigajoule Jahresverbrauch, inklusive Steuern und Abgaben (Halbjahreswerte)",
    rangText: "Platz 1 = niedrigster Gaspreis", maxAlter: 14, minLaender: 20,
    hinweis: "Ohne Wertung: Niedrige Preise entlasten Haushalte, hohe sollen beim Klimaschutz helfen. Verglichen wird der Gaspreis. Fernwärme, die in Österreich viele Haushalte nutzen, ist in dieser Statistik nicht enthalten.",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 1, mock: { base: 7, step: 1 } }
  ,{ id: "sicherheitsgefuehl", name: "Wahrgenommene Kriminalität im Wohnumfeld", takt: "jahr", dataset: "sdg_16_20",
    umfrage: "Umfragewert: Wie viele Menschen Kriminalität in ihrer Wohngegend als Problem empfinden. Das muss nicht der tatsächlichen Kriminalität entsprechen.",
    filter: "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC", alternativen: [ { dataset: "sdg_16_20", filter: "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC" } ],
    maxAlter: 48, rueckblick: 3, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Bevölkerung, der Kriminalität, Gewalt oder Vandalismus in der Wohngegend meldet (Befragung EU-SILC)", rangText: "Platz 1 = geringster Anteil, der Kriminalität in der Gegend meldet",
    hinweis: "Subjektives Empfinden aus einer Haushaltsbefragung, kein Maß für tatsächliche Straftaten. Das Sicherheitsgefühl hängt auch von Medien, Stadtanteil und Erwartungen ab.",
    typ: "niedrig", schwelle: 1, mock: { base: 12, step: 1 } }
  ,{ id: "insolvenzenEU", name: "Insolvenzen im EU-Vergleich", takt: "quartal", dataset: "sts_rb_q",
    filter: "indic_bt=BKRT&nace_r2=B-S_X_O&s_adj=NSA&unit=I15", // Insolvenzanmeldungen, Index 2015 = 100 (Rückfall auf 2021 = 100 siehe alternativen)
    alternativen: [
      { dataset: "sts_rb_q", filter: "indic_bt=BKRT&nace_r2=B-S_X_O&s_adj=NSA&unit=I21" },
      { dataset: "sts_rb_q", filter: "indic_bt=BKRT&nace_r2=B-S_X_O&s_adj=SCA&unit=I15" },
      { dataset: "sts_rb_q", filter: "indic_bt=BKRT&nace_r2=B-S_X_O&s_adj=SCA&unit=I21" },
      { dataset: "sts_rb_q", filter: "indic_bt=BKRT&nace_r2=B-S_X_O_S94&s_adj=NSA&unit=I21" },
      { dataset: "sts_rb_q", filter: "indic_bt=BKRT&nace_r2=B-S_X_O_S94&s_adj=SCA&unit=I21" } ],
    maxAlter: 12, minLaender: 12, dez: 0, suffix: "", diffEinheit: "Indexpunkte",
    einheit: "Index der Insolvenzanmeldungen, 2015 = 100", rangText: "Platz 1 = niedrigster Index (geringster Anstieg der Insolvenzen seit 2015)",
    hinweis: "Zählweise und Insolvenzrecht unterscheiden sich je Land, deshalb vergleicht dieser Index nur die Entwicklung gegenüber dem jeweils eigenen Land im Jahr 2015. Die Hilfen und Aussetzungen in der Corona-Zeit haben die Zahlen 2020 bis 2022 gedrückt, der Anstieg danach ist daher teils ein Aufholeffekt.",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 5, mock: { base: 110, step: 6 } }
  ,{ id: "erwerbsdauer", name: "Dauer des Erwerbslebens", takt: "jahr", dataset: "lfsi_exi_a",
    filter: "sex=T", alternativen: [ { dataset: "lfsi_dwl_a", filter: "sex=T" } ],
    maxAlter: 26, dez: 1, suffix: " Jahre", diffEinheit: "Jahre", minLaender: 20,
    einheit: "Erwartete Jahre im Erwerbsleben (Erwerbstätige und Arbeitssuchende), in Jahren", rangText: "Platz 1 = längstes Erwerbsleben",
    typ: "neutral", trendNeutral: true, umstritten: true, schwelle: 0.1, schwelleFix: true, mock: { base: 61, step: 0.4 } }
  ,{ id: "pensionsausgaben", name: "Pensionsausgaben", takt: "jahr", dataset: "spr_exp_pens",
    filter: "unit=PC_GDP&spdepb=TOTAL&spdepm=TOTAL", absolut: { hochrechnen: true }, alternativen: [ { dataset: "spr_exp_pens", filter: "unit=PC_GDP&spdepb=TOTAL&spdepm=TOTAL" } ],
    maxAlter: 36, dez: 1, suffix: " %", diffEinheit: "% des BIP", minLaender: 20,
    einheit: "Pensionsausgaben in % des BIP", rangText: "Platz 1 = niedrigste Pensionsausgaben (ohne Wertung, ob höhere oder niedrigere Ausgaben besser sind)",
    hinweis: "Der Trend wird neutral als höher oder niedriger angezeigt. Niedrigere Ausgaben entlasten den Staatshaushalt, höhere Ausgaben können aber auch höhere Pensionen bedeuten. Die Ausgaben hängen außerdem vom Altersaufbau der Bevölkerung ab, und hohe Ausgaben bedeuten nicht automatisch hohe Pensionen.",
    typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, umstritten: true, schwelleFix: true, schwelle: 0.2, mock: { base: 11, step: 0.4 } }
  ,{ id: "ersatzquote", name: "Pensionshöhe (Ersatzquote)", takt: "jahr", dataset: "ilc_pnp3", faktor: 100,
    filter: "sex=T", alternativen: [ { dataset: "ilc_pnp3", filter: "sex=T&indic_il=AGG_RR" }, { dataset: "ilc_pnp3", filter: "sex=T&unit=PC" } ],
    maxAlter: 26, dez: 0, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Pensionen (65 bis 74 Jahre) in % der Einkommen der 50- bis 59-Jährigen", rangText: "Platz 1 = höchste Ersatzquote (ohne Wertung)",
    hinweis: "Eine höhere Ersatzquote bedeutet höhere Pensionen im Verhältnis zum früheren Einkommen, kostet das System aber mehr. Ob höhere Pensionen besser sind, hängt davon ab, wie viel Beitragszahler und Staat dafür aufbringen sollen, deshalb steht die Kennzahl ohne Wertung.",
    typ: "neutral", umstritten: true, schwelle: 1, schwelleFix: true, mock: { base: 55, step: 3 } }
  ,{ id: "altersarmut", name: "Armutsgefährdung ab 65", takt: "jahr", dataset: "ilc_li02",
    filter: "statinfo=MED_EI&age=Y_GE65&sex=T&unit=PC&rskpovth=B_60", alternativen: [ { dataset: "ilc_li02", filter: "statinfo=MEAN_EI&age=Y_GE65&sex=T&unit=PC&rskpovth=B_60" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Menschen ab 65 mit weniger als 60 % des mittleren Einkommens", rangText: "Platz 1 = niedrigste Armutsgefährdung ab 65",
    hinweis: "Die Armutsgefährdungsschwelle liegt bei 60 % des mittleren Einkommens im jeweiligen Land. Das misst die Ungleichheit im Land, nicht den absoluten Lebensstandard.",
    typ: "niedrig", schwelle: 0.3, mock: { base: 15, step: 1.2 } }
  ,{ id: "teilzeit", name: "Teilzeitquote", takt: "jahr", dataset: "lfsa_eppgan",
    filter: "sex=T&age=Y20-64&unit=PC&citizen=TOTAL", alternativen: [ { dataset: "lfsa_eppgan", filter: "sex=T&age=Y20-64&unit=PC&citizen=TOTAL" }, { dataset: "lfsa_eppgan", filter: "sex=T&age=Y20-64&citizen=TOTAL" }, { dataset: "lfsi_pt_a", filter: "indic_em=PT_PC_EMP&sex=T&age=Y20-64&unit=PC_EMP" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 24,
    einheit: "Teilzeitbeschäftigte 20 bis 64 Jahre in % aller Erwerbstätigen dieser Altersgruppe", rangText: "Platz 1 = höchste Teilzeitquote",
    hinweis: "Eine hohe Teilzeitquote kann freiwillig gewählt sein (etwa wegen Kinderbetreuung oder Work-Life-Balance) oder an fehlenden Vollzeitstellen liegen. Die Statistik unterscheidet das nicht.",
    typ: "neutral", trendNeutral: true, schwelle: 0.3, schwelleFix: true, mock: { base: 28, step: 0.6 } }
  ,{ id: "beschaeftigung5564", name: "Beschäftigung der 55- bis 64-Jährigen", takt: "jahr", dataset: "lfsi_emp_a",
    filter: "indic_em=EMP_LFS&sex=T&age=Y55-64&unit=PC_POP", alternativen: [ { dataset: "lfsa_ergan", filter: "sex=T&age=Y55-64&unit=PC" }, { dataset: "lfsa_ergan", filter: "sex=T&age=Y55-64" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Erwerbstätige 55 bis 64 Jahre in % der Bevölkerung dieser Altersgruppe", rangText: "Platz 1 = höchste Beschäftigungsquote Älterer",
    typ: "hoch", schwelle: 0.5, schwelleFix: true, mock: { base: 55, step: 1.5 } }
  ,{ id: "durchschnittsalter", name: "Alter der Bevölkerung", takt: "jahr", dataset: "demo_pjanind",
    filter: "indic_de=MEDAGEPOP", alternativen: [ { dataset: "demo_pjanind", filter: "indic_de=MEDAGEPOP" }, { dataset: "demo_pjanind", filter: "indic_de=MEANAGEPOP" }, { dataset: "demo_pjanind", filter: "indic_de=MEDAGE" } ],
    maxAlter: 26, dez: 1, suffix: " Jahre", diffEinheit: "Jahre", minLaender: 20,
    einheit: "Medianalter der Bevölkerung zum 1. Jänner (die Hälfte ist jünger, die Hälfte älter)", rangText: "Platz 1 = höchstes Alter",
    hinweis: "Es ist das Medianalter, nicht der Durchschnitt: Die eine Hälfte der Bevölkerung ist jünger, die andere älter. Eine ältere Bevölkerung belastet das Pensionssystem, bedeutet aber auch Wohlstand und gute Gesundheitsversorgung.",
    typ: "neutral", trendNeutral: true, umstritten: true, schwelle: 0.1, schwelleFix: true, mock: { base: 43, step: 0.4 } }
  ,{ id: "lebenserwartung", name: "Lebenserwartung", takt: "jahr", dataset: "demo_mlexpec",
    filter: "sex=T&age=Y_LT1&unit=YR", alternativen: [ { dataset: "demo_mlexpec", filter: "sex=T&age=Y_LT1" }, { dataset: "demo_mlexpec", filter: "sex=T&age=Y0" } ],
    maxAlter: 26, dez: 1, suffix: " Jahre", diffEinheit: "Jahre", minLaender: 20,
    einheit: "Lebenserwartung bei der Geburt in Jahren, Frauen und Männer zusammen", rangText: "Platz 1 = höchste Lebenserwartung",
    typ: "hoch", schwelle: 0.1, schwelleFix: true, mock: { base: 79, step: 0.5 } }
  ,{ id: "gesundeJahre", name: "Gesunde Lebensjahre", takt: "jahr", dataset: "hlth_hlye",
    umfrage: "Umfragewert: Ob man sich im Alltag wegen eines Gesundheitsproblems dauerhaft eingeschränkt fühlt. Länder sind nur eingeschränkt vergleichbar.",
    filter: "sex=T&unit=YR&hlth_hle=HLY_Y0", alternativen: [ { dataset: "hlth_hlye", filter: "sex=T&unit=YR&hlth_hle=HLY_Y0" } ],
    maxAlter: 26, dez: 1, suffix: " Jahre", diffEinheit: "Jahre", minLaender: 20,
    einheit: "Gesunde Lebensjahre bei der Geburt (Jahre ohne gesundheitliche Einschränkung), Frauen und Männer zusammen", rangText: "Platz 1 = meiste gesunde Lebensjahre",
    hinweis: "Beruht auf Umfrageantworten in der EU-Haushaltsbefragung (EU-SILC), nicht auf ärztlichen Untersuchungen. Die Fragestellung wird in den Ländern unterschiedlich verstanden.",
    ausblenden2025: true,
    typ: "hoch", schwelle: 0.3, schwelleFix: true, mock: { base: 62, step: 1.2 } }
  ,{ id: "abhaengigkeit", name: "Altersabhängigkeitsquote", takt: "jahr", dataset: "demo_pjanind",
    filter: "indic_de=OLDDEP1", alternativen: [ { dataset: "demo_pjanind", filter: "indic_de=OLDDEP1" }, { dataset: "demo_pjanind", filter: "indic_de=OLDDEP" }, { dataset: "demo_pjanind", filter: "indic_de=OLDDEP2" } ],
    maxAlter: 26, dez: 1, suffix: "", diffEinheit: "Personen je 100", minLaender: 20,
    einheit: "Menschen ab 65 je 100 Menschen im Alter von 15 bis 64 Jahren", rangText: "Platz 1 = niedrigste Quote",
    hinweis: "Ohne Wertung, weil sie einen Zustand beschreibt und keine Leistung. Zeigt die Altersstruktur. Eine höhere Quote bedeutet mehr Ältere je Erwerbsfähigem und damit mehr Druck auf das Pensionssystem. Sie hängt auch von der Zuwanderung und der Beschäftigung ab.",
    typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 0.5, schwelleFix: true, mock: { base: 28, step: 1.5 } }
  ,{ id: "toetung", name: "Tötungsdelikte", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0101&unit=P_HTHAB", // vorsätzliche Tötung, von der Polizei erfasst, pro 100.000 Einwohner
    alternativen: [ { dataset: "crim_off_cat", filter: "iccs=ICCS0101&unit=P_HTHAB" } ],
    maxAlter: 26, dez: 2, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 20,
    einheit: "Von der Polizei erfasste Fälle vorsätzlicher Tötung pro 100.000 Einwohner", rangText: "Platz 1 = wenigste Tötungsdelikte pro Einwohner",
    typ: "niedrig", schwelle: 0.05, mock: { base: 0.5, step: 0.2 } }
  ,{ id: "raub", name: "Raubdelikte", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0401&unit=P_HTHAB", // Raub, von der Polizei erfasst, pro 100.000 Einwohner
    maxAlter: 26, dez: 1, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 20,
    einheit: "Von der Polizei erfasste Raubdelikte pro 100.000 Einwohner", rangText: "Platz 1 = wenigste Raubdelikte pro Einwohner",
    hinweis: "Die Zahlen beruhen auf Polizeistatistiken. Wie Delikte gezählt und erfasst werden, unterscheidet sich zwischen den Ländern, ein hoher Wert kann auch an besserer Erfassung oder höherer Anzeigebereitschaft liegen.",
    typ: "niedrig", schwelle: 2, mock: { base: 15, step: 6 } }
  ,{ id: "einbruch", name: "Wohnungseinbrüche", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS050211&unit=P_HTHAB", // Einbruch in Privatwohnungen, pro 100.000 Einwohner
    alternativen: [ { dataset: "crim_off_cat", filter: "iccs=ICCS05012&unit=P_HTHAB" }, { dataset: "crim_off_cat", filter: "iccs=ICCS0501&unit=P_HTHAB" } ],
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 20,
    einheit: "Von der Polizei erfasste Einbrüche pro 100.000 Einwohner", rangText: "Platz 1 = wenigste Einbrüche pro Einwohner",
    hinweis: "Die Zahlen beruhen auf Polizeistatistiken. Wie Delikte gezählt und erfasst werden, unterscheidet sich zwischen den Ländern, ein hoher Wert kann auch an besserer Erfassung oder höherer Anzeigebereitschaft liegen.",
    typ: "niedrig", schwelle: 15, mock: { base: 100, step: 60 } }
  ,{ id: "unternehmen", name: "Unternehmen pro 1.000 Einwohner", takt: "jahr", dataset: "bd_size",
    filter: "indic_sb=V11910&nace_r2=B-S_X_K642&sizeclas=TOTAL&unit=NR", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { quellen: [
        { dataset: "bd_size", zaehler: ["indic_sbs=ENT_NR&age=TOTAL&sizeclas=TOTAL&nace_r2=B-S_X_O_S94"] },
        { dataset: "urt_bd_size", zaehler: ["indic_sb=V11910&nace_r2=B-S_X_K642&sizeclas=TOTAL&unit=NR&terrtypo=TOTAL"] },
        { dataset: "bd_9bd_sz_cl_r2", zaehler: ["indic_sb=V11910&nace_r2=B-S_X_K642&sizeclas=TOTAL&unit=NR"] },
        { dataset: "bd_9bd_sz_cl_r2", zaehler: ["indic_sb=V11910&nace_r2=B-S_X_K642&sizeclas=TOTAL"] } ],
      zaehler: [], diagnose: true, nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], faktor: 1000, plausibel: [5, 400], minLaender: 18 },
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "Unternehmen je 1.000 Einwohner", minLaender: 18, typ: "neutral", umstritten: true, schwelle: 2, ausblenden2025: false,
    einheit: "Aktive Unternehmen je 1.000 Einwohner (Industrie, Bau und marktbestimmte Dienstleistungen, ohne Landwirtschaft und öffentlichen Sektor)", rangText: "Platz 1 = meiste Unternehmen je 1.000 Einwohner",
    hinweis: "Gezählt werden alle aktiven Unternehmen, auch Einzelunternehmen und Selbständige ohne Beschäftigte. In manchen Ländern ist Selbständigkeit häufiger, auch weil Beschäftigte dort als Selbständige arbeiten oder weil es wenige Angestelltenstellen gibt. Mehr Unternehmen heißt deshalb nicht immer mehr Wohlstand. Die Daten erscheinen mit etwa zwei Jahren Verzögerung.",
    mock: { base: 60, step: 7 } }
  ,{ id: "gruendungen", name: "Unternehmensgründungen", takt: "jahr", dataset: "bd_size",
    filter: "indic_sbs=ENT_BRTHR_PC&age=TOTAL&sizeclas=TOTAL&nace_r2=B-S_X_O_S94",
    vorreihe: { dataset: "bd_9bd_sz_cl_r2", filter: "indic_sb=V97020&sizeclas=TOTAL&nace_r2=B-S_X_K642" }, // ältere Jahre (bis 2020) aus der früheren Datenreihe
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "Prozentpunkte", minLaender: 18, typ: "hoch", schwelle: 0.5, schwelleFix: true, ausblenden2025: false,
    einheit: "Neu gegründete Unternehmen im Jahr in % aller aktiven Unternehmen (Gründungsrate; Industrie, Bau und marktbestimmte Dienstleistungen)", rangText: "Platz 1 = höchste Gründungsrate",
    hinweis: "Gezählt werden echte Neugründungen, auch Einzelunternehmen und Selbständige ohne Beschäftigte. Für „Startups“ im engeren Sinn gibt es keine EU-weit vergleichbare Zahl. Die Jahre bis 2020 stammen aus einer früheren Eurostat-Datenreihe mit leicht anderer Abgrenzung (ohne Holdinggesellschaften), im Verlauf kann es deshalb einen kleinen Sprung geben. Die Daten erscheinen mit etwa zwei Jahren Verzögerung. Viele Gründungen sind nicht automatisch gut: Kleine Firmen scheitern häufiger, und in manchen Ländern gründen Menschen aus Mangel an Angestelltenstellen.",
    mock: { base: 9, step: 0.6 } }
  ,{ id: "alNat", name: "Arbeitslosenquote Inländer", takt: "jahr", dataset: "lfsa_urgan",
    filter: "sex=T&age=Y20-64&unit=PC&citizen=NAT", maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20, typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.3, schwelleFix: true,
    einheit: "Arbeitslose Inländer (Staatsbürger des Landes), 20 bis 64 Jahre, in % der Erwerbspersonen", rangText: "Platz 1 = niedrigste Arbeitslosenquote",
    hinweis: "Aufschlüsselung der Arbeitslosenquote, ohne Wertung, weil sie dort schon enthalten ist. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit den anderen Kennzahlen zum Arbeitsmarkt zusammen als eine (Mittel der Plätze). Die Zahlen stammen aus einer Stichprobenbefragung (Arbeitskräfteerhebung) und schwanken bei kleinen Gruppen stärker. Sie unterscheiden sich von der Arbeitslosenquote des AMS, weil anders gezählt wird. Die Gruppen sind unterschiedlich zusammengesetzt, etwa nach Bildung und Alter. Das beeinflusst die Quoten. Die Zusammensetzung steht auf der Detailseite, die Quote selbst ist nicht um diese Faktoren bereinigt.",
    mock: { base: 5, step: 0.3 } }
  ,{ id: "alEU", name: "Arbeitslosenquote EU-Ausländer", takt: "jahr", dataset: "lfsa_urgan",
    filter: "sex=T&age=Y20-64&unit=PC&citizen=EU27_2020_FOR", maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 12, typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.5, schwelleFix: true,
    einheit: "Arbeitslose mit Staatsbürgerschaft eines anderen EU-Landes, 20 bis 64 Jahre, in % der Erwerbspersonen dieser Gruppe", rangText: "Platz 1 = niedrigste Arbeitslosenquote",
    hinweis: "Aufschlüsselung der Arbeitslosenquote, ohne Wertung, weil sie dort schon enthalten ist. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit den anderen Kennzahlen zum Arbeitsmarkt zusammen als eine (Mittel der Plätze). Die Zahlen stammen aus einer Stichprobenbefragung (Arbeitskräfteerhebung) und schwanken bei kleinen Gruppen stark. Länder mit wenigen Personen dieser Gruppe haben keine Werte, deshalb ist die Länderzahl kleiner. Die Gruppen unterscheiden sich in Alter, Ausbildung und Branche. Die Gruppen sind unterschiedlich zusammengesetzt, etwa nach Bildung und Alter. Das beeinflusst die Quoten. Die Zusammensetzung steht auf der Detailseite, die Quote selbst ist nicht um diese Faktoren bereinigt.",
    mock: { base: 7, step: 0.4 } }
  ,{ id: "alNichtEU", name: "Arbeitslosenquote Nicht-EU-Ausländer", takt: "jahr", dataset: "lfsa_urgan",
    filter: "sex=T&age=Y20-64&unit=PC&citizen=NEU27_2020_FOR", maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 15, typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.5, schwelleFix: true,
    einheit: "Arbeitslose mit Staatsbürgerschaft eines Nicht-EU-Landes, 20 bis 64 Jahre, in % der Erwerbspersonen dieser Gruppe", rangText: "Platz 1 = niedrigste Arbeitslosenquote",
    hinweis: "Aufschlüsselung der Arbeitslosenquote, ohne Wertung, weil sie dort schon enthalten ist. Wertest du sie in „Meine Sicht“ selbst, zählt sie mit den anderen Kennzahlen zum Arbeitsmarkt zusammen als eine (Mittel der Plätze). Die Zahlen stammen aus einer Stichprobenbefragung (Arbeitskräfteerhebung) und schwanken bei kleinen Gruppen stark. Länder mit wenigen Personen dieser Gruppe haben keine Werte, deshalb ist die Länderzahl kleiner. Die Gruppe umfasst sehr unterschiedliche Personen, etwa Fachkräfte, Studierende und Schutzsuchende. Die Gruppen sind unterschiedlich zusammengesetzt, etwa nach Bildung und Alter. Das beeinflusst die Quoten. Die Zusammensetzung steht auf der Detailseite, die Quote selbst ist nicht um diese Faktoren bereinigt.",
    mock: { base: 11, step: 0.6 } }
  ,{ id: "investitionen", name: "Staatsinvestitionen", takt: "jahr", dataset: "gov_10a_main",
    filter: "unit=PC_GDP&sector=S13&na_item=P51G", absolut: { hochrechnen: true }, // Bruttoanlageinvestitionen des Staates (Straßen, Schienen, Gebäude, Netze, Ausrüstung)
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "% des BIP", typ: "neutral", umstritten: true, schwelle: 0.2, schwelleFix: true,
    einheit: "Bruttoanlageinvestitionen des Staates, % des BIP", rangText: "Platz 1 = höchste Staatsinvestitionen im Verhältnis zur Wirtschaftsleistung (ohne Wertung)",
    hinweis: "Gemessen wird, wie viel der Staat (Bund, Länder, Gemeinden und Sozialversicherung) in Anlagen wie Straßen, Schienen, Schulen und Netze investiert. Ausgegliederte Gesellschaften wie die ÖBB zählen teils nicht zum Staat, deshalb sind Vergleiche zwischen Ländern nur grob. Ob mehr Staatsinvestitionen besser sind, hängt auch von der Finanzierung ab, deshalb steht die Kennzahl ohne Wertung.",
    mock: { base: 3, step: 0.2 } }
  ,{ id: "breitband", name: "Gigabit-Anschluss in Unternehmen", takt: "jahr", dataset: "isoc_ci_it_en2",
    filter: "size_emp=GE10&nace_r2=C10-S951_X_K&indic_is=E_ISPDF_GE1G&unit=PC_ENT",
    maxAlter: 30, dez: 0, suffix: " %", diffEinheit: "%", minLaender: 18, typ: "hoch", schwelle: 3, ausblenden2025: false,
    einheit: "Unternehmen (ab 10 Beschäftigten), deren schnellster Festnetz-Anschluss mindestens 1 Gigabit pro Sekunde hat, in %", rangText: "Platz 1 = höchster Anteil an Unternehmen mit Gigabit-Anschluss",
    hinweis: "Die Zahl misst den vertraglich gebuchten Anschluss der Unternehmen, nicht die Netzabdeckung im Land. Ein Unternehmen kann ein Gigabit-Netz vor der Tür haben und trotzdem einen langsameren Tarif buchen.",
    mock: { base: 20, step: 2 } }
  ,{ id: "bahn", name: "Bahnfahrten pro Einwohner", takt: "jahr", dataset: "rail_pa_total",
    filter: "unit=MIO_PKM", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { zaehler: ["unit=MIO_PKM"], nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], faktor: 1e6, plausibel: [20, 4000], minLaender: 20 },
    absolut: { art: "anzahl", einheit: "Mio. Personenkilometer", filter: "unit=MIO_PKM" },
    maxAlter: 30, dez: 0, suffix: " km", diffEinheit: "km pro Einwohner", minLaender: 20, typ: "neutral", umstritten: true, schwelle: 100, schwelleFix: true, ausblenden2025: false,
    einheit: "Personenkilometer auf der Schiene pro Einwohner und Jahr", rangText: "Platz 1 = meiste Bahnkilometer pro Einwohner",
    hinweis: "Gezählt werden die Kilometer, die alle Fahrgäste im Land auf der Schiene zurücklegen (Fern-, Regional- und Nahverkehr). Große Länder mit weiten Strecken haben dabei Vorteile, die Zahl sagt nichts über Pünktlichkeit oder Qualität. Ungarns Wert hat sich laut der nationalen Statistik von 2022 auf 2024 fast verdoppelt, teilweise wegen einer geänderten Zählweise. Der Spitzenplatz ist daher mit Vorsicht zu lesen.",
    mock: { base: 800, step: 70 } }
  ,{ id: "oepnv", name: "Anteil öffentlicher Verkehr (Bahn und Bus)", takt: "jahr", dataset: "tran_hv_psmod",
    filter: "unit=PC&vehicle=TRN_BUS_TOT_AVD",
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20, typ: "neutral", umstritten: true, schwelle: 1, schwelleFix: true, ausblenden2025: false,
    einheit: "Anteil von Bahn und Bus am Personenverkehr (Pkw, Bus, Bahn), in % der Personenkilometer", rangText: "Platz 1 = höchster Anteil von Bahn und Bus",
    hinweis: "Gezählt wird nur der motorisierte Inlandsverkehr mit Pkw, Bus und Bahn nach Personenkilometern. Fuß- und Radverkehr, Straßenbahn und U-Bahn sind nicht enthalten. Ein höherer Anteil ist nicht überall besser: In dünn besiedelten Ländern ist das Auto oft die einzige Möglichkeit.",
    mock: { base: 20, step: 1.5 } }
  ,{ id: "autobahn", name: "Autobahnen pro Einwohner", takt: "jahr", dataset: "road_if_motorwa",
    filter: "tra_infr=MWAY&unit=KM", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { zaehler: ["tra_infr=MWAY&unit=KM"], nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], faktor: 1e5, plausibel: [1, 1000], minLaender: 20 },
    absolut: { art: "anzahl", einheit: "km", filter: "tra_infr=MWAY&unit=KM" },
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "km je 100.000 Einwohner", minLaender: 20, typ: "neutral", schwelle: 2, schwelleFix: true, ausblenden2025: false,
    einheit: "Autobahn-Kilometer je 100.000 Einwohner", rangText: "Platz 1 = meiste Autobahn-Kilometer je Einwohner (ohne Wertung, ob mehr oder weniger Autobahn besser ist)",
    hinweis: "Länge der Autobahnen im Verhältnis zur Einwohnerzahl. Ob mehr Autobahn besser ist, hängt vom Land ab: Fläche, Gelände, Bevölkerungsdichte und Verkehrspolitik unterscheiden sich stark.",
    mock: { base: 20, step: 3 } }
  ,{ id: "kapitalmarkt", name: "Börsenwert pro Einwohner", takt: "jahr", dataset: "nasa_10_f_bs",
    filter: "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F511", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { zaehler: ["unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F511", "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S12&na_item=F511"],
      nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], plausibel: [2000, 60000], minLaender: 20 },
    maxAlter: 30, dez: 0, suffix: " €", diffEinheit: "Euro", minLaender: 20, typ: "neutral", umstritten: true, schwelle: 500,
    einheit: "Euro pro Einwohner (Börsenwert der börsennotierten Aktien von Unternehmen im Land, Stand Jahresende)", rangText: "Platz 1 = höchster Börsenwert pro Einwohner",
    hinweis: "Der Börsenwert schwankt stark mit den Aktienkursen. In kleinen Ländern mit wenigen, aber großen und international tätigen Konzernen ist der Wert pro Einwohner oft besonders hoch, ohne dass das etwas über den Wohlstand der Einwohner aussagt. Luxemburg, Malta und Irland ziehen mit niedrigen Steuern und günstigen Regeln gezielt Konzern-, Holding- und Fondsgesellschaften an. Das ist gewollter Standortwettbewerb und bringt diesen Ländern Einnahmen, deshalb bleiben sie in der Wertung. Ihre Werte sind mit denen großer Länder aber nur eingeschränkt vergleichbar.",
    mock: { base: 8000, step: 3000 } }
  ,{ id: "kapitalNichtBoerse", name: "Nicht börsennotierte Unternehmen pro Einwohner", takt: "jahr", dataset: "nasa_10_f_bs",
    filter: "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F512", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { zaehler: ["unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F512", "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S12&na_item=F512"],
      nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], plausibel: [1000, 1000000], minLaender: 15 },
    maxAlter: 30, dez: 0, suffix: " €", diffEinheit: "Euro", minLaender: 15, typ: "neutral", umstritten: true, schwelle: 500,
    einheit: "Euro pro Einwohner (geschätzter Wert nicht börsennotierter Kapitalgesellschaften im Land, Stand Jahresende)", rangText: "Platz 1 = höchster Unternehmenswert pro Einwohner",
    hinweis: "Der Wert nicht börsennotierter Unternehmen wird von den Statistikämtern geschätzt, weil es keinen Börsenkurs gibt. Die Verfahren unterscheiden sich zwischen den Ländern. Der Vergleich ist daher weniger genau als beim Börsenwert. Luxemburg liegt weit vorn, weil dort viele internationale Holdinggesellschaften ihren Sitz haben. Das sagt wenig über die heimische Wirtschaft. Luxemburg, Malta und Irland ziehen mit niedrigen Steuern und günstigen Regeln gezielt Konzern-, Holding- und Fondsgesellschaften an. Das ist gewollter Standortwettbewerb und bringt diesen Ländern Einnahmen, deshalb bleiben sie in der Wertung. Ihre Werte sind mit denen großer Länder aber nur eingeschränkt vergleichbar.",
    mock: { base: 12000, step: 4000 } }
  ,{ id: "kapitalGesamt", name: "Kapitalgesellschaften gesamt pro Einwohner", takt: "jahr", dataset: "nasa_10_f_bs",
    filter: "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F511", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { zaehler: ["unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F511", "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S12&na_item=F511", "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S11&na_item=F512", "unit=MIO_EUR&co_nco=NCO&finpos=LIAB&sector=S12&na_item=F512"],
      nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], plausibel: [2000, 1500000], minLaender: 15 },
    maxAlter: 30, dez: 0, suffix: " €", diffEinheit: "Euro", minLaender: 15, typ: "neutral", umstritten: true, schwelle: 1000,
    einheit: "Euro pro Einwohner (börsennotierte und nicht börsennotierte Kapitalgesellschaften im Land, Stand Jahresende)", rangText: "Platz 1 = höchster Unternehmenswert pro Einwohner",
    hinweis: "Der nicht börsennotierte Teil wird von den Statistikämtern geschätzt. In kleinen Ländern mit wenigen großen, international tätigen Konzernen ist der Wert pro Einwohner oft besonders hoch, ohne dass das etwas über den Wohlstand der Einwohner aussagt. Luxemburg liegt weit vorn, weil dort viele internationale Holdinggesellschaften ihren Sitz haben. Luxemburg, Malta und Irland ziehen mit niedrigen Steuern und günstigen Regeln gezielt Konzern-, Holding- und Fondsgesellschaften an. Das ist gewollter Standortwettbewerb und bringt diesen Ländern Einnahmen, deshalb bleiben sie in der Wertung. Ihre Werte sind mit denen großer Länder aber nur eingeschränkt vergleichbar.",
    mock: { base: 20000, step: 6000 } }
  ,{ id: "armut", name: "Armutsgefährdung", takt: "jahr", dataset: "ilc_li02",
    filter: "statinfo=MED_EI&age=TOTAL&sex=T&unit=PC&rskpovth=B_60",
    alternativen: [ { dataset: "ilc_li02", filter: "statinfo=MEAN_EI&age=TOTAL&sex=T&unit=PC&rskpovth=B_60" }, { dataset: "ilc_li02", filter: "indic_il=LI_R_MD60&age=TOTAL&sex=T&unit=PC" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Menschen mit weniger als 60 % des mittleren Einkommens (nach Sozialleistungen)", rangText: "Platz 1 = niedrigste Armutsgefährdung",
    hinweis: "Die Armutsgefährdungsschwelle liegt bei 60 % des mittleren Einkommens im jeweiligen Land. Das misst die Ungleichheit im Land, nicht den absoluten Lebensstandard.",
    ausblenden2025: true,
    typ: "niedrig", schwelle: 0.3, mock: { base: 10, step: 1 } }
  ,{ id: "armutTrotzArbeit", name: "Armutsgefährdung trotz Arbeit", takt: "jahr", dataset: "ilc_iw01",
    filter: "wstatus=EMP&sex=T&age=Y18-64&unit=PC", alternativen: [ { dataset: "ilc_iw01", filter: "wstatus=EMP&sex=T&age=Y_GE18&unit=PC" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Erwerbstätigen von 18 bis 64 Jahren mit weniger als 60 % des mittleren Einkommens (nach Sozialleistungen)", rangText: "Platz 1 = geringster Anteil",
    hinweis: "Die Schwelle liegt bei 60 % des mittleren Einkommens im jeweiligen Land. Als erwerbstätig gilt, wer im Einkommensjahr überwiegend gearbeitet hat. Die Stichprobe ist klein, einzelne Jahre schwanken.",
    ausblenden2025: true,
    typ: "niedrig", schwelle: 0.5, mock: { base: 8, step: 1 } }
  ,{ id: "heizen", name: "Heizen nicht leistbar", takt: "jahr", dataset: "ilc_mdes01",
    filter: "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC", alternativen: [ { dataset: "sdg_07_60", filter: "hhcomp=TOTAL&rskpovth=TOTAL&unit=PC" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Menschen, die ihre Wohnung aus Geldgründen nicht ausreichend warm halten können (Befragung EU-SILC)", rangText: "Platz 1 = geringster Anteil",
    ausblenden2025: true,
    typ: "niedrig", schwelle: 0.3, mock: { base: 5, step: 1 } }
  ,{ id: "offeneStellen", name: "Offene Stellen", takt: "quartal", dataset: "jvs_q_r21",
    filter: "nace_r2_1=B-T&sizeclas=TOTAL&s_adj=NSA&indic_em=JVR",
    maxAlter: 8, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Offene Stellen in % aller Stellen (besetzt und offen), ohne Landwirtschaft, nicht saisonbereinigt", rangText: "Platz 1 = höchster Anteil",
    typ: "neutral", umstritten: true, schwelle: 0.2, mock: { base: 2, step: 0.3 } }
  ,{ id: "ausgrenzung", name: "Armut oder soziale Ausgrenzung", takt: "jahr", dataset: "ilc_peps01n",
    filter: "age=TOTAL&sex=T&unit=PC", absolut: { art: "personen" },
    alternativen: [ { dataset: "ilc_peps01n", filter: "age=TOTAL&sex=T" }, { dataset: "ilc_peps01", filter: "age=TOTAL&sex=T&unit=PC" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Menschen, die von Armut oder sozialer Ausgrenzung bedroht sind (AROPE)", rangText: "Platz 1 = niedrigster Anteil",
    ausblenden2025: true,
    typ: "niedrig", schwelle: 0.5, mock: { base: 10, step: 1 } }
  ,{ id: "wohnkosten", name: "Wohnkostenbelastung", takt: "jahr", dataset: "ilc_lvho07a",
    filter: "age=TOTAL&sex=T&unit=PC&rskpovth=TOTAL",
    alternativen: [ { dataset: "ilc_lvho07a", filter: "age=TOTAL&sex=T&rskpovth=TOTAL" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Menschen in Haushalten, die mehr als 40 % ihres Einkommens fürs Wohnen ausgeben", rangText: "Platz 1 = geringste Wohnkostenbelastung",
    hinweis: "Gemessen wird nur, wie viele Menschen mehr als 40 % ihres Einkommens fürs Wohnen ausgeben. Das hängt auch davon ab, ob Menschen Eigentümer oder Mieter sind und wie hoch ihr Einkommen ist.",
    ausblenden2025: true,
    typ: "niedrig", schwelle: 0.5, mock: { base: 10, step: 1 } }
  ,{ id: "eigentumsquote", name: "Eigentumsquote", takt: "jahr", dataset: "ilc_lvho02",
    filter: "unit=PC&tenure=OWN&hhcomp=TOTAL&rskpovth=TOTAL",
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Bevölkerung, der in der eigenen Wohnung oder im eigenen Haus wohnt", rangText: "Platz 1 = höchste Eigentumsquote (ohne Wertung)",
    hinweis: "Eigentum schafft Vermögen und Sicherheit, ein großer Mietmarkt bietet dagegen mehr Flexibilität. Österreich liegt mit seinem großen Miet- und Genossenschaftssektor weit unten. Die Quote bezieht sich auf Personen, die Befragung der EZB zum Nettovermögen (Haushalte) kommt auf andere Werte.",
    ausblenden2025: true,
    typ: "neutral", umstritten: true, trendNeutral: true, schwelleFix: true, schwelle: 0.5, mock: { base: 70, step: 1 } }
  ,{ id: "vermoegenssteuern", name: "Vermögensbezogene Steuern", takt: "jahr", dataset: "gov_10a_taxag",
    filter: "unit=PC_GDP&sector=S13", summeItems: ["D29A", "D59A", "D91"], // Steuern auf Grund und Gebäude (D29A), laufende Steuern auf Vermögen (D59A) und Kapitalsteuern wie Erbschafts- und Schenkungssteuer (D91)
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "% des BIP: Steuern auf Grund und Gebäude, auf Vermögen sowie Erbschafts- und Schenkungssteuern", rangText: "Platz 1 = höchste Steuern auf Vermögen",
    hinweis: "Gezählt werden Grundsteuern, Steuern auf Vermögen und Kapitalsteuern wie die Erbschafts- und Schenkungssteuer, jeweils als Anteil an der Wirtschaftsleistung (BIP). Ob hohe oder niedrige Vermögenssteuern besser sind, ist Ansichtssache, deshalb gibt es keine Wertung. Österreich erhebt weder Vermögen- noch Erbschaftssteuer und hat eine niedrige Grundsteuer.",
    ausblenden2025: true, typ: "neutral", trendNeutral: true, umstritten: true, schwelle: 0.1, schwelleFix: true, mock: { base: 1, step: 0.1 } }
  ,{ id: "mieten", name: "Mieten", takt: "monat", dataset: "prc_hicp_minr",
    filter: "unit=RCH_A&coicop18=CP041",
    alternativen: [ { dataset: "prc_hicp_minr", filter: "unit=RCH_A&coicop18=CP0411" }, { dataset: "prc_hicp_manr", filter: "unit=RCH_A&coicop=CP041" } ],
    maxAlter: 8, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 24,
    einheit: "% Veränderung der tatsächlich gezahlten Mieten zum Vorjahresmonat", rangText: "Platz 1 = geringster Mietanstieg",
    hinweis: "Ohne Wertung, weil die Mieten schon in der Inflation stecken. Gemessen wird die Veränderung der tatsächlich gezahlten Mieten, nicht die Höhe. Regulierte Mieten steigen langsamer, was für Mieter günstig ist, aber das Angebot an Wohnungen einschränken kann. Neuvermietungen werden nicht getrennt gezeigt.",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.5, mock: { base: 2, step: 0.4 } }
  ,{ id: "jugendarbeitslosigkeit", name: "Jugendarbeitslosigkeit", takt: "monat", dataset: "une_rt_m",
    filter: "s_adj=SA&age=Y_LT25&unit=PC_ACT&sex=T",
    alternativen: [ { dataset: "une_rt_m", filter: "s_adj=SA&age=Y_LT25&sex=T&unit=PC_ACT" } ],
    maxAlter: 8, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "% der Erwerbspersonen unter 25, saisonbereinigt", rangText: "Platz 1 = niedrigste Jugendarbeitslosigkeit",
    hinweis: "Die Quote misst nur junge Menschen, die arbeiten wollen.",
    typ: "niedrig", schwelle: 0.5, mock: { base: 8, step: 1.5 } }
  ,{ id: "schulabbrecher", name: "Frühe Schulabgänger", takt: "jahr", dataset: "edat_lfse_14",
    filter: "age=Y18-24&sex=T&unit=PC&wstatus=POP", // 18- bis 24-Jährige ohne Abschluss über der Pflichtschule, die nicht mehr in Ausbildung sind
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der 18- bis 24-Jährigen, die höchstens die Pflichtschule abgeschlossen haben und nicht mehr in Aus- oder Weiterbildung sind",
    rangText: "Platz 1 = geringster Anteil", ausblenden2025: false, typ: "niedrig", schwelle: 0.5, schwelleFix: true, mock: { base: 8, step: 0.4 } }
  ,{ id: "sekundarabschluss", name: "Abschluss über der Pflichtschule", takt: "jahr", dataset: "edat_lfse_03",
    filter: "age=Y25-64&sex=T&unit=PC&isced11=ED3-8", // mindestens Sekundarstufe II (Matura, Lehre, Fachschule) oder höher
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der 25- bis 64-Jährigen mit mindestens einem Abschluss der Sekundarstufe II (zum Beispiel Lehre, Matura oder Fachschule) oder höher",
    rangText: "Platz 1 = höchster Anteil", ausblenden2025: false, typ: "hoch", schwelle: 0.5, schwelleFix: true, mock: { base: 85, step: 0.3 } }
  ,{ id: "hochschulabschluss", name: "Anteil mit Hochschulabschluss", takt: "jahr", dataset: "edat_lfse_03",
    filter: "age=Y25-34&sex=T&unit=PC&isced11=ED5-8",
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der 25- bis 34-Jährigen mit einem tertiären Abschluss (Universität, Fachhochschule, Kolleg, Meister- und Werkmeisterschulen zählen je nach Land mit)",
    rangText: "Platz 1 = höchster Anteil", ausblenden2025: false, typ: "neutral", rangNiedrigZuerst: false, umstritten: true, schwelle: 1, schwelleFix: true,
    hinweis: "Ohne Wertung: Ein hoher Akademikeranteil ist nicht automatisch besser. In Österreich übernimmt zum Beispiel die Lehre mit dualer Ausbildung einen großen Teil der Berufsbildung, und Fachkräfte mit Lehre sind sehr gefragt. Gezeigt wird nur, wie der Anteil im EU-Vergleich liegt.",
    mock: { base: 40, step: 0.8 } }
  ,{ id: "ungedeckterBedarf", name: "Verzicht auf Arztbesuch", takt: "jahr", dataset: "hlth_silc_08",
    filter: "unit=PC&quant_inc=TOTAL&reason=TXP_TFAR_WLIST&age=Y_GE16&sex=T", // ungedeckter Bedarf an ärztlicher Untersuchung wegen Kosten, Entfernung oder Wartezeit
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Personen ab 16 Jahren, die auf nötige ärztliche Untersuchungen verzichteten, weil sie zu teuer, zu weit entfernt oder die Wartezeit zu lang war",
    rangText: "Platz 1 = geringster Anteil", ausblenden2025: false, typ: "niedrig", schwelle: 0.3, schwelleFix: true,
    hinweis: "Grundlage ist eine Befragung (EU-SILC), die Angaben beruhen auf der Selbsteinschätzung der Befragten.", mock: { base: 2, step: 0.3 } }
  ,{ id: "wartezeitVerzicht", name: "Verzicht wegen Wartezeit", takt: "jahr", dataset: "hlth_silc_08",
    filter: "unit=PC&quant_inc=TOTAL&reason=WLIST&age=Y_GE16&sex=T", // Verzicht auf nötige ärztliche Untersuchung, Hauptgrund Warteliste
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Personen ab 16 Jahren, die auf nötige ärztliche Untersuchungen verzichteten, weil die Wartezeit zu lang war",
    rangText: "Platz 1 = geringster Anteil", ausblenden2025: false, typ: "niedrig", schwelle: 0.3, schwelleFix: true,
    hinweis: "Die Zahl ist ein Teil von „Verzicht auf Arztbesuch“ (Hauptgrund Wartezeit). Beide zählen im Durchschnittsranking zusammen als eine Kennzahl. Grundlage ist eine Befragung (EU-SILC), die Angaben beruhen auf der Selbsteinschätzung. Die Werte sind klein, kleine Unterschiede sind daher kaum aussagekräftig.", mock: { base: 0.5, step: 0.1 } }
  ,{ id: "langzeitAL", name: "Langzeitarbeitslosigkeit", takt: "jahr", dataset: "une_ltu_a",
    filter: "indic_em=LTU&age=Y15-74&sex=T&unit=PC_ACT", // seit mindestens 12 Monaten arbeitslos, in % der Erwerbspersonen
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% der Erwerbspersonen (15 bis 74 Jahre), die seit mindestens 12 Monaten arbeitslos sind", rangText: "Platz 1 = niedrigster Anteil",
    typ: "niedrig", schwelle: 0.3, schwelleFix: true, ausblenden2025: false,
    hinweis: "Die Zahlen stammen aus einer Stichprobenbefragung (Arbeitskräfteerhebung) und unterscheiden sich von den Zahlen des AMS. Langzeitarbeitslos ist, wer seit mindestens zwölf Monaten arbeitslos ist.", mock: { base: 1.5, step: 0.2 } }
  ,{ id: "aerzte", name: "Ärztinnen und Ärzte", takt: "jahr", dataset: "hlth_rs_prs2",
    filter: "unit=P_HTHAB&wstatus=PRACT&med_spec=PHYS", // praktizierende Ärzte je 100.000 Einwohner
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "je 100.000 Einwohner", minLaender: 18,
    einheit: "Praktizierende Ärztinnen und Ärzte je 100.000 Einwohner", rangText: "Platz 1 = meiste Ärzte je Einwohner",
    typ: "neutral", schwelle: 5, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt werden praktizierende Ärztinnen und Ärzte. Die Zahl sagt nichts über Wartezeiten oder die Qualität der Versorgung. In Ländern mit vielen Wahlärzten oder Teilzeitstellen kann die tatsächliche Behandlungskapazität kleiner sein, als die Zahl vermuten lässt.", mock: { base: 400, step: 10 } }
  ,{ id: "pflegekraefte", name: "Pflegekräfte", takt: "jahr", dataset: "hlth_rs_prs2",
    filter: "unit=P_HTHAB&wstatus=PRACT&med_spec=NRS", // praktizierende Pflegefachkräfte je 100.000 Einwohner
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "je 100.000 Einwohner", minLaender: 15,
    einheit: "Praktizierende Pflegefachkräfte je 100.000 Einwohner", rangText: "Platz 1 = meiste Pflegekräfte je Einwohner",
    typ: "neutral", schwelle: 10, schwelleFix: true, ausblenden2025: false,
    hinweis: "Die Länder melden unterschiedliche Gruppen (zum Beispiel nur Spitalspersonal oder auch Pflege in Heimen und zu Hause). Der Vergleich ist deshalb nur grob, die Kennzahl steht ohne Wertung. Sie zeigt nicht, wie hoch der Pflegebedarf ist.", mock: { base: 800, step: 40 } }
  ,{ id: "verkehrstote", name: "Verkehrstote", takt: "jahr", dataset: "sdg_11_40",
    filter: "tra_infr=TOTAL&unit=RT", alternativen: [ { dataset: "sdg_11_40", filter: "tra_infr=TOTAL&unit=RT" } ], // Getötete im Straßenverkehr je 100.000 Einwohner
    maxAlter: 30, dez: 1, suffix: "", diffEinheit: "je 100.000 Einwohner", minLaender: 22,
    einheit: "Verkehrstote je 100.000 Einwohner", rangText: "Platz 1 = wenigste Verkehrstote",
    typ: "niedrig", schwelle: 0.2, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt werden Menschen, die innerhalb von 30 Tagen nach einem Unfall im Straßenverkehr sterben. Die Zahl hängt auch von Verkehrsmenge, Wetter und Straßennetz ab und schwankt von Jahr zu Jahr.", mock: { base: 4.5, step: 0.2 } }
  ,{ id: "leistungsbilanz", name: "Leistungsbilanz", takt: "jahr", dataset: "tipsbp20",
    filter: "unit=PC_GDP&bop_item=CA&sector10=S1&sectpart=S1&stk_flow=BAL&partner=WRL_REST&s_adj=NSA", // Saldo der Leistungsbilanz in % des BIP
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "% des BIP", minLaender: 22,
    einheit: "Leistungsbilanzsaldo in % der Wirtschaftsleistung", rangText: "Platz 1 = höchster Überschuss",
    typ: "neutral", schwelle: 0.5, schwelleFix: true, ausblenden2025: false,
    hinweis: "Die Leistungsbilanz zeigt, ob ein Land mit dem Ausland mehr einnimmt als es ausgibt (Überschuss) oder umgekehrt (Defizit). Dazu zählen Waren, Dienstleistungen und Einkommen aus dem Ausland. Ein Überschuss ist nicht automatisch besser, ein Defizit nicht automatisch schlechter, deshalb steht die Kennzahl ohne Wertung.", mock: { base: 1, step: 0.5 } }
  ,{ id: "unternehmensinvestitionen", name: "Unternehmensinvestitionen", takt: "jahr", dataset: "tec00132",
    filter: "unit=PC&indic=INV_BSN", // Investitionen der Unternehmen in % des BIP
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "% des BIP", minLaender: 22,
    einheit: "Investitionen der Unternehmen in % der Wirtschaftsleistung", rangText: "Platz 1 = höchste Investitionsquote",
    typ: "hoch", schwelle: 0.5, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt werden Investitionen der Unternehmen in Maschinen, Gebäude und Ausrüstung im Verhältnis zur Wirtschaftsleistung. Die Quote hängt stark von der Branchenstruktur ab und schwankt mit der Konjunktur.", mock: { base: 14, step: 0.5 } }
  ,{ id: "egovernment", name: "Behördenwege im Internet", takt: "jahr", dataset: "isoc_ciegi_ac",
    filter: "indic_is=I_IUGOV1&unit=PC_IND&ind_type=IND_TOTAL", alternativen: [ { dataset: "isoc_ciegi_ac", filter: "indic_is=I_IUGOV1&unit=PC_IND&ind_type=IND_TOTAL" } ], // Kontakt mit Behörden im Internet in den letzten 12 Monaten (Reihe ab 2022; die ältere Reihe I_IUGOV12 endet 2021)
    maxAlter: 30, dez: 0, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% der 16- bis 74-Jährigen, die in den letzten zwölf Monaten Behörden im Internet genutzt haben", rangText: "Platz 1 = höchster Anteil",
    typ: "hoch", schwelle: 2, schwelleFix: true, ausblenden2025: false,
    hinweis: "Grundlage ist eine Befragung. Gezählt wird, wer im Internet mit Behörden zu tun hatte, etwa für Informationen, Formulare oder Anträge. Eurostat hat die Befragung 2022 umgestellt, die Reihe beginnt deshalb erst 2022. Die Zahl sagt nichts über die Qualität der Angebote.", mock: { base: 65, step: 2 } }
  ,{ id: "gesundheitsausgaben", name: "Gesundheitsausgaben je Einwohner", takt: "jahr", dataset: "hlth_sha11_hf",
    filter: "unit=PPS_HAB&icha11_hf=TOT_HF", alternativen: [ { dataset: "hlth_sha11_hf", filter: "unit=EUR_HAB&icha11_hf=TOT_HF" } ], // laufende Gesundheitsausgaben, kaufkraftbereinigt
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "Kaufkrafteinheiten", minLaender: 22,
    einheit: "Gesundheitsausgaben je Einwohner in Kaufkraftstandards", rangText: "Platz 1 = höchste Ausgaben je Einwohner",
    typ: "neutral", schwelle: 50, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt werden öffentliche und private Ausgaben für Gesundheit je Einwohner, bereinigt um Preisunterschiede. Hohe Ausgaben können gute Versorgung heißen, aber auch hohe Kosten, deshalb steht die Kennzahl ohne Wertung.", mock: { base: 3500, step: 100 } }
  ,{ id: "pisaLesen", name: "PISA Lesen", takt: "jahr", dataset: "educ_outc_pisa",
    filter: "levels=LOW&field=READ&sex=T&unit=PC", alternativen: [ { dataset: "educ_outc_pisa", filter: "levels=LOW&field=READ&sex=T&unit=PC" } ], // Anteil der 15-Jährigen unter der Mindestkompetenz
    umfrage: "Stichprobenwert aus dem PISA-Test der OECD, der alle drei Jahre an einer Auswahl von 15-Jährigen durchgeführt wird. Kleine Unterschiede zwischen Ländern sind nicht aussagekräftig.",
    fuellen: true, maxAlter: 60, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% der 15-Jährigen mit schwachen Leistungen in Lesen (unter Kompetenzstufe 2, PISA)", rangText: "Platz 1 = geringster Anteil",
    typ: "niedrig", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt wird, wie viele 15-Jährige die Mindestkompetenz in Lesen nicht erreichen. Die Daten kommen alle drei Jahre. Zwischen zwei Erhebungen bleibt der Wert der letzten Erhebung stehen, der Trend zeigt deshalb den Vergleich mit der vorigen Erhebung.", mock: { base: 22, step: 1 } }
  ,{ id: "pisaMathe", name: "PISA Mathematik", takt: "jahr", dataset: "educ_outc_pisa",
    filter: "levels=LOW&field=EF461&sex=T&unit=PC", alternativen: [ { dataset: "educ_outc_pisa", filter: "levels=LOW&field=EF461&sex=T&unit=PC" } ], // Anteil der 15-Jährigen unter der Mindestkompetenz
    umfrage: "Stichprobenwert aus dem PISA-Test der OECD, der alle drei Jahre an einer Auswahl von 15-Jährigen durchgeführt wird. Kleine Unterschiede zwischen Ländern sind nicht aussagekräftig.",
    fuellen: true, maxAlter: 60, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% der 15-Jährigen mit schwachen Leistungen in Mathematik (unter Kompetenzstufe 2, PISA)", rangText: "Platz 1 = geringster Anteil",
    typ: "niedrig", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt wird, wie viele 15-Jährige die Mindestkompetenz in Mathematik nicht erreichen. Die Daten kommen alle drei Jahre. Zwischen zwei Erhebungen bleibt der Wert der letzten Erhebung stehen, der Trend zeigt deshalb den Vergleich mit der vorigen Erhebung.", mock: { base: 23, step: 1 } }
  ,{ id: "pisaNaturwissenschaft", name: "PISA Naturwissenschaft", takt: "jahr", dataset: "educ_outc_pisa",
    filter: "levels=LOW&field=SCI&sex=T&unit=PC", alternativen: [ { dataset: "educ_outc_pisa", filter: "levels=LOW&field=SCI&sex=T&unit=PC" } ], // Anteil der 15-Jährigen unter der Mindestkompetenz
    umfrage: "Stichprobenwert aus dem PISA-Test der OECD, der alle drei Jahre an einer Auswahl von 15-Jährigen durchgeführt wird. Kleine Unterschiede zwischen Ländern sind nicht aussagekräftig.",
    fuellen: true, maxAlter: 60, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% der 15-Jährigen mit schwachen Leistungen in Naturwissenschaft (unter Kompetenzstufe 2, PISA)", rangText: "Platz 1 = geringster Anteil",
    typ: "niedrig", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Gezählt wird, wie viele 15-Jährige die Mindestkompetenz in Naturwissenschaft nicht erreichen. Die Daten kommen alle drei Jahre. Zwischen zwei Erhebungen bleibt der Wert der letzten Erhebung stehen, der Trend zeigt deshalb den Vergleich mit der vorigen Erhebung.", mock: { base: 20, step: 1 } }
  ,{ id: "korruptionswahrnehmung", name: "Korruptionsfreiheit (Wahrnehmungsindex)", takt: "jahr", dataset: "sdg_16_50",
    filter: "unit=SC", alternativen: [ { dataset: "sdg_16_50", filter: "unit=SC" } ], // Korruptionswahrnehmungsindex von Transparency International
    umfrage: "Der Index misst nicht Korruption selbst, sondern wie Fachleute und Führungskräfte sie einschätzen. Grundlage sind mehrere Befragungen und Expertenbewertungen.",
    maxAlter: 30, dez: 0, suffix: " Punkte", diffEinheit: "Punkte", minLaender: 22,
    einheit: "Korruptionswahrnehmungsindex von Transparency International (0 = sehr korrupt, 100 = sehr sauber)", rangText: "Platz 1 = geringste wahrgenommene Korruption",
    typ: "hoch", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Eurostat übernimmt die Werte von Transparency International. Der Wert beruht auf Einschätzungen, nicht auf gezählten Fällen. Die tatsächlich erfassten Korruptionsdelikte stehen bei „Korruption“ unter Sicherheit.", mock: { base: 70, step: 1 } }
  ,{ id: "neubau", name: "Baugenehmigungen für Wohngebäude", takt: "jahr", dataset: "sts_cobp_a",
    filter: "indic_bt=BPRM_SQM&cpa2_1=CPA_F41001&unit=MIO_M2&s_adj=NSA", // Platzhalter (im Test); echte Berechnung: berechneProKopf()
    proKopf: { zaehler: ["indic_bt=BPRM_SQM&cpa2_1=CPA_F41001&unit=MIO_M2&s_adj=NSA"], nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], faktor: 1e9, plausibel: [20, 3000], minLaender: 20 },
    absolut: { art: "anzahl", einheit: "Mio. m²", filter: "indic_bt=BPRM_SQM&cpa2_1=CPA_F41001&unit=MIO_M2&s_adj=NSA" },
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "m² je 1.000 Einwohner", minLaender: 20, typ: "neutral", schwelle: 15, schwelleFix: true, ausblenden2025: false,
    einheit: "Genehmigte Nutzfläche neuer Wohngebäude in m² je 1.000 Einwohner", rangText: "Platz 1 = meiste genehmigte Wohnfläche je Einwohner (ohne Wertung)",
    hinweis: "Gezählt wird die Nutzfläche der Wohngebäude, für die im Jahr eine Baugenehmigung erteilt wurde. Genehmigt ist nicht gebaut, und die Zahl der Wohnungen liegt bei Eurostat nicht vor. Wie viel Neubau nötig ist, hängt von Bevölkerungswachstum, Leerstand und Bestand ab, deshalb steht die Kennzahl ohne Wertung.",
    mock: { base: 400, step: 20 } }
  ,{ id: "wohnbauinvestitionen", name: "Investitionen in Wohnbauten", takt: "jahr", dataset: "nama_10_an6",
    filter: "asset10=N111G&unit=PC_GDP", // Investitionen in Wohnbauten in % des BIP
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "% des BIP", minLaender: 22, typ: "neutral", schwelle: 0.2, schwelleFix: true, ausblenden2025: false,
    einheit: "Bruttoanlageinvestitionen in Wohnbauten in % der Wirtschaftsleistung", rangText: "Platz 1 = höchste Wohnbauinvestitionen (ohne Wertung)",
    hinweis: "Gezählt werden Neubau, Umbau und größere Sanierungen von Wohnungen im Verhältnis zur Wirtschaftsleistung. Ob mehr Wohnbauinvestitionen besser sind, hängt vom Bedarf ab, deshalb steht die Kennzahl ohne Wertung.", mock: { base: 5, step: 0.2 } }
  ,{ id: "krankenhausbetten", name: "Krankenhausbetten", takt: "jahr", dataset: "hlth_rs_bds1",
    filter: "unit=P_HTHAB&facility=HBEDT&hlthcare=TOTAL", // Krankenhausbetten je 100.000 Einwohner
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "je 100.000 Einwohner", minLaender: 20,
    einheit: "Krankenhausbetten je 100.000 Einwohner", rangText: "Platz 1 = meiste Betten je Einwohner",
    typ: "neutral", schwelle: 5, schwelleFix: true, ausblenden2025: false,
    hinweis: "Viele Betten können für guten Zugang zur Versorgung stehen, aber auch für viele und teure Spitalsaufenthalte. Deshalb steht die Kennzahl ohne Wertung.", mock: { base: 500, step: 20 } }
  ,{ id: "ueberbelegung", name: "Überbelegte Wohnungen", takt: "jahr", dataset: "ilc_lvho05a",
    filter: "unit=PC&rskpovth=TOTAL&age=TOTAL&sex=T", // Anteil der Bevölkerung in überbelegten Wohnungen
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "% der Bevölkerung, die in einer überbelegten Wohnung lebt", rangText: "Platz 1 = geringster Anteil",
    typ: "niedrig", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Eine Wohnung gilt als überbelegt, wenn sie nach einer EU-Formel zu wenige Räume für die Haushaltsmitglieder hat (nach Zahl, Alter und Geschlecht der Personen). Grundlage ist eine Befragung (EU-SILC).", mock: { base: 10, step: 1 } }
  ,{ id: "weiterbildung", name: "Weiterbildung Erwachsener", takt: "jahr", dataset: "trng_lfse_01",
    filter: "unit=PC&sex=T&age=Y25-64", // Teilnahme an Aus- und Weiterbildung in den letzten 4 Wochen
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% der 25- bis 64-Jährigen, die in den letzten vier Wochen an Aus- oder Weiterbildung teilgenommen haben", rangText: "Platz 1 = höchster Anteil",
    typ: "hoch", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Grundlage ist die Arbeitskräfteerhebung (Stichprobe). Gezählt werden auch kurze Kurse und Weiterbildung im Betrieb. Die Zahl sagt nichts über Dauer oder Qualität.", mock: { base: 12, step: 1 } }
  ,{ id: "zinsen", name: "Zinsen auf Staatsanleihen", takt: "monat", dataset: "irt_lt_mcby_m",
    filter: "int_rt=MCBY", // Rendite zehnjähriger Staatsanleihen (Konvergenzkriterium)
    maxAlter: 4, dez: 2, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "% Rendite zehnjähriger Staatsanleihen", rangText: "Platz 1 = niedrigste Zinsen",
    typ: "niedrig", schwelle: 0.1, schwelleFix: true,
    hinweis: "Die Zinsen zeigen, was der Staat am Markt für zehnjährige Kredite zahlen muss. Sie hängen auch von der Geldpolitik der Europäischen Zentralbank ab und gelten für alle Euro-Länder gemeinsam. Unterschiede zwischen Ländern zeigen, wie die Märkte das jeweilige Risiko einschätzen.", mock: { base: 3, step: 0.1 } }
  ,{ id: "beschaeftigungsluecke", name: "Beschäftigungslücke Frauen und Männer", takt: "jahr", dataset: "tesem060",
    filter: "indic_em=EMP_LFS&age=Y20-64&unit=PC_POP", // Differenz der Beschäftigungsquoten Männer minus Frauen in Prozentpunkten
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 24,
    einheit: "Differenz in %, um die die Beschäftigungsquote der Männer (20 bis 64 Jahre) über der der Frauen liegt", rangText: "Platz 1 = kleinste Lücke",
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.05, schwelleFix: true, ausblenden2025: false,
    hinweis: "Die Lücke hat viele Gründe, zum Beispiel Kinderbetreuung, Teilzeit und persönliche Entscheidungen. Deshalb steht sie ohne Wertung. Grundlage ist die Arbeitskräfteerhebung (Stichprobe).", mock: { base: 8, step: 1 } }
  ,{ id: "energieintensitaet", name: "Energieintensität der Wirtschaft", takt: "jahr", dataset: "nrg_ind_ei",
    filter: "nrg_bal=EI_GDP_PPS&unit=KGOE_TEUR_PPS", // Energieverbrauch je 1.000 Euro BIP, kaufkraftbereinigt
    maxAlter: 30, dez: 0, suffix: "", diffEinheit: "kg Öläquivalent je 1.000 Euro", minLaender: 24,
    einheit: "Kilogramm Öläquivalent je 1.000 Euro BIP (kaufkraftbereinigt)", rangText: "Platz 1 = geringster Energieeinsatz je Euro",
    typ: "niedrig", schwelle: 1, schwelleFix: true, ausblenden2025: false,
    hinweis: "Ein niedriger Wert heißt, dass die Wirtschaft aus der eingesetzten Energie mehr Leistung herausholt. Länder mit viel Schwerindustrie haben dabei strukturelle Nachteile, auch ohne dass dort weniger sparsam gewirtschaftet wird.", mock: { base: 120, step: 5 } }
  ,{ id: "kinderbetreuung", name: "Kinderbetreuung unter 3 Jahren", takt: "jahr", dataset: "ilc_caindform25",
    filter: "unit=PC&yn_arope=TOTAL&duration=H_GE25&age=Y_LT3", // Kinder unter 3 Jahren mit mindestens 25 Stunden formaler Betreuung pro Woche
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Kinder unter 3 Jahren, die mindestens 25 Stunden pro Woche formal betreut werden (Krippe, Kindergruppe, Tageseltern)",
    rangText: "Platz 1 = höchster Anteil", ausblenden2025: false, typ: "neutral", umstritten: true, schwelle: 1, schwelleFix: true,
    hinweis: "Ohne Wertung, weil politisch umstritten ist, wie viele Kleinkinder außer Haus betreut werden sollen. Grundlage ist eine Befragung (EU-SILC). Gezählt wird nur formale Betreuung ab 25 Wochenstunden, Betreuung durch Verwandte zählt nicht. Das ist ein Messwert für das Angebot und die Nutzung, nicht für die Qualität.", mock: { base: 25, step: 1 } }
  ,{ id: "verguenstigtesWohnen", name: "Mieter mit reduzierter Miete", takt: "jahr", dataset: "ilc_lvho02",
    filter: "unit=PC&tenure=RENT_FR&hhcomp=TOTAL&rskpovth=TOTAL", // Mieter zu reduziertem Preis oder mietfrei
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der Bevölkerung, der zur Miete zu einem reduzierten Preis oder mietfrei wohnt (Näherung für geförderte Wohnungen)",
    rangText: "Platz 1 = höchster Anteil", ausblenden2025: false, typ: "neutral", schwelle: 0.5, schwelleFix: true,
    hinweis: "Eurostat weist keinen eigenen Anteil geförderter Wohnungen aus. Gezeigt wird der nächstliegende Wert: Mieter, die weniger als den Marktpreis zahlen oder gar keine Miete. Dazu gehören Gemeinde-, Genossenschafts- und geförderte Wohnungen, aber auch mietfreies Wohnen etwa bei Verwandten. Gemeinnützige Wohnungen mit Marktmieten sind nicht enthalten.", mock: { base: 10, step: 1 } }
  ,{ id: "vermeidbareSterblichkeit", name: "Vermeidbare Sterbefälle", takt: "jahr", dataset: "hlth_cd_apr",
    filter: "mortalit=PRVT&sex=T&icd10=TOTAL&unit=RT", // durch Vorsorge und Gesundheitspolitik vermeidbare Todesfälle je 100.000 Einwohner (altersstandardisiert)
    maxAlter: 48, dez: 0, suffix: "", diffEinheit: "Fälle je 100.000 Einwohner", minLaender: 20,
    einheit: "Vermeidbare Todesfälle je 100.000 Einwohner (altersstandardisiert, zum Beispiel durch Vorsorge, Impfung oder gesündere Lebensweise)",
    rangText: "Platz 1 = geringste Sterberate", ausblenden2025: false, typ: "niedrig", schwelle: 5, schwelleFix: true, mock: { base: 150, step: 6 } }
  ,{ id: "digitalkompetenz", name: "Digitale Grundkompetenz", takt: "jahr", dataset: "isoc_sk_dskl_i21",
    filter: "ind_type=IND_TOTAL&indic_is=I_DSK2_BAB&unit=PC_IND", // mindestens grundlegende digitale Fähigkeiten (Erhebung alle 2 Jahre)
    maxAlter: 36, rueckblick: 2, vorherAuto: true, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der 16- bis 74-Jährigen mit mindestens grundlegenden digitalen Fähigkeiten (Erhebung alle zwei Jahre)",
    rangText: "Platz 1 = höchster Anteil", ausblenden2025: false, typ: "hoch", schwelle: 2, schwelleFix: true, mock: { base: 60, step: 3 } }
  ,{ id: "einkommensverhaeltnis", name: "Einkommensverteilung", takt: "jahr", dataset: "ilc_di11",
    filter: "age=TOTAL&sex=T&unit=RAT", // S80/S20-Verhältnis
    maxAlter: 30, dez: 1, suffix: " ×", diffEinheit: "Verhältnis", minLaender: 20,
    einheit: "Faktor: So viel mal so viel Einkommen haben die reichsten 20 % wie die ärmsten 20 % (nach Steuern und Sozialleistungen). Ein Wert von 4 heißt: Die reichsten 20 % haben viermal so viel.",
    rangText: "Platz 1 = geringster Unterschied", ausblenden2025: false, typ: "neutral", rangNiedrigZuerst: true, umstritten: true, schwelle: 0.1, schwelleFix: true,
    hinweis: "Ohne Wertung: Wie groß der Einkommensunterschied sein soll, ist eine politische Frage. Manche sehen mehr Gleichheit als Ziel, andere betonen Leistungsanreize. Gezeigt wird nur, wie das Verhältnis im EU-Vergleich liegt.",
    mock: { base: 4.5, step: 0.15 } }
  ,{ id: "recycling", name: "Recyclingquote", takt: "jahr", dataset: "sdg_11_60",
    filter: "unit=PC",
    maxAlter: 36, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil des Siedlungsabfalls (Haushalts- und ähnlicher Abfall), der recycelt oder kompostiert wird",
    rangText: "Platz 1 = höchster Anteil", ausblenden2025: false, typ: "hoch", schwelle: 1, schwelleFix: true,
    hinweis: "Die Länder messen die Recyclingquote nicht ganz einheitlich, Vergleiche sind deshalb nur eine Orientierung.", mock: { base: 45, step: 1.2 } }
  ,{ id: "feinstaubTode", name: "Todesfälle durch Feinstaub", takt: "jahr", dataset: "sdg_11_52",
    filter: "airpol=PM2_5&effect=PMD&unit=RT", // vorzeitige Todesfälle durch Feinstaub (PM2,5) je 100.000 Einwohner
    maxAlter: 48, dez: 0, suffix: "", diffEinheit: "Fälle je 100.000 Einwohner", minLaender: 20,
    einheit: "Vorzeitige Todesfälle durch Feinstaub (PM2,5) je 100.000 Einwohner, ein Maß für die Luftqualität",
    rangText: "Platz 1 = wenigste Todesfälle", ausblenden2025: false, typ: "niedrig", schwelle: 3, schwelleFix: true, mock: { base: 40, step: 3 } }
  ,{ id: "produktivitaet", name: "Arbeitsproduktivität", takt: "jahr", dataset: "tesem160",
    filter: "unit=PC_EU27_2020_MPPS_CP&na_item=NLPR_HW", // Wirtschaftsleistung je geleisteter Arbeitsstunde, EU-27 = 100
    maxAlter: 30, dez: 1, suffix: "", diffEinheit: "Indexpunkte", minLaender: 20,
    einheit: "Wirtschaftsleistung je geleisteter Arbeitsstunde, kaufkraftbereinigt (EU-27 = 100)",
    rangText: "Platz 1 = höchste Produktivität", ausblenden2025: false, typ: "hoch", schwelle: 1, schwelleFix: true, mock: { base: 100, step: 4 } }
  ,{ id: "exporte", name: "Exporte", takt: "jahr", dataset: "nama_10_gdp",
    filter: "unit=PC_GDP&na_item=P6", // Exporte von Waren und Dienstleistungen in % der Wirtschaftsleistung
    maxAlter: 30, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Exporte von Waren und Dienstleistungen in % der Wirtschaftsleistung (BIP)", rangText: "Platz 1 = höchster Exportanteil",
    ausblenden2025: false, typ: "neutral", umstritten: true, schwelle: 1, schwelleFix: true,
    hinweis: "Ohne Wertung: Ein hoher Exportanteil zeigt starke Verflechtung mit dem Ausland, macht ein Land aber auch abhängiger von der Weltwirtschaft. Kleine Länder haben fast immer höhere Anteile als große. Gezeigt wird nur der Vergleich.",
    mock: { base: 55, step: 4 } }
  ,{ id: "neet", name: "Junge Menschen ohne Job und Ausbildung", takt: "jahr", dataset: "edat_lfse_20",
    filter: "age=Y15-29&sex=T&unit=PC&wstatus=NEMP",
    alternativen: [ { dataset: "edat_lfse_20", filter: "age=Y15-29&sex=T&wstatus=NEMP" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil der 15- bis 29-Jährigen, die weder erwerbstätig sind noch in Ausbildung stehen", rangText: "Platz 1 = geringster Anteil",
    ausblenden2025: true,
    typ: "niedrig", schwelle: 0.5, mock: { base: 10, step: 1 } }
  ,{ id: "forschung", name: "Forschung und Entwicklung", takt: "jahr", dataset: "rd_e_gerdtot",
    filter: "sectperf=TOTAL&unit=PC_GDP",
    alternativen: [ { dataset: "rd_e_gerdtot", filter: "unit=PC_GDP" }, { dataset: "rd_e_gerdtot", filter: "sectperf=TOTAL&unit=PC_GDP&freq=A" } ],
    maxAlter: 36, dez: 2, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Ausgaben für Forschung und Entwicklung in % des BIP", rangText: "Platz 1 = höchste Forschungsquote",
    ausblenden2025: true, absolut: { filter: "sectperf=TOTAL&unit=MIO_EUR", hochrechnen: true },
    typ: "hoch", schwelle: 0.1, mock: { base: 10, step: 1 } }
  ,{ id: "ausgabenBildung", name: "Staatsausgaben Bildung", takt: "jahr", dataset: "gov_10a_exp",
    filter: "unit=PC_GDP&sector=S13&cofog99=GF09&na_item=TE", absolut: { hochrechnen: true },
    alternativen: [ { dataset: "gov_10a_exp", filter: "unit=PC_GDP&cofog99=GF09&na_item=TE&sector=S13&freq=A" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "Staatsausgaben für Bildung in % des BIP", rangText: "Platz 1 = höchste Ausgaben",
    hinweis: "Höhere Ausgaben heißen nicht automatisch bessere Leistungen. Ein Land kann mit geringeren Ausgaben mehr erreichen oder mit höheren weniger.",
    ausblenden2025: true,
    typ: "neutral", trendNeutral: true, schwelle: 0.1, mock: { base: 10, step: 1 } }
  ,{ id: "ausgabenGesundheit", name: "Staatsausgaben Gesundheit", takt: "jahr", dataset: "gov_10a_exp",
    filter: "unit=PC_GDP&sector=S13&cofog99=GF07&na_item=TE", absolut: { hochrechnen: true },
    alternativen: [ { dataset: "gov_10a_exp", filter: "unit=PC_GDP&cofog99=GF07&na_item=TE&sector=S13&freq=A" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "Staatsausgaben für Gesundheit in % des BIP", rangText: "Platz 1 = höchste Ausgaben",
    hinweis: "Höhere Ausgaben heißen nicht automatisch bessere Leistungen. Ein Land kann mit geringeren Ausgaben mehr erreichen oder mit höheren weniger.",
    ausblenden2025: true,
    typ: "neutral", trendNeutral: true, schwelle: 0.1, mock: { base: 10, step: 1 } }
  ,{ id: "ausgabenVerteidigung", name: "Staatsausgaben Verteidigung", takt: "jahr", dataset: "gov_10a_exp",
    filter: "unit=PC_GDP&sector=S13&cofog99=GF02&na_item=TE", absolut: { hochrechnen: true },
    alternativen: [ { dataset: "gov_10a_exp", filter: "unit=PC_GDP&cofog99=GF02&na_item=TE&sector=S13&freq=A" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "Staatsausgaben für Verteidigung in % des BIP", rangText: "Platz 1 = höchste Ausgaben",
    hinweis: "Höhere Ausgaben heißen nicht automatisch bessere Leistungen. Ein Land kann mit geringeren Ausgaben mehr erreichen oder mit höheren weniger.",
    ausblenden2025: true,
    typ: "neutral", trendNeutral: true, schwelle: 0.1, mock: { base: 10, step: 1 } }
  ,{ id: "ausgabenSoziales", name: "Staatsausgaben Soziale Sicherung", takt: "jahr", dataset: "gov_10a_exp",
    filter: "unit=PC_GDP&sector=S13&cofog99=GF10&na_item=TE", absolut: { hochrechnen: true },
    alternativen: [ { dataset: "gov_10a_exp", filter: "unit=PC_GDP&cofog99=GF10&na_item=TE&sector=S13&freq=A" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 22,
    einheit: "Staatsausgaben für soziale Sicherung in % des BIP", rangText: "Platz 1 = höchste Ausgaben",
    hinweis: "Höhere Ausgaben heißen nicht automatisch bessere Leistungen. Ein Land kann mit geringeren Ausgaben mehr erreichen oder mit höheren weniger.",
    ausblenden2025: true,
    typ: "neutral", trendNeutral: true, schwelle: 0.1, mock: { base: 10, step: 1 } }
  ,{ id: "genderPayGap", name: "Lohnunterschied Frauen und Männer", takt: "jahr", dataset: "earn_gr_gpgr2",
    filter: "nace_r2=B-S_X_O&unit=PC",
    alternativen: [ { dataset: "earn_gr_gpgr2", filter: "unit=PC" }, { dataset: "earn_gr_gpgr2", filter: "nace_r2=B-S_X_O" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "% Unterschied im durchschnittlichen Stundenverdienst (unbereinigt), Frauen im Vergleich zu Männern", rangText: "Platz 1 = geringster Lohnunterschied",
    hinweis: "Der unbereinigte Wert vergleicht alle Frauen mit allen Männern. Er vergleicht Stundenverdienste und rechnet Unterschiede bei Branche, Beruf, Position und Berufserfahrung nicht heraus.",
    ausblenden2025: true,
    typ: "neutral", rangNiedrigZuerst: true, schwelle: 0.5, mock: { base: 10, step: 1 } }
  ,{ id: "erneuerbare", name: "Anteil erneuerbarer Energie", takt: "jahr", dataset: "nrg_ind_ren",
    filter: "nrg_bal=REN&unit=PC",
    alternativen: [ { dataset: "nrg_ind_ren", filter: "nrg_bal=REN" }, { dataset: "nrg_ind_ren", filter: "nrg_bal=REN&unit=PC&freq=A" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "Anteil erneuerbarer Quellen am gesamten Energieverbrauch in %", rangText: "Platz 1 = höchster Anteil erneuerbarer Energie",
        ausblenden2025: true,
    typ: "neutral", trendNeutral: true, schwelle: 0.5, mock: { base: 10, step: 1 } }
  ,{ id: "treibhausgase", name: "Treibhausgasemissionen je Einwohner", takt: "jahr", dataset: "sdg_13_10",
    filter: "unit=T_HAB&src_crf=TOTX4_MEMO",
    alternativen: [ { dataset: "env_air_gge", filter: "unit=T_HAB&airpol=GHG&src_crf=TOTX4_MEMO" }, { dataset: "sdg_13_10", filter: "unit=T_HAB&src_crf=TOTX4_MEMO&freq=A" } ],
    absolut: { art: "mt", dataset: "env_air_gge", filter: "unit=MIO_T&airpol=GHG&src_crf=TOTX4_MEMO" },
    maxAlter: 40, dez: 1, suffix: " t", diffEinheit: "Tonnen je Einwohner", minLaender: 22,
    ausblenden2025: true, // Kennzahl verschwindet, solange Eurostat keine Daten ab 2025 hat
    einheit: "Tonnen CO2-Äquivalent je Einwohner und Jahr (ohne Landnutzung und Forstwirtschaft)", rangText: "Platz 1 = niedrigste Emissionen je Einwohner",
    hinweis: "Gezählt werden die Emissionen, die im Land entstehen. Emissionen aus importierten Waren sind nicht enthalten. Industrie, Energiemix, Klima und Verkehr unterscheiden sich zwischen den Ländern stark.",
    typ: "niedrig", schwelle: 0.2, mock: { base: 6, step: 0.6 } }
  ,{ id: "energieabhaengigkeit", name: "Energieabhängigkeit", takt: "jahr", dataset: "nrg_ind_id",
    filter: "siec=TOTAL&unit=PC",
    alternativen: [ { dataset: "nrg_ind_id", filter: "siec=TOTAL" }, { dataset: "nrg_ind_id", filter: "siec=TOTAL&unit=PC&freq=A" } ],
    maxAlter: 26, dez: 1, suffix: " %", diffEinheit: "%", minLaender: 20,
    einheit: "% des Energiebedarfs, die aus dem Ausland importiert werden", rangText: "Platz 1 = niedrigste Importabhängigkeit", rangNiedrigZuerst: true,
    ausblenden2025: true,
    typ: "niedrig", schwelle: 1, mock: { base: 10, step: 1 } }
  ,{ id: "nettozuwanderung", name: "Nettozuwanderung", takt: "jahr", dataset: "demo_gind",
    filter: "indic_de=CNMIGRATRT",
    alternativen: [ { dataset: "demo_gind", filter: "indic_de=CNMIGRATRT&freq=A" }, { dataset: "demo_gind", filter: "indic_de=CNMIGRAT" } ],
    maxAlter: 18, dez: 1, suffix: "", diffEinheit: "je 1.000 Einwohner", minLaender: 20,
    einheit: "Zuzüge minus Wegzüge je 1.000 Einwohner (einschließlich statistischer Korrekturen)", rangText: "Platz 1 = niedrigste Nettozuwanderung",
    ausblenden2025: true,
    typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, schwelle: 0.5, mock: { base: 10, step: 1 } }
  ,{ id: "asyl", name: "Asylanträge", takt: "jahr", dataset: "migr_asyappctza",
    filter: "citizen=TOTAL&sex=T&age=TOTAL&applicant=TOTAL&unit=PER",
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "je 100.000 Einwohner", minLaender: 22,
    einheit: "Asylanträge je 100.000 Einwohner", rangText: "Platz 1 = wenigste Asylanträge je Einwohner",
    hinweis: "Gezählt werden Anträge, nicht Entscheidungen, und zwar in dem Land, in dem sie gestellt wurden. Ob ein Antrag bewilligt wird, zeigt diese Zahl nicht.",
    proKopf: { zaehler: ["citizen=TOTAL&sex=T&age=TOTAL&applicant=TOTAL&unit=PER"], nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], faktor: 1e5, plausibel: [1, 8000], minLaender: 22 },
    absolut: { art: "anzahl", einheit: "Anträge", filter: "citizen=TOTAL&sex=T&age=TOTAL&applicant=TOTAL&unit=PER" },
    ausblenden2025: true,
    typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, schwelle: 10, mock: { base: 10, step: 1 } }
  ,{ id: "asylOffen", name: "Laufende Asylverfahren", takt: "monat", dataset: "migr_asypenctzm",
    filter: "citizen=TOTAL&sex=T&age=TOTAL&unit=PER",
    proKopf: { zaehler: ["citizen=TOTAL&sex=T&age=TOTAL&unit=PER"], nenner: [ { dataset: "demo_gind", filter: "indic_de=AVG" }, { dataset: "demo_pjan", filter: "age=TOTAL&sex=T&unit=NR" } ], faktor: 1e5, plausibel: [1, 10000], minLaender: 22 },
    maxAlter: 8, dez: 0, suffix: "", diffEinheit: "je 100.000 Einwohner", minLaender: 22,
    einheit: "Personen mit laufendem Asylverfahren je 100.000 Einwohner (Stand Monatsende)", rangText: "Platz 1 = wenigste laufende Verfahren je Einwohner",
    absolut: { art: "anzahl", einheit: "Personen", filter: "citizen=TOTAL&sex=T&age=TOTAL&unit=PER" },
    hinweis: "Gezählt werden Personen, deren Asylantrag im jeweiligen Land noch nicht entschieden ist. Wer bereits Schutz erhalten hat oder abgelehnt wurde, zählt nicht mehr mit. Die Zahl zeigt also nicht, wie viele Schutzberechtigte im Land leben.",
    typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, schwelle: 5, mock: { base: 100, step: 10 } }
  ,{ id: "asylRueckstau", name: "Asylverfahren: Rückstau", takt: "monat", dataset: "migr_asypenctzm",
    filter: "citizen=TOTAL&sex=T&age=TOTAL&unit=PER",
    proKopf: { zaehler: ["citizen=TOTAL&sex=T&age=TOTAL&unit=PER"], nenner: [ { dataset: "migr_asyappctzm", filter: "citizen=TOTAL&sex=T&age=TOTAL&applicant=TOTAL&unit=PER" } ], faktor: 1, plausibel: [0.2, 400], minLaender: 20 },
    maxAlter: 8, dez: 1, suffix: " Monate", diffEinheit: "Monate", minLaender: 20,
    einheit: "Laufende Asylverfahren im Verhältnis zu den neuen Anträgen pro Monat (Monate, die es bei gleichbleibenden Anträgen dauern würde, den Rückstau abzubauen)", rangText: "Platz 1 = kleinster Rückstau",
    hinweis: "Gezählt wird, wie viele Monate es dauern würde, alle laufenden Verfahren zu entscheiden, wenn weiter so viele Anträge pro Monat eingehen wie im jeweiligen Monat. Das ist ein Maß dafür, wie schnell ein Land Anträge abarbeitet, unabhängig davon, wie viele Menschen Anträge stellen. Es ist keine genaue Verfahrensdauer: Nach einem starken Anstieg der Anträge steigt der Wert vorübergehend, auch wenn die Behörden schnell arbeiten. Bewertet wird nur die Abarbeitung, nicht die Zahl der Anträge.",
    typ: "niedrig", schwelle: 10, mock: { base: 12, step: 1 } }
  ,{ id: "lebenszufriedenheit", name: "Lebenszufriedenheit", takt: "jahr", dataset: "ilc_pw01",
    umfrage: "Umfragewert auf einer Skala von 0 bis 10. Wegen kultureller Unterschiede im Antwortverhalten sind Länder nur eingeschränkt vergleichbar.",
    filter: "age=Y_GE16&sex=T&isced11=TOTAL&unit=RTG",
    alternativen: [ { dataset: "ilc_pw01", filter: "age=Y_GE16&sex=T&isced11=TOTAL" }, { dataset: "ilc_pw01", filter: "age=Y_GE16&sex=T&unit=RTG" } ],
    maxAlter: 48, dez: 1, suffix: "", diffEinheit: "Punkte", minLaender: 20,
    einheit: "Durchschnitt auf einer Skala von 0 (gar nicht zufrieden) bis 10 (völlig zufrieden)", rangText: "Platz 1 = höchste Lebenszufriedenheit",
    hinweis: "Die Zahl stammt aus einer Befragung, die nur alle paar Jahre durchgeführt wird.",
    ausblenden2025: true,
    typ: "hoch", schwelle: 0.15, schwelleFix: true, mock: { base: 10, step: 1 } }
  ,{ id: "gefaengnis", name: "Gefängnisauslastung", takt: "jahr", dataset: "crim_pris_cap",
    filter: "indic_cr=PRIS_ACT_CAP&unit=NR", // Platzhalter (im Test); echte Berechnung: Häftlinge geteilt durch offizielle Haftplätze
    verhaeltnis: { zaehler: "indic_cr=PRIS_ACT_CAP&unit=NR", nenner: "indic_cr=PRIS_OFF_CAP&unit=NR" },
    maxAlter: 26, dez: 0, suffix: " %", diffEinheit: "%", minLaender: 15,
    einheit: "% der Haftplätze, die belegt sind (über 100 % = überbelegt)", rangText: "Platz 1 = geringste Auslastung",
    ausblenden2025: true, // Kennzahl verschwindet, solange weder Eurostat noch der Österreich-Nachtrag Daten ab 2025 hat
    typ: "niedrig", schwelle: 2, mock: { base: 70, step: 6 } }
  ,{ id: "koerperverletzung", name: "Schwere Körperverletzung", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS02011&unit=P_HTHAB", // schwere Körperverletzung (Polizeistatistik), pro 100.000 Einwohner
    alternativen: [ { dataset: "crim_off_cat", filter: "iccs=ICCS0201&unit=P_HTHAB" }, { dataset: "crim_off_cat", filter: "iccs=ICCS020111&unit=P_HTHAB" } ],
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 18,
    einheit: "Von der Polizei erfasste Fälle schwerer Körperverletzung pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Die Polizeizahlen messen auch mit, wie viel angezeigt wird und wo die Grenze zwischen leichter und schwerer Körperverletzung gezogen wird. Ein höherer Wert heißt nicht automatisch mehr Taten.",
    typ: "neutral", schwelle: 10, mock: { base: 40, step: 12 } }
  ,{ id: "sexualdelikte", name: "Sexualdelikte", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0301&unit=P_HTHAB", // sexuelle Gewalt (Vergewaltigung und sexuelle Übergriffe), pro 100.000 Einwohner
    alternativen: [ { dataset: "crim_off_cat", filter: "iccs=ICCS03&unit=P_HTHAB" }, { dataset: "crim_off_cat", filter: "iccs=ICCS03011&unit=P_HTHAB" } ],
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 18,
    einheit: "Von der Polizei erfasste Sexualdelikte (sexuelle Gewalt) pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Die Länder definieren und zählen Sexualdelikte unterschiedlich (etwa pro Tat oder pro Opfer), und die Dunkelziffer ist hoch. Länder mit hoher Anzeigebereitschaft und weiter Definition haben oft höhere Werte. Ein höherer Wert heißt nicht automatisch mehr Taten.",
    typ: "neutral", schwelle: 5, mock: { base: 30, step: 14 } }
  ,{ id: "betrug", name: "Betrugsdelikte", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0701&unit=P_HTHAB", // Betrug (Polizeistatistik), pro 100.000 Einwohner
    alternativen: [ { dataset: "crim_off_cat", filter: "iccs=ICCS07011&unit=P_HTHAB" }, { dataset: "crim_off_cat", filter: "iccs=ICCS07&unit=P_HTHAB" } ],
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 15,
    einheit: "Von der Polizei erfasste Betrugsfälle pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Die Länder definieren und zählen Betrug unterschiedlich, und bei Internetbetrug ist die Anzeigebereitschaft sehr verschieden. Ein höherer Wert heißt nicht automatisch mehr Taten.",
    ausblenden2025: true,
    typ: "neutral", schwelle: 20, mock: { base: 250, step: 40 } }
  ,{ id: "korruption", name: "Korruption", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0703&unit=P_HTHAB", // Korruption (Polizeistatistik), pro 100.000 Einwohner
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 12,
    einheit: "Von der Polizei erfasste Fälle (Korruption) pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Die Länder fassen Korruption unterschiedlich weit, und Taten werden oft erst durch Ermittlungen sichtbar. Ein höherer Wert kann auch heißen, dass intensiver ermittelt wird. Für Österreich steigt der Wert 2023 und 2024 stark, 2023 vor allem durch einen Ausreißer bei „Bestechung“, vermutlich wegen einer geänderten Erfassung. Der Anstieg sollte deshalb nicht als echte Entwicklung gelesen werden.",
    ausblenden2025: true,
    typ: "neutral", schwelle: 5, mock: { base: 30, step: 10 } }
  ,{ id: "bestechung", name: "Bestechung", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS07031&unit=P_HTHAB", // Bestechung (Polizeistatistik), pro 100.000 Einwohner
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 12,
    einheit: "Von der Polizei erfasste Fälle (Bestechung) pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Die Zahlen sind klein und schwanken von Jahr zu Jahr stark. Ein höherer Wert kann auch heißen, dass intensiver ermittelt wird. Für Österreich ist 2023 auffällig hoch (rund 1.200 statt 50 bis 150 Fälle in den Jahren davor und danach), vermutlich wegen einer geänderten Erfassung. Dieser Ausreißer sollte nicht als echte Entwicklung gelesen werden.",
    ausblenden2025: true,
    typ: "neutral", schwelle: 1, mock: { base: 8, step: 3 } }
  ,{ id: "geldwaesche", name: "Geldwäsche", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS07041&unit=P_HTHAB", // Geldwäsche (Polizeistatistik), pro 100.000 Einwohner
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 12,
    einheit: "Von der Polizei erfasste Fälle (Geldwäsche) pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Die Zahlen hängen stark davon ab, wie intensiv kontrolliert wird und wie Verdachtsfälle gemeldet werden. Ein höherer Wert heißt nicht automatisch mehr Geldwäsche.",
    ausblenden2025: true,
    typ: "neutral", schwelle: 2, mock: { base: 10, step: 4 } }
  ,{ id: "diebstahl", name: "Diebstahl", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0502&unit=P_HTHAB", // Diebstahl (Polizeistatistik), pro 100.000 Einwohner
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 15,
    einheit: "Von der Polizei erfasste Diebstähle ohne Gewalt und ohne Einbruch pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Länder zählen unterschiedlich, und bei kleinen Diebstählen entscheidet oft die Anzeigebereitschaft. Ein höherer Wert heißt nicht automatisch mehr Taten.",
    ausblenden2025: true,
    typ: "neutral", schwelle: 50, mock: { base: 1000, step: 120 } }
  ,{ id: "computerdelikte", name: "Delikte gegen Computersysteme", takt: "jahr", dataset: "crim_off_cat",
    filter: "iccs=ICCS0903&unit=P_HTHAB", // Delikte gegen Computersysteme (Polizeistatistik), pro 100.000 Einwohner
    maxAlter: 26, dez: 0, suffix: "", diffEinheit: "Fälle pro 100.000 Einwohner", minLaender: 15,
    einheit: "Von der Polizei erfasste Delikte gegen Computersysteme pro 100.000 Einwohner", rangText: "Platz 1 = niedrigste Quote", rangNiedrigZuerst: true,
    hinweis: "Länder fassen den Begriff unterschiedlich weit, und viele Taten werden nicht angezeigt. Ein höherer Wert heißt nicht automatisch mehr Taten.",
    ausblenden2025: true,
    typ: "neutral", schwelle: 10, mock: { base: 150, step: 40 } }
  ,{ id: "strompreis", name: "Strompreise für Haushalte", takt: "halbjahr", dataset: "nrg_pc_204",
    filter: "siec=E7000&nrg_cons=KWH2500-4999&unit=KWH&tax=I_TAX&currency=EUR", // Haushalte mit 2.500 bis 5.000 kWh Jahresverbrauch, inklusive aller Steuern und Abgaben
    faktor: 100, dez: 1, suffix: " ct", diffEinheit: "Cent pro kWh",
    einheit: "Cent pro kWh, Haushalte mit 2.500 bis 5.000 kWh Jahresverbrauch, inklusive Steuern und Abgaben (Halbjahreswerte)",
    rangText: "Platz 1 = niedrigster Strompreis", maxAlter: 14,
    hinweis: "Der Preis enthält Steuern und Abgaben, die sich zwischen den Ländern stark unterscheiden. Ein niedriger Preis kann auch durch Förderungen entstehen und ist nicht automatisch besser.",
    typ: "niedrig", schwelle: 1, mock: { base: 14, step: 2.2 } }
  ,{ id: "strompreis-industrie", name: "Strompreise für Industrie", takt: "halbjahr", dataset: "nrg_pc_205",
    filter: "siec=E7000&nrg_cons=MWH2000-19999&unit=KWH&tax=X_VAT&currency=EUR", // mittlere Industrie, 2.000 bis 19.999 MWh Jahresverbrauch, ohne MwSt. und andere erstattungsfähige Steuern
    faktor: 100, dez: 1, suffix: " ct", diffEinheit: "Cent pro kWh",
    einheit: "Cent pro kWh, Unternehmen mit 2.000 bis 19.999 MWh Jahresverbrauch, ohne Mehrwertsteuer und andere erstattungsfähige Steuern (Halbjahreswerte)",
    rangText: "Platz 1 = niedrigster Strompreis", maxAlter: 14,
    hinweis: "Verglichen wird ein mittlerer Industrieverbrauch ohne Mehrwertsteuer. Große Stromverbraucher bekommen in vielen Ländern Ermäßigungen, die hier nur teilweise erfasst sind.",
    typ: "niedrig", schwelle: 1, mock: { base: 9, step: 1.4 } }
];

// ---- Perioden-Hilfen: jede Periode wird als fortlaufende Nummer gerechnet ----
function toIdx(t, takt) {
  if (takt === "jahr") { if (!/^\d{4}$/.test(t)) throw new Error("Unbekannte Periode: " + t); return +t; }
  if (takt === "halbjahr") { const m = /^(\d{4})-S([12])$/.exec(t); if (!m) throw new Error("Unbekannte Periode: " + t); return +m[1] * 2 + (+m[2] - 1); }
  if (takt === "quartal") { const m = /^(\d{4})-Q([1-4])$/.exec(t); if (!m) throw new Error("Unbekannte Periode: " + t); return +m[1] * 4 + (+m[2] - 1); }
  const m = /^(\d{4})-(\d{2})$/.exec(t); if (!m) throw new Error("Unbekannte Periode: " + t); return +m[1] * 12 + (+m[2] - 1);
}
function fromIdx(i, takt) {
  if (takt === "jahr") return String(i);
  if (takt === "halbjahr") return `${Math.floor(i / 2)}-S${(i % 2) + 1}`;
  if (takt === "quartal") return `${Math.floor(i / 4)}-Q${(i % 4) + 1}`;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`;
}
const shift = (t, n, takt) => fromIdx(toIdx(t, takt) + n, takt);
// Monat (als Zahl Jahr*12+Monat), in dem die Periode endet
function endeMonat(t, takt) {
  if (takt === "jahr") return +t * 12 + 12;
  if (takt === "halbjahr") { const m = /^(\d{4})-S([12])$/.exec(t); return +m[1] * 12 + +m[2] * 6; }
  if (takt === "quartal") { const m = /^(\d{4})-Q([1-4])$/.exec(t); return +m[1] * 12 + +m[2] * 3; }
  const m = /^(\d{4})-(\d{2})$/.exec(t); return +m[1] * 12 + +m[2];
}

// JSON-stat von Eurostat -> {AT: {"2026-08": 5.3, ...}, ...}
function parse(js) {
  const ids = js.id, size = js.size, gi = ids.indexOf("geo"), ti = ids.indexOf("time");
  ids.forEach((d, i) => { // Sicherheitsnetz: sonst würden stillschweigend falsche Werte gelesen
    if (d !== "geo" && d !== "time" && size[i] !== 1)
      throw new Error(`Filter unvollständig: Dimension "${d}" hat ${size[i]} Werte. Filter im Skript anpassen.`);
  });
  const stride = []; let s = 1;
  for (let d = ids.length - 1; d >= 0; d--) { stride[d] = s; s *= size[d]; }
  const geo = js.dimension.geo.category.index, time = js.dimension.time.category.index, out = {};
  for (const g in geo) {
    out[g] = {};
    for (const t in time) {
      const v = js.value[geo[g] * stride[gi] + time[t] * stride[ti]];
      if (v !== undefined && v !== null) out[g][t] = v;
    }
  }
  return out;
}

// Beispieldaten im Eurostat-Format (nur zum Testen)
function mock(ind) {
  const codes = [...Object.keys(NAMES), "EU27_2020", "CH"], times = [], value = {}, tIdx = {}, gIdx = {};
  const first = toIdx(TAKT[ind.takt].seit, ind.takt);
  const last = { monat: toIdx("2026-09", "monat"), quartal: toIdx("2026-Q3", "quartal"), halbjahr: toIdx("2026-S1", "halbjahr"), jahr: toIdx("2025", "jahr") }[ind.takt];
  for (let i = first; i <= last; i++) times.push(fromIdx(i, ind.takt));
  times.forEach((t, i) => tIdx[t] = i); codes.forEach((c, i) => gIdx[c] = i);
  codes.forEach((c, gi) => times.forEach((t, i) => {
    if (c === "CH" && ind.mock.ohneCH) return; // Test: Schweiz ohne Daten
    if (ind.takt !== "jahr" && i === times.length - 1 && gi % 5 === 0 && c !== "AT") return; // manche Länder melden später
    value[gi * times.length + i] = Math.round((ind.mock.base + (gi * 7 % 11) * ind.mock.step + Math.sin(i / 3 + gi) * 0.2) * 10) / 10;
  }));
  return { id: ["freq","unit","geo","time"], size: [1,1,codes.length,times.length],
    dimension: { geo: { category: { index: gIdx } }, time: { category: { index: tIdx } } }, value };
}

// Startpunkt des Vergleichs: Amtsantritt der aktuellen Bundesregierung (zum Ändern einfach hier anpassen)
const REGIERUNG = { name: "Regierung Stocker", kurz: "Stocker", parteien: "ÖVP, SPÖ und NEOS", start: "2025-03-03" };

const SCHWELLE_ANTEIL = 0.03; // Trend gilt als besser/schlechter ab 3 % des EU-Durchschnitts
let DEZ = 1; // Dezimalstellen des aktuellen Kennzahl (Geburtenrate: 2)
const r1 = x => Math.round(x * 10 ** DEZ) / 10 ** DEZ;
const scoreOf = ind => v => ind.typ === "niedrig" || ind.rangNiedrigZuerst ? v : -v; // kleiner = besser; neutral: höchster Wert = Platz 1

// Platz 1 = bester Score; gleiche (auf eine Dezimale gerundete) Scores teilen sich den Platz
function rankAt(data, t, sc) {
  const list = Object.keys(NAMES).filter(c => data[c] && data[c][t] !== undefined)
    .map(c => ({ code: c, name: NAMES[c], value: data[c][t], score: sc(data[c][t]) }));
  list.forEach(x => x.rank = 1 + list.filter(y => r1(y.score) < r1(x.score)).length);
  list.forEach(x => x.rankMid = x.rank + (list.filter(y => y.rank === x.rank).length - 1) / 2); // mittlerer Platz bei Gleichstand (für Durchschnitte)
  return list.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, "de")).map(({ score, ...rest }) => rest);
}
const avg = (data, c, t, k, takt) => {
  const v = []; for (let i = 0; i < k; i++) { const x = data[c]?.[shift(t, -i, takt)]; if (x === undefined) return null; v.push(x); }
  return v.reduce((a, b) => a + b, 0) / k;
};

// Zusatzdaten nur für Österreich (von Hand gepflegte Datei, z. B. Geburtenrate nach Staatsangehörigkeit)
// Methodik-Angaben je Kennzahl für die Detailseite: alle beteiligten Eurostat-Datensätze und die Quelle der Spritpreise
function datensaetzeVon(ind) {
  const s = new Set(); if (!ind.oel && ind.dataset) s.add(ind.dataset);
  const pk = ind.proKopf; if (pk) { (pk.nenner || []).forEach(n => n.dataset && s.add(n.dataset)); (pk.quellen || []).forEach(q => q.dataset && s.add(q.dataset)); }
  if (ind.absolut && ind.absolut.dataset) s.add(ind.absolut.dataset);
  return [...s];
}
function berechnungVon(ind) {
  if (ind.berechnung) return ind.berechnung;
  if (ind.oel) return "Das Weekly Oil Bulletin meldet Wochenpreise. Daraus wird je Monat der Durchschnitt der gemeldeten Wochen gebildet. Länder werden nach diesem Monatsdurchschnitt gereiht.";
  if (ind.proKopf) return "Der Wert wird aus zwei Eurostat-Zahlen berechnet: der Gesamtmenge im Land geteilt durch die Einwohnerzahl (Durchschnittsbevölkerung des Jahres), damit große und kleine Länder vergleichbar sind.";
  return null;
}

function ladeZusatz(ind) {
  if (!ind.zusatzDatei) return null;
  try { return JSON.parse(fs.readFileSync(ind.zusatzDatei, "utf8")); } catch (e) { console.error("Hinweis: Zusatzdatei " + ind.zusatzDatei + " nicht lesbar: " + e.message); return null; }
}

function berechne(ind0, js) {
  const ind = { ...ind0 }; // Kopie: die Schwelle wird unten aus dem EU-Durchschnitt berechnet
  DEZ = ind.dez != null ? ind.dez : 1; MIN_LAENDER = ind.minLaender || 24; // manche Datensätze (z. B. Gefängnisse) haben weniger Länder
  const takt = ind.takt, cfg = TAKT[takt], data = parse(js), sc = scoreOf(ind);
  if (ind._vor) { // ältere Jahre aus einer früheren Datenreihe ergänzen (nur Jahre vor dem ersten Jahr der aktuellen Reihe)
    Object.entries(ind._vor).forEach(([geo, o]) => { const ersteG = Object.keys(data[geo] || {}).sort()[0]; Object.entries(o).forEach(([t, v]) => { if (v != null && (!ersteG || t < ersteG)) { (data[geo] = data[geo] || {})[t] = v; } }); });
  }
  if (ind.faktor) for (const c in data) for (const t in data[c]) data[c][t] = data[c][t] * ind.faktor; // z. B. EUR/kWh in Cent/kWh
  if (ind.fuellen) { // Erhebung nur alle paar Jahre (z. B. PISA): der Wert der letzten Erhebung gilt bis zur nächsten, damit der Vorjahresvergleich läuft
    const alle = new Set(); for (const c in data) for (const t in data[c]) alle.add(t);
    const ys = [...alle].map(Number).sort((x, y) => x - y), von = ys[0], bis = ys[ys.length - 1];
    for (const c in data) { let last; for (let y = von; y <= bis; y++) { const k = String(y); if (data[c][k] !== undefined) last = data[c][k]; else if (last !== undefined) data[c][k] = last; } }
  }
  const urt = (ds, dv) => (ind.typ === "neutral" || ind.trendNeutral)
    ? (dv > ind.schwelle ? "höher" : dv < -ind.schwelle ? "niedriger" : "unverändert")
    : (ds < -ind.schwelle ? "besser" : ds > ind.schwelle ? "schlechter" : "unverändert");
  const periods = [...new Set(Object.values(data).flatMap(o => Object.keys(o)))].sort((a, b) => toIdx(a, takt) - toIdx(b, takt));
  const count = t => Object.keys(NAMES).filter(c => data[c]?.[t] !== undefined).length;
  const latest = [...periods].reverse().find(t => count(t) >= MIN_LAENDER && (data.AT === undefined || data.AT[t] !== undefined)); // Österreich muss in der Berichtsperiode einen Wert haben (sonst gilt die letzte Periode mit Wert)
  if (!latest) throw new Error("Keine ausreichenden Daten gefunden");
  // Schwelle: SCHWELLE_ANTEIL des EU-Durchschnitts (mindestens eine Einheit der letzten angezeigten Stelle). Ohne EU-Wert oder mit schwelleFix gilt die feste Schwelle aus der Definition.
  const euRef = data.EU27_2020?.[latest] ?? (() => { const v = Object.keys(NAMES).map(c => data[c]?.[latest]).filter(x => x != null); return v.length >= MIN_LAENDER ? v.reduce((p, q) => p + q, 0) / v.length : null; })();
  ind.schwelleArt = "fest";
  if (ind.schwelle != null && !ind.schwelleFix && euRef != null && Math.abs(euRef) > 0) {
    ind.schwelleFestWert = ind.schwelle;
    ind.schwelle = Number(Math.max(10 ** -DEZ, SCHWELLE_ANTEIL * Math.abs(euRef)).toPrecision(2));
    ind.schwelleArt = "relativ";
  }
  const spaeter = periods.filter(t => toIdx(t, takt) > toIdx(latest, takt));
  if (spaeter.length) console.log(`   (${ind.name}: neuere Perioden ohne genug Länder: ${spaeter.map(t => t + "=" + count(t)).join(", ")})`);
  let vorher = shift(latest, -(ind.rueckblick || cfg.rueckblick), takt);
  if (ind.vorherAuto) { // unregelmäßige Erhebung (z. B. 2021, 2023, 2025, 2026): Vergleich mit der letzten früheren Periode, für die Österreich und genug Länder Werte haben
    const frueher = periods.filter(t => toIdx(t, takt) < toIdx(latest, takt) && data.AT?.[t] !== undefined && count(t) >= MIN_LAENDER);
    if (frueher.length) vorher = frueher[frueher.length - 1];
  }
  const ranks = rankAt(data, latest, sc), ranksV = rankAt(data, vorher, sc);
  const me = ranks.find(x => x.code === "AT"), meV = ranksV.find(x => x.code === "AT");
  if (!me) throw new Error("Österreich fehlt in der Berichtsperiode");
  const avgNow = avg(data, "AT", latest, cfg.glaettung, takt), avgPrev = avg(data, "AT", vorher, cfg.glaettung, takt);
  if (avgNow == null || avgPrev == null) throw new Error("Für Österreich fehlen Werte für den Vergleich mit der Vorperiode");
  const delta = avgNow - avgPrev, dScore = sc(avgNow) - sc(avgPrev);
  // Schweiz: kein EU-Mitglied, zählt nicht zum Ranking, wird nur zum Vergleich mitgeführt
  let schweiz = null;
  if (data.CH) { const ts = Object.keys(data.CH).sort((a, b) => toIdx(a, takt) - toIdx(b, takt)), last = ts[ts.length - 1]; if (last) schweiz = { wert: data.CH[last], periode: last }; }
  const now = new Date().toISOString().slice(0, 7);
  const alter = (+now.slice(0, 4)) * 12 + (+now.slice(5)) - endeMonat(latest, takt);
  // Trend pro Land: gleiche Logik wie bei Österreich (geglättete Werte, Schwelle), Urteil nach "besser/schlechter"
  ranks.forEach(x => {
    const a = avg(data, x.code, latest, cfg.glaettung, takt), b = avg(data, x.code, vorher, cfg.glaettung, takt);
    if (a == null || b == null) { x.urteil = null; return; }
    const d = sc(a) - sc(b);
    const dv = a - b; x.richtung = dv > ind.schwelle ? "steigend" : dv < -ind.schwelle ? "sinkend" : "stabil";
    x.urteil = urt(d, dv);
    x.wertJetzt = Math.round(a * 1000) / 1000; x.wertVorher = Math.round(b * 1000) / 1000; // Vergleichswerte für die Tabelle
  });
  // Platz-Entwicklung von Österreich über den ganzen Verlauf (nur Perioden mit genug Ländern)
  const rangVerlauf = [];
  for (let i = cfg.verlaufN - 1; i >= 0; i--) {
    const t = shift(latest, -i, takt), rk = rankAt(data, t, sc), m = rk.length >= MIN_LAENDER && rk.some(x => x.value !== rk[0].value) ? rk.find(x => x.code === "AT") : null; // ohne Unterschiede (alle gleich) kein Platz
    rangVerlauf.push({ t, rang: m ? m.rank : null, n: rk.length });
  }
  // Vergleichspunkte für den Platz: ein halbes Jahr und 3 Jahre zurück (bei Jahresdaten: 1 Jahr und 3 Jahre)
  const sch = { monat: [6, 36], quartal: [2, 12], halbjahr: [1, 6], jahr: [1, 3] }[takt];
  const lbl = ["vor einem halben Jahr", "vor 3 Jahren"]; if (takt === "jahr") lbl[0] = "vor einem Jahr";
  const vgl = sch.map((k, n) => {
    const t = shift(latest, -k, takt), v = rangVerlauf.find(x => x.t === t);
    return v && v.rang != null ? { label: lbl[n], t, rang: v.rang, n: v.n } : null;
  });
  // Seit Amtsantritt der Regierung: Periode des Amtsantritts (bei Jahresdaten das letzte volle Jahr davor)
  const sy = +REGIERUNG.start.slice(0, 4), sm = +REGIERUNG.start.slice(5, 7);
  let startP = { monat: REGIERUNG.start.slice(0, 7), quartal: `${sy}-Q${Math.ceil(sm / 3)}`, halbjahr: `${sy}-S${sm <= 6 ? 1 : 2}`, jahr: String(sy - 1) }[takt];
  let seitStart = null;
  // Jahreswerte, die nur alle zwei Jahre erhoben werden (z. B. Digitale Grundkompetenz): Fehlt das Startjahr, gilt der letzte gemessene Wert davor (höchstens ein Jahr zurück).
  // Reihen mit größeren Lücken (z. B. PISA, alle drei Jahre) bleiben ohne Vergleich, weil dort der Ausgangswert nicht gemessen wurde.
  if (takt === "jahr" && rankAt(data, startP, sc).length < MIN_LAENDER && rankAt(data, shift(startP, -1, takt), sc).length >= MIN_LAENDER) startP = shift(startP, -1, takt);
  const rkS = rankAt(data, startP, sc), meS = rkS.length >= MIN_LAENDER ? rkS.find(x => x.code === "AT") : null;
  const a0 = avg(data, "AT", startP, cfg.glaettung, takt);
  if (!ind.keinStart && meS && a0 != null && toIdx(startP, takt) < toIdx(latest, takt)) {
    const dd = avgNow - a0, ds = sc(avgNow) - sc(a0);
    // Zweite Zeile: Entwicklung im Vergleich zum EU-Durchschnitt (gleiche Periode), unabhängig vom eigenen Trend
    // Wichtig: gleiche Glättung wie bei Österreich (Durchschnitt der letzten Perioden), sonst wird ein Durchschnitt mit einem Einzelwert verglichen
    const euAt = t => { const e = data.EU27_2020 ? avg(data, "EU27_2020", t, cfg.glaettung, takt) : null; if (e != null) return e; const v = Object.keys(NAMES).map(c => avg(data, c, t, cfg.glaettung, takt)).filter(x => x != null); return v.length >= MIN_LAENDER ? v.reduce((p, q) => p + q, 0) / v.length : null; };
    const e0 = euAt(startP), e1 = euAt(latest);
    let euDd = null, euUrteil = null;
    if (e0 != null && e1 != null) {
      euDd = e1 - e0;
      if (ind.typ !== "neutral" && !ind.trendNeutral) { const rel = ds - (sc(e1) - sc(e0)); euUrteil = rel < -ind.schwelle ? "besser" : rel > ind.schwelle ? "schlechter" : "unverändert"; }
    }
    seitStart = { t: startP, wert: meS.value, rang: meS.rank, rangMid: meS.rankMid, n: rkS.length, schnitt: r1(a0), veraenderung: r1(dd),
      richtung: dd > ind.schwelle ? "steigend" : dd < -ind.schwelle ? "sinkend" : "stabil",
      urteil: urt(ds, dd), euVeraenderung: euDd != null ? r1(euDd) : null, euUrteil };
  }
  if (seitStart) ranks.forEach(x => { const q = rkS.find(y => y.code === x.code); x.rankStart = q ? q.rank : null; x.rankStartMid = q ? q.rankMid : null; }); // Platz jedes Landes beim Amtsantritt (für das Durchschnittsranking)
  const rangVergleich = seitStart && ind.typ !== "neutral" ? [{ label: "bei Amtsantritt", t: startP, rang: seitStart.rang, rangMid: seitStart.rangMid, n: seitStart.n, regierung: true }] : [];
  // Gibt es bei Eurostat keinen EU-Gesamtwert (z. B. Kriminalität), nehmen wir den einfachen Mittelwert der EU-Länder
  const euMittel = t => { const v = rankAt(data, t, sc).map(x => x.value).filter(x => x != null); return v.length >= MIN_LAENDER ? Math.round(v.reduce((p, q) => p + q, 0) / v.length * 100) / 100 : null; };
  const verlauf = [];
  for (let i = cfg.verlaufN - 1; i >= 0; i--) { const t = shift(latest, -i, takt); verlauf.push({ t, at: data.AT?.[t] ?? null, eu: data.EU27_2020?.[t] ?? euMittel(t) }); }
  return {
    id: ind.id, name: ind.name, pfeilModus: "wert", typ: ind.typ, dez: DEZ, suffix: ind.suffix ?? " %", diffEinheit: ind.diffEinheit || "%", hinweis: ind.hinweis || null, umfrage: ind.umfrage || null, umstritten: !!ind.umstritten, trendNeutral: !!(ind.trendNeutral || ind.typ === "neutral"), schwelle: ind.schwelle ?? null, schwelleArt: ind.schwelleArt || "fest", datensatz: ind.oel ? null : (ind.dataset || null), datensaetze: datensaetzeVon(ind), quelleName: ind.oel ? "Weekly Oil Bulletin der EU-Kommission" : null, quelleUrl: ind.oel ? "https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en" : (ind.quelleUrl || null), berechnung: berechnungVon(ind), zusatz: ladeZusatz(ind), takt, einheit: ind.einheit, rangText: ind.rangText,
    periode: latest, vorherPeriode: vorher, anzahlLaender: ranks.length, alter,
    warnung: alter > (ind.maxAlter ?? cfg.maxAlter) ? `Der letzte verfügbare Wert ist ${alter} Monate alt. Möglicherweise hat Eurostat den Datensatz umgestellt.` : null,
    oesterreich: { wert: me.value, rang: me.rank, rangMid: me.rankMid, wertVorher: meV?.value ?? null, rangVorher: meV?.rank ?? null,
      schnitt: r1(avgNow), schnittVorher: r1(avgPrev), veraenderung: r1(delta),
      richtung: delta > ind.schwelle ? "steigend" : delta < -ind.schwelle ? "sinkend" : "stabil",
      urteil: urt(dScore, delta) },
    eu: data.EU27_2020?.[latest] ?? euMittel(latest), euMittelwert: data.EU27_2020?.[latest] == null, beste: ranks[0], schlechteste: ranks[ranks.length - 1],
    rangVerlauf, rangVergleich, seitStart, seitRegierung: !!ind.seitRegierung, rueckblick: ind.rueckblick || null, zaehltNicht: !!ind.zaehltNicht,
    laender: ranks, schweiz, verlauf
  };
}

// ===== Kreditratings: von Hand gepflegt (ratings.json), kein Eurostat-Abruf =====
// Jede Note wird in eine Stufe umgerechnet (AAA/Aaa = 1, AA+/Aa1 = 2 ...), über die drei Agenturen gemittelt
// und nach diesem Durchschnitt gerankt. Gleichstand teilt den Platz. Moody's-Stufen jenseits Baa3 sind genähert.
const SKALA_SP = ["AAA","AA+","AA","AA-","A+","A","A-","BBB+","BBB","BBB-","BB+","BB","BB-","B+","B","B-","CCC+","CCC","CCC-","CC","C","D"]; // gilt auch für Fitch
const SKALA_MOODYS = ["Aaa","Aa1","Aa2","Aa3","A1","A2","A3","Baa1","Baa2","Baa3","Ba1","Ba2","Ba3","B1","B2","B3","Caa1","Caa2","Caa3","Ca","C"];
function stufe(agentur, r, land) {
  const i = (agentur === "moodys" ? SKALA_MOODYS : SKALA_SP).indexOf(r);
  if (i < 0) throw new Error(`ratings.json: Ungültiges Rating "${r}" bei ${land} (${agentur})`);
  return i + 1;
}
function zeile(code, name, r) {
  const stufen = [["sp", r.sp], ["moodys", r.moodys], ["fitch", r.fitch]].map(([k, v]) => v == null ? null : stufe(k, v, code)); // null = Agentur bewertet das Land nicht (mehr)
  const vor = stufen.filter(x => x != null);
  const schnitt = Math.round(vor.reduce((a, b) => a + b, 0) / vor.length * 100) / 100;
  const text = SKALA_SP[Math.min(SKALA_SP.length, Math.max(1, Math.round(schnitt))) - 1];
  return { code, name, sp: r.sp, moodys: r.moodys, fitch: r.fitch, stufen, schnitt, schnittText: text, unsicher: r.unsicher || [] };
}
function berechneRating() {
  const raw = JSON.parse(fs.readFileSync("ratings.json", "utf8"));
  const rows = Object.keys(NAMES).map(code => {
    if (!raw.laender?.[code]) throw new Error("ratings.json: Land fehlt: " + code);
    return zeile(code, NAMES[code], raw.laender[code]);
  });
  rows.forEach(x => x.rank = 1 + rows.filter(y => y.schnitt < x.schnitt).length);
  rows.forEach(x => x.rankMid = x.rank + (rows.filter(y => y.rank === x.rank).length - 1) / 2);
  rows.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, "de"));
  const me = rows.find(x => x.code === "AT");
  // Trend pro Land nur dort, wo in ratings.json ein Vorjahresstand ("vorher") hinterlegt ist
  rows.forEach(x => {
    const vv = raw.vorher?.[x.code]; if (!vv) { x.urteil = null; return; }
    const v = zeile(x.code, x.name, { ...raw.laender[x.code], ...vv }), d = Math.round((x.schnitt - v.schnitt) * 100) / 100;
    x.schnittVorher = v.schnitt; x.urteil = d < -0.1 ? "besser" : d > 0.1 ? "schlechter" : "unverändert";
  });
  const tage = Math.round((Date.now() - new Date(raw.stand + "T12:00:00Z").getTime()) / 86400000);
  let warnung = null;
  if (tage > 100) warnung = `Die Ratings wurden zuletzt vor ${tage} Tagen eingetragen. Bitte aktuelle Ratings prüfen und ratings.json aktualisieren.`;
  // Trend: Vergleich mit dem Stand vor einem Jahr (nur Österreich, falls in ratings.json hinterlegt)
  if (raw.vorher?.AT) {
    const v = zeile("AT", "Österreich", raw.vorher.AT), d = Math.round((me.schnitt - v.schnitt) * 100) / 100;
    me.schnittVorher = v.schnitt; me.schnittTextVorher = v.schnittText; me.veraenderung = d;
    me.urteil = d < -0.1 ? "besser" : d > 0.1 ? "schlechter" : "unverändert";
    me.vorherStand = raw.vorher.stand;
  }
  return {
    id: "rating", name: "Kreditrating", art: "rating", typ: "niedrig", stand: raw.stand, quelle: raw.quelle, warnung, anzahlUnsicher: rows.reduce((n, x) => n + x.unsicher.length, 0),
    einheit: "Durchschnitt der Ratings von S&P, Moody's und Fitch",
    rangText: "Platz 1 = beste durchschnittliche Bonitätsnote. Gleichstand teilt den Platz",
    hinweis: "Viele Länder haben dieselbe oder eine fast gleiche Note, deshalb gibt es viele Gleichstände. Ein Platz unterscheidet sich oft nur um eine Notenstufe.",
    anzahlLaender: rows.length, oesterreich: { ...me, rang: me.rank, rangMid: me.rankMid }, beste: rows[0], schlechteste: rows[rows.length - 1],
    laender: rows, schweiz: raw.schweiz ? zeile("CH", "Schweiz", raw.schweiz) : null
  };
}

// Preisindex -> Änderung in % seit dem Quartal des Amtsantritts (Basis = 0 %)
function seitStartJs(js, ind) {
  const A = parse(js), sy = +REGIERUNG.start.slice(0, 4), sm = +REGIERUNG.start.slice(5, 7), base = `${sy}-Q${Math.ceil(sm / 3)}`, geos = Object.keys(A), times = new Set(), val = {};
  for (const g of geos) { val[g] = {}; const b = A[g][base]; if (!b) continue; for (const t of Object.keys(A[g])) if (toIdx(t, "quartal") >= toIdx(base, "quartal")) { val[g][t] = (A[g][t] / b - 1) * 100; times.add(t); } }
  const T = [...times].sort((x, y) => toIdx(x, "quartal") - toIdx(y, "quartal")), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  return { id: ["geo", "time"], size: [geos.length, T.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(T) } } }, value: geos.flatMap(g => T.map(t => val[g][t] ?? null)) };
}

// ===== Spritpreise: Weekly Oil Bulletin der EU-Kommission (Excel-Datei, kein Eurostat) =====
const zlib = require("zlib");
function entzippe(buf) { // minimaler ZIP-Leser (Excel-Dateien sind ZIP-Archive)
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error("kein ZIP");
  const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let i = 0; i < n; i++) {
    const meth = buf.readUInt16LE(p + 10), cs = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), el = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nl);
    const ds = lo + 30 + buf.readUInt16LE(lo + 26) + buf.readUInt16LE(lo + 28), raw = buf.subarray(ds, ds + cs);
    out[name] = () => meth === 0 ? raw : zlib.inflateRawSync(raw);
    p += 46 + nl + el + cl;
  }
  return out;
}
const xmlText = t => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
function leseExcel(buf) { // gibt { blattname: [ [zellen der Zeile 1], ... ] } zurück (Spalte A = Index 0)
  const z = entzippe(buf), txt = n => z[n] ? z[n]().toString("utf8") : "";
  const ss = [...txt("xl/sharedStrings.xml").matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => xmlText([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join("")));
  const wb = txt("xl/workbook.xml"), rels = txt("xl/_rels/workbook.xml.rels"), blaetter = {};
  for (const m of wb.matchAll(/<sheet [^>]*name="([^"]*)"[^>]*r:id="([^"]*)"/g)) {
    const rel = rels.match(new RegExp(`<Relationship [^>]*Id="${m[2]}"[^>]*Target="([^"]*)"|<Relationship [^>]*Target="([^"]*)"[^>]*Id="${m[2]}"`));
    const ziel = rel && (rel[1] || rel[2]); if (!ziel) continue;
    const xml = txt("xl/" + ziel.replace(/^\/?(xl\/)?/, "")), rows = [];
    for (const r of xml.matchAll(/<row [^>]*r="(\d+)"[^>]*>([\s\S]*?)<\/row>/g)) {
      const cells = [];
      for (const c of r[2].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const col = [...c[1]].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1, t = /t="(\w+)"/.exec(c[2])?.[1], v = /<v>([\s\S]*?)<\/v>/.exec(c[3] || "")?.[1];
        cells[col] = v === undefined ? (/<t[^>]*>([\s\S]*?)<\/t>/.exec(c[3] || "")?.[1] ?? null) : t === "s" ? ss[+v] : t === "str" ? xmlText(v) : isNaN(+v) ? v : +v;
      }
      rows[+r[1] - 1] = cells;
    }
    blaetter[xmlText(m[1])] = rows;
  }
  return blaetter;
}
async function oelBulletin() {
  const seite = await (await fetch("https://energy.ec.europa.eu/data-and-analysis/weekly-oil-bulletin_en")).text();
  const links = [...seite.matchAll(/href="([^"]*document\/download[^"]*)"/g)].map(m => xmlText(m[1]));
  console.error(`   Ölbulletin-Seite: ${links.length} Download-Links: ` + links.map(l => decodeURIComponent((/filename=([^&]*)/.exec(l) || [])[1] || l)).join(" | ").slice(0, 600));
  const ziel = links.find(l => /History/i.test(decodeURIComponent(l))) || "https://energy.ec.europa.eu/document/download/906e60ca-8b6a-44e7-8589-652854d2fd3f_en?filename=Weekly_Oil_Bulletin_Prices_History_maticni_4web.xlsx";
  const url = ziel.startsWith("http") ? ziel : "https://energy.ec.europa.eu" + ziel;
  const res = await fetch(url); if (!res.ok) throw new Error("Ölbulletin HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  console.error(`   Ölbulletin-Datei: ${buf.length} Bytes`);
  return leseExcel(buf);
}
let _oel = null;
const oelDatum = n => new Date(Date.UTC(1899, 11, 30) + n * 86400000).toISOString().slice(0, 7); // Excel-Datum -> "JJJJ-MM"
// Spritpreise aus dem Ölbulletin: Wochenpreise (EUR pro 1000 Liter, inkl. Steuern) -> Monatsdurchschnitt in Cent pro Liter
async function berechneOel(ind) {
  _oel ??= oelBulletin();
  const rows = (await _oel)["Prices with taxes"]; if (!rows) throw new Error("Blatt 'Prices with taxes' fehlt");
  const spalten = {}, produkt = ind.oel.produkt; // Spalten über die Kopfzeile finden (Länder mit eigener Währung haben eine zusätzliche Wechselkurs-Spalte)
  (rows[0] || []).forEach((v, i) => { const m = typeof v === "string" && /^([A-Z]{2,3})_price_with_tax_([a-z0-9_]+)$/.exec(v); if (m && (produkt === "heating_oil" ? /heating/.test(m[2]) && !/fuel_oil/.test(m[2]) : m[2] === produkt)) spalten[m[1] === "GR" ? "EL" : m[1] === "EU" ? "EU27_2020" : m[1]] = i; });
  if (produkt === "heating_oil") console.error("   Ölbulletin Spaltennamen: " + [...new Set((rows[0] || []).filter(v => typeof v === "string" && /_price_with_tax_/.test(v)).map(v => v.replace(/^[A-Z]{2,3}_price_with_tax_/, "")))].join(", "));
  if (Object.keys(spalten).length < 25) throw new Error(`Ölbulletin: nur ${Object.keys(spalten).length} Spalten für ${produkt} gefunden`);
  const sum = {}, anz = {};
  for (const r of rows.slice(3)) {
    if (!r || typeof r[0] !== "number") continue;
    const m = oelDatum(r[0]); if (m < TAKT.monat.seit) continue;
    for (const [g, c] of Object.entries(spalten)) {
      const v = r[c]; if (typeof v !== "number" || v < 300 || v > 4000) continue; // Plausibilität: 0,30 bis 4 Euro je Liter
      (sum[g] ??= {})[m] = (sum[g][m] ?? 0) + v / 10; (anz[g] ??= {})[m] = (anz[g][m] ?? 0) + 1; // v/10: EUR je 1000 l = Cent je Liter x 10
    }
  }
  const geos = Object.keys(sum), times = [...new Set(geos.flatMap(g => Object.keys(sum[g])))].sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [geos.length, times.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(times) } } },
    value: geos.flatMap(g => times.map(t => sum[g][t] != null ? Math.round(sum[g][t] / anz[g][t] * 10) / 10 : null)) };
  return berechne(ind, js);
}

// Aus Einwohnerzahlen (1. Jänner) das Wachstum zum Vorjahr in % berechnen
function wachstumJs(js) {
  const A = parse(js), geos = Object.keys(A), times = new Set(), val = {};
  for (const g of geos) { val[g] = {}; for (const t of Object.keys(A[g])) { const p = A[g][String(+t - 1)]; if (p) { val[g][t] = (A[g][t] / p - 1) * 100; times.add(t); } } }
  const T = [...times].sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  return { id: ["geo", "time"], size: [geos.length, T.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(T) } } }, value: geos.flatMap(g => T.map(t => val[g][t] ?? null)) };
}

// Wachstum ohne Staat: BIP-Wachstum minus (Anteil des Staatskonsums am BIP x Wachstum des Staatskonsums)
async function berechnePrivat(ind) {
  const sq = TAKT.quartal.seit, hol = async f => { const rs = await fetch(`${BASE}namq_10_gdp?format=JSON&lang=EN&${f}&sinceTimePeriod=${sq}`); if (!rs.ok) throw new Error("HTTP " + rs.status); return parse(await rs.json()); };
  const gdpG = await hol("unit=CLV_PCH_SM&s_adj=SCA&na_item=B1GQ"), govG = await hol("unit=CLV_PCH_SM&s_adj=SCA&na_item=P3_S13");
  const govC = await hol("unit=CP_MEUR&s_adj=SCA&na_item=P3_S13"), gdpC = await hol("unit=CP_MEUR&s_adj=SCA&na_item=B1GQ");
  const geos = Object.keys(gdpG).filter(g => govG[g] && govC[g] && gdpC[g]), times = new Set(), val = {}, komp = {};
  for (const g of geos) { val[g] = {}; for (const t of Object.keys(gdpG[g])) {
    const gg = govG[g][t], c = govC[g][t], b = gdpC[g][t];
    if (gg == null || !c || !b) continue;
    const anteil = c / b, staat = anteil * gg, privat = gdpG[g][t] - staat;
    val[g][t] = privat; (komp[g] ??= {})[t] = { bip: gdpG[g][t], staat, anteil: anteil * 100 }; times.add(t); } }
  const T = [...times].sort((a, b) => toIdx(a, "quartal") - toIdx(b, "quartal")), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [geos.length, T.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(T) } } }, value: geos.flatMap(g => T.map(t => val[g][t] ?? null)) };
  const r = berechne(ind, js), rd = x => Math.round(x * 10) / 10, k = komp.AT?.[r.periode];
  for (const g of ["MT", "DK", "AT", "SI"]) { const kk = komp[g]?.[r.periode]; if (kk) console.log(`   Wachstum ohne Staat ${g} ${r.periode}: BIP ${rd(kk.bip)} %, Anteil Staatskonsum ${rd(kk.anteil)} % des BIP, Staatskonsum real ${govG[g]?.[r.periode]} %, Beitrag ${rd(kk.staat)} PP`); }
  if (k) r.komponenten = { bip: rd(k.bip), staat: rd(k.staat), privat: rd(k.bip - k.staat), anteil: rd(k.anteil) };
  return r;
}

// Verhältnis zweier Zeitreihen desselben Datensatzes in Prozent (z. B. Häftlinge / Haftplätze)
async function berechneVerhaeltnis(ind) {
  const v = ind.verhaeltnis, hol = async f => { const rs = await fetch(`${BASE}${ind.dataset}?format=JSON&lang=EN&${f}&sinceTimePeriod=${TAKT[ind.takt].seit}`); if (!rs.ok) throw new Error("HTTP " + rs.status); return parse(await rs.json()); };
  const Z = await hol(v.zaehler), N = await hol(v.nenner), geos = Object.keys(Z).filter(g => N[g]), times = new Set(), val = {};
  for (const g of geos) { val[g] = {}; for (const t of Object.keys(Z[g])) if (N[g][t] > 0) { val[g][t] = Z[g][t] / N[g][t] * 100; times.add(t); } }
  const T = [...times].sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  return berechne(ind, { id: ["geo", "time"], size: [geos.length, T.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(T) } } }, value: geos.flatMap(g => T.map(t => val[g][t] ?? null)) });
}

// Wert je Einwohner: Summe mehrerer Eurostat-Reihen (Millionen Euro) geteilt durch die durchschnittliche Bevölkerung des Jahres
// Diagnose: welche Dimensionen und Codes hat ein Datensatz wirklich? (nur Log)
async function diagnoseDatensatz(ds) {
  try {
    const res = await fetch(`${BASE}${ds}?format=JSON&lang=EN&geo=AT&sinceTimePeriod=2020`);
    const txt = await res.text();
    if (!res.ok) { console.error(`   DIAGNOSE ${ds}: HTTP ${res.status} ${txt.slice(0, 200)}`); return; }
    const js = JSON.parse(txt);
    for (const d of js.id) { const c = js.dimension[d].category.index; console.error(`   DIAGNOSE ${ds} ${d}: ${Object.keys(c).slice(0, 25).join(", ")}${Object.keys(c).length > 25 ? " ..." : ""}`); }
  } catch (e) { console.error(`   DIAGNOSE ${ds}: ${e.message}`); }
}

async function berechneProKopf(ind) {
  if (ind.proKopf.quellen) { // mehrere mögliche Datensätze nacheinander probieren
    let letzter = null;
    for (const q of ind.proKopf.quellen) {
      try { return await berechneProKopf({ ...ind, dataset: q.dataset, proKopf: { ...ind.proKopf, quellen: null, zaehler: q.zaehler } }); }
      catch (e) { letzter = e; console.error(`   (Quelle ${q.dataset}: ${e.message})`); if (ind.proKopf.diagnose && !TEST) await diagnoseDatensatz(q.dataset); }
    }
    throw letzter || new Error("Keine Quelle");
  }
  const p = ind.proKopf, seit = TAKT[ind.takt].seit;
  const hol = async (ds, f) => { const rs = await fetch(`${BASE}${ds}?format=JSON&lang=EN&${f}&sinceTimePeriod=${seit}`); if (!rs.ok) throw new Error(`${ds}: HTTP ${rs.status}`); return parse(await rs.json()); };
  const teile = []; for (const f of p.zaehler) teile.push(await hol(ind.dataset, f));
  let N = null, quelleN = null;
  for (const e of p.nenner) { try { N = await hol(e.dataset, e.filter); if (N.AT && Object.keys(N.AT).length) { quelleN = e.dataset; break; } } catch (err) { console.error(`   (Bevölkerung ${e.dataset}: ${err.message})`); } }
  if (!N) throw new Error("Keine Bevölkerungszahlen");
  const geos = Object.keys(teile[0]).filter(g => N[g] && teile.every(t => t[g])), times = new Set(), val = {};
  for (const g of geos) { val[g] = {}; for (const t of Object.keys(teile[0][g])) {
    // Monats- und Quartalswerte: Bevölkerung des Jahres, sonst die zuletzt bekannte
    const jahre = Object.keys(N[g]).filter(k => N[g][k] > 0).sort(), jt = t.slice(0, 4);
    const nn = N[g][t] > 0 ? N[g][t] : N[g][jt] > 0 ? N[g][jt] : N[g][jahre.filter(k => k <= jt).pop() || jahre[jahre.length - 1]];
    if (teile.some(x => x[g][t] == null) || !(nn > 0)) continue;
    val[g][t] = teile.reduce((sum, x) => sum + x[g][t], 0) * (p.faktor || 1e6) / nn; times.add(t); } }
  const T = [...times].sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [geos.length, T.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(T) } } }, value: geos.flatMap(g => T.map(t => val[g][t] ?? null)) };
  const r = berechne(ind, js), w = r.oesterreich && r.oesterreich.wert;
  console.error(`   Pro Kopf (Bevölkerung aus ${quelleN}): ${r.anzahlLaender} Länder, Periode ${r.periode}, AT ${Math.round(w)}, Spitze ${r.beste.code} ${Math.round(r.beste.value)}, letzte ${r.schlechteste.code} ${Math.round(r.schlechteste.value)}`);
  if (!(r.anzahlLaender >= (p.minLaender || 20) && w >= p.plausibel[0] && w <= p.plausibel[1])) throw new Error(`unplausibel (AT ${w}, ${r.anzahlLaender} Länder)`);
  return r;
}

// Quartalsquote selbst berechnen: Summe der letzten 4 Quartale (Steuern und Sozialbeiträge) / Summe der letzten 4 Quartale BIP
function quotientJs(jsA, jsB) {
  const A = parse(jsA), B = parse(jsB), qi = t => { const m = /^(\d{4})-Q(\d)$/.exec(t); return m ? +m[1] * 4 + +m[2] - 1 : null; };
  const back = (t, k) => { const i = qi(t) - k; return `${Math.floor(i / 4)}-Q${i % 4 + 1}`; };
  const geos = Object.keys(A).filter(g => B[g]), times = new Set(), val = {};
  for (const g of geos) { val[g] = {}; for (const t of Object.keys(A[g])) {
    let a = 0, b = 0, ok = true;
    for (let k = 0; k < 4; k++) { const tt = back(t, k); if (A[g][tt] === undefined || B[g][tt] === undefined) { ok = false; break; } a += A[g][tt]; b += B[g][tt]; }
    if (ok && b) { val[g][t] = a / b * 100; times.add(t); } } }
  const T = [...times].sort(), G = geos, v = [];
  for (const g of G) for (const t of T) v.push(val[g][t] ?? null);
  const idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  return { id: ["geo", "time"], size: [G.length, T.length], dimension: { geo: { category: { index: idx(G) } }, time: { category: { index: idx(T) } } }, value: v };
}

// Notlösung, wenn feste Filter nicht passen: fragt Eurostat, welche Codes es wirklich gibt, und baut daraus Kandidaten
async function entdecke(ind, e) {
  if (TEST || !e) return [];
  const ds = e.dataset || ind.dataset, tk = e.takt || ind.takt;
  const res = await fetch(`${BASE}${ds}?format=JSON&lang=EN&geo=AT&${e.basis}&sinceTimePeriod=${TAKT[tk].seit}`);
  if (!res.ok) throw new Error("Eurostat: HTTP " + res.status);
  const js = await res.json(), cat = d => js.dimension[d] ? Object.keys(js.dimension[d].category.index) : [];
  const items = cat("na_item"), sektoren = cat("sector");
  console.error(`   Entdeckt in ${ds}: na_item = ${items.join(", ")}; sector = ${sektoren.join(", ")}`);
  const passend = items.filter(e.passt).sort((a, b) => (/D995/.test(b) ? 1 : 0) - (/D995/.test(a) ? 1 : 0) || a.length - b.length);
  const sek = e.sektoren.filter(x => sektoren.includes(x));
  const out = [];
  for (const n of passend) for (const x of (sek.length ? sek : [null])) out.push({ dataset: ds, takt: tk, filter: `${e.basis}${x ? "&sector=" + x : ""}&na_item=${n}` });
  return out;
}

// Bei einem Fehler: zeigt, welche Werte die Dimensionen im Datensatz wirklich haben (nur für die Fehlersuche)
async function diagnose(ind) {
  if (TEST) return;
  try {
    const res = await fetch(`${BASE}${ind.dataset}?format=JSON&lang=EN&geo=AT&sinceTimePeriod=${TAKT[ind.takt].seit}`);
    const js = await res.json();
    console.error(`   Fehlersuche ${ind.dataset}: Dimensionen und Werte (Auszug)`);
    js.id.forEach(d => {
      const cat = js.dimension[d].category, labels = cat.label || {};
      console.error(`   ${d}: ` + Object.keys(cat.index).slice(0, 70).map(c => c + (labels[c] ? " (" + labels[c].slice(0, 40) + ")" : "")).join("; "));
    });
  } catch (e) { console.error("   Fehlersuche nicht möglich: " + e.message); }
}

// ===== Inflationsbereinigter Trend (Einkommen): Das Einkommen muss stärker steigen als die Preise =====
const DEFL = {};
async function holeDeflator(geo = "AT") {
  if (DEFL[geo]) return DEFL[geo];
  for (const f of ["unit=INX_A_AVG&coicop=CP00", "unit=INX_A_AVG&coicop18=TOTAL", "unit=INX_A_AVG&coicop=TOTAL"]) {
    try { const rs = await fetch(`${BASE}prc_hicp_aind?format=JSON&lang=EN&${f}&geo=${geo}&sinceTimePeriod=2018`); if (!rs.ok) throw new Error("HTTP " + rs.status);
      const A = parse(await rs.json())[geo]; if (A && Object.keys(A).length > 3) return (DEFL[geo] = A); } catch (e) { console.error(`   (Preisindex mit ${f} hat nicht funktioniert: ${e.message})`); }
  }
  throw new Error("Preisindex (prc_hicp_aind) nicht verfügbar");
}
async function realTrend(r, ind) {
  const D = await holeDeflator(ind.real === "EU" ? "EU27_2020" : "AT"), S = 0.5, v = {};
  r.verlauf.forEach(p => { if (p.at != null) v[p.t] = p.at; });
  const idx = t => D[String(+t - 1)]; // EU-SILC-Einkommen beziehen sich auf das Vorjahr der Erhebung
  const g = (a, b) => v[a] != null && v[b] != null && idx(a) && idx(b) ? { nom: (v[b] / v[a] - 1) * 100, infl: (idx(b) / idx(a) - 1) * 100, real: ((v[b] / v[a]) / (idx(b) / idx(a)) - 1) * 100 } : null;
  const rd = x => Math.round(x * 10) / 10, cl = x => x > S ? ["steigend", "besser"] : x < -S ? ["sinkend", "schlechter"] : ["stabil", "unverändert"];
  const y = g(r.vorherPeriode, r.periode); if (!y) throw new Error("Preisindex für den Vorjahresvergleich fehlt");
  const [ri, ur] = cl(y.real);
  Object.assign(r.oesterreich, { veraenderung: rd(y.real), richtung: ri, urteil: ur });
  r.diffEinheit = "% real";
  r.realText = `Inflationsbereinigt: Das Einkommen ist nominal um ${rd(y.nom)} % ${y.nom >= 0 ? "gestiegen" : "gesunken"}, ${ind.real === "EU" ? "die Verbraucherpreise im EU-Durchschnitt" : "die Verbraucherpreise"} sind im Einkommensjahr ${+r.periode - 1} um ${rd(y.infl)} % ${y.infl >= 0 ? "gestiegen" : "gesunken"}. Real ergibt das ${rd(y.real) > 0 ? "+" : ""}${rd(y.real)} %. Als besser gilt, wenn das Einkommen stärker steigt als die Preise.`;
  if (r.seitStart) { const z = g(r.seitStart.t, r.periode); if (z) { const [zi, zu] = cl(z.real); Object.assign(r.seitStart, { veraenderung: rd(z.real), richtung: zi, urteil: zu });
    // Vergleich mit dem EU-Schnitt (ebenfalls real, mit EU-Preisindex)
    try {
      const DE = await holeDeflator("EU27_2020"), ev = {}; r.verlauf.forEach(p => { if (p.eu != null) ev[p.t] = p.eu; });
      const a = r.seitStart.t, b = r.periode, ie = t => DE[String(+t - 1)];
      if (ev[a] != null && ev[b] != null && ie(a) && ie(b)) {
        const euReal = ((ev[b] / ev[a]) / (ie(b) / ie(a)) - 1) * 100, rel = z.real - euReal;
        r.seitStart.euVeraenderung = rd(euReal);
        r.seitStart.euUrteil = rel > S ? "besser" : rel < -S ? "schlechter" : "unverändert";
      }
    } catch (e) { console.error("   (EU-Vergleich seit Regierung nicht möglich: " + e.message + ")"); }
  } }
  return r;
}

// ===== Von Hand gepflegte Tabellen (handdaten.json): eine Ausgabe, kein Verlauf =====
function berechneHand(id, ind) {
  const raw = JSON.parse(fs.readFileSync("handdaten.json", "utf8")), d = raw.indikatoren[id];
  const codes = Object.keys(NAMES), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const jahre = [String(d.jahr - 1), String(d.jahr)]; // Vorjahr = gleiche Werte, damit die Rechnung läuft; der Trend wird danach ausgeblendet
  const js = { id: ["geo", "time"], size: [codes.length, 2], dimension: { geo: { category: { index: idx(codes) } }, time: { category: { index: idx(jahre) } } },
    value: codes.flatMap(c => jahre.map(() => d.werte[c] ?? null)) };
  const r = berechne(ind, js);
  r.laender.forEach(x => { if (d.zus?.[x.code]) x.zus = d.zus[x.code]; });
  Object.assign(r.oesterreich, { urteil: null, richtung: null, veraenderung: 0, rangVorher: null, wertVorher: null });
  r.rangVerlauf = []; r.rangVergleich = []; r.seitStart = null; r.verlauf = []; r.ohneTrend = true;
  r.kurzHinweis = ind.kurzHinweis || null; r.stand = raw.stand; r.quelle = d.quelle; r.quelleUrl = d.url; r.hinweisDaten = d.hinweis; r.schweiz = null; r.eu = null;
  return r;
}

// Weltbank, Worldwide Governance Indicators (Schätzwerte von etwa -2,5 bis +2,5, höher ist besser)
const WGI_ISO = { AT:"AUT", BE:"BEL", BG:"BGR", CY:"CYP", CZ:"CZE", DE:"DEU", DK:"DNK", EE:"EST", EL:"GRC", ES:"ESP", FI:"FIN", FR:"FRA", HR:"HRV", HU:"HUN", IE:"IRL", IT:"ITA", LT:"LTU", LU:"LUX", LV:"LVA", MT:"MLT", NL:"NLD", PL:"POL", PT:"PRT", RO:"ROU", SE:"SWE", SI:"SVN", SK:"SVK" };
const WGI_TEXT = "Der Index fasst viele Umfragen und Expertenbewertungen zu einer Schätzung zusammen (Weltbank, Worldwide Governance Indicators). Er misst Wahrnehmung, keine gezählten Fälle. Die Werte reichen ungefähr von -2,5 bis +2,5, höher ist besser. Kleine Unterschiede zwischen Ländern liegen innerhalb der Fehlerspanne.";
const WGI_IND = {
  rechtsstaat: { code: "RL", ind: { id: "rechtsstaat", name: "Rechtsstaatlichkeit", takt: "jahr", pfeilModus: "wert", dez: 2, suffix: " Punkte", diffEinheit: "Punkte",
    einheit: "Weltbank-Index zur Rechtsstaatlichkeit (ca. -2,5 bis +2,5): Vertrauen in Regeln, Vertragsdurchsetzung, Polizei und Gerichte", rangText: "Platz 1 = höchster Wert",
    hinweis: WGI_TEXT, typ: "hoch", schwelle: 0.05, schwelleFix: true, maxAlter: 30, minLaender: 22 } },
  regierungswirksamkeit: { code: "GE", ind: { id: "regierungswirksamkeit", name: "Qualität der Verwaltung", takt: "jahr", pfeilModus: "wert", dez: 2, suffix: " Punkte", diffEinheit: "Punkte",
    einheit: "Weltbank-Index zur Regierungswirksamkeit (ca. -2,5 bis +2,5): Qualität von Verwaltung, öffentlichen Diensten und Umsetzung von Politik", rangText: "Platz 1 = höchster Wert",
    hinweis: WGI_TEXT, typ: "hoch", schwelle: 0.05, schwelleFix: true, maxAlter: 30, minLaender: 22 } },
  mitsprache: { code: "VA", ind: { id: "mitsprache", name: "Mitsprache und Medienfreiheit", takt: "jahr", pfeilModus: "wert", dez: 2, suffix: " Punkte", diffEinheit: "Punkte",
    einheit: "Weltbank-Index „Voice and Accountability“ (ca. -2,5 bis +2,5): Mitbestimmung bei Wahlen, Meinungs-, Vereinigungs- und Medienfreiheit", rangText: "Platz 1 = höchster Wert",
    hinweis: WGI_TEXT, typ: "hoch", schwelle: 0.05, schwelleFix: true, maxAlter: 30, minLaender: 22 } }
};
async function berechneWGI(w) {
  const codes = Object.keys(NAMES), rev = Object.fromEntries(Object.entries(WGI_ISO).map(([a, b]) => [b, a]));
  const url = `https://api.worldbank.org/v2/country/${codes.map(c => WGI_ISO[c]).join(";")}/indicator/GOV_WGI_${w.code}.EST?format=json&per_page=2000&date=2014:2030&source=3`;
  const res = await fetch(url); if (!res.ok) throw new Error("Weltbank HTTP " + res.status);
  const j = await res.json(); if (!Array.isArray(j) || !j[1]) throw new Error("Weltbank: " + JSON.stringify(j).slice(0, 120));
  const val = {}, jahre = new Set();
  j[1].forEach(x => { if (x.value != null && rev[x.countryiso3code]) { val[rev[x.countryiso3code] + "|" + x.date] = x.value; jahre.add(x.date); } });
  const ys = [...jahre].sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [codes.length, ys.length], dimension: { geo: { category: { index: idx(codes) } }, time: { category: { index: idx(ys) } } },
    value: codes.flatMap(c => ys.map(y => val[c + "|" + y] ?? null)) };
  const r = berechne(w.ind, js);
  r.quelleName = "Weltbank, Worldwide Governance Indicators"; r.quelleUrl = "https://www.worldbank.org/en/publication/worldwide-governance-indicators";
  r.datensatz = null; r.datensaetze = []; r.umfrage = "Schätzwert aus vielen Umfragen und Expertenbewertungen, keine gezählten Fälle.";
  return r;
}
// ===== Abgaben auf Arbeit: OECD Revenue Statistics (nur OECD-Mitglieder, also 22 der 27 EU-Länder) =====
const OECD_IND = { abgabenArbeit: { id: "abgabenArbeit", name: "Abgaben auf Arbeit", takt: "jahr", pfeilModus: "wert", dez: 1, suffix: " % des BIP", diffEinheit: "Prozentpunkte",
  einheit: "Einkommensteuer (einschließlich Steuern auf Pensionen und Kapitalerträge der Haushalte), Sozialversicherungsbeiträge und Lohnsummenabgaben zusammen, in % des BIP",
  rangText: "Platz 1 = niedrigste Abgaben", hinweis: "Die Zahlen stammen von der OECD und gelten nur für OECD-Mitglieder: Bulgarien, Kroatien, Zypern, Malta und Rumänien fehlen. Die Einkommensteuer enthält auch Steuern auf Kapitalerträge und Pensionen der Haushalte, nicht nur auf Löhne. Das jüngste Jahr ist teils noch vorläufig.",
  typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, umstritten: true, schwelle: 0.2, schwelleFix: true, maxAlter: 30, minLaender: 20 } };
async function berechneOECD(ind) {
  const codes = Object.keys(NAMES), rev = Object.fromEntries(Object.entries(WGI_ISO).map(([a, b]) => [b, a]));
  const url = "https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD/.TAX_REV.S13.T_1100+T_2000+T_3000._T.PT_B1GQ.A?startPeriod=2022";
  // Der OECD-Server antwortet auf Node-fetch mit HTTP 500, auf curl mit 200: deshalb curl, bis zu 4 Versuche
  let text = null, letzter = "";
  for (let v = 0; v < 4 && !text; v++) {
    try { text = require("child_process").execFileSync("curl", ["-sS", "-f", "-m", "90", "-H", "Accept: application/vnd.sdmx.data+csv", url], { encoding: "utf8", maxBuffer: 64e6 }); }
    catch (e) { letzter = String(e.message).split("\n")[0]; await new Promise(r => setTimeout(r, 4000 * (v + 1))); }
  }
  if (!text) throw new Error("OECD nicht erreichbar: " + letzter);
  const zeilen = text.trim().split("\n"), kopf = zeilen[0].split(","), ix = n => kopf.indexOf(n);
  const sum = {}, teile = {};
  zeilen.slice(1).forEach(z => { const f = z.split(","), c = rev[f[ix("REF_AREA")]]; if (!c) return; const y = f[ix("TIME_PERIOD")], k = c + "|" + y; (teile[k] = teile[k] || {})[f[ix("STANDARD_REVENUE")]] = +f[ix("OBS_VALUE")]; });
  Object.keys(teile).forEach(k => { if (Object.keys(teile[k]).length === 3) sum[k] = Object.values(teile[k]).reduce((a, b) => a + b, 0); });
  const ys = [...new Set(Object.keys(sum).map(k => k.split("|")[1]))].sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [codes.length, ys.length], dimension: { geo: { category: { index: idx(codes) } }, time: { category: { index: idx(ys) } } },
    value: codes.flatMap(c => ys.map(y => sum[c + "|" + y] ?? null)) };
  const r = berechne(ind, js);
  r.quelleName = "OECD, Revenue Statistics"; r.quelleUrl = "https://www.oecd.org/en/topics/policy-areas/tax-policy.html"; r.datensatz = null; r.datensaetze = [];
  return r;
}
// ===== Zivilgesellschaft: V-Dem Core Civil Society Index (v2xcs_ccsi), über Our World in Data =====
const OWID_IND = { zivilgesellschaft: { id: "zivilgesellschaft", name: "Zivilgesellschaft", takt: "jahr", pfeilModus: "wert", dez: 2, suffix: "", diffEinheit: "Punkte",
  einheit: "Index von 0 (Vereine und Initiativen stark eingeschränkt) bis 1 (sehr frei und unabhängig vom Staat), laut V-Dem Core Civil Society Index, Einschätzung von Fachleuten: Ein höherer Wert heißt, dass Vereine, Initiativen und Organisationen freier arbeiten können",
  rangText: "Platz 1 = höchster Index", hinweis: "Der Index beruht auf der Einschätzung von Länderexperten, nicht auf einer Zählung. Kleine Unterschiede zwischen Ländern sind kaum aussagekräftig. Die Daten kommen von V-Dem (Universität Göteborg) und werden einmal im Jahr aktualisiert, meist im März.",
  slug: "strong-civil-society-index", typ: "hoch", schwelle: 0.02, schwelleFix: true, maxAlter: 30, minLaender: 25 } };
async function berechneOWID(ind) {
  const codes = Object.keys(NAMES), rev = Object.fromEntries(Object.entries(WGI_ISO).map(([a, b]) => [b, a]));
  const url = "https://ourworldindata.org/grapher/" + ind.slug + ".csv?v=1&csvType=full&useColumnShortNames=false";
  let text = null, letzter = "";
  for (let v = 0; v < 4 && !text; v++) {
    try { text = require("child_process").execFileSync("curl", ["-sS", "-f", "-L", "-m", "90", "-A", "Our World In Data data fetch/1.0", url], { encoding: "utf8", maxBuffer: 64e6 }); }
    catch (e) { letzter = String(e.message).split("\n")[0]; await new Promise(r => setTimeout(r, 4000 * (v + 1))); }
  }
  if (!text) throw new Error("Our World in Data nicht erreichbar: " + letzter);
  const zeilen = text.trim().split("\n"); // Spalten: Entity, Code, Year, Wert, Weltregion
  const wert = {}; zeilen.slice(1).forEach(z => { const f = z.replace(/\r$/, "").split(","), c = rev[f[1]], v = f[3]; if (!c || v === "" || isNaN(+v)) return; wert[c + "|" + f[2]] = +v; });
  const ys = [...new Set(Object.keys(wert).map(k => k.split("|")[1]))].filter(y => +y >= 2015).sort(), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [codes.length, ys.length], dimension: { geo: { category: { index: idx(codes) } }, time: { category: { index: idx(ys) } } },
    value: codes.flatMap(c => ys.map(y => wert[c + "|" + y] ?? null)) };
  const r = berechne(ind, js);
  r.quelleName = "V-Dem (Universität Göteborg), über Our World in Data"; r.quelleUrl = "https://ourworldindata.org/grapher/" + ind.slug; r.datensatz = null; r.datensaetze = [];
  return r;
}
// Zuständigkeit je Kennzahl (feste Regel, siehe Methodik): "direkt" = der Bund legt die Größe selbst fest (Budget, Steuern, Pensionssystem, Bundesjustiz),
// "kaum" = bestimmt überwiegend von Weltwirtschaft, Demografie, Verhalten oder wirkt erst nach Jahren, "teils" = alles dazwischen (Bund setzt Rahmen, Länder, EU, Wirtschaft oder Gesellschaft wirken wesentlich mit)
const ZUSTAENDIG_DIREKT = ["abgabenArbeit", "asylRueckstau", "schulden", "defizit", "staatsquote", "abgabenquote", "vermoegenssteuern", "pensionsausgaben", "ersatzquote", "pensionsantrittsalter", "investitionen", "ausgabenBildung", "ausgabenGesundheit", "ausgabenVerteidigung", "ausgabenSoziales", "gefaengnis", "verfahrensdauer", "egovernment"];
const ZUSTAENDIG_KAUM = ["lohnanpassungen", "wachstum", "wachstum-pro-kopf", "wachstum-privat", "produktivitaet", "industrie", "exporte", "leistungsbilanz", "zinsen", "kapitalmarkt", "kapitalNichtBoerse", "kapitalGesamt", "aktionaersquote", "nettovermoegen", "nettovermoegenMedian", "vermoegenAlter", "insolvenzenEU", "insolvenzen", "geburtenrate", "bevoelkerung", "durchschnittsalter", "abhaengigkeit", "lebenserwartung", "gesundeJahre", "religion", "pisaLesen", "pisaMathe", "pisaNaturwissenschaft", "rechtsstaat", "regierungswirksamkeit", "mitsprache", "korruptionswahrnehmung", "lebenszufriedenheit", "terror", "sicherheitsgefuehl"];
const zustaendigVon = id => ZUSTAENDIG_DIREKT.includes(id) ? "direkt" : ZUSTAENDIG_KAUM.includes(id) ? "kaum" : "teils";
const HAND_IND = {
  pensionsantrittsalter: { id: "pensionsantrittsalter", name: "Gesetzliches Pensionsantrittsalter", takt: "jahr", pfeilModus: "wert", dez: 1, suffix: " Jahre", diffEinheit: "Jahre",
    einheit: "Gesetzliches Regelpensionsalter in Jahren (Männer, Stand 2026)", rangText: "Platz 1 = höchstes Pensionsalter",
    hinweis: "Verglichen wird das Alter der Männer, weil es in fast allen Ländern auch für Frauen gilt. Ausnahmen stehen in der Länderliste.",
    typ: "neutral", trendNeutral: true, umstritten: true, schwelle: 0.1, maxAlter: 26, minLaender: 20 },
  aktionaersquote: { id: "aktionaersquote", name: "Aktionärsquote", takt: "jahr", pfeilModus: "wert", dez: 1, suffix: " %", diffEinheit: "%",
    einheit: "Anteil der Haushalte mit börsennotierten Aktien in % (Befragung, Welle 2023)", rangText: "Platz 1 = höchster Anteil",
    typ: "neutral", trendNeutral: true, umstritten: true, schwelle: 0.5, maxAlter: 80, minLaender: 18 },
  nettovermoegen: { id: "nettovermoegen", name: "Nettovermögen (Durchschnitt)", takt: "jahr", pfeilModus: "wert", dez: 0, suffix: " €", diffEinheit: "Euro",
    einheit: "Durchschnittliches Nettovermögen je Haushalt in Euro (Befragung, Welle 2023)", rangText: "Platz 1 = höchstes Vermögen",
    typ: "hoch", schwelle: 0.5, maxAlter: 80, minLaender: 18 },
  nettovermoegenMedian: { id: "nettovermoegenMedian", name: "Nettovermögen (Median)", takt: "jahr", pfeilModus: "wert", dez: 0, suffix: " €", diffEinheit: "Euro",
    einheit: "Mittleres Nettovermögen (Median) je Haushalt in Euro (Befragung, Welle 2023)", rangText: "Platz 1 = höchstes Vermögen",
    typ: "hoch", schwelle: 0.5, maxAlter: 80, minLaender: 18 },
  verfahrensdauer: { id: "verfahrensdauer", name: "Dauer von Zivilprozessen", takt: "jahr", pfeilModus: "wert", dez: 0, suffix: " Tage", diffEinheit: "Tage",
    einheit: "Geschätzte Dauer von Zivil- und Handelsverfahren in erster Instanz in Tagen (Daten 2023)", rangText: "Platz 1 = kürzeste Verfahrensdauer",
    hinweis: "Die Dauer ist ein Maß für die Effizienz der Justiz, sagt aber nichts über die Qualität der Urteile.",
    typ: "niedrig", trendNeutral: false, schwelle: 10, maxAlter: 60, minLaender: 20 },
  marsh: { id: "marsh", name: "Finanzierbarkeit des Pensionssystems", takt: "jahr", pfeilModus: "wert", dez: 1, suffix: " Punkte", diffEinheit: "Punkte",
    einheit: "Teilindex Nachhaltigkeit des Marsh CFA Institute Global Pension Index (0 bis 100 Punkte)", rangText: "Platz 1 = beste Nachhaltigkeitsbewertung",
    hinweis: "Ohne Wertung, weil es nur Werte für 14 Länder gibt. Einschätzung einer privaten Studie, keine amtliche Statistik.",
    typ: "neutral", schwelle: 1, maxAlter: 26, minLaender: 12 }
};

function berechneVermoegenAlter() {
  const raw = JSON.parse(fs.readFileSync("handdaten.json", "utf8")), d = raw.vermoegenAlter;
  return { id: "vermoegenAlter", name: "Vermögen nach Alter", art: "profil", takt: "jahr", typ: "neutral", trendNeutral: true, ohneTrend: true, umstritten: true,
    einheit: "Nettovermögen je Haushalt in Euro nach Alter der Referenzperson", periode: String(d.jahr), stand: raw.stand, quelle: d.quelle, quelleUrl: d.url, hinweisDaten: d.hinweis,
    oesterreich: { wert: d.gruppen[0].at.mittel, rang: null, urteil: null, richtung: null }, gruppen: d.gruppen };
}
function berechneReligion() {
  const raw = JSON.parse(fs.readFileSync("handdaten.json", "utf8")), d = raw.religion, [haupt, ...weitere] = d.bloecke;
  return { id: "religion", name: "Religionszugehörigkeit", art: "anteile", takt: "jahr", typ: "neutral", trendNeutral: true, ohneTrend: true, umstritten: true,
    einheit: "Anteil in %", periode: haupt.periode, stand: raw.stand, quelle: haupt.quelle, quelleUrl: haupt.url,
    oesterreich: { wert: haupt.anteile[0].wert, rang: null, urteil: null, richtung: null }, anteileTitel: haupt.titel, anteile: haupt.anteile, bloecke: d.bloecke };
}
// ===== Terroranschläge: von Hand gepflegt (terror.json, Quelle Europol TE-SAT), pro 10 Mio. Einwohner =====
function berechneTerror(result) {
  const raw = JSON.parse(fs.readFileSync("terror.json", "utf8")), jahre = Object.keys(raw.jahre).sort();
  const bev = result.find(x => x.id === "bevoelkerung"), pop = {};
  if (!bev || !bev.laender) throw new Error("Bevölkerungsdaten fehlen (für die Rechnung pro Einwohner)");
  bev.laender.forEach(x => { pop[x.code] = x.bestand; });
  const codes = Object.keys(NAMES), idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  const js = { id: ["geo", "time"], size: [codes.length, jahre.length], dimension: { geo: { category: { index: idx(codes) } }, time: { category: { index: idx(jahre) } } },
    value: codes.flatMap(c => jahre.map(y => pop[c] ? (raw.jahre[y][c] || 0) / pop[c] * 10 : null)) };
  const ind = TERROR_IND, r = berechne(ind, js), n = (c, y) => raw.jahre[y]?.[c] || 0;
  r.laender.forEach(x => { x.zus = n(x.code, r.periode) + " gemeldet (inkl. vereitelte)"; });
  r.oesterreich.anzahl = n("AT", r.periode); r.oesterreich.anzahlVorher = n("AT", String(+r.periode - 1));
  r.stand = raw.stand; r.quelle = raw.quelle; r.hinweisDaten = raw.hinweis;
  r.euGesamt = Object.values(raw.jahre[r.periode] || {}).reduce((a, b) => a + b, 0);
  r.schweiz = null;
  return r;
}
const TERROR_IND = { id: "terror", name: "Terroranschläge", takt: "jahr", pfeilModus: "wert", dez: 1, suffix: "", diffEinheit: "Anschläge pro 10 Mio. Einwohner",
  einheit: "Gemeldete Fälle (vollendete, gescheiterte und vereitelte Anschläge) pro 10 Mio. Einwohner, laut Europol", rangText: "Platz 1 = niedrigste Quote",
  hinweis: "Gezählt werden auch vereitelte Anschläge, eine hohe Zahl kann also auch für erfolgreiche Terrorabwehr sprechen. Die Länder melden unterschiedlich, und die Einzelzahlen sind klein, ein einzelner Anschlag verändert das Ergebnis deutlich. Gemeldet sind nur Anschläge, die den Terrorismus-Definitionen der Mitgliedstaaten entsprechen. Wegen dieser Unschärfe wird die Kennzahl nicht gewertet.",
  typ: "neutral", rangNiedrigZuerst: true, trendNeutral: true, schwelle: 0.5, schwelleFix: true, maxAlter: 26 };

// ===== Insolvenzen: nur Österreich, von Hand gepflegt (insolvenzen.json, Quelle KSV1870) =====
function berechneInsolvenzen() {
  const raw = JSON.parse(fs.readFileSync("insolvenzen.json", "utf8")), ys = Object.keys(raw.jahre).sort();
  const last = ys[ys.length - 1], prevY = String(+last - 1), g = y => raw.jahre[y].gesamt;
  const proz = (a, b) => Math.round((a - b) / b * 1000) / 10, SCHW = 3; // Veränderung in %, ab ±3 % gilt der Wert als höher/niedriger
  const urt = p => p > SCHW ? "höher" : p < -SCHW ? "niedriger" : "unverändert", ric = p => p > SCHW ? "steigend" : p < -SCHW ? "sinkend" : "stabil"; // ohne Wertung, wie der EU-Vergleich der Insolvenzen
  const pj = proz(g(last), g(prevY));
  const sortiert = ys.slice().sort((a, b) => g(b) - g(a)), platz = sortiert.indexOf(last) + 1;
  const schnitt = Math.round(ys.reduce((n, y) => n + g(y), 0) / ys.length);
  const hj = raw.halbjahr, hy = Object.keys(hj || {}).sort().filter(y => y < last), hNow = hy[hy.length - 1], hPrev = hy[hy.length - 2];
  const hp = hj && hPrev ? proz(hj[hNow].gesamt, hj[hPrev].gesamt) : null;
  const tage = Math.round((Date.now() - new Date(raw.stand + "T12:00:00Z").getTime()) / 86400000);
  const startY = String(+REGIERUNG.start.slice(0, 4) - 1), pS = raw.jahre[startY] ? proz(g(last), g(startY)) : null; // Startwert: letztes volles Jahr vor dem Amtsantritt
  const seitStart = pS == null ? null : { t: startY, wert: g(startY), wertJetzt: g(last), veraenderungProzent: pS, richtung: ric(pS), hochrechnung: !!raw.jahre[last].hochrechnung };
  return {
    id: "insolvenzen", name: "Insolvenzen", art: "nurAT", typ: "neutral", hochrechnung: !!raw.jahre[last].hochrechnung, takt: "jahr", pfeilModus: "wert", stand: raw.stand, quelle: raw.quelle, quelleUrl: raw.url, hinweis: raw.hinweis,
    einheit: "Unternehmensinsolvenzen pro Jahr in Österreich (eröffnete und mangels Vermögen nicht eröffnete Verfahren)",
    periode: last, vorherPeriode: prevY, anzahlJahre: ys.length, ersteJahr: ys[0], krisen: raw.krisen || {}, seitStart,
    warnung: tage > 200 ? `Die Insolvenzzahlen wurden zuletzt vor ${tage} Tagen eingetragen. Bitte insolvenzen.json aktualisieren.` : null,
    oesterreich: { wert: g(last), wertVorher: g(prevY), veraenderungProzent: pj, richtung: ric(pj), urteil: urt(pj), platzHoechste: platz, schnitt,
      hoechstes: { jahr: sortiert[0], wert: g(sortiert[0]) }, niedrigstes: { jahr: sortiert[ys.length - 1], wert: g(sortiert[ys.length - 1]) } },
    halbjahr: hj && hPrev ? { jahr: hNow, vorjahr: hPrev, wert: hj[hNow].gesamt, wertVorher: hj[hPrev].gesamt, eroeffnet: hj[hNow].eroeffnet, nichtEroeffnet: hj[hNow].nichtEroeffnet,
      veraenderungProzent: hp, richtung: ric(hp), urteil: urt(hp) } : null,
    jahre: ys.map(y => ({ jahr: y, ...raw.jahre[y] }))
  };
}

// ===== Verurteilungen: nur Österreich, von Hand gepflegt (verurteilungen.json, Quelle Statistik Austria) =====
function berechneVerurteilungen() {
  const raw = JSON.parse(fs.readFileSync("verurteilungen.json", "utf8")), SCHW = 5; // Veränderung in %, ab ±5 % gilt ein Delikt als besser/schlechter
  const jahre = Object.keys(raw.delikte[0].werte).sort(), last = jahre[jahre.length - 1], prevY = jahre[jahre.length - 2];
  const delikte = raw.delikte.map(d => { const p = Math.round((d.werte[last] - d.werte[prevY]) / d.werte[prevY] * 1000) / 10;
    return { id: d.id, name: d.name, wert: d.werte[last], wertVorher: d.werte[prevY], veraenderungProzent: p, richtung: p > SCHW ? "steigend" : p < -SCHW ? "sinkend" : "stabil", urteil: p > SCHW ? "schlechter" : p < -SCHW ? "besser" : "unverändert" }; });
  const startY = String(+REGIERUNG.start.slice(0, 4) - 1), gp = raw.gesamtPersonen, pS = gp[startY] != null ? Math.round((gp[last] - gp[startY]) / gp[startY] * 1000) / 10 : null; // Startwert: letztes volles Jahr vor dem Amtsantritt
  const seitStart = pS == null ? null : { t: startY, wert: gp[startY], wertJetzt: gp[last], veraenderungProzent: pS, richtung: pS > SCHW ? "steigend" : pS < -SCHW ? "sinkend" : "stabil", urteil: null };
  return { id: "verurteilungen", name: "Verurteilungen", art: "verurteilungen", takt: "jahr", typ: "neutral", pfeilModus: "wert", seitStart, stand: raw.stand, quelle: raw.quelle, quelleUrl: raw.url, hinweis: raw.hinweis,
    einheit: "Verurteilte Delikte pro Jahr in Österreich", periode: last, vorherPeriode: prevY, schwelleProzent: SCHW, delikte,
    gesamtPersonen: raw.gesamtPersonen, oesterreich: { wert: raw.gesamtPersonen[last], wertVorher: raw.gesamtPersonen[prevY], rang: null, urteil: null, richtung: null } };
}

// ===== Mikro- und Miniwarenkorb: nur Österreich (Statistik Austria, laut WKO-Bericht), Verlauf in warenkorb.json wächst monatlich =====
const WK_MONATE = { jänner: 1, jän: 1, januar: 1, februar: 2, feb: 2, märz: 3, mär: 3, april: 4, apr: 4, mai: 5, juni: 6, jun: 6, juli: 7, jul: 7, august: 8, aug: 8, september: 9, sep: 9, oktober: 10, okt: 10, november: 11, nov: 11, dezember: 12, dez: 12 };
async function berechneWarenkorb() {
  const raw = JSON.parse(fs.readFileSync("warenkorb.json", "utf8"));
  if (!TEST) {
    try {
      const res = await fetch(raw.url); if (!res.ok) throw new Error("WKO HTTP " + res.status);
      fs.writeFileSync("/tmp/wko-warenkorb.pdf", Buffer.from(await res.arrayBuffer()));
      const txt = require("child_process").execSync("pdftotext -layout /tmp/wko-warenkorb.pdf -").toString();
      const kopf = txt.match(/Inflation in Österreich\s+(\p{L}+)\s+(\d{4})/u); if (!kopf) throw new Error("Berichtsmonat nicht gefunden");
      const zeile = (name) => { const m = txt.match(new RegExp(name + "[^\\n]*?((?:[+-]\\s*\\d+,\\d+\\s*){3,6})")); if (!m) throw new Error(name + " nicht gefunden"); return m[1].match(/[+-]\s*\d+,\d+/g).map(x => +x.replace(/\s/g, "").replace(",", ".")); };
      const mi = zeile("VPI - Mikrowarenkorb"), ma = zeile("VPI - Miniwarenkorb"), vp = zeile("VPI - Nationaler Verbraucherpreisindex");
      if (mi.length !== ma.length || mi.length !== vp.length) throw new Error("Spaltenzahl passt nicht");
      let m = WK_MONATE[kopf[1].toLowerCase()], y = +kopf[2]; if (!m) throw new Error("Monat unbekannt: " + kopf[1]);
      for (let k = mi.length - 1; k >= 0; k--) { const key = y + "-" + String(m).padStart(2, "0"); raw.monate[key] = { mikro: mi[k], mini: ma[k], vpi: vp[k] }; if (--m === 0) { m = 12; y--; } }
      raw.stand = new Date().toISOString().slice(0, 10); fs.writeFileSync("warenkorb.json", JSON.stringify(raw, null, 1));
    } catch (e) { console.error("WARNUNG Warenkorb: " + e.message + " (es gelten die zuletzt gespeicherten Werte)"); }
  }
  const keys = Object.keys(raw.monate).sort(), last = keys[keys.length - 1], pk = keys[keys.length - 2];
  const L = raw.monate[last], P = raw.monate[pk], r1 = x => Math.round(x * 10) / 10;
  const mk = (a, b) => { const d = r1(a - b); return { wert: a, wertVorher: b, veraenderung: d, richtung: d > 0.2 ? "steigend" : d < -0.2 ? "sinkend" : "stabil" }; };
  const st = raw.start, SCHW = 0.5; // Startwert: Monat des Amtsantritts (Veränderung zum Vorjahresmonat); Unterschied in Prozentpunkten
  const seitStart = st ? { t: st.monat, mikro: { wert: st.mikro, wertJetzt: L.mikro, diff: r1(L.mikro - st.mikro) }, mini: { wert: st.mini, wertJetzt: L.mini, diff: r1(L.mini - st.mini) }, vpi: { wert: st.vpi, wertJetzt: L.vpi, diff: r1(L.vpi - st.vpi) },
    veraenderung: r1(L.mikro - st.mikro), richtung: L.mikro - st.mikro > SCHW ? "steigend" : L.mikro - st.mikro < -SCHW ? "sinkend" : "stabil", urteil: null } : null;
  return { id: "warenkorb", name: "Warenkorb Einkauf", art: "warenkorb", takt: "monat", typ: "neutral", pfeilModus: "wert", seitStart, stand: raw.stand, quelle: raw.quelle, quelleUrl: raw.url, hinweis: raw.hinweis,
    einheit: "Preisveränderung des täglichen (Mikro) und wöchentlichen (Mini) Einkaufs zum Vorjahresmonat in %", periode: last, vorherPeriode: pk,
    mikro: mk(L.mikro, P.mikro), mini: mk(L.mini, P.mini), vpi: L.vpi, verlauf: keys.map(k => ({ monat: k, ...raw.monate[k] })),
    oesterreich: { wert: L.mikro, wertVorher: P.mikro, rang: null, urteil: null, richtung: null } };
}

// ===== Parteienförderung: nur Österreich, von Hand gepflegt (parteifoerderung.json, Quelle APA/ORF) =====
function berechneParteifoerderung() {
  const raw = JSON.parse(fs.readFileSync("parteifoerderung.json", "utf8")), ys = Object.keys(raw.jahre).sort(), last = ys[ys.length - 1], prevY = ys[ys.length - 2], g = y => raw.jahre[y].gesamt;
  const p = Math.round((g(last) - g(prevY)) / g(prevY) * 1000) / 10;
  const startY = String(+REGIERUNG.start.slice(0, 4) - 1), SCHW = 3; // Startwert: letztes volles Jahr vor dem Amtsantritt; einmalige Sonderförderung (EU-Wahl) wird für den Vergleich herausgerechnet
  let seitStart = null; if (raw.jahre[startY] && startY !== last) { const w0 = g(startY), son = raw.jahre[startY].sonder || 0, v0 = Math.round((w0 - son) * 10) / 10, pv = Math.round((g(last) - v0) / v0 * 1000) / 10;
    seitStart = { t: startY, wert: w0, sonder: son, wertVergleich: v0, wertJetzt: g(last), veraenderungProzent: pv, veraenderungMitSonderProzent: Math.round((g(last) - w0) / w0 * 1000) / 10, richtung: pv > SCHW ? "steigend" : pv < -SCHW ? "sinkend" : "stabil", urteil: null }; }
  return { id: "parteifoerderung", name: "Parteienförderung", art: "verlauf", takt: "jahr", typ: "neutral", pfeilModus: "wert", seitStart, stand: raw.stand, quelle: raw.quelle, quelleUrl: raw.url, hinweis: raw.hinweis,
    einheit: "Millionen Euro pro Jahr: Förderung von Parteien, Klubs und politischen Akademien durch Bund und Länder", periode: last, vorherPeriode: prevY,
    jahre: ys.map(y => ({ jahr: y, ...raw.jahre[y] })),
    oesterreich: { wert: g(last), wertVorher: g(prevY), veraenderungProzent: p, rang: null, urteil: null, richtung: p > 1 ? "steigend" : p < -1 ? "sinkend" : "stabil" } };
}

async function summeJs(dataset, filter, items, seit) {
  const teile = {}; // Summe mehrerer Posten (na_item) je Land und Jahr; fehlt ein Posten, gilt er als 0, mindestens ein Posten muss vorhanden sein
  for (const it of items) { const rs = await fetch(`${BASE}${dataset}?format=JSON&lang=EN&${filter}&na_item=${it}&sinceTimePeriod=${seit}`); if (!rs.ok) throw new Error(`Posten ${it}: HTTP ${rs.status}`); teile[it] = parse(await rs.json()); }
  const summe = {};
  for (const it in teile) for (const g in teile[it]) for (const t in teile[it][g]) { (summe[g] ??= {}); summe[g][t] = Math.round(((summe[g][t] ?? 0) + teile[it][g][t]) * 1000) / 1000; }
  const geos = Object.keys(summe), ts0 = [...new Set(Object.values(summe).flatMap(o => Object.keys(o)))].sort();
  const idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
  return { id: ["geo", "time"], size: [geos.length, ts0.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(ts0) } } }, value: geos.flatMap(g => ts0.map(t => summe[g][t] ?? null)) };
}
(async () => {
  let prev = {};
  if (!TEST) try { prev = Object.fromEntries(JSON.parse(fs.readFileSync("docs/daten.json", "utf8")).indikatoren.map(i => [i.id, i])); } catch (e) {}
  const result = []; let fehler = 0;
  for (const ind of INDICATORS) {
    try {
      let r = null, letzterFehler = null, pop = null;
      const kandidaten = ind.proKopf && !TEST ? [] : [{ dataset: ind.dataset, filter: ind.filter }, ...(ind.alternativen || [])]; // Pro-Kopf-Werte nie aus Rohwerten ersetzen
      if (ind.oel && !TEST) { try { r = await berechneOel(ind); } catch (e) { letzterFehler = e; console.error(`   (Ölbulletin hat nicht funktioniert: ${e.message})`); } }
      if (ind.verhaeltnis && !TEST) { try { r = await berechneVerhaeltnis(ind); } catch (e) { letzterFehler = e; console.error(`   (Verhältnis hat nicht funktioniert: ${e.message})`); } }
      if (ind.proKopf && !TEST) { try { r = await berechneProKopf(ind); } catch (e) { letzterFehler = e; console.error(`   (Pro Kopf hat nicht funktioniert: ${e.message})`); } }
      if (ind.privat && !TEST) { try { r = await berechnePrivat(ind); } catch (e) { letzterFehler = e; console.error(`   (Wachstum ohne Staat hat nicht funktioniert: ${e.message})`); } }
      for (const k of (r ? [] : kandidaten)) {
        try {
          let js;
          if (TEST) js = mock(ind);
          else if (ind.summeItems) js = await summeJs(k.dataset, k.filter, ind.summeItems, TAKT[ind.takt].seit);
          else {
            const res = await fetch(`${BASE}${k.dataset}?format=JSON&lang=EN&${k.filter}&sinceTimePeriod=${TAKT[ind.takt].seit}`);
            if (!res.ok) { const txt = (await res.text()).slice(0, 300); throw new Error("Eurostat: HTTP " + res.status + " " + txt); }
            js = await res.json();
          }
          if (ind.vorreihe && !TEST) { try { const rv = await fetch(`${BASE}${ind.vorreihe.dataset}?format=JSON&lang=EN&${ind.vorreihe.filter}&sinceTimePeriod=${TAKT[ind.takt].seit}`); if (rv.ok) { ind._vor = parse(await rv.json()); console.log(`   Vorreihe ${ind.id}: ${Object.keys(ind._vor).length} Länder, AT: ${JSON.stringify(ind._vor.AT)}`); } } catch (e) { console.error(`   (Vorreihe ${ind.id}: ${e.message})`); } }
          if (ind.wachstum) { pop = parse(js); js = wachstumJs(js); }
          if (ind.seitRegierung) js = seitStartJs(js, ind);
          r = berechne(ind, js); break;
        } catch (e) { letzterFehler = e; if (kandidaten.length > 1) console.error(`   (${k.dataset} mit ${k.filter} hat nicht funktioniert: ${e.message})`); }
      }
      if (ind.quote && !TEST) { // Quartalsquote aus Steuern (ggnfa, Summe der Einzelposten) und BIP (namq) selbst berechnen
        try {
          const q = ind.quote, seit = TAKT.quartal.seit;
          const holen = async url => { const rs = await fetch(url); if (!rs.ok) throw new Error("HTTP " + rs.status); return rs.json(); };
          const teile = {};
          for (const it of q.items) { try { teile[it] = parse(await holen(`${BASE}${q.dataset}?format=JSON&lang=EN&${q.filter}&na_item=${it}&sinceTimePeriod=${seit}`)); } catch (e) { console.error(`   (Posten ${it}: ${e.message})`); } }
          const summe = {};
          for (const it in teile) for (const g in teile[it]) for (const t in teile[it][g]) { (summe[g] ??= {}); summe[g][t] = (summe[g][t] ?? 0) + teile[it][g][t]; }
          for (const g in summe) for (const t in summe[g]) if (q.pflicht.some(it => teile[it]?.[g]?.[t] === undefined)) delete summe[g][t]; // Pflichtposten müssen vorhanden sein
          const geos = Object.keys(summe), ts0 = [...new Set(Object.values(summe).flatMap(o => Object.keys(o)))].sort();
          const idx = arr => Object.fromEntries(arr.map((x, i) => [x, i]));
          const jsA = { id: ["geo", "time"], size: [geos.length, ts0.length], dimension: { geo: { category: { index: idx(geos) } }, time: { category: { index: idx(ts0) } } }, value: geos.flatMap(g => ts0.map(t => summe[g][t] ?? null)) };
          const jsB = await holen(`${BASE}${q.bipDataset}?format=JSON&lang=EN&${q.bipFilter}&sinceTimePeriod=${seit}`);
          const jq = quotientJs(jsA, jsB), dd = parse(jq), ts = [...new Set(Object.values(dd).flatMap(o => Object.keys(o)))].sort();
          console.error(`   Quartalsquote: ${Object.keys(dd).length} Länder, Perioden ${ts[0]}..${ts[ts.length - 1]}, AT: ${JSON.stringify(dd.AT || {}).slice(-120)}`);
          const r3 = berechne({ ...ind, takt: "quartal", rueckblick: 4, maxAlter: 8 }, jq);
          const w = r3.oesterreich && r3.oesterreich.wert;
          if (!(r3.anzahlLaender >= 20 && w >= 25 && w <= 60)) throw new Error(`unplausibel (AT ${w}, ${r3.anzahlLaender} Länder)`);
          r = r3; console.error("   (Quartalsquote berechnet)");
        } catch (e) { console.error(`   (Quartalsquote hat nicht funktioniert: ${e.message})`); }
      }
      if (ind.vorab && !TEST && !r) { // zuerst die häufigere Quartalsreihe versuchen
        try {
          for (const k of await entdecke(ind, ind.vorab)) {
            try {
              const res = await fetch(`${BASE}${k.dataset}?format=JSON&lang=EN&${k.filter}&sinceTimePeriod=${TAKT[k.takt].seit}`);
              if (!res.ok) throw new Error("HTTP " + res.status);
              const ind2 = { ...ind, takt: k.takt, rueckblick: ind.vorab.rueckblick, maxAlter: ind.vorab.maxAlter || ind.maxAlter };
              const js2 = await res.json();
              try { const dd = parse(js2), ts = [...new Set(Object.values(dd).flatMap(o => Object.keys(o)))].sort(); console.error(`   Quartalsdaten: ${Object.keys(dd).filter(c => Object.keys(dd[c]).length).length} Länder mit Werten, Perioden ${ts[0]}..${ts[ts.length - 1]}, je Periode (letzte 4): ` + ts.slice(-4).map(t => t + "=" + Object.keys(dd).filter(c => dd[c][t] !== undefined).length).join(", ") + `, AT: ` + JSON.stringify(dd.AT || {}).slice(0, 200)); } catch (e2) { console.error("   Quartalsdiagnose: " + e2.message); }
              const r2 = berechne(ind2, js2);
              const pl = ind.vorab.plausibel, w = r2.oesterreich && r2.oesterreich.wert;
              if (!(r2.anzahlLaender >= 20 && (!pl || (w >= pl[0] && w <= pl[1])))) throw new Error(`unplausibel (AT ${w}, ${r2.anzahlLaender} Länder)`);
              { r = r2; console.error(`   (Quartalsdaten gefunden: ${k.dataset} ${k.filter})`); break; }
            } catch (e) { console.error(`   (Quartal ${k.filter} hat nicht funktioniert: ${e.message})`); }
          }
        } catch (e) { console.error("   Quartalssuche fehlgeschlagen: " + e.message); }
      }
      if (!r) { // sonst die bisherigen Jahreswerte
        try { const kk = kandidaten; for (const k of kk) { try { const res = await fetch(`${BASE}${k.dataset}?format=JSON&lang=EN&${k.filter}&sinceTimePeriod=${TAKT[ind.takt].seit}`); if (!res.ok) throw new Error("HTTP " + res.status); r = berechne(ind, await res.json()); break; } catch (e) {} } } catch (e) {}
      }
      if (!r && ind.entdecke) {
        try {
          for (const k of await entdecke(ind, ind.entdecke)) {
            try {
              const res = await fetch(`${BASE}${k.dataset}?format=JSON&lang=EN&${k.filter}&sinceTimePeriod=${TAKT[ind.takt].seit}`);
              if (!res.ok) throw new Error("HTTP " + res.status);
              r = berechne(ind, await res.json()); console.error(`   (gefunden: ${k.filter})`); break;
            } catch (e) { console.error(`   (${k.filter} hat nicht funktioniert: ${e.message})`); }
          }
        } catch (e) { console.error("   Entdeckung fehlgeschlagen: " + e.message); }
      }
      if (!r) { await diagnose(ind); throw letzterFehler; }
      if (ind.wachstum && pop) { // Einwohnerzahl zusätzlich zeigen (in Millionen)
        const mio = (c, t) => pop[c]?.[t] != null ? Math.round(pop[c][t] * (TEST ? 1 : 1e-6) * 1000) / 1000 : null;
        r.laender.forEach(x => x.bestand = mio(x.code, r.periode));
        if (r.schweiz) r.schweiz.bestand = mio("CH", r.periode);
        r.oesterreich.bestand = mio("AT", r.periode); r.oesterreich.bestandVorher = mio("AT", String(+r.periode - 1));
        r.bestandVerlauf = Object.keys(pop.AT || {}).sort().slice(-6).map(t => ({ t, wert: mio("AT", t) }));
        r.bestandEU = mio("EU27_2020", r.periode);
      }
      if (ind.absolut) { // absolute Zahlen zusätzlich in Klammern (nur Anzeige, geht nicht in Platz oder Trend ein)
        try {
          const A = ind.absolut, art = A.art || "euro", ds = A.dataset || ind.dataset;
          const filter = A.filter || (art === "personen" ? ind.filter.replace(/unit=[A-Z_]+/, "unit=THS_PER") : ind.filter.replace("unit=PC_GDP", "unit=MIO_EUR"));
          const seit = /^\d{4}$/.test(r.periode) ? String(+r.periode - 3) : r.periode;
          let ab = null;
          if (TEST) { ab = {}; r.laender.forEach((x, k) => { ab[x.code] = { [r.periode]: 1000 + 700 * k }; }); }
          else { const res = await fetch(`${BASE}${ds}?format=JSON&lang=EN&${filter}&sinceTimePeriod=${seit}`); if (!res.ok) throw new Error("HTTP " + res.status); ab = parse(await res.json()); }
          const fmt = v => { const a = Math.abs(v), vz = v < 0 ? "−" : "", z = n => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
            if (art === "mt") return vz + z(a) + " Mio. t";
            if (art === "anzahl") return vz + Math.round(a).toLocaleString("de-DE") + " " + (A.einheit || "");
            if (art === "personen") return a >= 1000 ? vz + z(a / 1000) + " Mio. Personen" : vz + Math.round(a).toLocaleString("de-DE") + " Tsd. Personen";
            return a >= 1000 ? vz + z(a / 1000) + " Mrd. €" : vz + Math.round(a).toLocaleString("de-DE") + " Mio. €"; };
          let gdp = null; // fehlt der Betrag für das Datenjahr: Quote (% des BIP) mal BIP des Datenjahres, als hochgerechnet gekennzeichnet
          if (art === "euro" && A.hochrechnen && /^\d{4}$/.test(r.periode) && r.laender.some(x => ab[x.code]?.[r.periode] == null) && !TEST) { try { const rg = await fetch(`${BASE}nama_10_gdp?format=JSON&lang=EN&unit=CP_MEUR&na_item=B1GQ&sinceTimePeriod=${r.periode}`); if (rg.ok) gdp = parse(await rg.json()); } catch (e) { /* ohne BIP bleibt der letzte Betrag mit Jahr */ } }
          r.laender.forEach(x => {
            const direkt = ab[x.code]?.[r.periode], g = gdp?.[x.code]?.[r.periode];
            if (direkt != null) { x.zus = fmt(direkt); return; }
            if (g != null && x.value != null) { x.zus = fmt(x.value / 100 * g); r.absolutHochgerechnet = true; return; }
            const ys = Object.keys(ab[x.code] || {}).filter(y => y <= r.periode).sort(), y = ys[ys.length - 1]; if (y) x.zus = fmt(ab[x.code][y]) + " (" + y + ")";
          });
        } catch (e) { console.error(`   (absolute Zahlen für ${ind.name} nicht geladen: ${e.message})`); }
      }
      if (ind.real && !TEST) await realTrend(r, ind);
      result.push(r);
      console.log(`OK  ${ind.name}: ${r.periode}, Österreich Platz ${r.oesterreich.rang}/${r.anzahlLaender}, ${r.oesterreich.richtung}, ${r.oesterreich.urteil}${r.warnung ? "  WARNUNG: " + r.warnung : ""}`);
    } catch (e) {
      fehler++; console.error(`FEHLER ${ind.name}: ${e.message}`);
      // Letzte gute Daten behalten und als veraltet markieren
      result.push(prev[ind.id] ? { ...prev[ind.id], veraltet: true, fehler: e.message } : { id: ind.id, name: ind.name, fehler: e.message });
    }
  }
  try {
    const r = berechneRating(); result.push(r);
    console.log(`OK  Kreditrating: Österreich Platz ${r.oesterreich.rang}/${r.anzahlLaender}, Ø ${r.oesterreich.schnittText} (${r.oesterreich.schnitt})${r.warnung ? "  HINWEIS: " + r.warnung : ""}`);
  } catch (e) {
    fehler++; console.error(`FEHLER Kreditrating: ${e.message}`);
    result.push(prev.rating ? { ...prev.rating, veraltet: true, fehler: e.message } : { id: "rating", name: "Kreditrating", fehler: e.message });
  }
  try { const r = berechneReligion(); result.push(r); console.log(`OK  Religionszugehörigkeit: ${r.anteileTitel}, ${r.periode}`); }
  catch (e) { fehler++; console.error(`FEHLER Religion: ${e.message}`); result.push(prev.religion ? { ...prev.religion, veraltet: true, fehler: e.message } : { id: "religion", name: "Religionszugehörigkeit", fehler: e.message }); }
  try { const r = berechneVermoegenAlter(); result.push(r); console.log(`OK  Vermögen nach Alter: ${r.periode}`); }
  catch (e) { fehler++; console.error(`FEHLER Vermögen nach Alter: ${e.message}`); result.push(prev.vermoegenAlter ? { ...prev.vermoegenAlter, veraltet: true, fehler: e.message } : { id: "vermoegenAlter", name: "Vermögen nach Alter", fehler: e.message }); }
  for (const id of Object.keys(HAND_IND)) {
    try { const r = berechneHand(id, HAND_IND[id]); result.push(r); console.log(`OK  ${r.name}: ${r.periode}, Österreich ${r.oesterreich.wert}, Platz ${r.oesterreich.rang}/${r.anzahlLaender}`); }
    catch (e) { fehler++; console.error(`FEHLER ${HAND_IND[id].name}: ${e.message}`); result.push(prev[id] ? { ...prev[id], veraltet: true, fehler: e.message } : { id, name: HAND_IND[id].name, fehler: e.message }); }
  }
  for (const id of Object.keys(OWID_IND)) {
    try { const r = await berechneOWID(OWID_IND[id]); result.push(r); console.log(`OK  ${r.name}: ${r.periode}, Österreich ${r.oesterreich.wert}, Platz ${r.oesterreich.rang}/${r.anzahlLaender}`); }
    catch (e) { fehler++; console.error(`FEHLER ${OWID_IND[id].name}: ${e.message}`); result.push(prev[id] ? { ...prev[id], veraltet: true, fehler: e.message } : { id, name: OWID_IND[id].name, fehler: e.message }); }
  }
  for (const id of Object.keys(OECD_IND)) {
    try { const r = await berechneOECD(OECD_IND[id]); result.push(r); console.log(`OK  ${r.name}: ${r.periode}, Österreich ${r.oesterreich.wert}, Platz ${r.oesterreich.rang}/${r.anzahlLaender}`); }
    catch (e) { fehler++; console.error(`FEHLER ${OECD_IND[id].name}: ${e.message}`); result.push(prev[id] ? { ...prev[id], veraltet: true, fehler: e.message } : { id, name: OECD_IND[id].name, fehler: e.message }); }
  }
  for (const id of Object.keys(WGI_IND)) {
    try { const r = await berechneWGI(WGI_IND[id]); result.push(r); console.log(`OK  ${r.name}: ${r.periode}, Österreich ${r.oesterreich.wert}, Platz ${r.oesterreich.rang}/${r.anzahlLaender}`); }
    catch (e) { fehler++; console.error(`FEHLER ${WGI_IND[id].ind.name}: ${e.message}`); result.push(prev[id] ? { ...prev[id], veraltet: true, fehler: e.message } : { id, name: WGI_IND[id].ind.name, fehler: e.message }); }
  }
  try {
    const r = berechneTerror(result); result.push(r);
    console.log(`OK  Terroranschläge: ${r.periode}, Österreich ${r.oesterreich.anzahl} Anschläge, Platz ${r.oesterreich.rang}/${r.anzahlLaender}`);
  } catch (e) {
    fehler++; console.error(`FEHLER Terroranschläge: ${e.message}`);
    result.push(prev.terror ? { ...prev.terror, veraltet: true, fehler: e.message } : { id: "terror", name: "Terroranschläge", fehler: e.message });
  }
  try {
    const r = berechneInsolvenzen(); result.push(r);
    console.log(`OK  Insolvenzen: ${r.periode}, ${r.oesterreich.wert} (${r.oesterreich.veraenderungProzent} % zum Vorjahr), ${r.oesterreich.urteil}${r.warnung ? "  HINWEIS: " + r.warnung : ""}`);
  } catch (e) {
    fehler++; console.error(`FEHLER Insolvenzen: ${e.message}`);
    result.push(prev.insolvenzen ? { ...prev.insolvenzen, veraltet: true, fehler: e.message } : { id: "insolvenzen", name: "Insolvenzen", fehler: e.message });
  }
  try { const r = await berechneWarenkorb(); result.push(r); console.log(`OK  Warenkorb: ${r.periode}, Mikro ${r.mikro.wert} %, Mini ${r.mini.wert} %`); }
  catch (e) { fehler++; console.error(`FEHLER Warenkorb: ${e.message}`); result.push(prev.warenkorb ? { ...prev.warenkorb, veraltet: true, fehler: e.message } : { id: "warenkorb", name: "Warenkorb Einkauf", fehler: e.message }); }
  try { const r = berechneParteifoerderung(); result.push(r); console.log(`OK  ${r.name}: ${r.periode}, ${r.oesterreich.wert} Mio. €`); }
  catch (e) { fehler++; console.error(`FEHLER Parteienförderung: ${e.message}`); result.push(prev.parteifoerderung ? { ...prev.parteifoerderung, veraltet: true, fehler: e.message } : { id: "parteifoerderung", name: "Parteienförderung", fehler: e.message }); }
  try { const r = berechneVerurteilungen(); result.push(r); console.log(`OK  Verurteilungen: ${r.periode}, ${r.delikte.map(d => d.name + " " + d.wert).join(", ")}`); }
  catch (e) { fehler++; console.error(`FEHLER Verurteilungen: ${e.message}`); result.push(prev.verurteilungen ? { ...prev.verurteilungen, veraltet: true, fehler: e.message } : { id: "verurteilungen", name: "Verurteilungen", fehler: e.message }); }
  // Wann bekam eine Kennzahl zuletzt eine neue Zahl? (neue Periode oder geänderter Wert; sonst bleibt das alte Datum)
  const heute = new Date().toISOString().slice(0, 10);
  let prevDatum = heute; try { prevDatum = JSON.parse(fs.readFileSync("docs/daten.json", "utf8")).aktualisiert || heute; } catch (e) {}
  const fingerabdruck = i => JSON.stringify([i.periode ?? i.stand ?? null, i.oesterreich?.wert ?? null, i.oesterreich?.schnitt ?? null]);
  for (const r of result) {
    const p = !TEST && prev[r.id];
    if (r.veraltet && p) { r.geaendert = p.geaendert || prevDatum; continue; } // Abruf fehlgeschlagen: nichts Neues
    r.geaendert = p && fingerabdruck(p) === fingerabdruck(r) ? (p.geaendert || prevDatum) : heute;
  }
  // Jahresdaten, die älter als das Vorjahr sind: Hinweis, dass Eurostat noch nichts Neueres hat (wird beim nächsten Lauf automatisch ersetzt)
  const jetzt = new Date().getFullYear();
  for (const r of result) { const jahr = /^\d{4}/.test(String(r.periode)) ? +String(r.periode).slice(0, 4) : null;
    if (r.takt === "jahr" && jahr && jahr < jetzt - 1 && r.id !== "terror" && !r.ohneTrend && !r.art) r.datenHinweis = `Neuere Daten hat Eurostat noch nicht veröffentlicht (jüngstes Jahr: ${jahr}).`; }
  // Verläufe beginnen beim ersten vorhandenen Wert (keine leere Vorlaufstrecke im Diagramm)
  for (const r of result) {
    if (Array.isArray(r.rangVerlauf)) { let k = 0; while (k < r.rangVerlauf.length - 2 && r.rangVerlauf[k].rang == null) k++; r.rangVerlauf = r.rangVerlauf.slice(k); }
    if (Array.isArray(r.verlauf)) { let k = 0; while (k < r.verlauf.length - 2 && r.verlauf[k].at == null) k++; r.verlauf = r.verlauf.slice(k); }
  }
  // Österreich-Nachtrag (von Hand) für Kennzahlen, bei denen Eurostat noch nichts Neueres hat
  try { const nt = JSON.parse(fs.readFileSync("at-nachtrag.json", "utf8"));
    for (const r of result) { const e = nt.eintraege[r.id], jahr = /^\d{4}/.test(String(r.periode)) ? +String(r.periode).slice(0, 4) : 0;
      if ((r.datenHinweis || r.ohneTrend) && e && e.jahr > jahr) r.nachtrag = { ...e, stand: nt.stand, gesamtAufklaerung: ["toetung","raub","einbruch","sexualdelikte"].includes(r.id) ? nt.gesamtAufklaerung : null }; }
  } catch (e) { console.log("   (at-nachtrag.json nicht lesbar: " + e.message + ")"); }
  // Kennzahlen ohne Daten ab 2025 (weder Eurostat noch Österreich-Nachtrag): ausblenden, erscheinen automatisch wieder, sobald neuere Daten vorliegen
  // Einheitliche Regel für alle Kennzahlen mit Jahresangabe (außer Bewertungen, Anteile, reine Österreich-Reihen); Ausnahme nur mit ausblenden2025: false
  for (const r of result) { const ind = INDICATORS.find(x => x.id === r.id) || HAND_IND[r.id] || {}, jahr = /^\d{4}/.test(String(r.periode)) ? +String(r.periode).slice(0, 4) : 0;
    if (ind.ausblenden2025 !== false && !["rating", "anteile", "nurAT", "verurteilungen", "verlauf"].includes(r.art) && jahr && jahr < 2025 && !r.nachtrag) { r.ausgeblendet = true; console.log(`   AUSGEBLENDET: ${r.name} (jüngste Daten: ${jahr}, kein Nachtrag ab 2025)`); } }
  { // Beispiel Österreich: hohe Pensionsausgaben bedeuten nicht automatisch hohe Pensionen
    const pa = result.find(x => x.id === "pensionsausgaben"), eq = result.find(x => x.id === "ersatzquote");
    if (pa?.oesterreich && eq?.oesterreich) {
      const f = x => String(Math.round(x * 10) / 10).replace(".", ",");
      const t = ` Beispiel Österreich: Das Land gibt ${f(pa.oesterreich.wert)} % des BIP für Pensionen aus (Platz ${pa.oesterreich.rang} von ${pa.anzahlLaender}, wobei Platz 1 die niedrigsten Ausgaben hat), die Pensionen liegen im Verhältnis zum früheren Einkommen aber nur bei ${Math.round(eq.oesterreich.wert)} % (Platz ${eq.oesterreich.rang} von ${eq.anzahlLaender}).`;
      for (const r of [pa, eq]) r.hinweis = ((r.hinweis || "") + t).trim();
    }
  }
  for (const r of result) r.zustaendig = zustaendigVon(r.id);
  // Wann eine Kennzahl erstmals auf der Seite stand (für den Filter "Neu"): docs/erstmals.json, null = schon vor dem 9.12.2026 da
  { let reg = {}; try { reg = JSON.parse(fs.readFileSync("docs/erstmals.json", "utf8")); } catch (e) {}
    const heute = new Date().toISOString().slice(0, 10); let geaendert = false;
    for (const r of result) { if (!(r.id in reg)) { reg[r.id] = heute; geaendert = true; } r.seit = reg[r.id]; }
    if (geaendert) fs.writeFileSync("docs/erstmals.json", JSON.stringify(reg, null, 0).replace(/,"/g, ',\n"')); }
  for (const r of result) { if (ERKLAERUNG[r.id]) r.erklaerung = ERKLAERUNG[r.id]; if (r.absolutHochgerechnet && r.erklaerung) r.erklaerung += " Die Euro-Beträge in der Tabelle sind für " + r.periode + " hochgerechnet (Forschungsquote mal Wirtschaftsleistung), weil Eurostat die tatsächlichen Beträge erst später veröffentlicht."; if (GRUPPE_VON[r.id] !== undefined) r.gruppe = GRUPPEN[GRUPPE_VON[r.id]]; }
  // Kennzahlen ohne Wertung: einheitlicher Hinweis im Info-Text, sofern nicht schon vorhanden
  // Kontext je Land (nur Anzeige im Tipp auf den Wert, geht nicht in Platz oder Trend ein): Wie viele Menschen eine Preis-Kennzahl überhaupt betrifft
  const pz = (p, d = 0) => p.toLocaleString("de-DE", { maximumFractionDigits: p < 1 ? 1 : d });
  const eurostat = (ds, filter) => TEST ? null : fetch(`${BASE}${ds}?format=JSON&lang=EN&freq=A&${filter}&sinceTimePeriod=${new Date().getFullYear() - 4}`).then(async r => { if (!r.ok) throw new Error("HTTP " + r.status); return parse(await r.json()); });
  const KONTEXT = [
    { id: "heizoel", zaehler: ["nrg_bal_c", "nrg_bal=FC_OTH_HH_E&unit=TJ&siec=O4000XBIO"], nenner: ["nrg_bal_c", "nrg_bal=FC_OTH_HH_E&unit=TJ&siec=TOTAL"],
      text: (p, y) => `Erdöl und Erdölprodukte machen ${pz(p)} % des Energieverbrauchs der Haushalte aus (${y})`,
      hinweis: "Ein Tipp auf den Wert eines Landes zeigt zusätzlich, wie viel Prozent des Energieverbrauchs der Haushalte dort auf Erdöl und Erdölprodukte (überwiegend Heizöl) entfallen. So sieht man, wie viele Haushalte der Preis betrifft. Quelle: Eurostat." },
    { id: "gaspreis", zaehler: ["nrg_bal_c", "nrg_bal=FC_OTH_HH_E&unit=TJ&siec=G3000"], nenner: ["nrg_bal_c", "nrg_bal=FC_OTH_HH_E&unit=TJ&siec=TOTAL"],
      text: (p, y) => `Erdgas macht ${pz(p)} % des Energieverbrauchs der Haushalte aus (${y})`,
      hinweis: "Ein Tipp auf den Wert eines Landes zeigt zusätzlich, wie viel Prozent des Energieverbrauchs der Haushalte dort auf Erdgas entfallen. So sieht man, wie viele Haushalte der Preis betrifft. Quelle: Eurostat." },
    { id: "mieten", zaehler: ["ilc_lvho02", "unit=PC&tenure=RENT&hhcomp=TOTAL&rskpovth=TOTAL"],
      text: (p, y) => `${pz(p)} % der Bevölkerung wohnen zur Miete (${y})`,
      hinweis: "Ein Tipp auf den Wert eines Landes zeigt zusätzlich, wie viel Prozent der Bevölkerung dort zur Miete wohnen. So sieht man, wie viele Menschen die Mieten betreffen. Quelle: Eurostat." },
    { id: "immobilien", zaehler: ["ilc_lvho02", "unit=PC&tenure=OWN&hhcomp=TOTAL&rskpovth=TOTAL"],
      text: (p, y) => `${pz(p)} % der Bevölkerung wohnen im Eigentum (${y})`,
      hinweis: "Ein Tipp auf den Wert eines Landes zeigt zusätzlich, wie viel Prozent der Bevölkerung dort im Eigentum wohnen. So sieht man, wie viele Menschen steigende oder fallende Kaufpreise betreffen. Quelle: Eurostat." },
    { id: "benzin", zaehler: ["road_eqs_carpda", "unit=NR&mot_nrg=PET&leg_form=TOTAL"], nenner: ["road_eqs_carpda", "unit=NR&mot_nrg=TOTAL&leg_form=TOTAL"],
      text: (p, y) => `Benzin-Pkw machen ${pz(p)} % aller Pkw aus (${y})`,
      hinweis: "Ein Tipp auf den Wert eines Landes zeigt zusätzlich, wie viel Prozent aller Pkw dort mit Benzin fahren (ohne Hybridfahrzeuge). So sieht man, wie viele Autos der Preis betrifft. Quelle: Eurostat." },
    { id: "diesel", zaehler: ["road_eqs_carpda", "unit=NR&mot_nrg=DIE&leg_form=TOTAL"], nenner: ["road_eqs_carpda", "unit=NR&mot_nrg=TOTAL&leg_form=TOTAL"],
      text: (p, y) => `Diesel-Pkw machen ${pz(p)} % aller Pkw aus (${y})`,
      hinweis: "Ein Tipp auf den Wert eines Landes zeigt zusätzlich, wie viel Prozent aller Pkw dort mit Diesel fahren (ohne Hybridfahrzeuge). So sieht man, wie viele Autos der Preis betrifft. Quelle: Eurostat." }
  ];
  for (const K of KONTEXT) {
    try {
      const r0 = result.find(x => x.id === K.id && x.laender); if (!r0) continue;
      let z, nn = null;
      if (TEST) { z = {}; r0.laender.forEach((x, k) => { z[x.code] = { 2024: K.nenner ? 5 + k : 30 + k }; }); if (K.nenner) { nn = {}; r0.laender.forEach(x => { nn[x.code] = { 2024: 100 }; }); } }
      else { [z, nn] = await Promise.all([eurostat(K.zaehler[0], K.zaehler[1]), K.nenner ? eurostat(K.nenner[0], K.nenner[1]) : null]); }
      let n = 0;
      r0.laender.forEach(x => {
        const ys = Object.keys(z[x.code] || {}).filter(y => z[x.code][y] != null && (!nn || (nn[x.code] && nn[x.code][y] > 0))).sort(), y = ys[ys.length - 1];
        if (!y) return;
        const p = nn ? 100 * z[x.code][y] / nn[x.code][y] : z[x.code][y];
        if (p >= 0 && p <= 100) { x.kontext = K.text(p, y); n++; }
      });
      r0.kontextHinweis = K.hinweis;
      console.log(`OK  Kontext ${K.id}: bei ${n} Ländern`);
    } catch (e) { console.error(`Hinweis: Kontext ${K.id} nicht berechnet: ${e.message}`); }
  }
  // Zusammensetzung der Gruppen (Bildung und Alter) neben den Arbeitslosenquoten nach Staatsbürgerschaft: nur Anzeige, geht nicht in Platz oder Trend ein
  for (const [id, cz] of [["alNat", "NAT"], ["alEU", "EU27_2020_FOR"], ["alNichtEU", "NEU27_2020_FOR"]]) {
    try {
      const r0 = result.find(x => x.id === id && x.laender); if (!r0 || TEST) continue;
      const bil = (isced) => eurostat("edat_lfs_9918", `unit=PC&sex=T&age=Y25-64&isced11=${isced}&citizen=${cz}`);
      const alt = (age) => eurostat("migr_pop1ctz", `unit=NR&sex=T&age=${age}&citizen=${cz}`);
      const [bn, bh, aT, a65, a1564] = await Promise.all([bil("ED0-2"), bil("ED5-8"), alt("TOTAL"), alt("Y_GE65"), alt("Y15-64")]);
      const letzte = (o, c) => { const ys = Object.keys(o?.[c] || {}).sort(); const y = ys[ys.length - 1]; return y ? { y, v: o[c][y] } : null; };
      let n = 0;
      r0.laender.forEach(x => {
        const m = {}, b1 = letzte(bn, x.code), b2 = letzte(bh, x.code), t = letzte(aT, x.code), g = letzte(a65, x.code), w = letzte(a1564, x.code);
        if (b1 && b2) { m.bn = Math.round(b1.v); m.bh = Math.round(b2.v); m.jb = b1.y; }
        if (t && g && w && t.v >= 1000 && t.y === g.y && t.y === w.y) { m.a65 = Math.round(1000 * g.v / t.v) / 10; m.a1564 = Math.round(1000 * w.v / t.v) / 10; m.ja = t.y; m.nPers = t.v; }
        if (m.bn != null || m.a65 != null) { x.mix = m; n++; }
      });
      r0.mixHinweis = true;
      console.log(`OK  Zusammensetzung ${id}: bei ${n} Ländern`);
    } catch (e) { console.error(`Hinweis: Zusammensetzung ${id} nicht berechnet: ${e.message}`); }
  }
  if (!TEST && fehler >= INDICATORS.length) { console.error("Eurostat nicht erreichbar: Die bestehenden Daten bleiben unverändert."); process.exit(1); }
  const out = { beispiel: TEST, aktualisiert: new Date().toISOString().slice(0, 10), quelle: "Eurostat", regierung: REGIERUNG, gruppen: GRUPPEN_ANZEIGE, indikatoren: result };
  fs.mkdirSync("docs", { recursive: true });
  const runde = (k, v) => (typeof v === "number" && !Number.isInteger(v)) ? Math.round(v * 1e4) / 1e4 : v; // Gleitkomma-Reste (16,9199999) entfernen
  fs.writeFileSync("docs/daten.json", JSON.stringify(out, runde, 1));
  fs.writeFileSync("docs/daten.js", "window.DATEN = " + JSON.stringify(out, runde) + ";\n");
  try { // Bundesländer-Vergleich (eigenes Modul); ein Fehler hier darf die EU-Daten nicht beeinträchtigen
    const bl = await require("./bundeslaender.js").berechneBundeslaender({ TEST, BASE, parse });
    if (bl.indikatoren.length) { fs.writeFileSync("docs/bl-daten.json", JSON.stringify(bl, null, 1)); fs.writeFileSync("docs/bl-daten.js", "window.BL = " + JSON.stringify(bl) + ";\n"); }
    else console.error("FEHLER Bundesländer: keine Kennzahl konnte berechnet werden, bestehende Daten bleiben.");
  } catch (e) { console.error("FEHLER Bundesländer: " + e.message); }
  if (!TEST) try { // Quellenprotokoll des Laufs: welche Tabellen wann abgerufen wurden (docs/quellen-protokoll.json)
    const liste = Object.values(PROTOKOLL).sort((x, y) => x.quelle.localeCompare(y.quelle) || x.code.localeCompare(y.code));
    fs.writeFileSync("docs/quellen-protokoll.json", JSON.stringify({ abgerufen: new Date().toISOString(), aktualisiert: out.aktualisiert, anzahlTabellen: liste.filter(x => x.quelle === "Eurostat").length,
      tabellen: liste, fehler: result.filter(r => r.fehler).map(r => ({ id: r.id, name: r.name, fehler: r.fehler, veraltet: !!r.veraltet })) }, null, 1));
  } catch (e) { console.error("Hinweis: Quellenprotokoll nicht geschrieben: " + e.message); }
  if (fehler === INDICATORS.length + 7) process.exit(1);
})();
