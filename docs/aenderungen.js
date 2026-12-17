// Änderungsprotokoll der Methodik. Nur Änderungen, die Zahlen, Wertungen, Plätze oder Zählungen verschieben können
// (Wertung, Zusammenlegung, Schwelle, Quelle, neue oder entfernte Kennzahl). Kein Layout, keine Textkorrekturen, keine laufenden Datenaktualisierungen.
// Eine Zeile pro Änderung, neueste zuerst. Beim Ändern einer Wertung, Gruppe, Schwelle oder Quelle im selben Commit hier ergänzen.
window.AENDERUNGEN = [
  { d: "2026-12-17", t: "Bundesländer: Die Beschäftigung der 55- bis 64-Jährigen wird jetzt mit dem Vorjahr statt mit fünf Jahren davor verglichen (die Reihe entwickelt sich gleichmäßig, Jahressprünge sind selten Zufall). Trend, Bilanz und Gesamtbild können sich dadurch verschieben." },
  { d: "2026-12-17", t: "Korrektur: Beim Vergleich mit dem EU-Durchschnitt seit Amtsantritt („besser/schlechter als der EU-Schnitt“) wurde bei Monats- und Quartalsdaten der Durchschnitt Österreichs mit einem Einzelwert der EU verglichen. Jetzt wird für die EU derselbe Durchschnitt über die letzten Perioden gebildet. Bewertungen können sich dadurch verschieben." },
  { d: "2026-12-17", t: "Insolvenzen: Das Jahr 2026 wird als Hochrechnung des KSV1870 (7.007 Unternehmen, Datenstand 7.12.2026) angezeigt und ersetzt den Halbjahresvergleich. Der Vorjahresvergleich basiert damit auf einem noch nicht abgeschlossenen Jahr." },
  { d: "2026-12-16", t: "Neu: Warenkorb Einkauf (Mikro- und Miniwarenkorb, Statistik Austria), nur Österreich, ohne Wertung, zählt nicht im Ranking und in der Bilanz." },
  { d: "2026-12-16", t: "Neu: Preisniveau nach Warengruppen (Lebensmittel, Wohnen und Energie, Verkehr, Restaurants; EU-27 = 100, Eurostat) ohne Wertung sowie Inflation nach Warengruppen (Eurostat HVPI), die zwar angezeigt, aber nicht im Durchschnittsranking und in der Bilanz mitgezählt wird." },
  { d: "2026-12-16", t: "Neu: Gesetzesbeschlüsse sind mit Kennzahlen verknüpft (Zuordnung nach Stichwörtern im Titel). Keine Änderung an Zahlen oder Wertungen." },
  { d: "2026-12-16", t: "Neu: „Meine Sicht“ auch bei den Bundesländern. Kennzahlen ohne Wertung selbst werten, das Gesamtbild wird mit der eigenen Auswahl zusätzlich berechnet. Nur lokal im Browser, das Standard-Gesamtbild bleibt unverändert." },
  { d: "2026-12-16", t: "Neu: „Meine Sicht“ auf der Startseite. Bei Kennzahlen ohne Wertung kann jeder selbst festlegen, was besser ist. Nur lokal im Browser, die Standardansicht und alle Wertungen bleiben unverändert." },
  { d: "2026-12-16", t: "Bundesländer: Methodik ausgebaut (Wertung, Datenjahre, nominale Werte, Wien, Quellenqualität). Neu: Kennzeichen zur Quellenqualität je Kennzahl und CSV-Export. Keine Änderung an Zahlen oder Wertungen." },
  { d: "2026-12-16", t: "Zehn umstrittene Kennzahlen stehen jetzt ohne Wertung: Lebenshaltungskosten, Wachstum ohne Staat, Wahrgenommene Kriminalität, Insolvenzen im EU-Vergleich, Unternehmen pro 1.000 Einwohner, Bahnfahrten, Anteil öffentlicher Verkehr, Börsenwert, nicht börsennotierte Unternehmen, Kapitalgesellschaften gesamt. Sie zählen nicht mehr in Bilanz und Durchschnittsranking." },
  { d: "2026-12-16", t: "Einheitliche Begriffe: „Platz“ statt „Rang“, „Kennzahl“ statt „Fenster“. Keine Änderung an Zahlen oder Wertungen." },
  { d: "2026-12-16", t: "Begriff „umstritten“ nur noch für gewertete Kennzahlen (10). Kennzahlen ohne Wertung heißen so nicht mehr, ihre Richtung gilt als Ansichtssache. Keine Änderung an Zahlen oder Wertungen." },
  { d: "2026-12-16", t: "Neue Gruppe „Unterschiede Frauen und Männer“ (Beschäftigungslücke, Lohnunterschied): zählt in den Listen Ganz vorne / Ganz hinten als eine Kennzahl mit dem Mittel der Plätze. Beide ohne Wertung." },
  { d: "2026-12-16", t: "Zählung der Gruppen-Zähler (besser, schlechter, ohne Wertung) auf der Startseite: Varianten einer Kachel zählen jetzt in der Gruppe der Kachel (vorher in ihrer eigenen Gruppe)." },
  { d: "2026-12-15", t: "Ärztinnen und Ärzte sind ohne Wertung (vorher: mehr ist besser, Platz 3 zählte als Stärke). Folge: Eine Stärke weniger in der Bilanz." },
  { d: "2026-12-15", t: "Neue Gruppe „Gesundheitssystem“: Staatsausgaben Gesundheit, Gesundheitsausgaben je Einwohner, Krankenhausbetten, Ärztinnen und Ärzte, Pflegekräfte zählen in den Listen als eine Kennzahl (Mittel der Plätze). Alle ohne Wertung." },
  { d: "2026-12-15", t: "Bundesländer: Immobilienpreise und Straftaten sind ohne Wertung." },
  { d: "2026-12-15", t: "Wirtschaftsleistung pro Kopf ohne Wertung; neu: Wirtschaftsleistung je Erwerbstätigem (ohne Wertung)." },
  { d: "2026-12-15", t: "Bundesländer neu, alle ohne Wertung: Baubewilligungen, Gemeinde- und Genossenschaftswohnungen, Öffi-Jahreskarte des Landes, Kommunale Gebühren in vier Landeshauptstädten." }
];
