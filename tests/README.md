# Tests

- `node tests/daten.test.js`: Grundregeln auf `docs/daten.json` (keine Abhängigkeiten).
- `python3 tests/seite.test.py`: Zählungen der Startseite (braucht Playwright mit Chromium). Fängt zum Beispiel den Fehler ab, dass Kennzahlen ohne Wertung bei „unverändert“ gezählt werden.

Vor größeren Änderungen an Zählung, Bilanz oder „Meine Sicht“ beide ausführen.

## Automatisch in GitHub Actions

- `.github/workflows/tests.yml` führt beide Tests bei jeder Änderung an `docs/`, `tests/` oder `update.js` aus (roter Haken am Commit bei einem Fehler).
- `.github/workflows/update.yml` führt `tests/daten.test.js` direkt nach `update.js` aus. Schlägt er fehl, wird nichts committet, die bisherigen Daten bleiben online.
- Hinweis: GitHub Pages veröffentlicht direkt aus dem Branch `main`. Ein roter Test macht eine Änderung sichtbar, hält sie aber nicht auf. Dafür müsste Pages auf „GitHub Actions“ als Quelle umgestellt werden.

## Weitere Skripte im Workflow

- `node sitemap.js` erzeugt `docs/sitemap.xml` (Adresse der Seite über die Umgebungsvariable `SEITE_URL` änderbar, Standard ist die GitHub-Pages-Adresse).
- `node revisionen.js` vergleicht `docs/daten.json` mit dem Stand im letzten Commit und schreibt rückwirkend geänderte Werte nach `docs/revisionen.json`.
- `update.js` schreibt nach jedem Lauf `docs/quellen-protokoll.json`.
