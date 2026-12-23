// Bundesländer-Vergleich (nur Österreich): Eurostat-Regionaldaten (NUTS 2 = die 9 Bundesländer),
// Platz unter den 9 Ländern und Entwicklung über 5 Jahre. Wird von update.js aufgerufen.
const LAENDER = [
  { code: "AT11", name: "Burgenland", kurz: "Bgld." }, { code: "AT12", name: "Niederösterreich", kurz: "NÖ" }, { code: "AT13", name: "Wien", kurz: "Wien" },
  { code: "AT21", name: "Kärnten", kurz: "Ktn." }, { code: "AT22", name: "Steiermark", kurz: "Stmk." }, { code: "AT31", name: "Oberösterreich", kurz: "OÖ" },
  { code: "AT32", name: "Salzburg", kurz: "Sbg." }, { code: "AT33", name: "Tirol", kurz: "Tirol" }, { code: "AT34", name: "Vorarlberg", kurz: "Vbg." }
];
// Landesregierungen, von Hand gepflegt (Stand siehe REGIERUNGEN_STAND). Quellen: ORF, Der Standard, Landesmedien.
const REGIERUNGEN_STAND = "2026-11-25";
const REGIERUNGEN = {
  AT11: { chef: "Hans Peter Doskozil", partei: "SPÖ", koalition: ["SPÖ", "Grüne"], wahl: 2025, naechsteWahl: 2030, seit: "Februar 2025", vorher: { koalition: ["SPÖ"], zeit: "2020–2025", hinweis: "SPÖ allein" } },
  AT12: { chef: "Johanna Mikl-Leitner", partei: "ÖVP", koalition: ["ÖVP", "FPÖ"], hinweis: "Proporzregierung: ÖVP und FPÖ mit Arbeitsübereinkommen, SPÖ ebenfalls in der Regierung", wahl: 2023, naechsteWahl: 2028, seit: "März 2023", vorher: { koalition: ["ÖVP"], zeit: "2018–2023", hinweis: "ÖVP, Proporzregierung mit SPÖ und FPÖ" } },
  AT13: { chef: "Michael Ludwig", partei: "SPÖ", koalition: ["SPÖ", "NEOS"], wahl: 2025, naechsteWahl: 2030, seit: "Juni 2025", vorher: { koalition: ["SPÖ","NEOS"], zeit: "2020–2025" } },
  AT21: { chef: "Daniel Fellner", partei: "SPÖ", koalition: ["SPÖ", "ÖVP"], wahl: 2023, naechsteWahl: 2028, seit: "April 2026 (Landeshauptmann; Koalition seit April 2023)", vorher: { koalition: ["SPÖ","ÖVP"], zeit: "2018–2023" } },
  AT22: { chef: "Mario Kunasek", partei: "FPÖ", koalition: ["FPÖ", "ÖVP"], wahl: 2024, naechsteWahl: 2029, seit: "Dezember 2024", vorher: { koalition: ["ÖVP","SPÖ"], zeit: "2019–2024" } },
  AT31: { chef: "Thomas Stelzer", partei: "ÖVP", koalition: ["ÖVP", "FPÖ"], hinweis: "Proporzregierung: ÖVP und FPÖ mit Arbeitsübereinkommen, SPÖ und Grüne ebenfalls in der Regierung", wahl: 2021, naechsteWahl: 2027, seit: "Oktober 2021", vorher: { koalition: ["ÖVP","FPÖ"], zeit: "2015–2021", hinweis: "Proporzregierung: ÖVP und FPÖ mit Arbeitsübereinkommen, SPÖ und Grüne ebenfalls in der Regierung" } },
  AT32: { chef: "Karoline Edtstadler", partei: "ÖVP", koalition: ["ÖVP", "FPÖ"], wahl: 2023, naechsteWahl: 2028, seit: "Juli 2025 (Landeshauptfrau; Koalition seit Juni 2023)", vorher: { koalition: ["ÖVP","Grüne","NEOS"], zeit: "2018–2023" } },
  AT33: { chef: "Anton Mattle", partei: "ÖVP", koalition: ["ÖVP", "SPÖ"], wahl: 2022, naechsteWahl: 2027, seit: "November 2022", vorher: { koalition: ["ÖVP","Grüne"], zeit: "2018–2022" } },
  AT34: { chef: "Markus Wallner", partei: "ÖVP", koalition: ["ÖVP", "FPÖ"], wahl: 2024, naechsteWahl: 2029, seit: "Dezember 2024", vorher: { koalition: ["ÖVP","Grüne"], zeit: "2019–2024" } }
};
const GRUPPEN = ["Wirtschaft und Arbeit", "Wohnen und Kosten", "Bevölkerung und Gesellschaft", "Bildung und Forschung", "Gesundheit", "Sicherheit"];
// Zuständigkeit der Landesregierung je Kennzahl (direkt / teils / kaum), von Hand gesetzt wie bei der Österreich-Seite für den Bund
const ZUST_LAND = {
  schulden: ["teils", "Das Land bestimmt seine eigenen Schulden weitgehend selbst, die Gemeinden nur zum Teil. Sie stehen unter Aufsicht des Landes, ihre Einnahmen hängen aber vom Finanzausgleich des Bundes ab."],
  schuldenLand: ["direkt", "Landesfinanzen: Budget, Schulden und Haftungen legt das Land (mit seinen Beteiligungen) selbst fest."],
  armut: ["teils", "Das Land gestaltet Sozialhilfe, Wohnbeihilfe und Kinderbetreuung, Steuern, Pensionen und Arbeitsmarkt liegen beim Bund."],
  schulabbruch: ["teils", "Pflichtschulen und Kinderbetreuung sind Landessache, Lehrpläne und Gesetze kommen vom Bund."],
  verkehrstote: ["teils", "Das Land baut und erhält Landesstraßen, Verkehrsrecht und Kontrollen sind Bundessache."],
  krankenhausbetten: ["teils", "Krankenanstalten sind Landessache, Planung und Finanzierung laufen gemeinsam mit dem Bund und den Sozialversicherungen."],
  spitalsaufenthalte: ["teils", "Krankenanstalten sind Landessache, Planung und Finanzierung laufen gemeinsam mit dem Bund und den Sozialversicherungen."],
  kaufpreise: ["teils", "Das Land bestimmt Wohnbauförderung und Raumordnung, Zinsen, Nachfrage und Bundesgesetze wirken stark mit."],
  kaufpreisWohnungen: ["teils", "Das Land bestimmt Wohnbauförderung und Raumordnung, Zinsen, Nachfrage und Bundesgesetze wirken stark mit."],
  kaufpreisHaeuser: ["teils", "Das Land bestimmt Wohnbauförderung und Raumordnung, Zinsen, Nachfrage und Bundesgesetze wirken stark mit."],
  arbeitslosigkeit: ["teils", "Das Arbeitsmarktservice ist Bundessache, das Land wirkt über Standort-, Wirtschafts- und Qualifizierungsförderung mit."],
  arbeitslosigkeitAms: ["teils", "Das Arbeitsmarktservice ist Bundessache, das Land wirkt über Standort-, Wirtschafts- und Qualifizierungsförderung mit."],
  beschaeftigung: ["teils", "Das Land wirkt über Standort-, Wirtschafts- und Qualifizierungsförderung mit, Konjunktur und Bundesgesetze bestimmen den größten Teil."],
  unternehmensdichte: ["teils", "Das Land fördert Betriebsansiedlungen und Gründungen, die Branchenstruktur ist historisch gewachsen."],
  unternehmenswachstum: ["teils", "Das Land fördert Betriebsansiedlungen und Gründungen, die Branchenstruktur ist historisch gewachsen."],
  forschung: ["teils", "Das Land fördert Forschung mit, der größere Teil kommt von Bund und Unternehmen."],
  frauenbeschaeftigung: ["teils", "Das Land organisiert Kinderbetreuung und Pflege mit, Steuern, Karenz und Pensionsrecht liegen beim Bund."],
  lebenslangesLernen: ["teils", "Das Land fördert Erwachsenenbildung und Qualifizierung mit, die Rahmenbedingungen setzt überwiegend der Bund."],
  schulMathe: ["teils", "Pflichtschulen und Kinderbetreuung sind Landessache, Lehrpläne und Gesetze kommen vom Bund, die soziale Zusammensetzung der Schüler wirkt stark mit."],
  schulLesen: ["teils", "Pflichtschulen und Kinderbetreuung sind Landessache, Lehrpläne und Gesetze kommen vom Bund, die soziale Zusammensetzung der Schüler wirkt stark mit."],
  medianAlter: ["kaum", "Bestimmt überwiegend von Geburten, Lebenserwartung und Wanderung."],
  altersabhaengigkeit: ["kaum", "Bestimmt überwiegend von Geburten, Lebenserwartung und Wanderung."],
  neet: ["teils", "Das Land organisiert Berufsschulen, Lehrlingsförderung und Jugendcoaching mit, das Arbeitsmarktservice ist Bundessache."],
  langzeitarbeitslosigkeit: ["teils", "Das Arbeitsmarktservice ist Bundessache, das Land wirkt über Qualifizierung und Standortförderung mit."],
  erneuerbare: ["kaum", "Bestimmt überwiegend von Geografie (Wasserkraft, Wald), Siedlungsstruktur und Bundesrecht, das Land fördert Ausbau und Heizungstausch mit."],
  beschaeftigung5564: ["teils", "Das Pensionsrecht ist Bundessache, das Land wirkt über Wirtschaftsförderung und Qualifizierung mit."],
  naechtigungen: ["kaum", "Bestimmt überwiegend von Landschaft, Lage und Nachfrage der Gäste, das Land fördert Tourismusmarketing und Infrastruktur."],
  teilzeit: ["teils", "Kinderbetreuung und Pflegeangebote sind Landessache, Steuern, Karenz und Arbeitsrecht liegen beim Bund."],
  beschaeftigungsluecke: ["teils", "Kinderbetreuung und Pflegeangebote sind Landessache, Steuern, Karenz und Arbeitsrecht liegen beim Bund."],
  vif: ["direkt", "Kindergärten sind Landessache, die Länder regeln Öffnungszeiten, Gebühren und Förderung. Betrieben werden sie meist von den Gemeinden, der Bund zahlt beim Ausbau mit."],
  bodenverbrauch: ["direkt", "Raumordnung ist Landessache. Die Widmung machen die Gemeinden unter Aufsicht des Landes."],
  budgetsaldo: ["teils", "Das Land beschließt sein eigenes Budget. Die Einnahmen kommen großteils aus dem Finanzausgleich mit dem Bund, und die Gemeinden entscheiden selbst."],
  parteienfoerderung: ["direkt", "Die Höhe der Landesparteienförderung beschließt der Landtag."],
  kinderbetreuung: ["direkt", "Kindergärten und Kinderbetreuung sind Landessache, die Länder bauen Plätze aus und legen Gebühren und Öffnungszeiten fest. Der Bund fördert den Ausbau mit."],
  baubewilligungen: ["teils", "Die Länder regeln Raumordnung, Widmung und Bauordnung und fördern den Wohnbau, die Bewilligung erteilen die Gemeinden."],
  baubewilligungenNeubau: ["teils", "Die Länder regeln Raumordnung, Widmung und Bauordnung und fördern den Wohnbau, die Bewilligung erteilen die Gemeinden."],
  gemeindewohnungen: ["teils", "Gemeindewohnungen gehören den Gemeinden, die Länder regeln Wohnbauförderung und Vergabe mit."],
  genossenschaftswohnungen: ["teils", "Die Länder fördern den gemeinnützigen Wohnbau, Gemeinden besitzen Gemeindewohnungen, Genossenschaften sind eigene Unternehmen."],
  stromnetz: ["kaum", "Die Netzentgelte legt die E-Control fest, nicht das Land."],
  sterblichkeitBehandelbar: ["teils", "Die Länder tragen die Spitäler und einen Großteil der Versorgung, die Kassenverträge und Gesetze liegen bei Bund und Sozialversicherung."],
  sterblichkeitPraeventabel: ["kaum", "Bestimmt überwiegend von Lebensstil, Bildung, Einkommen und Bundesgesetzen. Die Länder wirken über Prävention und Gesundheitsförderung nur teilweise mit."],
  investitionsquote: ["teils", "Das Land beeinflusst Standort- und Wirtschaftsförderung, Landesinvestitionen und Wohnbau. Konjunktur, Großprojekte und Bundesinvestitionen bestimmen den größeren Teil."],
  oeffiHaushalte: ["teils", "Die Länder bestellen und finanzieren den regionalen Verkehr über die Verkehrsverbünde mit. Bahn und Bundestickets sind Bundessache, der Anteil hängt auch von Stadt und Land ab."],
  oeffiJahreskarte: ["teils", "Die Länder sind Eigentümer der Verkehrsverbünde und finanzieren sie mit, die Tarife legen sie mit fest. Bahn und Fernverkehr sind Bundessache."],
  strompreis: ["teils", "Die meisten Landesversorger gehören ganz oder mehrheitlich den Ländern (Eigentümer, Dividenden, Aufsichtsrat). Die Tarife legen die Unternehmen selbst fest."],
  sozialhilfe: ["direkt", "Mindestsicherung und Sozialhilfe regeln und bezahlen die Länder, der Bund gibt nur einen Rahmen vor."],
  raub: ["kaum", "Polizei und Strafrecht sind Bundessache, das Land wirkt nur über Prävention und Sozialpolitik mit."],
  treibhausgase: ["kaum", "Bestimmt überwiegend von der Industriestruktur und großen Anlagen, das Land wirkt über Klimaschutz, Raumordnung und Förderungen mit."],
  treibhausgaseRueckgang: ["teils", "Das Land wirkt über Klimaschutz, Heizungstausch und Verkehr mit, große Industrieanlagen und Bundesrecht bestimmen einen großen Teil."],
  bip: ["kaum", "Bestimmt überwiegend von Branchenstruktur, Lage und Weltwirtschaft."],
  bipErwerbstaetige: ["kaum", "Bestimmt überwiegend von Branchenstruktur, Lage und Weltwirtschaft, das Land wirkt nur über Standortpolitik und Bildung mit."],
  einkommen: ["kaum", "Bestimmt überwiegend von Branchenstruktur, Löhnen und Bundesabgaben."],
  tertiaer: ["kaum", "Universitäten sind Bundessache, die Abschlüsse hängen auch davon ab, wo Menschen studieren und danach leben."],
  lebenserwartung: ["kaum", "Bestimmt überwiegend von Alter, Lebensstil, Einkommen und Gesundheitsversorgung über Jahrzehnte."],
  lebenserwartung65: ["kaum", "Bestimmt überwiegend von Alter, Lebensstil, Einkommen und Gesundheitsversorgung über Jahrzehnte."],
  saeuglingssterblichkeit: ["kaum", "Sehr kleine Fallzahlen, der Wert schwankt stark von Jahr zu Jahr."],
  straftaten: ["kaum", "Die Polizei ist Bundessache, die Zahlen hängen auch von Lage und Größe des Landes ab."],
  aufklaerung: ["kaum", "Die Polizei ist Bundessache, die Zahlen hängen auch von der Art der Delikte ab."],
  insolvenzen: ["kaum", "Bestimmt überwiegend von Konjunktur, Branchenstruktur und Bundesrecht."],
  insolvenzenEinwohner: ["kaum", "Bestimmt überwiegend von Konjunktur, Branchenstruktur und Bundesrecht."],
  bevoelkerung: ["kaum", "Bestimmt überwiegend von Geburten, Zuwanderung und Wanderung zwischen den Ländern."],
  bevoelkerung1: ["kaum", "Bestimmt überwiegend von Geburten, Zuwanderung und Wanderung zwischen den Ländern."],
  bevoelkerungsdichte: ["kaum", "Bestimmt von Fläche und Besiedlung."],
  geburtenrate: ["kaum", "Bestimmt überwiegend von Verhalten, Altersstruktur und Einkommen."],
  nettozuwanderung: ["kaum", "Bestimmt überwiegend von Bundesrecht, Wirtschaft und Wanderung zwischen den Ländern."],
  zuzug: ["kaum", "Bestimmt überwiegend von Bundesrecht, Wirtschaft und Wanderung zwischen den Ländern."],
  wegzug: ["kaum", "Bestimmt überwiegend von Bundesrecht, Wirtschaft und Wanderung zwischen den Ländern."]
};
const MIN_JAHR = 2024; // ältere Werte werden ausgeblendet (wie auf der Österreich-Seite)
// Vergleichsstädte (NUTS 3), nicht im Ranking, nur darunter aufgelistet
const STAEDTE = [
  { code: "AT221", name: "Graz", hinweis: "zweitgrößte Stadt" },
  { code: "AT323", name: "Salzburg und Umgebung", hinweis: "Zentralösterreich, Stadt und Umland (kleinste Eurostat-Einheit)" },
  { code: "AT332", name: "Innsbruck", hinweis: "Westösterreich" }
];
const STADT_DATEN = {
  bip: [{ dataset: "nama_10r_3gdp", filter: "unit=EUR_HAB" }],
  bevoelkerung1: [{ dataset: "demo_r_pjanaggr3", filter: "sex=T&age=TOTAL&unit=NR" }, { dataset: "demo_r_pjanaggr3", filter: "sex=T&age=TOTAL" }],
  bevoelkerung: [{ dataset: "demo_r_pjanaggr3", filter: "sex=T&age=TOTAL&unit=NR" }, { dataset: "demo_r_pjanaggr3", filter: "sex=T&age=TOTAL" }],
  bevoelkerungsdichte: [{ dataset: "demo_r_d3dens", filter: "unit=PER_KM2" }]
};
const SEIT = 2014, SCHWELLE_ANTEIL = 0.03, JAHRE_TREND = 5, MIN_LAENDER = 8;

