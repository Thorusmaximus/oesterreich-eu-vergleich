# Prüfplan für von Hand gepflegte Teile

Zweck: Alles, was nicht automatisch aus Eurostat, OECD, V-Dem oder dem Parlament kommt, wird regelmäßig gegen aktuelle Quellen geprüft. Die Prüfung ändert nichts an der Methodik, sie sucht nur veraltete oder falsche Angaben.

## Takt

| Takt | Was |
|---|---|
| Monatlich (1. des Monats) | Teil A bis C |
| Vierteljährlich (Jänner, April, Juli, Oktober) | zusätzlich Teil D und E |
| Anlass (sofort) | Landtagswahl, Regierungsbildung, Rücktritt oder Wechsel einer Landeshauptperson, Wechsel der Bundesregierung. Nächste Landtagswahlen: Tirol und Oberösterreich 2027. |

## A. Landesregierungen (bundeslaender.js, REGIERUNGEN und REGIERUNGEN_STAND)
Je Land per Websuche prüfen: Landeshauptperson, Partei, Koalition, Jahr der letzten Wahl, nächste Wahl, „seit“, Angabe „Davor“.
Zwei verschiedene Quellen verlangen (Landesseite oder ORF/APA plus eine Zeitung). Bei Wechseln `REGIERUNGEN_STAND` anheben.

## B. Projektlisten (docs/land-info.js)
- Alle Links mit WebFetch öffnen: Seite erreichbar und Inhalt passt noch zur Aussage? Tote oder geänderte Links ersetzen.
- Pro Land prüfen, ob Aussagen überholt sind (zum Beispiel „soll 2026 eröffnen“, obwohl es eröffnet oder verschoben wurde).
- Ausgewogenheit: pro Land 2 bis 7 Punkte, möglichst Eigenangaben und Medien gemischt, Eigenangaben mit „laut Land“. Salzburg und Wien sind dünn besetzt.
- Neue belegte Punkte nur mit Quelle und Datum aufnehmen. `stand` anheben.

## C. Bundesregierung und Referenzdaten
- Bundesregierung (Stocker, seit 3.3.2025) und Koalition noch aktuell?
- Beschlüsse: Stand der Liste (docs/beschluesse.js) gegenüber dem Parlament, Abweichung nennen.
- Neu in den Daten: Kennzahlen mit Fehlerhinweis im Datenlauf (Log des letzten Laufs „Daten aktualisieren“).

## D. Handdaten-Dateien (Wert und Quelle stichprobenartig gegenprüfen)
handdaten.json, handdaten-bl.json, at-nachtrag.json, terror.json, insolvenzen.json, verurteilungen.json, zusatz-geburten.json, ratings.json, parteifoerderung.json.
handdaten-bl.json enthält auch `schulleistung` (IQS iKMPLUS Primarstufe, alle drei Jahre neuer Zyklus, nächster Bericht frühestens 2029): prüfen, ob es einen neueren Länderbericht gibt, und 2 Werte gegen den Bericht prüfen.
handdaten-bl.json enthält auch `kinderbetreuung` (Statistik Austria Kindertagesheimstatistik, jährlich im August/September neu), `erneuerbare` (Energiebilanzen, jährlich Ende Oktober): auf neuere Ausgaben prüfen.
handdaten-bl.json: auch `mietwohnungen` (Statistik Austria Mikrozensus Wohnen, Tabelle „Verteilung der Hauptmietwohnungen nach Mietverhältnis“, jährlich im März; Burgenland Gemeinde ist unterdrückt, wieder prüfen), `baubewilligungen` (Statistik Austria Pressemitteilung Baubewilligungen, jährlich Ende April, Tabelle 1 nach Bundesländern: insgesamt und Neubau = 1-2 Wohnungen + 3 oder mehr + andere neue Gebäude; Summe gegen Österreich prüfen; Vorjahr erst eintragen, wenn Statistik Austria revidierte Vorjahreswerte nennt), `stromnetz` (E-Control SNE-V § 5 Netzebene 7, nicht gemessene Leistung: Pauschale 54 € + Arbeitspreis × 3.500 kWh; Werte 2026, ab 2027 neue Entgelte mit Leistungspreis, neu prüfen; Werte wurden aus einer maschinell gelesenen RIS-Fassung übernommen, im Januar gegen die Netzbetreiber-Preisblätter prüfen) und `vermeidbareSterblichkeit` (Monitoringbericht Zielsteuerung-Gesundheit, Tabellen 34 und 49, jährlich neu; Berichtsjahr hinten anhängen), `oeffiHaushalte` (VCÖ-Auswertung nach Statistik Austria, nur zweite Hand: Erhebungsjahr unbekannt, bei neuer Auswertung oder Statistik-Austria-Tabelle ersetzen) und `oeffiJahreskarte` (Vollpreis der Landes-Jahreskarte je Land: Wiener Linien, VOR KlimaTicket Region für NÖ und Burgenland, Kärnten Ticket, KlimaTicket Steiermark/OÖ Gesamt/Salzburg/Tirol, VMOBIL MAXIMO; Werte stammen aus Presseberichten, im Jänner gegen die Seiten der Verkehrsverbünde prüfen, Vorarlberg 448 € seit 1.6.2026 besonders; Preise ändern sich meist 1.1., 1.4., 1.7. oder 1.9.; 2027 bekannt: Wien 483,10, VOR Region 570, OÖ 717, Salzburg 399) und `strompreis` (E-Control Strompreismonitor, jeweils aktuelle Ausgabe, Preis des lokalen Anbieters im Netzgebiet, 3.500 kWh; 2x jährlich aktualisieren),  (BKA Anzeigenstatistik, jährlich im Frühjahr), `sozialhilfe` (Statistik Austria über WKÖ, jährlich) und `thg` (Umweltbundesamt Bundesländer-Luftschadstoff-Inventur, jährlich im Frühjahr/April) prüfen.
handdaten-bl.json: auch `vif` (Monitoring-Bericht Kindertagesheimstatistik, jährlich im Oktober, gleicher Bericht wie `kinderbetreuung`; Schuljahr in den Texten von bundeslaender.js anpassen), `bodenverbrauch` (ÖROK-Monitoring, nächster Bericht voraussichtlich 2028), `budgetsaldo` (Fiskalrat Jahresbericht, jährlich im Dezember, Tabelle Finanzierungssaldo nach Bundesländern), `schulden` (gleicher Bericht, Tabelle Schuldenstand nach Bundesländern, Land und Gemeinden mit Vorjahr), `parteienfoerderung` (APA-Anfrageserie, jährlich im Dezember; Vorjahr eintragen, sobald alle neun Länder vorliegen).
handdaten-bl.json: auch `gebuehrenStaedte` (Kommunale Gebühren Wien, Graz, Linz, Salzburg, Tarife 2026, Quellen je Stadt in der Datei). Jährlich im Dezember/Jänner neue Tarife: Werte und Fußnoten gegen die verlinkten Quellen prüfen (Linz Müll ab 1.7., Wasser ab 1.10., Kanal ab 1.7. indexiert; Wien Hundeabgabe ab 2027 120 €; Salzburg-Zählermiete und Wasser-Grundgebühr Wien/Graz fehlen noch). Die übrigen fünf Landeshauptstädte (Innsbruck, Klagenfurt, St. Pölten, Eisenstadt, Bregenz) wurden recherchiert und bewusst nicht aufgenommen: Abrechnung nach Fläche/Wohnräumen oder Quellen fehlen.
Je Datei: Gibt es eine neuere Ausgabe der Quelle? Wenn ja, melden (nicht automatisch einspielen). Je Datei 2 Werte stichprobenartig gegen die Quelle prüfen. Datum `stand` nennen.

