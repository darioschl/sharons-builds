# Macht aus den Dateien von wissen_holen.mjs, was die App braucht: champions.json, laden.json und die Bilder dazu.
# Aufruf: python3 werkzeug/wissen_einbauen.py <Ordner mit den Dateien>
import json, re, sys
from pathlib import Path
from PIL import Image

von, app = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
daten = json.loads((app / "daten.json").read_text("utf8"))
champions = json.loads((von / "champions.json").read_text("utf8"))
items = json.loads((von / "items.json").read_text("utf8"))
klein = lambda n: re.sub(r"[^a-z]", "", n.lower())

def kurz(text, laenge=150):
    text = re.sub(r"%[^%\s]*%\s*", "", text.replace("&nbsp;", " "))
    text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", text)).strip()
    saetze, aus = re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ„])", text), ""
    for s in saetze:
        if aus and len(aus) + len(s) > laenge: break
        aus = f"{aus} {s}".strip()
    return aus

# Je Champion: Titel und fünf Fähigkeiten (Passiv, Q, W, E, R) mit Namen und kurzer Beschreibung
wissen = {n: [c["titel"], [[f[0], kurz(f[1])] for f in [c["passiv"], *c["f"]]]] for n, c in champions["champions"].items()}
zeile = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
(app / "champions.json").write_text("{\n" + ",\n".join(f"{zeile(n)}:{zeile(w)}" for n, w in wissen.items()) + "\n}\n", "utf8")

# Alle Items aus den Builds mit ihren Bauteilen: deutscher Name, Preis und Teile
alle = items["items"]
nach_en = {}
for nr, i in alle.items(): nach_en.setdefault(i["en"], nr)
builds = sorted({n for s in daten["setups"].values() for n in s["weg"] if n != "@"} | {"Ionian Boots of Lucidity", "Sorcerer's Shoes", "Plated Steelcaps", "Mercury's Treads"})
teile, laden = {}, {}
def nimm(nr):
    i = alle[nr]
    teile[nr] = [i["n"], i["g"], i.get("v") or []]
    for t in teile[nr][2]: nimm(t)
for n in builds:
    if n in nach_en and alle[nach_en[n]]["g"] > 0:
        laden[n] = nach_en[n]
        nimm(nach_en[n])
for nr in ["2055", "2003", "1056", "3865", "1001"]: nimm(nr)
# Die Items selbst haben schon ein Bild in bilder/riot, hier geht es um die Teile
(app / "laden.json").write_text(json.dumps({"version": items["version"], "builds": laden, "teile": teile}, ensure_ascii=False, indent=1) + "\n", "utf8")

def bild(quelle, ziel, groesse, guete=82):
    ziel.parent.mkdir(parents=True, exist_ok=True)
    b = Image.open(quelle).convert("RGB")
    if b.width != groesse: b = b.resize((groesse, groesse), Image.LANCZOS)
    b.save(ziel, "WEBP", quality=guete, method=6)
for f in sorted((von / "portraets").glob("*.png")):
    # der Rand der Porträts ist schwarz
    b = Image.open(f).convert("RGB"); r = round(b.width * .045)
    ziel = app / "bilder/champions" / f"{klein(f.stem)}.webp"; ziel.parent.mkdir(parents=True, exist_ok=True)
    b.crop((r, r, b.width - r, b.height - r)).resize((104, 104), Image.LANCZOS).save(ziel, "WEBP", quality=78, method=6)
for f in sorted((von / "faehigkeiten").glob("*.png")): bild(f, app / "bilder/faehigkeiten" / f"{f.stem.lower()}.webp", 64)
for nr in teile: bild(von / "items" / f"{nr}.png", app / "bilder/teile" / f"{nr}.webp", 64)
print(len(wissen), "Champions,", len(laden), "Items,", len(teile), "Teile")
fehlt = [n for n in wissen if not (app / "bilder/champions" / f"{klein(n)}.webp").exists()]
print("Ohne Porträt:", fehlt, "| ohne Tipp:", [n for n in wissen if n not in daten["tipps"]])