// Kennzahlen. filter + alternativen wie bei den EU-Kennzahlen; typ: niedrig = niedriger ist besser, hoch = höher ist besser, neutral = ohne Wertung
const IND = [
  { id: "bip", name: "Wirtschaftsleistung pro Kopf", gruppe: 0, dataset: "nama_10r_2gdp", filter: "unit=EUR_HAB", dez: 0, suffix: " €", typ: "neutral", diffEinheit: "Euro",
    einheit: "Bruttoinlandsprodukt (BRP) in Euro pro Einwohner und Jahr", rangText: "Platz 1 = höchste Wirtschaftsleistung pro Kopf",
    erklaerung: "Wie viel Wirtschaftsleistung pro Einwohner im Bundesland erbracht wird. Ohne Wertung: Die Wirtschaftsleistung zählt dort, wo gearbeitet wird, nicht, wo die Menschen wohnen. Was Pendler aus Niederösterreich oder dem Burgenland in Wien erwirtschaften, steht in Wien. Das hebt Wien an und drückt die Nachbarländer, der Wert sagt deshalb nicht direkt etwas über das Einkommen der Menschen im Land aus. Für den Vergleich dient die Wirtschaftsleistung je Erwerbstätigem (Produktivität) und das Haushaltseinkommen pro Kopf am Wohnort. Die Werte sind nominal und nicht um Preisunterschiede bereinigt.", mock: { base: 32000, step: 2800 } },
  { id: "arbeitslosigkeit", rangAufsteigend: true, name: "Arbeitslosenquote", gruppe: 0, dataset: "lfst_r_lfu3rt", filter: "sex=T&age=Y15-74&isced11=TOTAL&unit=PC",
    alternativen: [{ dataset: "lfst_r_lfu3rt", filter: "sex=T&age=Y15-74&isced11=TOTAL" }], dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte",
    einheit: "Arbeitslose in % der Erwerbspersonen (15 bis 74 Jahre), international vergleichbare Definition (nicht die AMS-Quote)", rangText: "Platz 1 = niedrigste Arbeitslosigkeit",
    erklaerung: "Der Anteil der Menschen ohne Arbeit, die aktiv eine suchen, nach der Erhebung der Statistik Austria für Eurostat. Die Zahl liegt tiefer als die AMS-Quote, weil sie anders gezählt wird. Hier ohne Wertung, weil die Stichprobe pro Bundesland klein ist und die AMS-Quote (Vollerhebung) schon gewertet wird, damit Arbeitslosigkeit nicht doppelt zählt.", mock: { base: 4, step: 0.5 } },
  { id: "beschaeftigung", name: "Beschäftigungsquote", gruppe: 0, dataset: "lfst_r_lfe2emprt", filter: "sex=T&age=Y20-64&unit=PC",
    alternativen: [{ dataset: "lfst_r_lfe2emprt", filter: "sex=T&age=Y20-64" }], dez: 1, suffix: " %", typ: "hoch", diffEinheit: "Prozentpunkte",
    einheit: "Erwerbstätige in % der Bevölkerung von 20 bis 64 Jahren", rangText: "Platz 1 = höchste Beschäftigungsquote",
    erklaerung: "Wie viele Menschen zwischen 20 und 64 Jahren erwerbstätig sind. Teilzeit zählt voll mit.", mock: { base: 76, step: 0.9 } },
  { id: "frauenbeschaeftigung", name: "Beschäftigungsquote der Frauen", gruppe: 0, dataset: "lfst_r_lfe2emprt", filter: "sex=F&age=Y20-64&unit=PC",
    alternativen: [{ dataset: "lfst_r_lfe2emprt", filter: "sex=F&age=Y20-64" }], dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte",
    einheit: "Erwerbstätige Frauen in % der Frauen von 20 bis 64 Jahren", rangText: "Platz 1 = höchste Beschäftigungsquote der Frauen",
    erklaerung: "Wie viele Frauen zwischen 20 und 64 Jahren erwerbstätig sind. Teilzeit zählt voll mit. Das Angebot an Kinderbetreuung spielt dabei eine Rolle. Ohne Wertung, weil die allgemeine Beschäftigungsquote schon gewertet wird und viele persönliche Entscheidungen dahinterstehen.", mock: { base: 72, step: 0.9 } },
  { id: "lebenslangesLernen", name: "Weiterbildung Erwachsener", gruppe: 3, dataset: "trng_lfse_04", filter: "sex=T&age=Y25-64&unit=PC",
    alternativen: [{ dataset: "trng_lfse_04", filter: "sex=T&age=Y25-64" }], dez: 1, suffix: " %", typ: "hoch", diffEinheit: "Prozentpunkte",
    einheit: "Anteil der 25- bis 64-Jährigen, die in den letzten vier Wochen an Aus- oder Weiterbildung teilgenommen haben", rangText: "Platz 1 = höchste Weiterbildungsbeteiligung",
    erklaerung: "Wie viele Erwachsene sich aktuell weiterbilden, etwa in Kursen oder Lehrgängen.", mock: { base: 13, step: 0.7 } },
  { id: "beschaeftigung5564", name: "Beschäftigung der 55- bis 64-Jährigen", gruppe: 0, dataset: "lfst_r_lfe2emprt", filter: "sex=T&age=Y55-64&unit=PC",
    alternativen: [{ dataset: "lfst_r_lfe2emprt", filter: "sex=T&age=Y55-64" }], dez: 1, suffix: " %", typ: "hoch", diffEinheit: "Prozentpunkte", trendMax: 1, trendMin: 1,
    einheit: "Erwerbstätige in % der Bevölkerung von 55 bis 64 Jahren", rangText: "Platz 1 = höchste Beschäftigungsquote der Älteren",
    erklaerung: "Wie viele Menschen zwischen 55 und 64 Jahren erwerbstätig sind. Zeigt, wie lange Menschen im Berufsleben bleiben. Teilzeit zählt voll mit.", mock: { base: 55, step: 1.5 } },
  { id: "einkommen", gegenSchnitt: true, realInflation: true, name: "Haushaltseinkommen pro Kopf", gruppe: 0, dataset: "nama_10r_2hhinc", filter: "direct=BAL&na_item=B6N&unit=EUR_HAB",
    alternativen: [{ dataset: "nama_10r_2hhinc", filter: "direct=BAL&na_item=B6N&unit=EUR_HAB&sector=S14_S15" }, { dataset: "nama_10r_2hhinc", filter: "na_item=B6N&unit=EUR_HAB" }], dez: 0, suffix: " €", typ: "hoch", diffEinheit: "Euro",
    einheit: "Verfügbares Einkommen der privaten Haushalte in Euro pro Einwohner und Jahr", rangText: "Platz 1 = höchstes Einkommen pro Kopf",
    erklaerung: "Wie viel Geld den Haushalten nach Steuern und Sozialleistungen pro Kopf zur Verfügung steht, nach dem Wohnort der Haushalte (nicht dem Arbeitsort). Die Werte sind nominal und nicht um regionale Preisunterschiede bereinigt: In teureren Regionen reicht dasselbe Einkommen weniger weit. Für Österreichs Bundesländer liegt kein aktueller regionaler Preisindex vor.", mock: { base: 21000, step: 900 } },
  { id: "armut", name: "Armut oder soziale Ausgrenzung", gruppe: 2, dataset: "ilc_peps11n", filter: "unit=PC", alternativen: [{ dataset: "ilc_peps11n", filter: "unit=PC&age=TOTAL" }], dez: 1, suffix: " %", typ: "niedrig", diffEinheit: "Prozentpunkte",
    einheit: "Anteil der Menschen, die armutsgefährdet, erheblich materiell benachteiligt oder in einem Haushalt mit sehr geringer Erwerbstätigkeit sind", rangText: "Platz 1 = geringster Anteil",
    erklaerung: "Der Anteil der Bevölkerung, der von Armut oder sozialer Ausgrenzung bedroht ist (AROPE-Kennzahl). Sie stammt aus einer Haushaltsbefragung, die Werte pro Bundesland sind daher ungenau.", mock: { base: 17, step: 1.2 } },
  { id: "lebenserwartung", name: "Lebenserwartung bei Geburt", gruppe: 4, dataset: "demo_r_mlifexp", filter: "sex=T&age=Y_LT1&unit=YR", alternativen: [{ dataset: "demo_r_mlifexp", filter: "sex=T&age=Y_LT1" }], dez: 1, suffix: " Jahre", typ: "hoch", diffEinheit: "Jahre",
    einheit: "Durchschnittliche Lebenserwartung bei der Geburt in Jahren", rangText: "Platz 1 = höchste Lebenserwartung",
    erklaerung: "Wie alt ein neugeborenes Kind im Schnitt würde, wenn die heutigen Sterberaten dauerhaft gelten.", mock: { base: 80.5, step: 0.4 } },
  { id: "lebenserwartung65", name: "Lebenserwartung mit 65", gruppe: 4, dataset: "demo_r_mlifexp", filter: "sex=T&age=Y65&unit=YR", alternativen: [{ dataset: "demo_r_mlifexp", filter: "sex=T&age=Y65" }], dez: 1, suffix: " Jahre", typ: "hoch", diffEinheit: "Jahre",
    einheit: "Weitere durchschnittliche Lebenserwartung eines 65-Jährigen in Jahren", rangText: "Platz 1 = höchste Lebenserwartung mit 65",
    erklaerung: "Wie viele Jahre ein 65-jähriger Mensch im Schnitt noch leben würde, wenn die heutigen Sterberaten gelten. Sie zeigt, wie es um die Gesundheit im Alter steht, und ist weniger von früher Sterblichkeit abhängig.", mock: { base: 20, step: 0.3 } },
  { id: "bevoelkerung", name: "Bevölkerungswachstum (5 Jahre)", gruppe: 2, dataset: "demo_r_d2jan", filter: "sex=T&age=TOTAL", dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozent", relativ: true, wachstumProzent: true,
    einheit: "Veränderung der Einwohnerzahl in den letzten fünf Jahren in %, darunter die Einwohner am 1. Jänner", rangText: "Platz 1 = stärkstes Wachstum",
    erklaerung: "Um wie viel Prozent die Einwohnerzahl in fünf Jahren gewachsen oder gesunken ist. Darunter steht die aktuelle Einwohnerzahl. Ohne Wertung.", mock: { base: 300000, step: 150000 } },
  { id: "bevoelkerung1", name: "Bevölkerungswachstum (1 Jahr)", gruppe: 2, dataset: "demo_r_d2jan", filter: "sex=T&age=TOTAL", dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozent", relativ: true, wachstumProzent: true, trendMax: 1, trendMin: 1,
    einheit: "Veränderung der Einwohnerzahl im letzten Jahr in %, darunter die Einwohner am 1. Jänner", rangText: "Platz 1 = stärkstes Wachstum",
    erklaerung: "Um wie viel Prozent die Einwohnerzahl im letzten Jahr gewachsen oder gesunken ist. Darunter steht die aktuelle Einwohnerzahl. Ohne Wertung.", mock: { base: 300000, step: 150000 } },
  { id: "medianAlter", name: "Alter der Bevölkerung", gruppe: 2, dataset: "demo_r_pjanind3", filter: "indic_de=MEDAGEPOP&unit=YR", dez: 1, suffix: " Jahre", typ: "neutral", diffEinheit: "Jahre",
    einheit: "Medianalter der Bevölkerung (die eine Hälfte ist jünger, die andere älter)", rangText: "Platz 1 = höchstes Alter",
    erklaerung: "Das Alter, bei dem die Hälfte der Bevölkerung jünger und die andere Hälfte älter ist. Ohne Wertung: Ein niedriges Alter steht für viele junge Menschen und Zuzug, ein hohes für viele Ältere. Das hat Vor- und Nachteile.", mock: { base: 42, step: 0.5 } },
  { id: "altersabhaengigkeit", name: "Ältere im Verhältnis zum Erwerbsalter", gruppe: 2, dataset: "demo_r_pjanind3", filter: "indic_de=OLDDEP1&unit=PC", alternativen: [{ dataset: "demo_r_pjanind3", filter: "indic_de=OLDDEP1" }], dez: 1, suffix: "", typ: "neutral", diffEinheit: "pro 100",
    einheit: "Menschen ab 65 Jahren pro 100 Menschen im Alter von 15 bis 64 Jahren", rangText: "Platz 1 = meiste Ältere je 100 im Erwerbsalter",
    erklaerung: "Wie viele Menschen ab 65 Jahren auf 100 Menschen zwischen 15 und 64 Jahren kommen. Ein hoher Wert bedeutet, dass weniger Menschen im Erwerbsalter für Pensionen und Pflege aufkommen. Ohne Wertung, weil er vor allem Folge der Alterung und der Zu- und Abwanderung ist.", mock: { base: 28, step: 1 } },
  { id: "neet", name: "Junge Menschen ohne Job und Ausbildung", gruppe: 3, dataset: "edat_lfse_22", filter: "sex=T&age=Y15-29&training=NO_FE_NO_NFE&wstatus=NEMP&unit=PC", alternativen: [{ dataset: "edat_lfse_22", filter: "sex=T&age=Y15-29&training=NO_FE_NO_NFE&wstatus=NEMP" }], dez: 1, suffix: " %", typ: "niedrig", diffEinheit: "Prozentpunkte", minLaender: 6,
    einheit: "Anteil der 15- bis 29-Jährigen, die weder arbeiten noch in Ausbildung oder Weiterbildung sind", rangText: "Platz 1 = geringster Anteil",
    erklaerung: "Wie viele junge Menschen weder einen Job haben noch eine Schule, Lehre oder Weiterbildung besuchen. Die Stichprobe ist pro Bundesland klein, die Werte schwanken deshalb von Jahr zu Jahr.", mock: { base: 8, step: 0.6 } },
  { id: "langzeitarbeitslosigkeit", name: "Langzeitarbeitslosigkeit", gruppe: 0, dataset: "lfst_r_lfu2ltu", filter: "sex=T&age=Y15-74&isced11=TOTAL&unit=PC_ACT", alternativen: [{ dataset: "lfst_r_lfu2ltu", filter: "sex=T&age=Y15-74&isced11=TOTAL&unit=PC_UNE" }], dez: 1, suffix: " %", typ: "niedrig", diffEinheit: "Prozentpunkte", minLaender: 6,
    einheit: "Menschen, die seit mindestens zwölf Monaten arbeitslos sind, in % der Erwerbspersonen (15 bis 74 Jahre)", rangText: "Platz 1 = niedrigste Langzeitarbeitslosigkeit",
    erklaerung: "Wie viele Erwerbspersonen seit mindestens einem Jahr arbeitslos sind. Das ist für die Betroffenen besonders belastend. Die Stichprobe ist pro Bundesland klein, die Werte schwanken deshalb von Jahr zu Jahr.", mock: { base: 1.2, step: 0.2 } },
  { id: "bevoelkerungsdichte", name: "Bevölkerungsdichte", gruppe: 2, dataset: "demo_r_d3dens", filter: "unit=PER_KM2", dez: 0, suffix: "", typ: "neutral", diffEinheit: "Einwohner pro km²",
    einheit: "Einwohner pro Quadratkilometer", rangText: "Platz 1 = am dichtesten besiedelt",
    erklaerung: "Wie dicht ein Bundesland besiedelt ist. Wien ist als Großstadt weit vorne, die Alpenländer liegen niedrig, weil viel Fläche unbewohnbar ist.", mock: { base: 70, step: 30 } },
  { id: "geburtenrate", name: "Geburtenrate", gruppe: 2, dataset: "demo_r_find2", filter: "indic_de=TOTFERRT&unit=NR", alternativen: [{ dataset: "demo_r_find2", filter: "indic_de=TOTFERRT&unit=YR" }], dez: 2, suffix: "", typ: "neutral", diffEinheit: "Kinder pro Frau",
    einheit: "Durchschnittliche Kinderzahl pro Frau (Gesamtfertilitätsrate)", rangText: "Platz 1 = höchste Geburtenrate",
    erklaerung: "Wie viele Kinder eine Frau im Schnitt bekommen würde, wenn die heutigen Geburtenraten ihr Leben lang gelten. Etwa 2,1 wären nötig, um die Bevölkerung ohne Zuwanderung stabil zu halten.", mock: { base: 1.4, step: 0.03 } },
  { id: "tertiaer", name: "Hochschulabschluss", gruppe: 3, dataset: "edat_lfse_04", filter: "sex=T&age=Y25-64&isced11=ED5-8&unit=PC",
    alternativen: [{ dataset: "edat_lfse_04", filter: "sex=T&age=Y25-64&isced11=ED5-8" }, { dataset: "edat_lfse_04", filter: "sex=T&age=Y25-64&isced11=ED58&unit=PC" }], dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte",
    einheit: "Anteil der 25- bis 64-Jährigen mit Hochschul- oder höherem Abschluss (inklusive Kollegs und Meisterprüfungen laut Eurostat-Einstufung)", rangText: "Platz 1 = höchster Anteil",
    erklaerung: "Wie viele Erwachsene einen Abschluss auf Hochschulniveau haben. In Städten ist der Anteil höher, weil Studierte dorthin ziehen. Ob ein hoher Anteil besser ist, ist Ansichtssache, etwa weil Lehre und Meisterprüfungen nicht mitzählen. Deshalb ohne Wertung.", mock: { base: 30, step: 2 } },
  { id: "schulabbruch", name: "Frühe Schulabgänger", gruppe: 3, dataset: "edat_lfse_16", filter: "sex=T&unit=PC", alternativen: [{ dataset: "edat_lfse_16", filter: "sex=T" }], dez: 1, suffix: " %", typ: "niedrig", diffEinheit: "Prozentpunkte", minLaender: 6,
    einheit: "Anteil der 18- bis 24-Jährigen ohne weiterführende Ausbildung, die nicht in Bildung oder Weiterbildung sind", rangText: "Platz 1 = geringster Anteil",
    erklaerung: "Wie viele junge Menschen nach der Pflichtschule keine Ausbildung mehr machen. Die Stichprobe ist klein, die Werte schwanken deshalb von Jahr zu Jahr.", mock: { base: 7, step: 0.6 } },
  { id: "forschung", name: "Forschungsausgaben", gruppe: 3, dataset: "rd_e_gerdreg", filter: "sectperf=TOTAL&unit=PC_GDP", alternativen: [{ dataset: "rd_e_gerdreg", filter: "sectperf=TOTAL&unit=PC_GDP&unit=PC_GDP" }], dez: 2, suffix: " %", typ: "hoch", diffEinheit: "Prozentpunkte", takt: "zwei",
    einheit: "Ausgaben für Forschung und Entwicklung in % der Wirtschaftsleistung des Bundeslandes", rangText: "Platz 1 = höchste Forschungsausgaben",
    erklaerung: "Wie viel öffentliche Stellen und Unternehmen im Land für Forschung ausgeben, gemessen an seiner Wirtschaftsleistung. Die Erhebung findet nur alle zwei Jahre statt.", mock: { base: 2.5, step: 0.3 } },
  { id: "verkehrstote", name: "Verkehrstote", gruppe: 5, dataset: "tran_r_acci", filter: "unit=P_MHAB&victim=KIL", dez: 0, suffix: "", typ: "niedrig", diffEinheit: "pro Million Einwohner",
    einheit: "Verkehrstote pro Million Einwohner und Jahr", rangText: "Platz 1 = wenigste Verkehrstote pro Million Einwohner",
    erklaerung: "Wie viele Menschen bei Verkehrsunfällen sterben, bezogen auf die Einwohnerzahl. Die Zahlen sind klein und schwanken von Jahr zu Jahr stark.", mock: { base: 40, step: 6 } },
  { id: "nettozuwanderung", name: "Nettozuwanderung", gruppe: 2, dataset: "demo_r_gind3", filter: "indic_de=CNMIGRATRT", alternativen: [{ dataset: "demo_r_gind3", filter: "indic_de=CNMIGRATRT&unit=RT" }, { dataset: "demo_r_gind3", filter: "indic_de=CNMIGRATRT&unit=PER_THOUS" }], dez: 1, suffix: "", typ: "neutral", diffEinheit: "pro 1.000 Einwohner",
    einheit: "Zuzüge minus Wegzüge (inklusive Zuwanderung aus dem Ausland und aus anderen Bundesländern) pro 1.000 Einwohner und Jahr", rangText: "Platz 1 = größte Nettozuwanderung (meiste Zuzüge abzüglich Wegzüge)",
    erklaerung: "Wie viele Menschen mehr zu- als wegziehen, pro 1.000 Einwohner. Zählt Zuzug aus dem Ausland und aus anderen Bundesländern. Ein negativer Wert heißt mehr Wegzug als Zuzug. Ohne Wertung.", mock: { base: 5, step: 2 } },
  { id: "saeuglingssterblichkeit", name: "Säuglingssterblichkeit", gruppe: 4, dataset: "demo_r_minfind", filter: "unit=RT", dez: 1, suffix: "", typ: "niedrig", diffEinheit: "pro 1.000 Lebendgeburten", minLaender: 8,
    einheit: "Im ersten Lebensjahr gestorbene Kinder pro 1.000 Lebendgeburten", rangText: "Platz 1 = niedrigste Säuglingssterblichkeit",
    erklaerung: "Wie viele von 1.000 lebend geborenen Kindern das erste Lebensjahr nicht überleben. Die Zahlen sind klein und schwanken von Jahr zu Jahr stark, in kleinen Bundesländern besonders. Gewertet wird: niedriger ist besser.", mock: { base: 3, step: 0.3 } },
  { id: "krankenhausbetten", name: "Krankenhausbetten", gruppe: 4, dataset: "hlth_rs_bdsrg2", filter: "unit=P_HTHAB", dez: 0, suffix: "", typ: "neutral", diffEinheit: "pro 100.000 Einwohner",
    einheit: "Krankenhausbetten pro 100.000 Einwohner", rangText: "Platz 1 = meiste Betten je 100.000 Einwohner",
    erklaerung: "Wie viele Krankenhausbetten auf 100.000 Einwohner kommen. Ohne Wertung: Viele Betten können gute Versorgung heißen, aber auch viele stationäre Aufnahmen statt ambulanter Behandlung.", mock: { base: 560, step: 20 } }
];

