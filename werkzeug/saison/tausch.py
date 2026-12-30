# Tauscht in einem Build ein Item, einen Stiefel oder eine Rune und zieht alle Stellen nach, an denen die App sie kennt.
#   python3 werkzeug/saison/tausch.py ROH "Neeko Mid" "Void Staff" "Horizon Focus"
#   python3 werkzeug/saison/tausch.py ROH            gleicht nur Namen, Bilder und Preise mit dem Spiel ab
# ROH ist der entpackte Zweig wissen-roh. Danach: node pruefe.mjs
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image

app, roh = Path(__file__).resolve().parents[2], Path(sys.argv[1])
klein = lambda n: re.sub(r"[^a-z]", "", n.lower())
lies, setz = (lambda f: (app / f).read_text("utf8")), (lambda f, t: (app / f).write_text(t, "utf8"))
stand = json.loads((roh / "saison/stand.json").read_text("utf8"))
zeichen = lambda n: json.dumps(n, ensure_ascii=False)
text = lies("daten.json"); daten = json.loads(text); aus = []

def spielname(n):
    if n in stand["items"]: return stand["items"][n][0]
    if n in stand["runen"]: return stand["runen"][n]
    sys.exit(f"„{n}“ gibt es im Spiel nicht (Patch {stand['version']}). Englischen Namen genau so schreiben wie in saison/stand.json.")

if len(sys.argv) > 2:
    setup, alt, neu = sys.argv[2:5]
    if "Zhonya" in neu: sys.exit("Zhonyas Stundenglas kommt in keinen Build.")
    if setup.startswith("Neeko") and alt == "Hextech Rocketbelt": sys.exit("Neekos Raketengürtel bleibt.")
    s = daten["setups"][setup]; rune = alt in s["runen"]
    if not rune and alt not in s["weg"] and alt != s["schuhe"]: sys.exit(f"{alt} steht nicht im Build {setup}.")
    if neu in s["runen"] + s["weg"]: sys.exit(f"{neu} steht schon im Build {setup}.")
    if rune != (neu in stand["runen"]): sys.exit("Runen lassen sich nur gegen Runen tauschen, Items nur gegen Items.")
    # nur im Block dieses Builds tauschen und nur in den Listen vor den Matchups
    a = text.index(f"{zeichen(setup)}: {{", text.index('"setups"')); b = text.index('"duelle"', a); block = text[a:b]
    if block.count(zeichen(alt)) != 1: sys.exit(f"{alt} kommt im Build {setup} {block.count(zeichen(alt))}-mal vor, bitte von Hand ändern.")
    text = text[:a] + block.replace(zeichen(alt), zeichen(neu)) + text[b:]; spielname(neu); aus.append(f"{setup}: {alt} wird {neu} ({spielname(neu)})")
    daten = json.loads(text)

builds = daten["setups"].values()
items = list(dict.fromkeys([n for s in builds for n in s["weg"] if n != "@"] + ["Ionian Boots of Lucidity", "Sorcerer's Shoes", "Plated Steelcaps", "Mercury's Treads"]))
runen = list(dict.fromkeys(n for s in builds for n in s["runen"]))

# Deutsche Namen: fehlende dazu, umbenannte richtigstellen
for n in items + runen:
    if n not in daten["namen"]: text = text.replace('"namen": {\n', f'"namen": {{\n    {zeichen(n)}: {zeichen(spielname(n))},\n', 1); aus.append(f"Name dazu: {spielname(n)}")
    elif (n in stand["items"] or n in stand["runen"]) and daten["namen"][n] != spielname(n):
        text = text.replace(f'{zeichen(n)}: {zeichen(daten["namen"][n])}', f"{zeichen(n)}: {zeichen(spielname(n))}", 1); aus.append(f'Umbenannt: {daten["namen"][n]} heißt jetzt {spielname(n)}')
json.loads(text); setz("daten.json", text)

# Ersatzsymbole, Farben und Runenbäume
sy = lies("js/symbole.js")
STERN, KREIS = "M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5z", "M24 7a17 17 0 1 0 .1 0zM24 16v16M16 24h16"
for n in items + runen:
    if not re.search(rf"^{re.escape(zeichen(n))}:", sy, re.M): sy = sy.replace("export const SYMBOLE = {\n", f"export const SYMBOLE = {{\n{zeichen(n)}:'{KREIS if n in runen else STERN}',\n", 1); aus.append(f"Ersatzsymbol dazu: {n}")
    if n in items and f"{zeichen(n)}: [" not in sy: sy = sy.replace("export const FARBEN = {\n", f'export const FARBEN = {{\n  {zeichen(n)}: ["#a46bea", "#5a2aa2"],\n', 1)
