# Builds nach einem neuen Patch prüfen

Die App zeigt sieben Builds: Neeko Support und Mid, Vex Mid und Support, Amumu Support, Morgana Support und Mid. Sie sollen immer zum Spiel passen. Gespielt wird auf dem Handy daneben, von einer Anfängerin: lieber ein ruhiger, gut geprüfter Build als jede Woche etwas anderes.

## 1. Was hat Riot geändert?

```
gh workflow run wissen.yml -R BESITZER/sharons-builds --ref main
```

Nach etwa einer Minute liegt das Ergebnis auf dem Zweig `wissen-roh`. Holen und auspacken:

```
git fetch origin wissen-roh --depth 1 && mkdir -p /tmp/roh && git archive FETCH_HEAD | tar -x -C /tmp/roh
```

`/tmp/roh/saison/patch.json` sagt, was seit dem letzten Mal neu, weg, umbenannt oder teurer geworden ist. `fehltImSpiel` muss am Ende leer sein: Was dort steht, zeigt die App, obwohl es das im Spiel nicht mehr gibt.

Ist `version` dieselbe wie `vorher` und steht nirgends etwas, dann gab es keinen Patch. Hat zusätzlich seit dem Datum bei `stand` in `daten.json` schon eine Prüfung mit diesem Patch stattgefunden, ist nichts zu tun: aufhören, nichts committen.

## 2. Was wird jetzt gebaut?

Für jeden der sieben Builds mit WebSearch nachsehen, zum Beispiel „Neeko support build Mobalytics“, „Vex mid build Blitz.gg“, „Morgana support runes Skill Capped“. Nur Seiten öffnen, die in den Suchergebnissen stehen. Mobalytics, Blitz.gg und Skill-Capped schreiben die Item-Namen aus; bei U.GG fehlen sie im Text. Beim Lesen auf den Patch achten: Zahlen vom alten Patch zählen nicht.

Getauscht wird nur, wenn alles davon stimmt:

- Zwei Seiten sagen unabhängig voneinander dasselbe, und beide nennen den aktuellen Patch.
- Dahinter stehen genug Runden (rund 500 für die Rolle). In den ersten Tagen einer Season ist das oft noch nicht so. Dann warten.
- Der Unterschied ist deutlich: Der neue Weg wird häufiger gebaut und gewinnt mindestens ein Prozent öfter, oder das alte Item gibt es nicht mehr.

Steht etwas unter `fehltImSpiel`, muss es ersetzt werden, auch wenn die Zahlen noch dünn sind. Dann das nehmen, was die meisten Seiten an dieser Stelle empfehlen.

## 3. Feste Regeln

- Nie Zhonyas Stundenglas, in keinem Build.
- Neeko behält den Hextech-Raketengürtel als erstes großes Item. Verschwindet er aus dem Spiel, nichts selbst entscheiden, sondern berichten.
- Kein Gefrorenes Herz früh bei Neeko. Auf viel Schaden von Gegnern reagieren nur die Schuhe, das macht die App von allein.
- Keine Items mit schwierigem Knopf. Ausnahme ist der Raketengürtel.
- Höchstens zwei Änderungen je Build und Durchgang.
- Deutsche Namen, so wie Riot sie schreibt. Das Werkzeug trägt sie selbst ein.

## 4. Tauschen

Neue Items oder Runen zuerst mit Bild holen, englische Namen, mit Komma getrennt:

```
gh workflow run wissen.yml -R BESITZER/sharons-builds --ref main -f items="Horizon Focus" -f runen="Dark Harvest"
```

Danach wieder holen und auspacken wie oben. Dann je Tausch ein Aufruf:

```
python3 werkzeug/saison/tausch.py /tmp/roh "Neeko Mid" "Void Staff" "Horizon Focus"
```

Das ändert `daten.json`, `js/symbole.js`, `sw.js`, `dienst/worker.js`, `laden.json`, `champions.json` und die Bilder. Ohne Build und Namen aufgerufen gleicht es nur Namen, Preise und Bilder ab; das bei jedem neuen Patch einmal machen. Bricht es ab: `git checkout . && git clean -fd bilder`, Ursache beheben, noch einmal.

Meldet es, dass ein Item in keinem Build mehr steht, aber noch erwähnt wird, die genannten Dateien ansehen. Steht dort ein Rat, der nicht mehr stimmt, den Satz anpassen. Geschichten und Scherze bleiben.

## 5. Abschließen

1. In `daten.json` ganz oben `patch` auf die ersten zwei Zahlen von `version` setzen (aus 17.1.1 wird 17.1) und `stand` auf das heutige Datum. Nur bei echter Prüfung ändern. Gab es für einen Build noch zu wenige Runden, das im Bericht sagen.
2. `cp /tmp/roh/saison/stand.json werkzeug/saison/stand.json`, damit der nächste Vergleich hier anfängt.
3. In `sw.js` die Zahl hinter `sharons-builds-` um eins erhöhen.
4. `node pruefe.mjs` muss mit „Alles in Ordnung.“ enden. Sonst nichts hochladen.
5. Commit, `git pull --rebase origin main`, `git push origin main`, warten bis der Ablauf `seite.yml` mit success fertig ist.

## Neue Modi

Riot hat im Januar 2027 einen neuen Ranglisten-Modus angekündigt. Meldet der Ablauf `seite.yml` „Neuer Modus“, fehlt dessen Nummer in `dienst/runde.mjs` bei `MODUS`. Welche Nummer es ist, steht in Riots Liste `queues.json`. Gehört sie zu einer Rangliste für Einzelspieler, dort „Rangliste“ eintragen.

## Was hier nie hineingehört

Alles in diesem Repository ist öffentlich: keine Schlüssel, keine Zugangscodes, keine Spielernamen.