function parseJS(js, parse) { return parse(js); }
function runden(x, dez) { const f = Math.pow(10, dez); return Math.round(x * f) / f; }

function mockDaten(ind) {
  const jahre = []; for (let y = SEIT; y <= 2025; y++) jahre.push(String(y));
  const geo = ["AT", ...LAENDER.map(l => l.code)];
  const idx = a => Object.fromEntries(a.map((x, i) => [x, i]));
  return { id: ["geo", "time"], size: [geo.length, jahre.length], dimension: { geo: { category: { index: idx(geo) } }, time: { category: { index: idx(jahre) } } },
    value: geo.flatMap((g, gi) => jahre.map((y, ti) => runden(ind.mock.base + ind.mock.step * ((gi * 5) % 9 - 4) + ind.mock.step * 0.3 * (ti - 6) * (((gi + ind.id.length) % 3) - 1), ind.dez + 1))) };
}

// Verbraucherpreise Österreich, Jahresinflation in % (Statistik Austria, laut WKÖ-Zusammenstellung), für die Inflationsbereinigung
const INFLATION = { 2020: 1.4, 2021: 2.8, 2022: 8.6, 2023: 7.8, 2024: 2.9 };
// Beginn der aktuellen Koalition (nicht der Wechsel der Landeshauptperson)
const KOALITION_SEIT = { AT11: { basis: 2024, text: "Februar 2025" }, AT12: { basis: 2022, text: "März 2023" }, AT13: { basis: 2024, text: "Juni 2025" }, AT21: { basis: 2022, text: "April 2023" }, AT22: { basis: 2024, text: "Dezember 2024" },
  AT31: { basis: 2021, text: "Oktober 2021" }, AT32: { basis: 2022, text: "Juni 2023" }, AT33: { basis: 2022, text: "November 2022" }, AT34: { basis: 2024, text: "Dezember 2024" } };
// basis = Bezugsjahr: bei Beginn im ersten Halbjahr das Jahr davor, bei Beginn im zweiten Halbjahr das Jahr des Beginns (das zum Großteil noch die Vorgängerregierung betrifft)
function auswerten(ind, daten) {
  const dez = ind.dez, typ = ind.typ, minL = ind.minLaender || MIN_LAENDER;
  const jahre = [...new Set(LAENDER.flatMap(l => Object.keys(daten[l.code] || {})))].sort();
  const letzt = jahre.filter(y => LAENDER.filter(l => daten[l.code]?.[y] != null).length >= minL).pop();
  if (!letzt) throw new Error("Keine Periode mit genügend Bundesländern");
  const ly = +letzt, aktuellJahr = new Date().getFullYear();
  if (!TESTMODE && ly < aktuellJahr - 4) throw new Error("Daten zu alt (" + letzt + ")");
  // Vergleichsjahr: 5 Jahre früher; sonst das älteste Jahr, das mindestens 3 Jahre zurückliegt
  let vor = null;
  for (let k = ind.trendMax || JAHRE_TREND; k >= (ind.trendMin || 3) && !vor; k--) { const y = String(ly - k); if (LAENDER.filter(l => daten[l.code]?.[y] != null).length >= minL) vor = y; }
  const wert = (code, y) => { const v = daten[code]?.[y]; return v == null ? null : v; };
  const at = daten.AT ? wert("AT", letzt) : null, atVor = vor && daten.AT ? wert("AT", vor) : null;
  const ref = at != null ? Math.abs(at) : Math.abs(LAENDER.reduce((s, l) => s + (wert(l.code, letzt) || 0), 0) / LAENDER.length);
  const schwelle = Number(Math.max(Math.pow(10, -dez), SCHWELLE_ANTEIL * ref).toPrecision(2));
  const rangieren = (y) => {
    const liste = LAENDER.map(l => ({ c: l.code, v: wert(l.code, y) })).filter(x => x.v != null);
    const auf = typ === "niedrig" || ind.rangAufsteigend;
    const r = {}; liste.forEach(x => { r[x.c] = 1 + liste.filter(z => (auf ? z.v < x.v : z.v > x.v)).length; }); return r;
  };
  const rang = rangieren(letzt), rangVor = vor ? rangieren(vor) : {};
  const laender = LAENDER.map(l => {
    const w = wert(l.code, letzt), wv = vor ? wert(l.code, vor) : null;
    let diff = w != null && wv != null ? runden(w - wv, dez + 2) : null, urteil = null, richtung = null;
    if (diff != null) {
      const sw = ind.relativ ? 0 : schwelle;
      richtung = ind.relativ ? (w - wv) / wv * 100 > 3 ? "steigend" : (w - wv) / wv * 100 < -3 ? "sinkend" : "stabil" : diff > sw ? "steigend" : diff < -sw ? "sinkend" : "stabil";
      if (typ !== "neutral") urteil = richtung === "stabil" ? "unverändert" : ((richtung === "steigend") === (typ === "hoch") ? "besser" : "schlechter");
    }
    return { code: l.code, name: l.name, kurz: l.kurz, wert: w, wertVor: wv, diff, richtung, urteil, rang: rang[l.code] ?? null, rangVor: rangVor[l.code] ?? null,
      prozent: w != null && wv ? runden((w - wv) / Math.abs(wv) * 100, 1) : null };
  }).filter(x => x.wert != null);
  const infl = ind.realInflation && vor && Array.from({ length: ly - +vor }, (_, k) => INFLATION[+vor + 1 + k]).every(v => v != null)
    ? Array.from({ length: ly - +vor }, (_, k) => 1 + INFLATION[+vor + 1 + k] / 100).reduce((a, b) => a * b, 1) : null;
  if (infl) { // real: Veränderung abzüglich der Preissteigerung, besser/schlechter ab 3 %
    laender.forEach(x => { if (x.prozent == null) return; const real = ((1 + x.prozent / 100) / infl - 1) * 100; x.real = runden(real, 1);
      x.urteil = real > 3 ? "besser" : real < -3 ? "schlechter" : "unverändert"; x.richtung = x.urteil === "besser" ? "steigend" : x.urteil === "schlechter" ? "sinkend" : "stabil"; });
    ind.trendInfo = "Pfeil und Farbe zeigen die Veränderung nach Abzug der Teuerung (" + vor + " bis " + letzt + ": " + runden((infl - 1) * 100, 1).toLocaleString("de-DE") + " %, Statistik Austria). Grün: mehr als 3 % stärker gestiegen als die Preise. Rot: mehr als 3 % schwächer.";
  } else if (ind.gegenSchnitt) { // Nominale Werte steigen überall (Preissteigerung): besser/schlechter nur relativ zum Schnitt
    const prz = laender.map(x => x.prozent).filter(v => v != null);
    const schnitt = at != null && atVor ? (at - atVor) / Math.abs(atVor) * 100 : prz.reduce((a, b) => a + b, 0) / (prz.length || 1);
    laender.forEach(x => { if (x.prozent == null) return; const d = x.prozent - schnitt; x.urteil = d > 2 ? "besser" : d < -2 ? "schlechter" : "unverändert"; x.richtung = x.urteil === "besser" ? "steigend" : x.urteil === "schlechter" ? "sinkend" : "stabil"; });
    ind.trendInfo = "Die Teuerung ist nicht abgezogen, deshalb steigt der Wert überall. Pfeil und Farbe vergleichen mit dem Schnitt seit " + vor + " (" + runden(schnitt, 1).toLocaleString("de-DE") + " %). Grün: mehr als 2 Prozentpunkte stärker gewachsen. Rot: mehr als 2 schwächer.";
  }
  if (ind.wachstumProzent) { // Anzeige: Wachstum in %, darunter die Einwohnerzahl
    laender.forEach(x => { x.zus = x.wert.toLocaleString("de-DE") + " " + (ind.zusEinheit || "Einwohner"); x.wert = x.prozent; x.wertVor = null; x.diff = null; x.richtung = null; x.urteil = null; });
    const ok = laender.filter(x => x.wert != null); laender.length = 0; ok.forEach(x => laender.push(x));
    laender.forEach(x => { x.rang = 1 + laender.filter(z => z.wert > x.wert).length; x.rangVor = null; });
  } else if (ind.zus) laender.forEach(x => { x.zus = ind.zus(x.code, letzt); });
  const auf = typ === "niedrig" || ind.rangAufsteigend;
  laender.sort((a, b) => (auf ? a.wert - b.wert : b.wert - a.wert));
  // Zeitreihe für die Detailansicht (nur wenn mehrere Jahre vorliegen)
  const ry = jahre.filter(y => +y <= ly && +y >= ly - 10 && LAENDER.filter(l => daten[l.code]?.[y] != null).length >= minL);
  const reihe = ry.length >= 3 ? { jahre: ry, einheitText: ind.wachstumProzent ? (ind.zusEinheit || "Einwohner") : null, laender: Object.fromEntries(LAENDER.map(l => [l.code, ry.map(y => daten[l.code]?.[y] ?? null)])) } : null;
  return { id: ind.id, name: ind.name, gruppe: GRUPPEN[ind.gruppe], typ, dez, suffix: ind.suffix, diffEinheit: ind.diffEinheit, einheit: ind.einheit, rangText: ind.rangText,
    erklaerung: ind.erklaerung, relativ: !!ind.relativ && !ind.wachstumProzent, ohneTrend: false, trendInfo: ind.wachstumProzent ? "Die Zahl selbst ist die Veränderung von " + vor + " bis " + letzt + ", deshalb gibt es keinen Pfeil." : (ind.trendInfo || null), periode: letzt, vorPeriode: vor, schwelle: ind.relativ ? 3 : schwelle, schwelleArt: ind.relativ ? "Prozent" : "absolut", dataset: ind.dataset,
    oesterreich: at != null ? { wert: at, wertVor: atVor } : null, anzahl: laender.length, laender, reihe };
}