baeume = json.loads((roh / "saison/runen.json").read_text("utf8")) if (roh / "saison/runen.json").exists() else {}
for n in runen:
    teil = sy[sy.index("export const BAEUME"):]
    if zeichen(n) not in teil and n in baeume:
        neu_teil, z = re.subn(rf'(name: "{re.escape(baeume[n])}"[^\n]*runen: \[)', lambda m: f"{m[1]}{zeichen(n)}, ", teil, count=1)
        if z: sy = sy.replace(teil, neu_teil)
        else:  # ein Baum, den die App noch nicht hatte
            sy = sy.replace(teil, teil.replace("\n];", f',\n  {{ name: "{baeume[n]}", farbe: "#a07c2c", runen: [{zeichen(n)}] }}\n];', 1)); aus.append(f"Runenbaum dazu: {baeume[n]}")
setz("js/symbole.js", sy)

# Bilder und die Liste für unterwegs
sw = lies("sw.js")
for n in items + runen:
    ziel, quelle = app / "bilder/riot" / f"{klein(n)}.webp", roh / "saison" / f"{'rune' if n in runen else 'item'}-{klein(n)}.png"
    if not ziel.exists():
        if not quelle.exists(): sys.exit(f"Bild fehlt: {n}. Ablauf wissen.yml mit diesem Namen starten (Felder items oder runen).")
        b = Image.open(quelle)
        if n in runen: b.convert("RGBA").resize((160, 160), Image.LANCZOS).save(ziel, "WEBP", quality=86, method=6)
        else: b.convert("RGB").resize((64, 64), Image.LANCZOS).save(ziel, "WEBP", quality=88, method=6)
        aus.append(f"Bild dazu: {ziel.name}")
    if f'"bilder/riot/{klein(n)}.webp"' not in sw: sw = sw.replace('  "bilder/riot/aftershock.webp",', f'  "bilder/riot/{klein(n)}.webp", "bilder/riot/aftershock.webp",', 1)

sa = json.loads((roh / "items.json").read_text("utf8"))["items"]
nummer = {i["en"]: nr for nr, i in reversed(list(sa.items()))}
def braucht(nr): return [nr] + [x for t in sa[nr].get("v") or [] for x in braucht(t)]
ohne = [nr for n in items if n in nummer for nr in braucht(nummer[n]) if not (roh / "items" / f"{nr}.png").exists()]
if ohne: sys.exit(f"Bilder der Bauteile {', '.join(ohne)} fehlen. Ablauf wissen.yml mit dem neuen Item im Feld items starten, dann git checkout . und noch einmal.")

# Preise und Bauteile, danach alle Teile in die Liste für unterwegs
subprocess.run([sys.executable, str(app / "werkzeug/wissen_einbauen.py"), str(roh)], check=True, stdout=subprocess.DEVNULL)
for nr in json.loads(lies("laden.json"))["teile"]:
    if f'"bilder/teile/{nr}.webp"' not in sw: sw = sw.replace('"bilder/teile/1001.webp"', f'"bilder/teile/{nr}.webp", "bilder/teile/1001.webp"', 1)
setz("sw.js", sw)

# Der Dienst kennt dieselben Builds
dienst = lies("dienst/worker.js"); a = dienst.index("const SETUPS = {"); b = dienst.index("};", a) + 2
zeilen = [f'  {zeichen(k)}: [{zeichen(s["champion"])}, [{", ".join(zeichen(n) for n in s["weg"][1 if s["rolle"] == "support" else 0:] if n != "@")}]]' for k, s in daten["setups"].items()]
setz("dienst/worker.js", dienst[:a] + "const SETUPS = {\n" + ",\n".join(zeilen) + "\n};" + dienst[b:])

# Wird ein Item nirgends mehr gebaut, kann es trotzdem noch in Lektionen, Quiz oder Stücken stehen
if len(sys.argv) > 2 and alt not in items + runen:
    wort = daten["namen"].get(alt, alt); orte = [f.name for f in sorted((app / "js").glob("*.js")) if wort in f.read_text("utf8") or alt in f.read_text("utf8").replace(sy, "")]
    if orte: aus.append(f"{wort} steht in keinem Build mehr, wird aber noch erwähnt in: {', '.join(orte)}")
print("\n".join(aus) or "Nichts zu ändern.")
