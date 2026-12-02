/* Sprachauswahl Deutsch/Englisch.
   Die Seite wird auf Deutsch erzeugt. Für Englisch werden Texte nach dem Aufbau der Seite übersetzt
   (Wörterbuch + Regeln für wiederkehrende Satzmuster). Lange Erklärtexte sind noch deutsch (Stufe 2). */
(function(){
  var L = "de";
  try { var q = /[?&]lang=(de|en)/.exec(location.search); if(q){ localStorage.setItem("lang", q[1]); L = q[1]; } else { L = localStorage.getItem("lang") || "de"; } } catch(e){}
  if(L !== "en") L = "de";
  window.LANG = L;
  document.documentElement.lang = L;

  // Umschalter
  var bauSchalter = function(){
    if(document.getElementById("langsw")) return;
    var b = document.createElement("div"); b.id = "langsw"; b.className = "langsw"; b.setAttribute("role", "group"); b.setAttribute("aria-label", L==="en" ? "Language" : "Sprache");
    var AT = '<svg class="flg" viewBox="0 0 18 18" aria-hidden="true"><defs><clipPath id="fc1"><circle cx="9" cy="9" r="9"/></clipPath></defs><g clip-path="url(#fc1)"><rect width="18" height="18" fill="#fff"/><rect width="18" height="6" fill="#ed2939"/><rect y="12" width="18" height="6" fill="#ed2939"/></g></svg>';
    var GB = '<svg class="flg" viewBox="0 0 18 18" aria-hidden="true"><defs><clipPath id="fc2"><circle cx="9" cy="9" r="9"/></clipPath></defs><g clip-path="url(#fc2)"><rect width="18" height="18" fill="#039"/><circle cx="9.00" cy="4.00" r="0.9" fill="#fc0"/><circle cx="11.50" cy="4.67" r="0.9" fill="#fc0"/><circle cx="13.33" cy="6.50" r="0.9" fill="#fc0"/><circle cx="14.00" cy="9.00" r="0.9" fill="#fc0"/><circle cx="13.33" cy="11.50" r="0.9" fill="#fc0"/><circle cx="11.50" cy="13.33" r="0.9" fill="#fc0"/><circle cx="9.00" cy="14.00" r="0.9" fill="#fc0"/><circle cx="6.50" cy="13.33" r="0.9" fill="#fc0"/><circle cx="4.67" cy="11.50" r="0.9" fill="#fc0"/><circle cx="4.00" cy="9.00" r="0.9" fill="#fc0"/><circle cx="4.67" cy="6.50" r="0.9" fill="#fc0"/><circle cx="6.50" cy="4.67" r="0.9" fill="#fc0"/></g></svg>';
    b.innerHTML = '<button type="button" data-l="de" aria-pressed="'+(L==="de")+'" title="Deutsch">'+AT+'<span>DE</span></button><button type="button" data-l="en" aria-pressed="'+(L==="en")+'" title="English (EU)">'+GB+'<span>EN</span></button>';
    b.addEventListener("click", function(e){ var t = e.target.closest("button"); if(!t) return; var l = t.getAttribute("data-l"); if(l === L) return; try { localStorage.setItem("lang", l); } catch(x){} var u = location.href.replace(/([?&])lang=(de|en)&?/, "$1").replace(/[?&]$/, ""); location.href = u; });
    document.body.appendChild(b);
  };
  if(document.body) bauSchalter(); else document.addEventListener("DOMContentLoaded", bauSchalter);
  if(L !== "en") return;

  var MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var MONATE = {"Januar":"January","Februar":"February","März":"March","April":"April","Mai":"May","Juni":"June","Juli":"July","August":"August","September":"September","Oktober":"October","November":"November","Dezember":"December"};

  var NAMEN = {
    "Aktionärsquote":"Shareholder rate","Alter der Bevölkerung":"Population age","Altersabhängigkeitsquote":"Old-age dependency ratio","Anteil erneuerbarer Energie":"Share of renewable energy","Anteil öffentlicher Verkehr (Bahn und Bus)":"Public transport share (rail and bus)",
    "Arbeitslosenquote":"Unemployment rate","Arbeitslosenquote EU-Ausländer":"Unemployment rate, other EU citizens","Arbeitslosenquote Inländer":"Unemployment rate, nationals","Arbeitslosenquote Nicht-EU-Ausländer":"Unemployment rate, non-EU citizens",
    "Armut oder soziale Ausgrenzung":"Poverty or social exclusion","Armutsgefährdung":"At-risk-of-poverty rate","Armutsgefährdung ab 65":"At-risk-of-poverty rate, 65+","Asylanträge":"Asylum applications","Autobahnen pro Einwohner":"Motorways per inhabitant","Bahnfahrten pro Einwohner":"Rail travel per inhabitant",
    "Benzinpreise":"Petrol prices","Beschäftigung der 55- bis 64-Jährigen":"Employment of 55–64-year-olds","Beschäftigungsquote":"Employment rate","Bestechung":"Bribery","Betrugsdelikte":"Fraud offences","Bevölkerungswachstum":"Population growth","Börsenwert pro Einwohner":"Stock market value per inhabitant",
    "Dauer des Erwerbslebens":"Length of working life","Defizit":"Deficit","Delikte gegen Computersysteme":"Offences against computer systems","Diebstahl":"Theft","Dieselpreise":"Diesel prices","Durchschnittseinkommen":"Average income","Durchschnitts-einkommen":"Average income","Eigentumsquote":"Home ownership rate","Energieabhängigkeit":"Energy dependency",
    "Finanzierbarkeit des Pensionssystems":"Pension system sustainability","Forschung und Entwicklung":"Research and development","Gaspreise für Haushalte":"Gas prices for households","Geburtenrate":"Birth rate","Gefängnisauslastung":"Prison occupancy","Geldwäsche":"Money laundering","Gesetzliches Pensionsantrittsalter":"Statutory retirement age","Gesunde Lebensjahre":"Healthy life years",
    "Gigabit-Anschluss in Unternehmen":"Gigabit connections in businesses","Heizölpreise":"Heating oil prices","Immobilienpreis-Entwicklung":"Property price trend","Industriewachstum":"Industrial growth","Inflation":"Inflation","Insolvenzen":"Insolvencies","Insolvenzen im EU-Vergleich":"Insolvencies, EU comparison","Jugendarbeitslosigkeit":"Youth unemployment",
    "Junge Menschen ohne Job und Ausbildung":"Young people not in employment or education","Kapitalgesellschaften gesamt pro Einwohner":"Companies in total per inhabitant","Kaufkraft":"Purchasing power","Korruption":"Corruption","Kreditrating":"Credit rating","Laufende Asylverfahren":"Pending asylum cases","Lebenserwartung":"Life expectancy","Lebenshaltungskosten":"Cost of living","Lebenszufriedenheit":"Life satisfaction",
    "Lohnunterschied Frauen und Männer":"Gender pay gap","Medianeinkommen":"Median income","Mieten":"Rents","Nettovermögen (Durchschnitt)":"Net wealth (average)","Nettovermögen (Median)":"Net wealth (median)","Nettozuwanderung":"Net immigration","Nicht börsennotierte Unternehmen pro Einwohner":"Unlisted companies per inhabitant",
    "Pensionsausgaben":"Pension spending","Pensionshöhe (Ersatzquote)":"Pension level (replacement rate)","Raubdelikte":"Robbery","Religionszugehörigkeit":"Religious affiliation","Schuldenstand":"Public debt","Schwere Körperverletzung":"Aggravated assault","Sexualdelikte":"Sexual offences",
    "Staatsausgaben Bildung":"Government spending on education","Staatsausgaben Gesundheit":"Government spending on health","Staatsausgaben Soziale Sicherung":"Government spending on social protection","Staatsausgaben Verteidigung":"Government spending on defence","Staatsinvestitionen":"Government investment","Staatsquote":"Government spending ratio","Steuer- und Abgabenquote":"Tax and contribution ratio",
    "Strompreise für Haushalte":"Electricity prices for households","Strompreise für Industrie":"Electricity prices for industry","Teilzeitquote":"Part-time rate","Terroranschläge":"Terrorism cases","Treibhausgasemissionen je Einwohner":"Greenhouse gas emissions per inhabitant","Tötungsdelikte":"Homicides","Unternehmen pro 1.000 Einwohner":"Businesses per 1,000 inhabitants",
    "Vermögen nach Alter":"Wealth by age","Vermögensbezogene Steuern":"Wealth-related taxes","Verurteilungen":"Convictions","Wachstum ohne Staat":"Growth excluding government","Wachstum pro Kopf":"Growth per capita","Wahrgenommene Kriminalität im Wohnumfeld":"Perceived crime in the neighbourhood","Wirtschaftswachstum":"Economic growth","Wohnkostenbelastung":"Housing cost burden","Wohnungseinbrüche":"Burglaries"
  };

  var UI = {
    "Regierungstracker Österreich":"Austria Government Tracker","Österreich im EU-Vergleich: echte Zahlen, entspannt serviert.":"Austria in the EU comparison: real numbers, served relaxed.",
    "Österreich":"Austria","Bundesländer":"Federal states","Beschlüsse":"Decisions","Impressum":"Imprint","Methodik":"Methodology",
    "Wie steht Österreich seit dem Regierungswechsel (3.3.2025) da?":"How is Austria doing since the change of government (3 Mar 2025)?",
    "verbessert":"improved","verschlechtert":"worsened","unverändert":"unchanged","ohne Wertung":"not rated","Ohne Wertung":"Not rated","Unverändert":"Unchanged",
    "Platz im EU-Ranking":"Rank in the EU ranking","Durchschnittlicher Platz":"Average rank","Ø Platz":"Ø rank","bei Amtsantritt,":"when taking office,","heute":"today",
    "Österreichs Platz im Durchschnittsranking:":"Austria's rank in the average ranking:","Platzveränderung je Kennzahl":"Rank change per indicator","← schlechter":"← worse","besser →":"better →","← weiter hinten":"← further back","weiter vorn →":"further ahead →",
    "Österreichs Stärken und Schwächen in der EU":"Austria's strengths and weaknesses in the EU","Stärken":"Strengths","Schwächen":"Weaknesses","⇄ Mit einem EU-Land vergleichen":"⇄ Compare with an EU country","Land:":"Country:","vergleichen mit:":"compare with:","Kein Vergleich":"No comparison",
    "Ohne Wertung (9)":"Not rated (9)","Ganz vorne":"At the very top","Ganz hinten":"At the very bottom","(ohne Wertung)":"(not rated)","(Daten bis 2024)":"(data to 2024)",
    "Durchschnittsranking der EU-Länder":"Average ranking of the EU countries","Hinweis:":"Note:","antippen für alle Plätze":"tap for all ranks","Schweiz":"Switzerland","nicht im Ranking, kein EU-Mitglied":"not in the ranking, not an EU member",
    "Kennzahlengruppen":"Indicator groups","Alle Kennzahlengruppen":"All indicator groups","Neue Daten":"New data","Alle A–Z":"All A–Z","Nur mit Wertung":"Rated only","Nur ohne Wertung":"Not rated only","Nur ausgeblendete":"Hidden only",
    "Preise und Kosten":"Prices and costs","Bildung und Gesundheit":"Education and health","Frühe Schulabgänger":"Early school leavers","Abschluss über der Pflichtschule":"Qualification beyond compulsory school","Anteil mit Hochschulabschluss":"Share with tertiary degree","Verzicht auf Arztbesuch":"Skipped medical care","Vermeidbare Sterbefälle":"Preventable deaths","Digitale Grundkompetenz":"Basic digital skills","Einkommensverteilung (reichste zu ärmste 20 %)":"Income distribution (richest to poorest 20%)","Recyclingquote":"Recycling rate","Todesfälle durch Feinstaub":"Deaths from fine particulates","Arbeitsproduktivität":"Labour productivity","Exporte":"Exports","Dauer von Zivilprozessen":"Duration of civil cases","Handelsbilanz":"Trade balance","Wirtschaft und Arbeit":"Economy and work","Staatsfinanzen":"Public finances","Sicherheit":"Security","Gesellschaft":"Society","Pensionen und Alter":"Pensions and ageing","Energie und Klima":"Energy and climate","Infrastruktur":"Infrastructure",
    "Details →":"Details →","Stand":"As of","vor Amtsantritt":"before taking office","Kein Vergleichswert zum Amtsantritt":"No comparison value from when the government took office","⏳ Neuere Eurostat-Daten noch nicht verfügbar":"⏳ Newer Eurostat data not yet available",
    "Ältere Daten (vor 2025)":"Older data (before 2025)","zählen nicht in der Bilanz seit Amtsantritt":"not counted in the balance since taking office","nur Österreich":"Austria only","Nur Österreich, kein EU-Vergleich":"Austria only, no EU comparison","Nur Wien, kein EU-Vergleich":"Vienna only, no EU comparison","Umfragewerte":"Survey results",
    "Details":"Details",
    "Median":"Median","Durchschnitt":"Average","Kaufkraft":"Purchasing power","Einkommen":"Income","Staatshaushalt":"Government budget","Schulden":"Debt","Defizit":"Deficit","Preise":"Prices","Lebenshaltung":"Cost of living","Wirtschaftswachstum (BIP)":"Economic growth (GDP)","Wirtschaftswachstum":"Economic growth","Gesamt":"Total","Industrie":"Industry","Wachstum":"Growth","Pro Kopf":"Per capita","Ohne Staat":"Excluding government",
    "Anzahl":"Number","EU-Index":"EU index","Arbeitsmarkt":"Labour market","Arbeitslos":"Unemployed","Jobquote":"Employment rate","Spritpreise":"Fuel prices","Benzin":"Petrol","Diesel":"Diesel","Energiekosten":"Energy costs","Energiepreise":"Energy prices","Strom Haushalte":"Electricity (households)","Strom Industrie":"Electricity (industry)","Gas":"Gas","Heizöl":"Heating oil",
    "Armut":"Poverty","Armutsrisiko":"At risk of poverty","Ausgrenzung":"Exclusion","Nettovermögen":"Net wealth","Wohnen":"Housing","Kaufpreise":"Purchase prices","Belastung":"Cost burden","Eigentum":"Ownership","Junge Menschen":"Young people","Ohne Job/Schule":"No job/school",
    "Staatsausgaben":"Government spending","Bildung":"Education","Gesundheit":"Health","Verteidigung":"Defence","Soziales":"Social","Zuwanderung":"Immigration","Netto":"Net","Anträge":"Applications","Laufende Verfahren":"Pending cases",
    "Eigentumsdelikte":"Property crime","Raub":"Robbery","Einbruch":"Burglary","Betrug und Cyber":"Fraud and cyber","Betrug":"Fraud","Computer":"Computer","Korruption und Geldwäsche":"Corruption and money laundering","Strafjustiz":"Criminal justice","Gefängnis":"Prison","Haftplätze":"Prison places","Urteile":"Verdicts","Gewaltdelikte":"Violent crime","Sexual":"Sexual","Tötung":"Homicide",
    "Alter":"Age","Abhängigkeit":"Dependency","Gesund":"Healthy","Kapitalmarkt":"Capital market","An der Börse":"Listed","Nicht an der Börse":"Unlisted","Aktionäre":"Shareholders","Pensionen":"Pensions","Ausgaben":"Spending","Höhe":"Level","Alter der Bevölkerung":"Population age",
    "Arbeitslosigkeit nach Staatsbürgerschaft":"Unemployment by citizenship","Inländer":"Nationals","EU-Ausländer":"Other EU citizens","Nicht-EU":"Non-EU","Öffentlicher Verkehr":"Public transport","Staatsquote und Abgabenquote":"Government spending and tax ratio","Bester Ø-Platz":"Best Ø rank",
    "Wirtschaftsleistung pro Kopf":"Economic output per capita","Kennzahl suchen":"Search indicators","Zur Startseite":"To the home page","Erklärung anzeigen":"Show explanation","Kennzahlengruppen filtern":"Filter indicator groups","Ansicht":"View","Verlauf der letzten Jahre":"Trend of recent years","Nach oben":"To top","Zurück nach oben":"Back to top",
    "← Österreich":"← Austria","← Überblick":"← Overview","← Bundesländer":"← Federal states","Quelle:":"Source:","Quellen":"Sources","Kennzahl":"Indicator","Land":"Country","Alle EU-Länder":"All EU countries","EU-Durchschnitt":"EU average","EU-Durchschnitt (ungewichtet)":"EU average (unweighted)","Bester Rang":"Best rank","Schlechtester Rang":"Worst rank","Entwicklung des Rangs":"Rank over time",
    "Verlauf der letzten 5 Jahre":"Trend of the last 5 years","Höchster Wert":"Highest value","Niedrigster Wert":"Lowest value","Seit der Regierung Stocker":"Since the Stocker government","Beschlossene":"Passed","Gesetze":"laws","Dafür":"For","Dagegen":"Against","Teils":"Partly","Alle":"All","Hervorgehoben":"Highlighted","Kurzansicht":"Short view","Stimmverhalten":"Voting"
  };

  var PHR = {
    "beste Nachhaltigkeitsbewertung (nur 14 EU-Länder im Index)":"best sustainability rating (only 14 EU countries in the index)","beste durchschnittliche Bonitätsnote. Gleichstand teilt den Platz":"best average credit rating. Ties share the rank","bester Budgetsaldo (höchster Überschuss bzw. kleinstes Defizit)":"best budget balance (highest surplus or smallest deficit)",
    "geringste Auslastung":"lowest occupancy","geringste Wohnkostenbelastung":"lowest housing cost burden","geringster Anteil":"lowest share","geringster Anteil, der Kriminalität in der Gegend meldet":"lowest share reporting crime in their area","geringster Lohnunterschied":"smallest pay gap","geringster Mietanstieg":"smallest rent increase","geringster Preisanstieg seit Regierungsantritt":"smallest price increase since the government took office",
    "höchste Ausgaben":"highest spending","höchste Beschäftigungsquote":"highest employment rate","höchste Beschäftigungsquote Älterer":"highest employment rate of older people","höchste Eigentumsquote":"highest home ownership rate","höchste Ersatzquote":"highest replacement rate","höchste Forschungsquote":"highest research ratio","höchste Geburtenrate (ohne Wertung, ob eine höhere oder niedrigere Geburtenrate besser ist)":"highest birth rate (not rated whether a higher or lower birth rate is better)",
    "höchste Kaufkraft":"highest purchasing power","höchste Lebenserwartung":"highest life expectancy","höchste Lebenszufriedenheit":"highest life satisfaction","höchste Staatsinvestitionen im Verhältnis zur Wirtschaftsleistung":"highest government investment relative to economic output","höchste Steuern auf Vermögen":"highest taxes on wealth","höchste Teilzeitquote":"highest part-time rate","höchster Anteil (nur 22 EU-Länder)":"highest share (only 22 EU countries)",
    "höchster Anteil an Unternehmen mit Gigabit-Anschluss":"highest share of businesses with a gigabit connection","höchster Anteil erneuerbarer Energie":"highest share of renewable energy","höchster Anteil von Bahn und Bus":"highest share of rail and bus","höchster Börsenwert pro Einwohner":"highest stock market value per inhabitant","höchster Unternehmenswert pro Einwohner":"highest company value per inhabitant","höchstes Alter":"highest age",
    "höchstes Durchschnittseinkommen (in Euro)":"highest average income (in euros)","höchstes Industriewachstum":"highest industrial growth","höchstes Medianeinkommen (in Euro)":"highest median income (in euros)","höchstes Pensionsalter":"highest retirement age","höchstes Vermögen (nur 22 EU-Länder)":"highest wealth (only 22 EU countries)","höchstes Wachstum ohne den Beitrag des Staates":"highest growth excluding the government's contribution","höchstes Wachstum pro Kopf":"highest growth per capita","höchstes Wirtschaftswachstum":"highest economic growth",
    "längstes Erwerbsleben":"longest working life","meiste Autobahn-Kilometer je Einwohner (ohne Wertung, ob mehr oder weniger Autobahn besser ist)":"most motorway kilometres per inhabitant (not rated whether more or less motorway is better)","meiste Bahnkilometer pro Einwohner":"most rail kilometres per inhabitant","meiste Unternehmen je 1.000 Einwohner":"most businesses per 1,000 inhabitants","meiste gesunde Lebensjahre":"most healthy life years",
    "niedrigste Arbeitslosenquote":"lowest unemployment rate","niedrigste Armutsgefährdung":"lowest at-risk-of-poverty rate","niedrigste Armutsgefährdung ab 65":"lowest at-risk-of-poverty rate for 65+","niedrigste Emissionen je Einwohner":"lowest emissions per inhabitant","niedrigste Importabhängigkeit":"lowest import dependency","niedrigste Inflation":"lowest inflation","niedrigste Jugendarbeitslosigkeit":"lowest youth unemployment","niedrigste Nettozuwanderung":"lowest net immigration","niedrigste Pensionsausgaben":"lowest pension spending",
    "niedrigste Quote":"lowest rate","niedrigste Staatsquote":"lowest government spending ratio","niedrigste Steuer- und Abgabenquote":"lowest tax and contribution ratio","niedrigster Anteil":"lowest share","niedrigster Benzinpreis":"lowest petrol price","niedrigster Dieselpreis":"lowest diesel price","niedrigster Gaspreis":"lowest gas price","niedrigster Heizölpreis":"lowest heating oil price","niedrigster Index (geringster Anstieg der Insolvenzen seit 2015)":"lowest index (smallest rise in insolvencies since 2015)",
    "niedrigster Schuldenstand":"lowest public debt","niedrigster Strompreis":"lowest electricity price","niedrigstes Preisniveau":"lowest price level","stärkstes Bevölkerungswachstum":"strongest population growth","wenigste Asylanträge je Einwohner":"fewest asylum applications per inhabitant","wenigste Einbrüche pro Einwohner":"fewest burglaries per inhabitant","wenigste Raubdelikte pro Einwohner":"fewest robberies per inhabitant","wenigste Tötungsdelikte pro Einwohner":"fewest homicides per inhabitant","wenigste laufende Verfahren je Einwohner":"fewest pending cases per inhabitant"
  };

  var EINH = [
    [/Prozentpunkte/g,"percentage points"],[/Cent pro kWh/g,"cents per kWh"],[/Cent pro Liter/g,"cents per litre"],[/Indexpunkte/g,"index points"],[/Personen je 100/g,"people per 100"],[/Punkte\b/g,"points"],
    [/km pro Einwohner/g,"km per inhabitant"],[/pro Einwohner/g,"per inhabitant"],[/je 1\.000 Einwohner/g,"per 1,000 inhabitants"],[/je 100\.000 Einwohner/g,"per 100,000 inhabitants"],[/pro 10 Mio\. Einwohner/g,"per 10 million inhabitants"],[/Pro 10 Mio\. Einwohner/g,"Per 10 million inhabitants"],[/Je 100\.000 Einwohner/g,"Per 100,000 inhabitants"],
    [/Mio\. €/g,"m €"],[/Mrd\. €/g,"bn €"],[/\bMio\./g,"m"],[/\bTsd\./g,"thousand"],[/\bAnzeigen\b/g,"reports"],[/\bOpfer\b/g,"victims"],[/Kinder pro Frau/g,"children per woman"],[/\bFirmen\b/g,"firms"],[/\bJahre\b/g,"years"],[/\bAnträge\b/g,"applications"],[/\bAnschläge\b/g,"attacks"],[/gemeldet \(inkl\. vereitelte\)/g,"reported (incl. foiled)"],[/% der Haftplätze/g,"% of prison places"],[/% des BIP/g,"% of GDP"]
  ];

  var RULES = [
    [/^Rang 1 = (.+)$/, function(m, r){ return "Rank 1 = " + (PHR[r] || r); }],
    [/Platz (\d+) → (\d+)/g, "Rank $1 → $2"], [/Platz unverändert/g, "Rank unchanged"], [/Platz bei Amtsantritt/g, "Rank when taking office"], [/Platz bei Regierungsantritt/g, "Rank when the government took office"], [/\bPlatz (\d+)/g, "Rank $1"], [/\bvon (\d+)\b/g, "of $1"],
    [/Seit Amtsantritt:/g, "Since taking office:"], [/Trend: besser/g, "Trend: better"], [/Trend: schlechter/g, "Trend: worse"], [/Trend: unverändert/g, "Trend: unchanged"], [/Trend: höher/g, "Trend: higher"], [/Trend: niedriger/g, "Trend: lower"],
    [/Since taking office: besser/g, "Since taking office: better"], [/Since taking office: schlechter/g, "Since taking office: worse"], [/Since taking office: unverändert/g, "Since taking office: unchanged"], [/Since taking office: höher/g, "Since taking office: higher"], [/Since taking office: niedriger/g, "Since taking office: lower"],
    [/\(zum Vorjahr/g, "(vs. previous year"], [/\(zum Vorquartal\)/g, "(vs. previous quarter)"], [/\(zum gleichen Quartal des Vorjahres\)/g, "(vs. same quarter last year)"], [/\(seit Regierungsantritt\)/g, "(since the government took office)"], [/\(zu vor 3 Monaten\)/g, "(vs. 3 months ago)"], [/\(Vorjahr /g, "(previous year "], [/Vorjahr/g, "previous year"],
    [/(\d)\. Halbjahr (\d{4})/g, "H$1 $2"], [/(\d)\. Quartal (\d{4})/g, "Q$1 $2"], [/(\d)\. Quartal/g, "Q$1"], [/Schuljahr/g, "school year"],
    [/^Stand: /, "As of: "], [/^Stand der Eingabe: /, "Date of entry: "], [/^Stand /, "As of "], [/Jüngste Daten: /g, "Latest data: "], [/Höchster Wert seit (\d+): Rank (\d+) of (\d+) Jahren/, "Highest value since $1: rank $2 of $3 years"],
    [/(\d+) Kennzahlen, davon (\d+) im Vergleich mit den 27 EU-Ländern/, "$1 indicators, $2 of them compared with the 27 EU countries"], [/^Werte seit Amtsantritt \((\d+)\)/, "Values since taking office ($1)"], [/(\d+) Kennzahlen · antippen für alle Plätze/, "$1 indicators · tap for all ranks"],
    [/^(\d+) besser$/, "$1 better"], [/^(\d+) schlechter$/, "$1 worse"], [/^(\d+) unverändert$/, "$1 unchanged"], [/^(\d+) ohne Wertung$/, "$1 not rated"], [/^([\d,.]+) besser$/, "$1 better"], [/^([\d,.]+) schlechter$/, "$1 worse"], [/^Unverändert \((\d+)\):/, "Unchanged ($1):"], [/^Stärken \((\d+)\)/, "Strengths ($1)"], [/^Schwächen \((\d+)\)/, "Weaknesses ($1)"], [/^Ohne Wertung \((\d+)\)/, "Not rated ($1)"], [/^Ganz vorne \((\d+)\)/, "At the very top ($1)"], [/^Ganz hinten \((\d+)\)/, "At the very bottom ($1)"],
    [/^Österreich: Platz (\d+) von (\d+)/, "Austria: rank $1 of $2"], [/^Erster: (.+) · Letzter: (.+)$/, "First: $1 · Last: $2"], [/auf denselben (\d+) Kennzahlen/, "on the same $1 indicators"], [/nur (\d+) Kennzahlen mit Schweizer Werten/, "only $1 indicators with Swiss values"], [/seit Österreichs Amtsantritt:/, "since Austria's government took office:"],
    [/\(Ø aus (.+), antippen\)/, function(m, r){ return "(Ø of " + r + ", tap)"; }], [/gerechnet über die (\d+) Kennzahlen mit Wertung \(teilweise zusammengelegte\), die es schon beim Amtsantritt gab/, "calculated over the $1 rated indicators that already existed when the government took office (some merged)"], [/^\(Daten bis (\d{4})\)/, "(data to $1)"],
    [/Median je Haushalt, Österreich/, "Median per household, Austria"], [/Verurteilte Delikte/g, "Convicted offences"], [/Änderung zum previous year/g, "change vs. previous year"], [/Einwohner:/g, "Inhabitants:"], [/Männer:/g, "Men:"], [/Frauen /g, "Women "],
    [/ · AT:/g, " · AT:"], [/(\d+) bis (\d+)/g, "$1 to $2"], [/^bis (\d{4})/, "to $1"], [/\bund\b/g, "and"], [/Selbsteinschätzung/g, "Self-assessment"], [/Letzter:/g, "Last:"], [/Durchschnittlicher Platz über (\d+) Kennzahlen mit Wertung\./, "Average rank across $1 rated indicators."]
  ];

  var LAND = {"Belgien":"Belgium","Bulgarien":"Bulgaria","Dänemark":"Denmark","Deutschland":"Germany","Estland":"Estonia","Finnland":"Finland","Frankreich":"France","Griechenland":"Greece","Irland":"Ireland","Italien":"Italy","Kroatien":"Croatia","Lettland":"Latvia","Litauen":"Lithuania","Luxemburg":"Luxembourg","Malta":"Malta","Niederlande":"Netherlands","Österreich":"Austria","Polen":"Poland","Portugal":"Portugal","Rumänien":"Romania","Schweden":"Sweden","Slowakei":"Slovakia","Slowenien":"Slovenia","Spanien":"Spain","Tschechien":"Czechia","Ungarn":"Hungary","Zypern":"Cyprus","Schweiz":"Switzerland"};
  var BL = {"Burgenland":"Burgenland","Kärnten":"Carinthia","Niederösterreich":"Lower Austria","Oberösterreich":"Upper Austria","Salzburg":"Salzburg","Steiermark":"Styria","Tirol":"Tyrol","Vorarlberg":"Vorarlberg","Wien":"Vienna"};
  var LANDRE = new RegExp("(^|[^A-Za-zÄÖÜäöüß])(" + Object.keys(LAND).concat(Object.keys(BL)).sort(function(a,b){ return b.length - a.length; }).join("|") + ")(?![A-Za-zÄÖÜäöüß])", "g");
  var ALLE = {}; Object.keys(NAMEN).forEach(function(k){ ALLE[k] = NAMEN[k]; }); Object.keys(UI).forEach(function(k){ ALLE[k] = UI[k]; });

  var zahlen = function(s){
    s = s.replace(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g, function(m, d, mo, y){ return (+mo >= 1 && +mo <= 12) ? (+d) + " " + MON[+mo - 1] + " " + y : m; });
    s = s.replace(/(\d)[   ](\d{3})(?!\d)/g, "$1,$2");
    s = s.replace(/(\d),(\d)/g, "$1$2");
    s = s.replace(/(\d)\.(\d{3})(?!\d)/g, "$1,$2");
    return s.replace(//g, ".");
  };

  var tr = function(s){
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], k = s.replace(/\s+/g, " ").trim();
    if(!k) return s;
    var out;
    if(ALLE[k] !== undefined) out = ALLE[k];
    else {
      out = k;
      Object.keys(MONATE).forEach(function(mn){ out = out.replace(new RegExp("\\b" + mn + "\\b", "g"), MONATE[mn]); });
      RULES.forEach(function(r){ out = (typeof r[1] === "function") ? out.replace(r[0], r[1]) : out.replace(r[0], r[1]); });
      EINH.forEach(function(r){ out = out.replace(r[0], r[1]); });
      if(out === k && /[A-Za-zÄÖÜäöüß]/.test(k) && !/\s/.test(k) && ALLE[k] === undefined) { /* einzelnes Wort: unverändert lassen */ }
      out = out.replace(LANDRE, function(m, pre, name){ return pre + (LAND[name] || BL[name] || name); });
    }
    return lead + zahlen(out) + trail;
  };

  var ATTR = ["title", "aria-label", "placeholder", "alt", "data-t"];
  var walk = function(root){
    if(!root) return;
    if(root.nodeType === 3){ txt(root); return; }
    if(root.nodeType !== 1) return;
    var tag = root.tagName; if(tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "SVG") return;
    attrs(root);
    for(var c = root.firstChild; c; c = c.nextSibling) walk(c);
  };
  var txt = function(n){ var v = n.nodeValue; if(!v || n.__t === v) return; if(!/[A-Za-zÄÖÜäöüß0-9]/.test(v)) return; var p = n.parentNode; if(p && (p.tagName === "SCRIPT" || p.tagName === "STYLE")) return; var o = tr(v); if(o !== v){ n.__t = o; n.nodeValue = o; } };
  var attrs = function(e){ ATTR.forEach(function(a){ var v = e.getAttribute && e.getAttribute(a); if(v){ var o = tr(v); if(o !== v) e.setAttribute(a, o); } }); };

  var start = function(){
    document.title = tr(document.title);
    ["og:description", "description"].forEach(function(n){ var m = document.querySelector('meta[property="' + n + '"],meta[name="' + n + '"]'); if(m && m.content) m.content = tr(m.content); });
    walk(document.body);
    var busy = false;
    new MutationObserver(function(ms){ if(busy) return; busy = true; ms.forEach(function(m){ if(m.type === "characterData") txt(m.target); else if(m.type === "attributes") attrs(m.target); else m.addedNodes.forEach(function(n){ walk(n); }); }); busy = false; })
      .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  };
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