// Schulden pro Einwohner: von Hand gepflegt (schulden-laender.json); nur ein Jahr, ohne Trend.
// "gemeinden": Land und Gemeinden 2025 (Statistik Austria, je Einwohner, mit Wien), gewertet. "land": nur Land 2024, ohne Wertung.
async function schuldenProKopf({ TEST, BASE, parse }, variante) {
  const fs = require("fs"), datei = JSON.parse(fs.readFileSync(__dirname + "/schulden-laender.json", "utf8"));
  const gem = variante === "gemeinden", raw = gem ? datei.gemeinden : datei;
  let wertLand;
  if (gem) wertLand = raw.proKopf;
  else {
    let pop;
    if (TEST) pop = Object.fromEntries(LAENDER.map((l, i) => [l.code, 300000 + i * 150000]));
    else {
      const res = await fetch(`${BASE}demo_r_d2jan?format=JSON&lang=EN&sex=T&age=TOTAL&time=${raw.jahr}&${LAENDER.map(l => "geo=" + l.code).join("&")}`);
      if (!res.ok) throw new Error("Einwohner: HTTP " + res.status);
      const d = parse(await res.json()); pop = Object.fromEntries(LAENDER.map(l => [l.code, d[l.code]?.[raw.jahr]]));
    }
    wertLand = Object.fromEntries(LAENDER.filter(l => raw.mio[l.code] != null && pop[l.code]).map(l => [l.code, Math.round(raw.mio[l.code] * 1e6 / pop[l.code])]));
  }
  let laender = LAENDER.filter(l => wertLand[l.code] != null).map(l => ({ code: l.code, name: l.name, kurz: l.kurz, wert: wertLand[l.code], wertVor: null, diff: null, richtung: null, urteil: null, prozent: null }));
  if (laender.length < 8) throw new Error("Zu wenige Länder");
  laender.sort((a, b) => a.wert - b.wert); laender.forEach(x => { x.rang = 1 + laender.filter(z => z.wert < x.wert).length; x.rangVor = null; });
  return { id: gem ? "schulden" : "schuldenLand", name: gem ? "Schulden pro Einwohner (Land und Gemeinden)" : "Schulden pro Einwohner (nur Land)", gruppe: GRUPPEN[1], typ: gem ? "niedrig" : "neutral", dez: 0, suffix: " €", diffEinheit: "Euro",
    einheit: gem ? "Schulden von Land und Gemeinden in Euro pro Einwohner (ESVG, mit ausgelagerten Einheiten)" : "Schulden des Landes in Euro pro Einwohner (ohne Gemeinden, mit ausgelagerten Einheiten)",
    rangText: "Platz 1 = niedrigste Schulden pro Einwohner",
    erklaerung: raw.hinweis + (gem ? " Gewertet wird: niedriger ist besser, aber nur im Platz, es gibt keinen Trend. Diese Variante wird gewertet, weil sie die aktuellste ist (2025), für alle Länder dieselbe Methode nutzt und Wien enthält." : " Ohne Wertung: Sie zeigt nur die Landesebene und ist älter (2024). Gewertet wird die Variante mit Land und Gemeinden.") + " Quelle: " + raw.quelle + ".",
    relativ: false, periode: raw.jahr, vorPeriode: null, schwelle: 0, schwelleArt: "absolut", dataset: "Statistik Austria",
    oesterreich: gem ? { wert: raw.oesterreich } : null, anzahl: laender.length, laender, ohneTrend: true, quelleUrl: raw.url };
}

