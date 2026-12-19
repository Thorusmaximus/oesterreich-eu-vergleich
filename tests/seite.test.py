"""Zählungen der Startseite prüfen (braucht Playwright): python3 tests/seite.test.py
Startet einen lokalen Server auf docs/, lädt index.html und prüft:
 1. Die Zähler (verbessert, verschlechtert, unverändert, ohne Wertung, ohne neuere Daten, von dir gewählt) ergeben zusammen die Zahl in "Werte seit Amtsantritt (N)".
 2. Kennzahlen ohne Wertung zählen ohne eigene Auswahl nie bei besser, schlechter oder unverändert.
 3. Die Kurzfassung nennt dieselben Zahlen wie die Zähler.
 4. Mit eigener Auswahl in "Meine Sicht" bleibt die Summe gleich.
"""
import re, subprocess, sys, time, os
from playwright.sync_api import sync_playwright
docs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs")
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8799"], cwd=docs, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); fehler = []
def zaehler(pg):
    z = {}
    for b in pg.query_selector_all("button.zb"):
        k = re.search(r"zb hb (\w+)", b.get_attribute("class")).group(1)
        z[k] = int(re.match(r"\d+", b.inner_text().strip()).group(0))
    return z
def pruefe(pg, name, eigen=False):
    pg.wait_for_timeout(3000)
    z = zaehler(pg)
    n = int(re.search(r"Werte seit Amtsantritt \((\d+)\)", pg.text_content(".hk")).group(1))
    if sum(z.values()) != n: fehler.append(f"{name}: Zähler {z} ergeben {sum(z.values())}, Überschrift sagt {n}")
    kurz = pg.inner_text(".hkurz")
    for wort, key in (("verbessert", "besser"), ("verschlechtert", "schlechter")):
        m = re.search(r"(\d+) Kennzahlen verbessert und (\d+) verschlechtert", kurz)
        if not m or int(m.group(1)) != z.get("besser", 0) or int(m.group(2)) != z.get("schlechter", 0): fehler.append(f"{name}: Kurzfassung passt nicht zu den Zählern ({kurz[:120]})"); break
    if not eigen:
        # Kennzahlen ohne Wertung (einzelne Kachel, keine Sammel-Kachel mit gewerteten Varianten): kein data-b mit besser/schlechter/gleich
        bad = pg.evaluate("""(()=>{const neu=new Set(DATEN.indikatoren.filter(i=>i.typ==='neutral'&&!i.art).map(i=>i.name));
          return [...document.querySelectorAll('.gruppe .kw')].filter(k=>neu.has(k.getAttribute('data-k'))&&k.getAttribute('data-b').split(' ').length===1&&/besser|schlechter|gleich/.test(k.getAttribute('data-b'))).map(k=>k.getAttribute('data-k')+':'+k.getAttribute('data-b'))})()""")
        if bad: fehler.append(f"{name}: Kennzahlen ohne Wertung zählen als gewertet: {bad[:5]}")
    return z
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 420, "height": 900}); pg = ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
        pg.goto("http://localhost:8799/index.html"); z0 = pruefe(pg, "ohne Auswahl")
        pg.evaluate("localStorage.setItem('sicht',JSON.stringify({geburtenrate:'h',staatsquote:'n',verguenstigtesWohnen:'h'}))")
        pg.goto("http://localhost:8799/index.html"); z1 = pruefe(pg, "mit Auswahl", eigen=True)
        if sum(z0.values()) != sum(z1.values()): fehler.append(f"Summe ändert sich durch Auswahl: {sum(z0.values())} -> {sum(z1.values())}")
        if z1.get("eigen", 0) != 3 and z1.get("besser", 0) + z1.get("schlechter", 0) + z1.get("gleich", 0) < z0.get("besser", 0) + z0.get("schlechter", 0) + z0.get("gleich", 0) + 3 - z1.get("kein", 0): fehler.append(f"Eigene Auswahl wird nicht gezählt: {z1}")
        if errs: fehler.append(f"JavaScript-Fehler: {errs}")
        b.close()
finally:
    srv.terminate()
if fehler: print("FEHLER:\n- " + "\n- ".join(fehler)); sys.exit(1)
print("OK: Zählungen stimmig", z0)