## E. Einordnungen
- update.js: Listen ZUSTAENDIG_DIREKT und ZUSTAENDIG_KAUM, GRUPPE_VON, ERKLAERUNG. Auffälligkeiten melden (zum Beispiel neue Kennzahl ohne Einordnung).
- Fragen an Thor sammeln, die eine zweite Person gegenlesen sollte (die Zuständigkeitseinordnung ist eine Setzung der Seite).

## F. Änderungsprotokoll (docs/aenderungen.js)
- **Gilt erst ab dem öffentlichen Start der Seite (Thor, 22.12.2026).** Bis dahin bleibt das Protokoll leer, es wird nichts eingetragen und nichts nachgetragen. Start = die noindex-Zeile ist entfernt.
- Jede Änderung an einer Wertung, Gruppe (GR in docs/index.html), Schwelle, Quelle oder neue/entfernte Kennzahl bekommt im selben Commit einen Eintrag (eine Zeile, Datum, neueste zuerst). Kein Layout, keine Textkorrektur, keine laufende Datenaktualisierung.
- **Regel (Thor, 16.12.2026): Die Methodik (docs/methodik.html) wird bei jeder Änderung, die dort beschrieben ist, im selben Commit aktualisiert.** Gruppen (window.RANKGRUPPEN in docs/common.js) und die Listen der Wertungen kommen automatisch aus den Daten. Von Hand geschriebene Absätze (Rang, Trend, Schwelle, Bundesländer, Gesamtbild, Zuständigkeit) bei Änderungen an Regeln selbst anpassen.
- **Impressum (docs/impressum.html):** Quellenliste und Datenschutzhinweis bei jeder neuen Quelle, jedem externen Dienst, Cookie oder Tracking sofort mitändern (Thor, 16.12.2026). Aktuell: keine Cookies, keine Drittanbieter-Anfragen, nur lokale Speicherung (Sprache, Suche, Quiz), Hosting GitHub Pages.
- Beim Monatslauf prüfen: Gibt es Wertungs- oder Gruppenänderungen im Git-Verlauf seit dem letzten Lauf ohne Eintrag? Nachtragen (nur Änderungen nach dem Start).

## Ergebnis
Kurzbericht auf Deutsch: Was ist aktuell, was ist veraltet, was wurde geändert (nur klare Fakten mit zwei Quellen), was braucht eine Entscheidung. Eindeutige Korrekturen direkt auf main, wenn kein Datenlauf läuft. Alles andere nur melden.
- **Kurzer Link für „Meine Sicht“:** Neue Kennzahlen hinten an `window.SICHT_NR` (docs/common.js) anhängen. Reihenfolge nie ändern, nichts löschen, auch nicht bei entfernten Kennzahlen.