// Von Hand gepflegte Landesdaten (handdaten-bl.json): Kaufpreise, Insolvenzen, Kriminalität. Eine Jahresveränderung, Einwohner von Eurostat.
async function einwohner({ TEST, BASE, parse }, jahre) {
  const out = {};
  if (TEST) { jahre.forEach(y => { out[y] = Object.fromEntries(LAENDER.map((l, i) => [l.code, 300000 + i * 150000])); }); return out; }
  const res = await fetch(`${BASE}demo_r_d2jan?format=JSON&lang=EN&sex=T&age=TOTAL&${jahre.map(y => "time=" + y).join("&")}&${LAENDER.map(l => "geo=" + l.code).join("&")}`);
  if (!res.ok) throw new Error("Einwohner: HTTP " + res.status);
  const d = parse(await res.json()); jahre.forEach(y => { out[y] = Object.fromEntries(LAENDER.map(l => [l.code, d[l.code]?.[y]])); }); return out;
}
function handDaten(werte, jahr, vorjahr, f) { // werte: {code: [aktuell, vorjahr]} -> Eurostat-Form {code: {jahr: wert}}
  const d = {}; LAENDER.forEach(l => { const w = werte[l.code]; if (w) d[l.code] = w[1] == null || !vorjahr ? { [jahr]: f(l.code, jahr, w[0]) } : { [jahr]: f(l.code, jahr, w[0]), [vorjahr]: f(l.code, vorjahr, w[1]) }; }); return d;
}
async function handIndikatoren(ctx) {
  const fs = require("fs"), raw = JSON.parse(fs.readFileSync(__dirname + "/handdaten-bl.json", "utf8")), out = [];
  const pop = await einwohner(ctx, ["2023", "2024", "2025"]), pro100k = (code, y, n) => n / pop[y][code] * 1e5;
  const num = x => Math.round(x).toLocaleString("de-DE");
  const mk = (ind, werte, q, f, zus) => { const i = { ...ind, gruppe: ind.gruppe, trendMax: 1, trendMin: 1, minLaender: ind.minLaender || 9, zus };
    const r = auswerten(i, handDaten(werte, q.jahr, q.vorjahr, f)); r.dataset = "Handdaten"; r.quelle = q.quelle; r.quelleUrl = q.url; r.vorPeriode = q.vorjahr || null; r.ohneTrend = !q.vorjahr; r.schwelleArt = "relativ"; return r; };
  const k = raw.kaufpreise, ins = raw.insolvenzen, kr = raw.kriminalitaet, id = (c, y, n) => n;
  const avg = {}; LAENDER.forEach(l => { const w = k.wohnungen[l.code], h = k.haeuser[l.code]; if (w && h) avg[l.code] = [(w[0] + h[0]) / 2, (w[1] + h[1]) / 2]; });
  out.push(mk({ id: "kaufpreise", rangAufsteigend: true, name: "Immobilienpreise", gruppe: 1, dez: 0, suffix: " €/m²", typ: "neutral", diffEinheit: "Euro pro m²", einheit: "Mittel aus dem Medianpreis für Wohnungen und für Häuser, in Euro pro Quadratmeter Wohnfläche (Kaufverträge)", rangText: "Platz 1 = niedrigster Preis",
    erklaerung: "Der Durchschnitt aus dem mittleren Kaufpreis pro Quadratmeter bei Wohnungen und bei Häusern (ohne Grundstück), aus allen Kaufverträgen im Grundbuch. Beide Werte einzeln siehst du über die Auswahl oben. Ohne Wertung: Niedrige Preise sind für Kaufinteressierte gut, hohe für Eigentümer, ein Urteil hängt also vom Blickwinkel ab. Pfeil = Veränderung zum Vorjahr, Vorjahreswerte werden von Statistik Austria revidiert." }, avg, k, id));
  out.push(mk({ id: "kaufpreisWohnungen", rangAufsteigend: true, name: "Immobilienpreise Wohnungen", gruppe: 1, dez: 0, suffix: " €/m²", typ: "neutral", diffEinheit: "Euro pro m²", einheit: "Medianpreis für Wohnungen in Euro pro Quadratmeter Wohnfläche (Kaufverträge)", rangText: "Platz 1 = niedrigster Preis",
    erklaerung: "Der mittlere Kaufpreis pro Quadratmeter bei Wohnungen. Ohne Wertung, weil niedrige Preise für Kaufinteressierte gut und für Eigentümer schlecht sind. Pfeil = Veränderung zum Vorjahr." }, k.wohnungen, k, id));
  out.push(mk({ id: "kaufpreisHaeuser", rangAufsteigend: true, name: "Immobilienpreise Häuser", gruppe: 1, dez: 0, suffix: " €/m²", typ: "neutral", diffEinheit: "Euro pro m²", einheit: "Medianpreis für Wohnhäuser in Euro pro Quadratmeter Wohnfläche (Kaufverträge)", rangText: "Platz 1 = niedrigster Preis",
    erklaerung: "Der mittlere Kaufpreis pro Quadratmeter bei Wohnhäusern, ohne Grundstücksfläche. Ohne Wertung, weil niedrige Preise für Kaufinteressierte gut und für Eigentümer schlecht sind. Pfeil = Veränderung zum Vorjahr." }, k.haeuser, k, id));
  const un = raw.unternehmen, mitJ = (code, y) => un.werte[code][y === un.jahr ? 0 : 1];
  const insZus = (code, y) => num(ins.werte[code][y === ins.jahr ? 0 : 1]) + " Insolvenzen";
  out.push(mk({ id: "insolvenzen", name: "Insolvenzen je 1.000 Unternehmen", gruppe: 0, dez: 1, suffix: "", typ: "niedrig", diffEinheit: "pro 1.000 Unternehmen", einheit: "Unternehmensinsolvenzen pro 1.000 Kammermitgliedschaften (Unternehmen) und Jahr, darunter die Gesamtzahl", rangText: "Platz 1 = wenigste Insolvenzen je 1.000 Unternehmen",
    erklaerung: "Wie viele Unternehmen pro 1.000 Unternehmen insolvent wurden (eröffnete Verfahren und mangels Vermögen nicht eröffnete). Als Zahl der Unternehmen dienen die Kammermitgliedschaften der Wirtschaftskammern, das ist eine Näherung: Freie Berufe und Landwirtschaft fehlen, und manche Unternehmen haben mehrere Mitgliedschaften. Darunter steht die Gesamtzahl. Gewertet wird: weniger ist besser. Pfeil = Veränderung zum Vorjahr. Die Zahl pro Einwohner siehst du über die Auswahl oben." }, ins.werte, ins, (code, y, n) => n / mitJ(code, y) * 1e3, insZus));
  out.push(mk({ id: "insolvenzenEinwohner", rangAufsteigend: true, name: "Insolvenzen je 100.000 Einwohner", gruppe: 0, dez: 0, suffix: "", typ: "neutral", diffEinheit: "pro 100.000 Einwohner", einheit: "Unternehmensinsolvenzen pro 100.000 Einwohner und Jahr, darunter die Gesamtzahl", rangText: "Platz 1 = wenigste Insolvenzen je 100.000 Einwohner",
    erklaerung: "Wie viele Unternehmen pro 100.000 Einwohner insolvent wurden. Ohne Wertung, damit Insolvenzen im Gesamtbild nicht doppelt zählen: Gewertet wird die Zahl pro Unternehmen, weil sie besser vergleichbar ist (Länder mit vielen Unternehmen haben auch mehr Insolvenzen). Pfeil = Veränderung zum Vorjahr." }, ins.werte, ins, pro100k, insZus));
  out.push(mk({ id: "unternehmensdichte", name: "Unternehmensdichte", gruppe: 0, dez: 0, suffix: "", typ: "neutral", diffEinheit: "pro 1.000 Einwohner", einheit: "Kammermitgliedschaften (Unternehmen) pro 1.000 Einwohner, darunter die Gesamtzahl", rangText: "Platz 1 = meiste Unternehmen pro Einwohner",
    erklaerung: "Wie viele Unternehmen es pro 1.000 Einwohner gibt, gemessen an den Mitgliedschaften in der Wirtschaftskammer (aktiv und ruhend). Das ist eine Näherung: Freie Berufe und Landwirtschaft fehlen, und manche Unternehmen haben mehrere Mitgliedschaften. Ohne Wertung: Die Höhe hängt von der Wirtschaftsstruktur ab (viele Ein-Personen-Unternehmen oder wenige große), gewertet wird deshalb das Wachstum der Unternehmenszahl, siehe Unternehmenswachstum. Pfeil = Veränderung zum Vorjahr." }, un.werte, un, (code, y, n) => n / pop[y][code] * 1e3,
    (code, y) => num(mitJ(code, y)) + " Mitgliedschaften"));
  out.push(mk({ id: "straftaten", rangAufsteigend: true, name: "Straftaten", gruppe: 5, dez: 0, suffix: "", typ: "neutral", diffEinheit: "pro 100.000 Einwohner", einheit: "Von der Polizei angezeigte Straftaten pro 100.000 Einwohner und Jahr, darunter die Gesamtzahl", rangText: "Platz 1 = wenigste Anzeigen pro Einwohner",
    erklaerung: "Wie viele Straftaten pro 100.000 Einwohner angezeigt wurden, alle Delikte zusammen. Darunter steht die Gesamtzahl. Ohne Wertung: Angezeigte Straftaten je Einwohner hängen stark von Touristen, Pendlern und dem Anzeigeverhalten ab und sind zwischen Stadt und Land kaum vergleichbar. Pfeil = Veränderung zum Vorjahr." }, kr.anzeigen, kr, pro100k,
    (code, y) => num(kr.anzeigen[code][y === kr.jahr ? 0 : 1]) + " Anzeigen"));
  out.push(mk({ id: "aufklaerung", name: "Aufklärungsquote", gruppe: 5, dez: 1, suffix: " %", typ: "hoch", diffEinheit: "Prozentpunkte", einheit: "Anteil der angezeigten Straftaten, die die Polizei aufgeklärt hat", rangText: "Platz 1 = höchste Aufklärungsquote",
    erklaerung: "Wie viele der angezeigten Straftaten aufgeklärt wurden. Gewertet wird: höher ist besser. Pfeil = Veränderung zum Vorjahr." }, kr.aufklaerung, kr, id));
  { const i = { id: "arbeitslosigkeitAms", name: "Arbeitslosenquote (AMS)", gruppe: 0, dez: 1, suffix: " %", typ: "niedrig", diffEinheit: "Prozentpunkte", einheit: "Arbeitslose in % der unselbständigen Erwerbspersonen, Jahresdurchschnitt, nationale Definition des AMS", rangText: "Platz 1 = niedrigste Arbeitslosigkeit", trendMax: 1, trendMin: 1, minLaender: 9,
      erklaerung: "Die Arbeitslosenquote, wie sie das AMS meldet und wie sie in den Nachrichten genannt wird. Sie ist höher als die internationale Quote von Eurostat, weil sie anders gezählt wird: Es zählen nur beim AMS vorgemerkte Arbeitslose im Verhältnis zu den unselbständig Beschäftigten plus Arbeitslosen. Sie beruht auf einer Vollerhebung und ist deshalb pro Bundesland verlässlicher als die Stichprobe von Eurostat. Gewertet wird: weniger ist besser. Pfeil = Veränderung zum Vorjahr, im Verlauf siehst du alle Jahre seit 2020." };
    const r = auswerten(i, raw.ams.reihe); r.dataset = "Handdaten"; r.quelle = raw.ams.quelle; r.quelleUrl = raw.ams.url; r.schwelleArt = "relativ"; out.push(r); }
  const wa = raw.wanderung, proTsd = (code, y, n) => n / pop[y][code] * 1e3;
  out.push(mk({ id: "zuzug", name: "Zuzug aus dem Ausland", gruppe: 2, dez: 1, suffix: "", typ: "neutral", diffEinheit: "pro 1.000 Einwohner", einheit: "Zuzüge aus dem Ausland pro 1.000 Einwohner und Jahr, darunter die Gesamtzahl", rangText: "Platz 1 = meiste Zuzüge je 1.000 Einwohner",
    erklaerung: "Wie viele Menschen aus dem Ausland pro 1.000 Einwohner zugezogen sind (Hauptwohnsitz). Darunter steht die Gesamtzahl. Ohne Wertung. Für diesen Wert liegt nur ein Jahr vor, deshalb gibt es keinen Pfeil." }, wa.zuzug, wa, proTsd, (code) => num(wa.zuzug[code][0]) + " Zuzüge"));
  out.push(mk({ id: "wegzug", name: "Wegzug ins Ausland", gruppe: 2, dez: 1, suffix: "", typ: "neutral", diffEinheit: "pro 1.000 Einwohner", einheit: "Wegzüge ins Ausland pro 1.000 Einwohner und Jahr, darunter die Gesamtzahl", rangText: "Platz 1 = meiste Wegzüge je 1.000 Einwohner",
    erklaerung: "Wie viele Menschen pro 1.000 Einwohner ins Ausland weggezogen sind (Hauptwohnsitz abgemeldet). Darunter steht die Gesamtzahl. Ohne Wertung. Für diesen Wert liegt nur ein Jahr vor, deshalb gibt es keinen Pfeil." }, wa.wegzug, wa, proTsd, (code) => num(wa.wegzug[code][0]) + " Wegzüge"));
  { const ur = raw.unternehmenReihe, i = { id: "unternehmenswachstum", name: "Unternehmenswachstum", gruppe: 0, dez: 1, suffix: " %", typ: "hoch", diffEinheit: "Prozent", relativ: true, wachstumProzent: true, zusEinheit: "Mitgliedschaften",
      einheit: "Veränderung der Zahl der Kammermitgliedschaften (Unternehmen) in den letzten fünf Jahren in %, darunter die Gesamtzahl", rangText: "Platz 1 = stärkstes Wachstum der Unternehmenszahl", minLaender: 9,
      erklaerung: "Um wie viel Prozent die Zahl der Unternehmen in fünf Jahren gewachsen oder gesunken ist, gemessen an den Mitgliedschaften in der Wirtschaftskammer (aktiv und ruhend). Darunter steht die aktuelle Gesamtzahl. Gewertet wird: stärkeres Wachstum gilt als besser, als Zeichen für eine lebendige Wirtschaft. Das ist eine vereinfachte Einordnung: Freie Berufe und Landwirtschaft fehlen, manche Unternehmen haben mehrere Mitgliedschaften, und das Wachstum kann auch aus vielen kleinen Gründungen kommen." };
    const r = auswerten(i, ur.werte); r.dataset = "Handdaten"; r.quelle = ur.quelle; r.quelleUrl = ur.url; out.push(r); }
  const sp = raw.spital;
  out.push(mk({ id: "spitalsaufenthalte", name: "Spitalsaufenthalte", gruppe: 4, dez: 0, suffix: "", typ: "neutral", diffEinheit: "pro 1.000 Einwohner", einheit: "Stationäre Spitalsaufenthalte pro 1.000 Einwohner und Jahr, darunter die Gesamtzahl", rangText: "Platz 1 = meiste Aufenthalte pro Einwohner",
    erklaerung: "Wie viele stationäre Aufenthalte in Spitälern es pro 1.000 Einwohner gab (Aufnahmen, Entlassungen und Verstorbene gemittelt, alle Krankenanstalten). Darunter steht die Gesamtzahl. Ohne Wertung: Mehr Aufenthalte können für einen schlechteren Gesundheitszustand stehen, aber auch für ein dichteres Angebot oder mehr Patienten aus anderen Bundesländern, denn gezählt wird nach dem Standort des Spitals, nicht nach dem Wohnort. Pfeil = Veränderung zum Vorjahr." }, sp.werte, sp, (c, y, n) => n / pop[y][c] * 1e3,
    (code, y) => num(sp.werte[code][y === sp.jahr ? 0 : 1]) + " Aufenthalte"));
  // Aus mehreren Eurostat-Abfragen berechnete Kennzahlen (Nächtigungen je Einwohner, Teilzeitquote, Beschäftigungslücke)
  if (!ctx.TEST) {
    const holen = async (ds, filter) => { const r = await fetch(`${ctx.BASE}${ds}?format=JSON&lang=EN&${filter}&sinceTimePeriod=2023&${LAENDER.map(l => "geo=" + l.code).join("&")}`); if (!r.ok) throw new Error(`${ds}: HTTP ${r.status}`); return ctx.parse(await r.json()); };
    const paar = (f) => { const w = {}; LAENDER.forEach(l => { const a = f(l.code, "2025"), v = f(l.code, "2024"); if (a != null && !Number.isNaN(a)) w[l.code] = [a, v != null && !Number.isNaN(v) ? v : null]; }); return w; };
    const q = (name, url) => ({ quelle: name, url, jahr: "2025", vorjahr: "2024" });
    try {
      const n = await holen("tour_occ_nin2", "c_resid=TOTAL&nace_r2=I551-I553&unit=NR");
      const w = paar((c, y) => n[c]?.[y] != null ? n[c][y] / pop[y][c] : null);
      if (Object.keys(w).length >= 9) out.push(mk({ id: "naechtigungen", name: "Nächtigungen je Einwohner", gruppe: 0, dez: 1, suffix: "", typ: "neutral", diffEinheit: "Nächtigungen je Einwohner", einheit: "Nächtigungen in Beherbergungsbetrieben je Einwohner und Jahr", rangText: "Platz 1 = meiste Nächtigungen je Einwohner",
        erklaerung: "Wie viele Übernachtungen von Gästen es im Jahr je Einwohner gibt. Ein Maß für die Bedeutung des Tourismus. Ohne Wertung: Viel Tourismus bringt Einkommen, kann aber auch Verkehr und hohe Wohnkosten bedeuten. Pfeil = Veränderung zum Vorjahr." }, w, q("Eurostat (tour_occ_nin2), Nächtigungen durch Einwohner (demo_r_d2jan)", "https://ec.europa.eu/eurostat/databrowser/view/tour_occ_nin2/default/table"), id));
    } catch (e) { console.error("   (Nächtigungen: " + e.message + ")"); }
    try {
      const t = await holen("lfst_r_lfe2eftpt", "sex=T&age=Y20-64&wstatus=EMP&unit=THS_PER&worktime=TOTAL"), p = await holen("lfst_r_lfe2eftpt", "sex=T&age=Y20-64&wstatus=EMP&unit=THS_PER&worktime=PT");
      const w = paar((c, y) => t[c]?.[y] > 0 && p[c]?.[y] != null ? p[c][y] / t[c][y] * 100 : null);
      if (Object.keys(w).length >= 9) out.push(mk({ id: "teilzeit", name: "Teilzeitquote", gruppe: 0, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Teilzeitbeschäftigte in % der Erwerbstätigen (20 bis 64 Jahre)", rangText: "Platz 1 = höchste Teilzeitquote",
        erklaerung: "Wie viele Erwerbstätige zwischen 20 und 64 Jahren in Teilzeit arbeiten. Ohne Wertung: Teilzeit kann ein Wunsch sein (Familie, Gesundheit) oder aus Mangel an Vollzeitstellen oder Kinderbetreuung entstehen. Pfeil = Veränderung zum Vorjahr, die Stichprobe pro Bundesland ist klein." }, w, q("Eurostat (lfst_r_lfe2eftpt), Arbeitskräfteerhebung", "https://ec.europa.eu/eurostat/databrowser/view/lfst_r_lfe2eftpt/default/table"), id));
    } catch (e) { console.error("   (Teilzeit: " + e.message + ")"); }
    try {
      const m = await holen("lfst_r_lfe2emprt", "sex=M&age=Y20-64&unit=PC"), f = await holen("lfst_r_lfe2emprt", "sex=F&age=Y20-64&unit=PC");
      const w = paar((c, y) => m[c]?.[y] != null && f[c]?.[y] != null ? m[c][y] - f[c][y] : null);
      if (Object.keys(w).length >= 9) out.push(mk({ id: "beschaeftigungsluecke", name: "Beschäftigungslücke Frauen und Männer", gruppe: 0, dez: 1, suffix: "", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Beschäftigungsquote der Männer minus die der Frauen (20 bis 64 Jahre), in Prozentpunkten", rangText: "Platz 1 = kleinste Lücke",
        erklaerung: "Um wie viele Prozentpunkte die Beschäftigungsquote der Männer (20 bis 64 Jahre) über der der Frauen liegt. Ohne Wertung. Hinter der Lücke stehen viele Gründe, zum Beispiel Kinderbetreuung, Teilzeit und persönliche Entscheidungen. Pfeil = Veränderung zum Vorjahr." }, w, q("Eurostat (lfst_r_lfe2emprt), Arbeitskräfteerhebung", "https://ec.europa.eu/eurostat/databrowser/view/lfst_r_lfe2emprt/default/table"), id));
    } catch (e) { console.error("   (Beschäftigungslücke: " + e.message + ")"); }
    try { // Investitionsquote: Bruttoanlageinvestitionen in % der Wirtschaftsleistung (zwei Eurostat-Tabellen, neuestes Jahr mit Daten für alle neun Länder)
      const hol = async (ds, filter) => { const r = await fetch(`${ctx.BASE}${ds}?format=JSON&lang=EN&${filter}&sinceTimePeriod=2020&${LAENDER.map(l => "geo=" + l.code).join("&")}`); if (!r.ok) throw new Error(`${ds} (${filter}): HTTP ${r.status} ${(await r.text()).slice(0, 300)}`); return ctx.parse(await r.json()); };
      const probier = async (fl) => { const fehl = []; for (const f of fl) { try { return await hol("nama_10r_2gfcf", f); } catch (e) { fehl.push(e.message); } } console.error("   (Investitionen nicht abrufbar: " + fehl.join(" | ") + ")"); return null; };
      const inv = await probier(["nace_r2=TOTAL&sector=S1&currency=EUR", "nace_r2=TOTAL&sector=S1&currency=MIO_EUR"]);
      const bp = await hol("nama_10r_2gdp", "unit=MIO_EUR");
      const gut = (d, y) => LAENDER.every(l => d[l.code]?.[y] != null && bp[l.code]?.[y] > 0);
      const quote = (d, c, y) => d[c]?.[y] != null && bp[c]?.[y] > 0 ? d[c][y] / bp[c][y] * 100 : null;
      const baue = (d, kid, name, einheit, rangText, erklaerung) => {
        const ya = ["2025", "2024", "2023", "2022", "2021"].find(y => gut(d, y)); if (!ya) { console.error("   (" + name + ": keine Jahre mit Daten für alle Länder)"); return; }
        const yv = String(+ya - 1), w = {}; LAENDER.forEach(l => { w[l.code] = [quote(d, l.code, ya), quote(d, l.code, yv)]; });
        console.error("   " + name + " " + ya + ": " + LAENDER.map(l => l.code + " " + w[l.code][0].toFixed(1)).join(", "));
        out.push(mk({ id: kid, name, gruppe: 0, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit, rangText, erklaerung }, w, { quelle: "Eurostat (nama_10r_2gfcf durch nama_10r_2gdp), Regionale Gesamtrechnungen", url: "https://ec.europa.eu/eurostat/databrowser/view/nama_10r_2gfcf/default/table", jahr: ya, vorjahr: yv }, (c, y, n) => n));
      };
      if (inv) baue(inv, "investitionsquote", "Investitionsquote", "Bruttoanlageinvestitionen aller Sektoren in % der Wirtschaftsleistung (BRP)", "Platz 1 = höchste Investitionsquote",
        "Wie viel in einem Land im Jahr investiert wird (Maschinen, Anlagen, Gebäude, Bauten, Infrastruktur), im Verhältnis zur Wirtschaftsleistung. Enthalten sind Investitionen von Unternehmen, Staat und Haushalten (zum Beispiel Wohnbau). Ohne Wertung: In Wien ist die Wirtschaftsleistung wegen der Einpendler hoch, das drückt die Quote, und Großprojekte lassen die Quote einzelner Jahre stark schwanken. Pfeil = Veränderung zum Vorjahr.");
    } catch (e) { console.error("   (Investitionsquote: " + e.message + ")"); }
    try { // Wirtschaftsleistung je Erwerbstätigem (Arbeitsortkonzept, Pendlereffekt hebt sich auf): BRP in Mio. Euro durch Erwerbstätige in Tausend
      const hol2 = async (ds, filter) => { const r = await fetch(`${ctx.BASE}${ds}?format=JSON&lang=EN&${filter}&sinceTimePeriod=2020&${LAENDER.map(l => "geo=" + l.code).join("&")}`); if (!r.ok) throw new Error(`${ds} (${filter}): HTTP ${r.status} ${(await r.text()).slice(0, 300)}`); return ctx.parse(await r.json()); };
      const bp2 = await hol2("nama_10r_2gdp", "unit=MIO_EUR"), em = await hol2("nama_10r_3empers", "wstatus=EMP&nace_r2=TOTAL&unit=THS");
      const ok2 = y => LAENDER.every(l => bp2[l.code]?.[y] > 0 && em[l.code]?.[y] > 0);
      const ya = ["2025", "2024", "2023", "2022"].find(ok2);
      if (!ya) console.error("   (BIP je Erwerbstätigem: keine Jahre mit Daten für alle Länder)");
      else {
        const yv = String(+ya - 1), je = (c, y) => bp2[c]?.[y] > 0 && em[c]?.[y] > 0 ? bp2[c][y] / em[c][y] * 1000 : null, w = {};
        LAENDER.forEach(l => { w[l.code] = [je(l.code, ya), je(l.code, yv)]; });
        console.error("   BIP je Erwerbstätigem " + ya + ": " + LAENDER.map(l => l.code + " " + Math.round(w[l.code][0])).join(", "));
        out.push(mk({ id: "bipErwerbstaetige", gegenSchnitt: true, name: "Wirtschaftsleistung je Erwerbstätigem", gruppe: 0, dez: 0, suffix: " €", typ: "hoch", diffEinheit: "Euro", einheit: "Bruttoregionalprodukt in Euro je Erwerbstätigem und Jahr (Arbeitsortkonzept)", rangText: "Platz 1 = höchste Wirtschaftsleistung je Erwerbstätigem",
          erklaerung: "Wie viel Wirtschaftsleistung ein Erwerbstätiger im Land im Jahr erbringt (Produktivität), Bruttoregionalprodukt geteilt durch alle Erwerbstätigen am Arbeitsort. Beide Größen werden dort gezählt, wo gearbeitet wird, der Pendlereffekt hebt sich deshalb weitgehend auf, anders als bei der Wirtschaftsleistung pro Kopf. Gewertet wird: höher ist besser. Der Wert hängt stark von der Branchenstruktur ab (Industrie, Finanzwirtschaft und Energie erzielen mehr als Tourismus) und ist nominal, nicht um Preisunterschiede bereinigt. Pfeil und Farbe zeigen den Vergleich mit dem Schnitt, weil die Werte nominal überall steigen." },
          w, { quelle: "Eurostat (nama_10r_2gdp durch nama_10r_3empers), Regionale Gesamtrechnungen", url: "https://ec.europa.eu/eurostat/databrowser/view/nama_10r_3empers/default/table", jahr: ya, vorjahr: yv }, (c, y, n) => n));
      }
    } catch (e) { console.error("   (BIP je Erwerbstätigem: " + e.message + ")"); }
  }
  const kb = raw.kinderbetreuung;
  if (kb) out.push(mk({ id: "kinderbetreuung", name: "Kinderbetreuung unter 3 Jahren", gruppe: 2, dez: 1, suffix: " %", typ: "hoch", diffEinheit: "Prozentpunkte", einheit: "Anteil der 0- bis 2-Jährigen in Kindertagesheimen (Krippen, Kindergärten, Kleinkindgruppen), Schuljahr 2025/26", rangText: "Platz 1 = höchste Betreuungsquote",
    erklaerung: "Wie viele Kinder unter 3 Jahren in einem Kindertagesheim betreut werden (ohne Tageseltern). Gewertet wird: höher ist besser, weil dadurch mehr Eltern arbeiten können. Es sagt aber nichts darüber, ob alle Eltern einen Platz wollen. Pfeil = Veränderung zum Vorjahr (Schuljahr 2024/25)." }, kb.werte, kb, id));
  const komma = x => x.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const vf = raw.vif;
  if (vf) out.push(mk({ id: "vif", name: "Kindergarten mit Vollzeitjob vereinbar", gruppe: 2, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Anteil der betreuten 3- bis 5-Jährigen in Einrichtungen, die mit einem Vollzeitjob der Eltern vereinbar sind (VIF), Schuljahr 2025/26, darunter der Wert für unter 3-Jährige", rangText: "Platz 1 = höchster Anteil",
    erklaerung: "Wie viele der betreuten Kinder von 3 bis 5 Jahren einen Platz haben, dessen Öffnungszeiten zu einem Vollzeitjob der Eltern passen. Das heißt: mindestens 47 Wochen im Jahr und 45 Stunden pro Woche offen, an vier Tagen mindestens 9,5 Stunden, mit Mittagessen (Vereinbarkeitsindikator für Familie und Beruf, VIF). Ohne Wertung: Wie viel ganztägige Betreuung es geben soll, wird politisch unterschiedlich gesehen. Pfeil = Veränderung zum Schuljahr 2024/25." }, vf.werte, vf, id, (code, y) => "unter 3 Jahren: " + komma(vf.unter3[code][y === vf.jahr ? 0 : 1]) + " %"));
  const bv = raw.bodenverbrauch;
  if (bv) out.push(mk({ id: "bodenverbrauch", rangAufsteigend: true, name: "Verbauter Boden", gruppe: 1, dez: 0, suffix: " m²", typ: "neutral", diffEinheit: "m² je Einwohner", einheit: "Für Siedlung, Verkehr, Betriebe, Freizeit und Energie genutzte Fläche in m² je Einwohner (Flächeninanspruchnahme), darunter der Zuwachs seit 2022", rangText: "Platz 1 = wenigste Fläche je Einwohner",
    erklaerung: "Wie viel Boden je Einwohner für Gebäude, Straßen, Betriebe, Freizeit und Energie genutzt wird und damit der Landwirtschaft und Natur fehlt. Nur ein Teil davon ist wirklich versiegelt, Gärten zählen zum Beispiel mit. Darunter steht, wie stark die gesamte Fläche von 2022 bis 2025 gewachsen ist. Ohne Wertung: Der Wert hängt vor allem davon ab, wie dicht ein Land besiedelt ist. Es gibt keinen Pfeil, weil die neue Messmethode erst zwei Erhebungen kennt und ein Teil der Änderungen technisch bedingt ist." }, bv.werte, bv, id, (code) => "+" + komma(bv.zuwachs2022[code]) + " % seit 2022"));
  const bs = raw.budgetsaldo;
  if (bs) out.push(mk({ id: "budgetsaldo", name: "Budgetsaldo pro Einwohner", gruppe: 1, dez: 0, suffix: " €", typ: "neutral", diffEinheit: "Euro", einheit: "Einnahmen minus Ausgaben von Land und Gemeinden in Euro pro Einwohner und Jahr (ESVG 2010), darunter der gesamte Saldo", rangText: "Platz 1 = geringstes Defizit",
    erklaerung: "Um wie viel die Einnahmen von Land und Gemeinden zusammen über oder unter ihren Ausgaben liegen, je Einwohner. Minus heißt Defizit. Land und Gemeinden sind zusammengezählt, damit Wien vergleichbar ist, das beides zugleich ist. Darunter steht der gesamte Betrag. Pfeil = Veränderung zum Vorjahr. Die Werte für 2025 können noch leicht geändert werden." }, bs.werte, bs, (c, y, n) => n * 1e6 / pop[y][c], (code, y) => num(bs.werte[code][y === bs.jahr ? 0 : 1]) + " Mio. €"));
  const pf = raw.parteienfoerderung;
  if (pf) out.push(mk({ id: "parteienfoerderung", rangAufsteigend: true, name: "Parteienförderung pro Einwohner", gruppe: 1, dez: 1, suffix: " €", typ: "neutral", diffEinheit: "Euro", einheit: "Förderung des Landes für Parteien und Landtagsklubs in Euro pro Einwohner und Jahr, darunter die Gesamtsumme", rangText: "Platz 1 = niedrigste Förderung je Einwohner",
    erklaerung: "Wie viel Geld das Land je Einwohner an Parteien und Landtagsklubs zahlt, laut Anfragen der Nachrichtenagentur APA. Ohne Wertung: Die Förderung soll Parteien von Spenden unabhängiger machen, kostet aber Steuergeld. Die Länder grenzen sie unterschiedlich ab, Oberösterreich zählt zum Beispiel Zahlungen auf Gemeindeebene mit, Tirol nicht. Der Vergleich ist daher nur grob. Es gibt keinen Pfeil, weil das Vorjahr nicht für alle Länder vorliegt." }, pf.werte, pf, (c, y, n) => n * 1e6 / pop[y][c], (code) => komma(pf.werte[code][0]) + " Mio. €"));
  const sh = raw.sozialhilfe;
  if (sh) out.push(mk({ id: "sozialhilfe", name: "Mindestsicherung und Sozialhilfe", gruppe: 2, dez: 1, suffix: " %", typ: "niedrig", diffEinheit: "Prozentpunkte", einheit: "Personen, die im Jahr Mindestsicherung oder Sozialhilfe bezogen haben, in % der Einwohner, darunter die Personenzahl", rangText: "Platz 1 = niedrigster Anteil",
    erklaerung: "Wie viele Einwohner im Jahr Mindestsicherung oder Sozialhilfe bezogen haben (Personen laut Statistik Austria, über die Wirtschaftskammer). Darunter steht die Personenzahl. Gewertet wird: ein niedrigerer Anteil gilt als besser. Begründung: Wer weniger Menschen auf die letzte Auffangleistung angewiesen sieht, hat meist weniger Armut und mehr Erwerbseinkommen im Land. Die Wertung ist aber nur eine Annäherung: Ein niedriger Wert kann auch an strengeren Regeln oder höheren Hürden liegen, ein hoher an großzügigeren, und Zuwanderung und Städte treiben den Anteil unabhängig von der Landespolitik. Die Länder regeln die Leistung selbst, im Rahmen des Sozialhilfe-Grundsatzgesetzes des Bundes. In Wien bekommen zudem viele Personen ergänzende Leistungen, die anderswo anders organisiert sind, und seit März 2024 wurden Personen mit reiner Wohnbeihilfe herausgenommen. Der Vergleich ist daher nur grob. Pfeil = Veränderung zum Vorjahr." }, sh.werte, sh, (c, y, n) => n / pop[y][c] * 100, (code, y) => num(sh.werte[code][y === sh.jahr ? 0 : 1]) + " Personen"));
  const rb = raw.raub;
  if (rb) out.push(mk({ id: "raub", name: "Raub", gruppe: 5, dez: 1, suffix: "", typ: "niedrig", diffEinheit: "Anzeigen je 100.000 Einwohner", einheit: "Angezeigte Raubdelikte (§§ 142 und 143 StGB) je 100.000 Einwohner und Jahr, darunter die Zahl der Anzeigen", rangText: "Platz 1 = wenigste Raubdelikte je Einwohner",
    erklaerung: "Wie viele Raubdelikte (Raub und schwerer Raub) je 100.000 Einwohner angezeigt wurden, laut Kriminalstatistik des Bundeskriminalamts. Darunter steht die Zahl der Anzeigen. Gewertet wird: weniger gilt als besser. Es zählen nur angezeigte Taten, und in Großstädten fällt die Zahl höher aus. Bei kleinen Zahlen schwankt der Wert von Jahr zu Jahr stark. Pfeil = Veränderung zum Vorjahr." }, rb.werte, rb, (c, y, n) => n / pop[y][c] * 100000, (code, y) => num(rb.werte[code][y === rb.jahr ? 0 : 1]) + " Anzeigen"));
  const sn = raw.stromnetz;
  if (sn) out.push(mk({ id: "stromnetz", name: "Stromnetzkosten", gruppe: 1, dez: 0, suffix: " €", typ: "neutral", diffEinheit: "Euro", einheit: "Netznutzungsentgelt für einen Haushalt mit 3.500 kWh im Jahr (Pauschale plus Arbeitspreis, netto), in Euro pro Jahr", rangText: "Platz 1 = niedrigste Kosten",
    erklaerung: "Was das Stromnetz einen Haushalt mit 3.500 kWh im Jahr kostet: Pauschale (54 Euro) plus Arbeitspreis der E-Control für das jeweilige Netzgebiet, netto und ohne Messentgelt, Netzverluste, Steuern und Abgaben. Ohne Wertung: Die E-Control legt die Entgelte fest, sie hängen an Netzlänge, Gelände und Investitionen, nicht an der Landespolitik. Die Netzkosten stecken außerdem schon im „Strompreis Landesversorger“, der gewertet wird, sie würden sonst doppelt zählen. Es gilt das Netzgebiet des Landes, Graz, Linz, Innsbruck und Klagenfurt haben eigene Netzgebiete und sind hier nicht enthalten. Der Strompreis selbst (Energie) kommt zusätzlich vom Anbieter, siehe „Strompreis Landesversorger“. Stand 2026, ab 2027 gelten neue Entgelte." }, sn.werte, sn, (c, y, n) => n, (code) => num(sn.arbeitspreis[code]) + " ct/kWh Arbeitspreis"));
  const spr = raw.strompreis;
  if (spr) out.push(mk({ id: "strompreis", name: "Strompreis Landesversorger", gruppe: 1, dez: 0, suffix: " €", typ: "niedrig", diffEinheit: "Euro", einheit: "Jahreskosten für Strom beim lokalen Anbieter, Haushalt mit 3.500 kWh, inklusive Netz, Steuern und Abgaben, in Euro pro Jahr", rangText: "Platz 1 = niedrigste Kosten",
    erklaerung: "Was ein Haushalt mit 3.500 kWh im Jahr beim Versorger im Netzgebiet des Landes zahlt (E-Control Strompreismonitor, Oktober 2026, inklusive Netz, Steuern und Abgaben). Darunter steht der Anbieter. Gewertet wird: niedrigere Kosten gelten als besser. Die Preise setzen allerdings die Unternehmen fest, auch wenn die meisten ganz oder großteils den Ländern oder Landeshauptstädten gehören. Darin sind die Netzkosten bereits enthalten. Wer den Anbieter wechselt, zahlt oft deutlich weniger, daher zeigt der Wert den Preis beim Landesversorger, nicht den günstigsten im Land. Der Preis kann sich im Lauf des Jahres ändern." }, spr.werte, spr, (c, y, n) => n, (code) => spr.anbieter[code]));
  const bb = raw.baubewilligungen;
  if (bb) {
    const bz = (w) => (code, y) => num(w[code][0]) + " Wohnungen";
    out.push(mk({ id: "baubewilligungen", name: "Baubewilligungen Wohnungen", gruppe: 1, dez: 1, suffix: "", typ: "neutral", diffEinheit: "je 1.000 Einwohner", einheit: "Bewilligte Wohnungen (inklusive An-, Auf- und Umbauten) je 1.000 Einwohner, darunter die Zahl der Wohnungen", rangText: "Platz 1 = meiste bewilligte Wohnungen je Einwohner",
      erklaerung: "Für wie viele Wohnungen im Jahr 2025 eine Baubewilligung erteilt wurde, je 1.000 Einwohner (Statistik Austria, vorläufige Zahlen). Enthalten sind Wohnungen in neuen Gebäuden und durch An-, Auf- und Umbauten. Darunter steht die Zahl der Wohnungen. Ohne Wertung, wie bei Österreich. Eine Bewilligung ist noch keine fertige Wohnung. Es gibt keinen Pfeil, weil das Vorjahr in anderer Abgrenzung veröffentlicht wurde." }, bb.werte, bb, (c, y, n) => n / pop[y][c] * 1000, bz(bb.werte)));
    out.push(mk({ id: "baubewilligungenNeubau", name: "Baubewilligungen Neubau", gruppe: 1, dez: 1, suffix: "", typ: "neutral", diffEinheit: "je 1.000 Einwohner", einheit: "Bewilligte Wohnungen in neuen Gebäuden je 1.000 Einwohner, darunter die Zahl der Wohnungen", rangText: "Platz 1 = meiste bewilligte Neubauwohnungen je Einwohner",
      erklaerung: "Für wie viele Wohnungen in neuen Gebäuden (Ein- und Zweifamilienhäuser, Wohnbauten mit drei oder mehr Wohnungen, andere neue Gebäude) 2025 eine Baubewilligung erteilt wurde, je 1.000 Einwohner (Statistik Austria, vorläufige Zahlen). Darunter steht die Zahl der Wohnungen. Ohne Wertung, wie bei Österreich. Es gibt keinen Pfeil, weil das Vorjahr in anderer Abgrenzung veröffentlicht wurde." }, bb.neubau, bb, (c, y, n) => n / pop[y][c] * 1000, bz(bb.neubau)));
  }
  const mw = raw.mietwohnungen;
  if (mw) {
    const mz = (code) => "von " + num(mw.hauptmiet1000[code] * 1000) + " Hauptmietwohnungen";
    out.push(mk({ id: "gemeindewohnungen", name: "Gemeindewohnungen", gruppe: 1, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", minLaender: 8, einheit: "Anteil der Gemeindewohnungen an allen Hauptmietwohnungen, darunter die Zahl der Hauptmietwohnungen", rangText: "Platz 1 = höchster Anteil",
      erklaerung: "Wie viel Prozent der Hauptmietwohnungen Gemeindewohnungen sind, also Wohnungen in Miethäusern, die einer Gemeinde gehören (Mikrozensus Wohnen 2025, Statistik Austria). Darunter steht die Zahl der Hauptmietwohnungen insgesamt. Ohne Wertung: Ein hoher Anteil ist eine Wohnpolitik, die nicht jeder gleich beurteilt. Im Burgenland ist der Wert statistisch nicht mehr interpretierbar und fehlt, es werden daher acht Länder gereiht. Es gibt keinen Pfeil, weil nur ein Jahr vorliegt." }, mw.gemeinde, mw, (c, y, n) => n, mz));
    out.push(mk({ id: "genossenschaftswohnungen", name: "Genossenschaftswohnungen", gruppe: 1, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Anteil der Genossenschaftswohnungen (gemeinnützige Bauvereinigungen) an allen Hauptmietwohnungen, darunter die Zahl der Hauptmietwohnungen", rangText: "Platz 1 = höchster Anteil",
      erklaerung: "Wie viel Prozent der Hauptmietwohnungen Genossenschaftswohnungen sind, also von Genossenschaften oder gemeinnützigen Bauvereinigungen vermietet werden (Mikrozensus Wohnen 2025, Statistik Austria). Darunter steht die Zahl der Hauptmietwohnungen insgesamt. Ohne Wertung: Ein hoher Anteil ist eine Wohnpolitik, die nicht jeder gleich beurteilt. Es gibt keinen Pfeil, weil nur ein Jahr vorliegt." }, mw.genossenschaft, mw, (c, y, n) => n, mz));
  }
  const oj = raw.oeffiJahreskarte;
  if (oj) out.push(mk({ id: "oeffiJahreskarte", name: "Öffi-Jahreskarte des Landes", gruppe: 1, dez: 0, suffix: " €", typ: "neutral", diffEinheit: "Euro", einheit: "Preis der Jahreskarte für alle öffentlichen Verkehrsmittel im Land (Vollpreis, Einmalzahlung), in Euro", rangText: "Platz 1 = niedrigster Preis",
    erklaerung: "Was die Jahreskarte kostet, mit der man alle Öffis im jeweiligen Land nutzen kann (Vollpreis, ohne Ermäßigungen). Darunter steht das Ticket. Für Wien gilt die Jahreskarte der Wiener Linien, für Niederösterreich und das Burgenland das gemeinsame VOR KlimaTicket Region. Ohne Wertung: Die Netze sind unterschiedlich groß, ein dichtes Stadtnetz und ein Landesnetz mit langen Strecken sind nicht dasselbe. Die Länder finanzieren die Verkehrsverbünde mit und legen die Tarife mit fest, der Preis sagt aber nichts über das Angebot. Rabatte einzelner Städte (zum Beispiel Graz) sind nicht eingerechnet. Stand Dezember 2026, ab 2027 steigen unter anderem Wien (483,10 Euro), das VOR KlimaTicket Region (570 Euro) und Oberösterreich (717 Euro)." }, oj.werte, oj, (c, y, n) => n, (code) => oj.ticket[code]));
  const oh = raw.oeffiHaushalte;
  if (oh) out.push(mk({ id: "oeffiHaushalte", name: "Haushalte mit Öffi-Jahreskarte", gruppe: 1, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Anteil der Haushalte, in denen mindestens eine Person eine Jahreskarte für den öffentlichen Verkehr besitzt", rangText: "Platz 1 = höchster Anteil",
    erklaerung: "Wie viel Prozent der Haushalte mindestens eine Öffi-Jahreskarte haben (zum Beispiel ein Klimaticket oder eine Jahreskarte der Verkehrsverbünde). Die Zahlen stammen aus einer Auswertung des VCÖ vom März 2026 auf Basis von Daten der Statistik Austria, das Erhebungsjahr nennt der VCÖ nicht. Deshalb steht als Stand das Jahr der Veröffentlichung. Ohne Wertung: Der Anteil hängt vor allem davon ab, wie dicht das Angebot ist, ob es in Stadt oder Land geht und wie viele Haushalte ein Auto brauchen." }, oh.werte, oh, (c, y, n) => n));
  const vs = raw.vermeidbareSterblichkeit;
  if (vs) {
    const vq = { quelle: vs.quelle, url: vs.url, jahr: vs.jahr, vorjahr: vs.vorjahr };
    const vz = (k) => () => "Österreich: " + num(vs.oesterreich[k][0]);
    out.push(mk({ id: "sterblichkeitBehandelbar", name: "Behandelbare Sterblichkeit", gruppe: 4, dez: 1, suffix: "", typ: "niedrig", diffEinheit: "je 100.000 Einwohner", einheit: "Vorzeitige Todesfälle (unter 75 Jahren) durch behandelbare Krankheiten je 100.000 Einwohner, altersstandardisiert", rangText: "Platz 1 = niedrigste Sterblichkeit",
      erklaerung: "Wie viele Menschen unter 75 Jahren an Krankheiten sterben, die bei rechtzeitiger und guter medizinischer Behandlung nicht tödlich enden müssten (Definition von OECD und Eurostat), je 100.000 Einwohner, altersstandardisiert, damit unterschiedliche Altersstrukturen der Länder die Reihung nicht verzerren. Niedriger gilt als besser. Das Wetter, der Lebensstil und die soziale Lage der Bevölkerung wirken mit, die Versorgung ist nur ein Teil der Erklärung. Pfeil = Veränderung zum Vorjahr; einzelne Jahre schwanken stark, vor allem in kleinen Ländern." }, vs.behandelbar, vq, (c, y, n) => n));
    out.push(mk({ id: "sterblichkeitPraeventabel", name: "Vorbeugbare Sterblichkeit", gruppe: 4, dez: 1, suffix: "", typ: "niedrig", diffEinheit: "je 100.000 Einwohner", einheit: "Vorzeitige Todesfälle (unter 75 Jahren) durch vorbeugbare Ursachen je 100.000 Einwohner, altersstandardisiert", rangText: "Platz 1 = niedrigste Sterblichkeit",
      erklaerung: "Wie viele Menschen unter 75 Jahren an Ursachen sterben, die sich durch Vorbeugung (Gesundheitsförderung, Rauch- und Alkoholprävention, Verkehrssicherheit, Umwelt) weitgehend vermeiden ließen (Definition von OECD und Eurostat), je 100.000 Einwohner, altersstandardisiert. Niedriger gilt als besser. Stark von Lebensstil, Bildung und Einkommen der Bevölkerung geprägt, die Länder können nur einen Teil beeinflussen. Pfeil = Veränderung zum Vorjahr; einzelne Jahre schwanken, vor allem in kleinen Ländern." }, vs.praeventabel, vq, (c, y, n) => n));
  }
  const tg = raw.thg;
  if (tg) {
    out.push(mk({ id: "treibhausgase", name: "Treibhausgase je Einwohner", gruppe: 2, dez: 1, suffix: " t", typ: "neutral", diffEinheit: "Tonnen je Einwohner", einheit: "Treibhausgas-Emissionen (inklusive Emissionshandel) in Tonnen CO2-Äquivalent je Einwohner und Jahr", rangText: "Platz 1 = höchster Ausstoß je Einwohner",
      erklaerung: "Wie viele Tonnen Treibhausgase im Bundesland je Einwohner ausgestoßen werden (nach dem Ort der Emission, einschließlich der Industrie im Emissionshandel). Ohne Wertung: Der Wert hängt stark von der Industrie ab (Stahl, Chemie, Zement), deshalb liegt Oberösterreich weit vorn, auch wenn viele Produkte in andere Länder gehen. Pfeil = Veränderung zum Vorjahr." }, tg.werte, tg, (c, y, n) => n * 1000 / pop[y][c]));
    out.push(mk({ id: "treibhausgaseRueckgang", name: "Rückgang der Treibhausgase seit 2005", gruppe: 2, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Veränderung der Treibhausgas-Emissionen von 2005 bis 2024 in %, als Rückgang", rangText: "Platz 1 = stärkster Rückgang seit 2005",
      erklaerung: "Um wie viel Prozent die Treibhausgas-Emissionen im Bundesland seit 2005 gesunken sind. Ohne Wertung: Der Rückgang hängt stark davon ab, wo große Anlagen stehen und ob sie geschlossen oder umgestellt wurden, und lässt sich dem Land kaum zuordnen. Wer 2005 viel ausgestoßen hat, kann außerdem leichter viel einsparen. Für diesen Wert liegt nur ein Vergleich vor, deshalb gibt es keinen Pfeil." }, tg.rueckgang2005, tg, id));
  }
  const en = raw.erneuerbar;
  if (en) {
    const anteil = {}; LAENDER.forEach(l => { if (en.erneuerbarTJ[l.code] != null && en.gesamtTJ[l.code]) anteil[l.code] = [en.erneuerbarTJ[l.code] / en.gesamtTJ[l.code] * 100, null]; });
    out.push(mk({ id: "erneuerbare", name: "Erneuerbare Energie", gruppe: 2, dez: 1, suffix: " %", typ: "neutral", diffEinheit: "Prozentpunkte", einheit: "Direkt eingesetzte erneuerbare Energie (zum Beispiel Holz, Pellets, Solarwärme, Umgebungswärme) in % des energetischen Endverbrauchs, darunter die Menge", rangText: "Platz 1 = höchster Anteil",
      erklaerung: "Wie viel Prozent des Energieverbrauchs der Endverbraucher direkt aus erneuerbaren Quellen stammt, zum Beispiel Holz, Pellets, Solar- und Umgebungswärme. Darunter steht die Menge in Terajoule. Wichtig: Strom und Fernwärme zählen in dieser Statistik nicht als erneuerbar, auch wenn sie zum Teil aus Wasserkraft, Wind, Sonne oder Biomasse stammen. Deshalb liegt der Wert niedriger als der EU-Anteil erneuerbarer Energie für Österreich, und Länder mit viel Strom und Fernwärme, vor allem Wien, schneiden schlechter ab, als es ihrem tatsächlichen Anteil entspricht. Ohne Wertung. Für diesen Wert liegt nur ein Jahr vor, deshalb gibt es keinen Pfeil." }, anteil, en, id,
      (code) => num(en.erneuerbarTJ[code]) + " TJ"));
  }
  const sl = raw.schulleistung;
  if (sl) {
    const ez = "Der Mittelwert der Schülerinnen und Schüler der 4. Schulstufe im Bundesland, Österreich = 500 Punkte. Es sind drei Erhebungsjahre (2023 bis 2025) zusammengefasst, deshalb gibt es keinen Pfeil. Unterschiede von weniger als etwa 13 Punkten gelten laut IQS nicht als praktisch bedeutsam, die Mitte der Länder liegt also gleichauf. Gewertet wird: höher ist besser. Wie weit das Land selbst dafür sorgt, ist nur teilweise klar: Pflichtschulen sind Landessache, Lehrpläne und Gesetze kommen vom Bund, und die soziale Zusammensetzung der Schüler spielt stark mit.";
    out.push(mk({ id: "schulMathe", name: "Mathematik, 4. Schulstufe", gruppe: 3, dez: 0, suffix: " Punkte", typ: "hoch", diffEinheit: "Punkte", einheit: "Mittelwert der Kompetenzmessung iKMPLUS in Mathematik, 4. Schulstufe, Österreich = 500", rangText: "Platz 1 = höchster Mittelwert", erklaerung: ez }, sl.mathe, sl, id));
    out.push(mk({ id: "schulLesen", name: "Lesen, 4. Schulstufe", gruppe: 3, dez: 0, suffix: " Punkte", typ: "hoch", diffEinheit: "Punkte", einheit: "Mittelwert der Kompetenzmessung iKMPLUS in Deutsch (Lesen), 4. Schulstufe, Österreich = 500", rangText: "Platz 1 = höchster Mittelwert", erklaerung: ez }, sl.lesen, sl, id));
  }
  return out;
}

