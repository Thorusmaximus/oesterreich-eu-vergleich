# Tests

- `node tests/daten.test.js`: Grundregeln auf `docs/daten.json` (keine Abhängigkeiten).
- `python3 tests/seite.test.py`: Zählungen der Startseite (braucht Playwright mit Chromium). Fängt zum Beispiel den Fehler ab, dass Kennzahlen ohne Wertung bei „unverändert“ gezählt werden.

Vor größeren Änderungen an Zählung, Bilanz oder „Meine Sicht“ beide ausführen.
