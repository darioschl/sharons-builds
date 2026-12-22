"""Holt die runden Porträts aus dem Spiel, für alle Champions mit allen Skins.

Quelle: CommunityDragon (Spieldateien von Riot). Schreibt einen Bogen mit 64-Pixel-Feldern und
eine Liste, welches Feld zu welchem Champion gehört. Läuft über GitHub, siehe portraits.yml.
Aufruf: python werkzeug/portraits_holen.py ZIELORDNER
"""
import io, json, pathlib, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

BASIS = "https://raw.communitydragon.org"
FELD, SPALTEN = 64, 40
EIGEN = pathlib.Path(__file__).resolve().parent.parent / "js" / "champions.js"
norm = lambda n: re.sub(r"[^a-z0-9]", "", n.lower())


def hole(pfad, versuch=0):
    try:
        with urllib.request.urlopen(urllib.request.Request(BASIS + pfad, headers={"User-Agent": "sharons-builds"}), timeout=40) as r:
            return r.read()
    except Exception as f:
        if getattr(f, "code", 0) == 404 or versuch > 3:
            raise
        time.sleep(2 * (versuch + 1))
        return hole(pfad, versuch + 1)


def main(ziel):
    ziel = pathlib.Path(ziel)
    ziel.mkdir(parents=True, exist_ok=True)
    namen = [n.strip() for n in re.search(r"`([^`]+)`", EIGEN.read_text("utf-8")).group(1).replace("\n", "").split(",") if n.strip()]
    alle = json.loads(hole("/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-summary.json"))
    kuerzel = {norm(c["name"]): c["alias"].lower() for c in alle if 0 < c["id"] < 3000}
    fehlt = [n for n in namen if norm(n) not in kuerzel]
    neu = [c["name"] for c in alle if 0 < c["id"] < 3000 and norm(c["name"]) not in {norm(n) for n in namen}]
    print("Ohne Kürzel:", fehlt, "| Nicht in champions.js:", neu)

    def liste(name):
        a = kuerzel.get(norm(name))
        if not a:
            return []
        try:
            dateien = json.loads(hole(f"/json/latest/game/assets/characters/{a}/hud/"))
        except Exception as f:
            print("Keine Liste:", name, f)
            return []
        # name_circle.png, name_circle_12.png, auch mit Anhang wie name_circle_0.skins_name_skin7.png
        treffer = [d["name"] for d in dateien if d["type"] == "file" and re.search(r"_circle[^/]*\.png$", d["name"])]
        if not treffer:
            print("Keine runden Porträts:", name, [d["name"] for d in dateien][:12])
        return [(name, f"/latest/game/assets/characters/{a}/hud/{d}") for d in sorted(treffer)]

    with ThreadPoolExecutor(8) as p:
        paare = [x for l in p.map(liste, namen) for x in l]

        def bild(x):
            try:
                return Image.open(io.BytesIO(hole(x[1]))).convert("RGBA")
            except Exception as f:
                print("Fehlt:", x[1], f)
                return None

        bilder = list(p.map(bild, paare))
    gut = [(x, b) for x, b in zip(paare, bilder) if b]
    bogen = Image.new("RGB", (SPALTEN * FELD, -(-len(gut) // SPALTEN) * FELD))
    for i, (_, b) in enumerate(gut):
        b = b.resize((FELD, FELD), Image.LANCZOS)
        bogen.paste(b, (i % SPALTEN * FELD, i // SPALTEN * FELD), b)
    bogen.save(ziel / "bogen.png")
    (ziel / "liste.json").write_text(json.dumps([[x[0], x[1].rsplit("/", 1)[1]] for x, _ in gut], ensure_ascii=False), "utf-8")
    groessen = sorted({b.size for _, b in gut})
    print(f"{len(gut)} Porträts von {len({x[0] for x, _ in gut})} Champions, Größen {groessen[:8]}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "portraits-roh")