async function staedteDazu(r, { TEST, BASE, parse }) {
  const kand = STADT_DATEN[r.id]; if (!kand) return;
  let d = null, fehler = null;
  for (const k of kand) {
    try {
      if (TEST) { d = Object.fromEntries(STAEDTE.map((c, i) => [c.code, { [r.periode]: ((r.id === "bevoelkerung" || r.id === "bevoelkerung1") ? 200000 : 30000) + i * 40000, [r.vorPeriode]: ((r.id === "bevoelkerung" || r.id === "bevoelkerung1") ? 190000 : 28000) + i * 40000 }])); break; }
      const res = await fetch(`${BASE}${k.dataset}?format=JSON&lang=EN&${k.filter}&${STAEDTE.map(c => "geo=" + c.code).join("&")}&sinceTimePeriod=${SEIT}`);
      if (!res.ok) throw new Error("HTTP " + res.status + " " + (await res.text()).slice(0, 200));
      d = parse(await res.json()); break;
    } catch (e) { fehler = e; }
  }
  if (!d) { console.error(`   (Städte ${r.name}: ${fehler && fehler.message})`); return; }
  const auf = r.typ === "niedrig", dez = r.dez, out = [];
  // Städte-Daten liegen teils später vor als die Länder-Daten: dann das jüngste Jahr nehmen, für das alle Städte Werte haben
  let per = r.periode, vorP = r.vorPeriode;
  if (!STAEDTE.every(c => d[c.code]?.[per] != null)) {
    const jahre = [...new Set(STAEDTE.flatMap(c => Object.keys(d[c.code] || {})))].sort().filter(y => STAEDTE.every(c => d[c.code]?.[y] != null));
    per = jahre.pop(); vorP = null;
    for (let k = 5; k >= 3 && !vorP; k--) if (STAEDTE.every(c => d[c.code]?.[String(+per - k)] != null)) vorP = String(+per - k);
    if (!per) return;
  }
  for (const c of STAEDTE) {
    const w0 = d[c.code]?.[per], wv = vorP ? d[c.code]?.[vorP] : null;
    if (w0 == null) continue;
    let wert = w0, zus = null, diff = null, richtung = null, urteil = null;
    if (r.id === "bevoelkerung" || r.id === "bevoelkerung1") { if (wv == null) continue; wert = runden((w0 - wv) / Math.abs(wv) * 100, 1); zus = w0.toLocaleString("de-DE") + " Einwohner"; }
    else if (wv != null) {
      diff = runden(w0 - wv, dez + 2);
      richtung = r.relativ ? ((w0 - wv) / wv * 100 > 3 ? "steigend" : (w0 - wv) / wv * 100 < -3 ? "sinkend" : "stabil") : (diff > r.schwelle ? "steigend" : diff < -r.schwelle ? "sinkend" : "stabil");
      if (r.typ !== "neutral") urteil = richtung === "stabil" ? "unverändert" : ((richtung === "steigend") === (r.typ === "hoch") ? "besser" : "schlechter");
    }
    const rang = 1 + r.laender.filter(l => (auf ? l.wert < wert : l.wert > wert)).length;
    out.push({ code: c.code, name: c.name, hinweis: c.hinweis, wert, wertVor: wv ?? null, diff, richtung, urteil, rangEinordnung: rang, zus, periode: per });
  }
  if (out.length) r.staedte = out;
}
let TESTMODE = false;
async function berechneBundeslaender({ TEST, BASE, parse }) {
  TESTMODE = TEST;
  const ergebnis = [], geoQuery = ["AT", ...LAENDER.map(l => l.code)].map(c => "geo=" + c).join("&");
  for (const ind of IND) {
    const kandidaten = [{ dataset: ind.dataset, filter: ind.filter }, ...(ind.alternativen || [])];
    let r = null, fehler = null;
    for (const k of kandidaten) {
      try {
        let js;
        if (TEST) js = mockDaten(ind);
        else {
          const res = await fetch(`${BASE}${k.dataset}?format=JSON&lang=EN&${k.filter}&${geoQuery}&sinceTimePeriod=${SEIT}`);
          if (!res.ok) { const txt = (await res.text()).slice(0, 250); throw new Error("Eurostat: HTTP " + res.status + " " + txt); }
          js = await res.json();
        }
        r = auswerten(ind, parse(js)); r.dataset = k.dataset; break;
      } catch (e) { fehler = e; if (kandidaten.length > 1) console.error(`   (Bundesländer ${k.dataset} mit ${k.filter}: ${e.message})`); }
    }
    if (r) { ergebnis.push(r); console.log(`OK  Bundesland ${r.name}: ${r.periode}, ${r.anzahl} Länder, Platz 1 ${r.laender[0].name}`);
      try { await staedteDazu(r, { TEST, BASE, parse }); if (r.staedte) console.log(`   Städte: ${r.staedte.map(x => x.name + " " + x.wert).join(", ")}`); } catch (e) { console.error("   Städte-Fehler: " + e.message); } }
    else {
      console.error(`FEHLER Bundesland ${ind.name}: ${fehler && fehler.message}`);
      if (!TEST) try { // Fehlersuche: welche Dimensionen hat der Datensatz?
        const res = await fetch(`${BASE}${ind.dataset}?format=JSON&lang=EN&geo=AT11&sinceTimePeriod=2022`), js = await res.json();
        js.id.forEach(d => { const cat = js.dimension[d].category, lb = cat.label || {}; console.error(`   ${d}: ` + Object.keys(cat.index).slice(0, 40).map(c => c + (lb[c] ? " (" + lb[c].slice(0, 30) + ")" : "")).join("; ")); });
      } catch (e) { console.error("   Fehlersuche nicht möglich: " + e.message); }
    }
  }
  try { for (const r of await handIndikatoren({ TEST, BASE, parse })) { ergebnis.push(r); console.log(`OK  Bundesland ${r.name}: ${r.periode}, ${r.anzahl} Länder, Platz 1 ${r.laender[0].name}`); } }
  catch (e) { console.error("FEHLER Bundesland Handdaten: " + e.message); }
  for (const v of ["gemeinden", "land"]) try { const r = await schuldenProKopf({ TEST, BASE, parse }, v); ergebnis.push(r); console.log(`OK  Bundesland ${r.name}: ${r.periode}, ${r.anzahl} Länder, Platz 1 ${r.laender[0].name}`); }
  catch (e) { console.error("FEHLER Bundesland Schulden " + v + ": " + e.message); }
  ergebnis.forEach(i => { const z = ZUST_LAND[i.id]; i.zustaendig = z ? z[0] : "teils"; i.zustaendigText = z ? z[1] : ""; if (!z) console.log(`   KEINE Zuständigkeit gesetzt (teils): ${i.id}`); });
  ergebnis.forEach(i => { i.ausgeblendet = +String(i.periode).slice(0, 4) < MIN_JAHR; if (i.ausgeblendet) console.log(`   AUSGEBLENDET Bundesland: ${i.name} (jüngste Daten: ${i.periode})`); });
  // Gesamtbild: durchschnittlicher Platz über alle gewerteten Kennzahlen, und wie viele Kennzahlen sich verbessert/verschlechtert haben
  // Ähnliche Kennzahlen zählen in der Wertung zusammen als eine (Mittel der Plätze), wie auf der Startseite
  const ZUSAMMEN = [
    { name: "Kriminalität", ids: ["straftaten", "raub"] },
    { name: "Lebenserwartung", ids: ["lebenserwartung", "lebenserwartung65"] },
    { name: "Beschäftigungsquote", ids: ["beschaeftigung", "beschaeftigung5564", "frauenbeschaeftigung"] },
    { name: "Einkommen und Produktivität", ids: ["einkommen", "bipErwerbstaetige"] },
    { name: "Schulden", ids: ["schulden", "schuldenLand"] },
    { name: "Kinderbetreuung", ids: ["kinderbetreuung", "vif"] },
    { name: "Insolvenzen", ids: ["insolvenzen", "insolvenzenEinwohner"] },
    { name: "Schulleistung", ids: ["schulMathe", "schulLesen"] },
    { name: "Treibhausgase", ids: ["treibhausgase", "treibhausgaseRueckgang"] },
    { name: "Bevölkerungswachstum", ids: ["bevoelkerung", "bevoelkerung1"] },
    { name: "Vermeidbare Sterblichkeit", ids: ["sterblichkeitBehandelbar", "sterblichkeitPraeventabel"] },
    { name: "Kaufpreise Wohnimmobilien", ids: ["kaufpreise", "kaufpreisWohnungen", "kaufpreisHaeuser"] },
    { name: "Baubewilligungen", ids: ["baubewilligungen", "baubewilligungenNeubau"] },
    { name: "Alter der Bevölkerung", ids: ["medianAlter", "altersabhaengigkeit"] },
    { name: "Zuwanderung", ids: ["nettozuwanderung", "zuzug", "wegzug"] },
    { name: "Mietwohnungen (gemeinnützig)", ids: ["gemeindewohnungen", "genossenschaftswohnungen"] },
    { name: "Öffentlicher Verkehr", ids: ["oeffiJahreskarte", "oeffiHaushalte"] },
  ];
  const einheitVon = id => ZUSAMMEN.find(g => g.ids.includes(id));
  const vor = u => u === "besser" ? 1 : u === "schlechter" ? -1 : 0;
  const staedteBilanz = STAEDTE.map(c => {
    const mit = ergebnis.filter(i => i.typ !== "neutral" && !i.ausgeblendet && i.staedte).map(i => i.staedte.find(z => z.code === c.code)).filter(Boolean);
    const z = u => mit.filter(a => a.urteil === u).length;
    return { code: c.code, name: c.name, hinweis: c.hinweis, n: mit.length, durchschnittsrang: mit.length ? runden(mit.reduce((t, a) => t + a.rangEinordnung, 0) / mit.length, 2) : null, besser: z("besser"), schlechter: z("schlechter") };
  });
  // Wann bekam eine Kennzahl zuletzt neue Zahlen? (neuer Datenstand oder geänderte Werte; sonst bleibt das alte Datum)
  const heute = new Date().toISOString().slice(0, 10);
  let vorher = null; try { vorher = JSON.parse(require("fs").readFileSync(__dirname + "/docs/bl-daten.json", "utf8")); } catch (e) {}
  const fp = i => JSON.stringify([i.periode ?? null, i.laender.map(z => [z.code, z.wert])]);
  ergebnis.forEach(i => { const p = !TEST && vorher && vorher.indikatoren && vorher.indikatoren.find(z => z.id === i.id);
    i.geaendert = p ? (fp(p) === fp(i) ? (p.geaendert || vorher.aktualisiert || heute) : heute) : heute; });
  // "Neu"-Zeichen: Datum, an dem eine Kennzahl erstmals auf der Seite stand (null = schon vor dem 15.12.2026 da; neue Kennzahlen bekommen das Datum des ersten Laufs)
  const NEU_AB_HEUTE = ["stromnetz", "strompreis", "baubewilligungen", "baubewilligungenNeubau", "gemeindewohnungen", "genossenschaftswohnungen", "oeffiJahreskarte"];
  ergebnis.forEach(i => { const p = !TEST && vorher && vorher.indikatoren && vorher.indikatoren.find(z => z.id === i.id);
    i.seit = p ? (p.seit !== undefined ? p.seit : (NEU_AB_HEUTE.includes(i.id) ? "2026-12-15" : null)) : (vorher && vorher.indikatoren ? heute : null); });
  // Gesamtbild und Entwicklung: einmal über alle Kennzahlen, einmal nur über Kennzahlen mit Landeseinfluss (direkt oder teils)
  const rechneGesamt = erg => {
  const bilanz = LAENDER.map(l => {
    const roh = erg.filter(i => i.typ !== "neutral" && !i.ausgeblendet).map(i => ({ i, x: i.laender.find(z => z.code === l.code) })).filter(a => a.x && a.x.rang != null);
    // je Einheit: Mittel der Plätze, gemeinsames Urteil (Mehrheit der Mitglieder, sonst unverändert)
    const mit = []; const gesehen = new Set();
    roh.forEach(a => { const g = einheitVon(a.i.id);
      if (!g) { mit.push({ id: a.i.id, name: a.i.name, rang: a.x.rang, anzahl: a.i.anzahl, urteil: a.x.urteil }); return; }
      if (gesehen.has(g.name)) return; gesehen.add(g.name);
      const m = roh.filter(b => g.ids.includes(b.i.id)), sm = m.reduce((t, b) => t + vor(b.x.urteil), 0);
      mit.push({ id: m[0].i.id, name: g.name, rang: m.reduce((t, b) => t + b.x.rang, 0) / m.length, anzahl: Math.max(...m.map(b => b.i.anzahl)), urteil: sm > 0 ? "besser" : sm < 0 ? "schlechter" : "unverändert" }); });
    const n = mit.length, summe = mit.reduce((t, a) => t + a.rang, 0);
    const z = u => mit.filter(a => a.urteil === u).length;
    return { code: l.code, name: l.name, kurz: l.kurz, n, durchschnittsrang: n ? runden(summe / n, 2) : null, besser: z("besser"), schlechter: z("schlechter"), unveraendert: z("unverändert"),
      erste: mit.filter(a => a.rang === 1).length, letzte: mit.filter(a => a.rang === a.anzahl).length,
      besserListe: mit.filter(a => a.urteil === "besser").map(a => ({ id: a.id, name: a.name })), schlechterListe: mit.filter(a => a.urteil === "schlechter").map(a => ({ id: a.id, name: a.name })) };
  }).sort((a, b) => (a.durchschnittsrang ?? 99) - (b.durchschnittsrang ?? 99));
  // Gesamtbild zum Vergleichszeitpunkt (je Kennzahl der Vorplatz, mind. 8 Länder mit Vorjahresrang)
  const vorInd = erg.filter(i => i.typ !== "neutral" && !i.ausgeblendet && i.laender.filter(z => z.rangVor != null).length >= 8);
  const vorRang = Object.fromEntries(LAENDER.map(l => { const r = []; const gs = new Set();
    vorInd.forEach(i => { const g = einheitVon(i.id), v = i.laender.find(z => z.code === l.code)?.rangVor; if (v == null) return;
      if (!g) { r.push(v); return; } if (gs.has(g.name)) return; gs.add(g.name);
      const m = vorInd.map(k => g.ids.includes(k.id) ? k.laender.find(z => z.code === l.code)?.rangVor : null).filter(q => q != null); r.push(m.reduce((a, b) => a + b, 0) / m.length); });
    return [l.code, r.length ? r.reduce((a, b) => a + b, 0) / r.length : null]; }));
  bilanz.forEach(b => { b.durchschnittsrangVor = vorRang[b.code] != null ? runden(vorRang[b.code], 2) : null; });
  // Gleicher Durchschnitt, auf eine Dezimalstelle gerundet (wie angezeigt), teilt sich den besseren Platz
  const r1 = v => Math.round(v * 10) / 10;
  bilanz.forEach(b => { b.platzVor = b.durchschnittsrangVor == null ? null : 1 + bilanz.filter(z => z.durchschnittsrangVor != null && r1(z.durchschnittsrangVor) < r1(b.durchschnittsrangVor)).length; });
  bilanz.forEach((b, i) => { b.platz = 1 + bilanz.filter(z => r1(z.durchschnittsrang) < r1(b.durchschnittsrang)).length; });
  // Entwicklung seit Beginn der aktuellen Koalition: Basis = letztes volles Jahr davor, Vergleich mit dem neuesten Jahr der Zeitreihe (mind. 2 Jahre Abstand).
  // Nur gewertete Kennzahlen mit Zeitreihe; Wirtschaftsleistung und Einkommen (nominal) sowie Wachstumsraten gehen nicht ein.
  const seitBerechnen = (kf, minJahre = 2) => LAENDER.map(l => {
    const k = kf(l.code), basis = k.basis; let bis = null; const bes = [], sch = [], gl = [], eintr = [];
    erg.forEach(i => {
      if (i.typ === "neutral" || i.ausgeblendet || !i.reihe || i.gegenSchnitt || i.reihe.einheitText || ["bip", "einkommen", "bipErwerbstaetige"].includes(i.id)) return;
      const R = i.reihe, ia = R.jahre.indexOf(String(basis)), ib = R.jahre.length - 1, a = R.laender[l.code]?.[ia], b = R.laender[l.code]?.[ib];
      if (ia < 0 || a == null || b == null || +R.jahre[ib] - basis < minJahre) return;
      bis = Math.max(bis || 0, +R.jahre[ib]);
      const d = b - a, sw = i.relativ ? Math.abs(a) * 0.03 : i.schwelle, up = d > sw, down = d < -sw;
      const u = !up && !down ? "unverändert" : (up === (i.typ === "hoch")) ? "besser" : "schlechter";
      eintr.push({ id: i.id, name: i.name, u });
    });
    const gs2 = new Set();
    eintr.forEach(e => { const g = einheitVon(e.id); let u = e.u, name = e.name;
      if (g) { if (gs2.has(g.name)) return; gs2.add(g.name); const m = eintr.filter(q => g.ids.includes(q.id)), sm = m.reduce((t, q) => t + vor(q.u), 0); u = sm > 0 ? "besser" : sm < 0 ? "schlechter" : "unverändert"; name = g.name; }
      (u === "besser" ? bes : u === "schlechter" ? sch : gl).push({ id: e.id, name }); });
    const n = bes.length + sch.length + gl.length;
    return { code: l.code, name: l.name, koalitionSeit: k.text, basis, bis, n, zuKurz: n < 1, besser: bes.length, schlechter: sch.length, unveraendert: gl.length, besserListe: bes, schlechterListe: sch };
  });
  const seitAntritt = seitBerechnen(c => KOALITION_SEIT[c]);
  // Seit Beginn der Bundesregierung (Stocker, März 2025): Bezugsjahr 2024
  const seitBund = seitBerechnen(() => ({ basis: 2024, text: "März 2025" }), 1);
  return { bilanz, seitAntritt, seitBund };
  };
  const GA = rechneGesamt(ergebnis), GL = rechneGesamt(ergebnis.filter(i => i.zustaendig !== "kaum"));
  const { bilanz, seitAntritt, seitBund } = GA;
  return { aktualisiert: new Date().toISOString().slice(0, 10), beispiel: TEST, quelle: "Eurostat (Regionaldaten, NUTS 2)", jahreTrend: JAHRE_TREND, gruppen: GRUPPEN,
    laender: LAENDER.map(l => ({ ...l, regierung: REGIERUNGEN[l.code] })), staedte: STAEDTE, regierungenStand: REGIERUNGEN_STAND, gebuehren: (() => { try { return JSON.parse(require("fs").readFileSync(__dirname + "/handdaten-bl.json", "utf8")).gebuehrenStaedte || null; } catch (e) { return null; } })(), indikatoren: ergebnis, zusammen: ZUSAMMEN, bilanz, staedteBilanz, seitAntritt, seitBund, bilanzLand: GL.bilanz, seitAntrittLand: GL.seitAntritt, seitBundLand: GL.seitBund };
}
module.exports = { berechneBundeslaender };
