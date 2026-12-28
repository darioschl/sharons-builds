# Zeigt den Film einer Ausgabe als Bilderbogen: python3 werkzeug/zeitung/blick.py zeitung/2026-12-29.json [ziel.png]
# Braucht playwright mit Chromium und Pillow. Fehlt das, reicht die Prüfung mit neu.mjs.
import sys, io, json, threading, functools, http.server, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
wurzel = pathlib.Path(__file__).resolve().parents[2]
class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Still, directory=str(wurzel)))
threading.Thread(target=s.serve_forever, daemon=True).start()
a = json.load(open(sys.argv[1])); film = a.get("film", a); ziel = sys.argv[2] if len(sys.argv) > 2 else "/tmp/zeitung.png"
with sync_playwright() as p:
    b = p.chromium.launch(); t = b.new_page(viewport={"width": 420, "height": 360}); t.on("pageerror", lambda e: print("Fehler:", e))
    t.goto(f"http://127.0.0.1:{s.server_port}/werkzeug/zeitung/schau.html"); t.wait_for_function("window.bereit")
    d = t.evaluate("D=>lade(D)", film); n = 12; bogen = Image.new("RGB", (4 * 424, 3 * 380), "#fff"); m = ImageDraw.Draw(bogen)
    for i in range(n):
        z = d * (i + 0.6) / n; t.evaluate("z=>f.zeige(z)", z); bild = Image.open(io.BytesIO(t.screenshot()))
        bogen.paste(bild, (424 * (i % 4), 380 * (i // 4) + 16)); m.text((424 * (i % 4) + 4, 380 * (i // 4) + 2), f"{z:.1f} s", fill="#000")
    b.close()
bogen.save(ziel); print(ziel)
