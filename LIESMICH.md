# Sharons Builds

Build-App für League of Legends mit Berni, Twi und Polina. Champions: Neeko (Mid, Support), Vex (Mid, Support), Amumu (Support), Morgana (Support, Mid).

Vier Bereiche: **Build** (Items, Runen, Fotos, Einkaufen) mit Berni, **Schule** mit Twi, **Zuhause** mit allen dreien und **Stats** mit Polina.

Reine Webseite ohne Bauschritt: ES-Module, CSS und JSON-Dateien mit den Daten.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `daten.json` | Builds, Runen, Matchups, deutsche Namen und Tipps |
| `spieler.json` | Sharons Ranglisten-Statistik über die ganze Saison |
| `woche.json`, `runden.json` | Zahlen für „Deine Woche“ und die Match History, holt GitHub jede halbe Stunde neu |
| `konfig.js` | Adresse des Dienstes für Fotos und laufende Runden |
| `js/logik.js` | Regeln für Schuhe, nächstes Item und Hinweise |
| `js/woche.js`, `js/wochenzahlen.js`, `js/runden.js` | Wochenrückblick, die Rechnung dazu und Match History |
| `js/frisch.js` | Hält die Runden frisch: schaut beim Öffnen, beim Zurückkommen in die App und alle drei Minuten nach. Mit `RIOT_KEY` und `RIOT_ID` bei Cloudflare ist eine Runde etwa eine Minute nach dem Ende da |
| `dienst/runde.mjs` | Macht aus Riots Antwort eine Runde. Dieselbe Datei nutzen GitHub und der Dienst |
| `js/stand.js`, `js/start.js`, `js/wer.js`, `dienst/stand.mjs` | Ein Spielstand für alle Geräte. Sharons Handy sichert ihn beim Dienst, Dario sieht ihn beim Öffnen und kann nichts daran ändern. Von jedem Tag bleibt einen Monat lang eine Sicherung im Speicher bei Cloudflare |
| `js/ansicht.js`, `js/app.js`, `js/blatt.js`, `stil.css`, `bereiche.css`, `index.html` | Oberfläche und Bedienung |
| `schule.json`, `js/schule.js`, `js/quiz.js` | Twis Schule: Hefte je Champion, Rundenplan, Gegner-Check, Quiz, Wörterbuch |
| `lektionen.json`, `js/lernen.js`, `lernen.css` | Twis Lernpfad: 32 Lektionen in fünf Kapiteln mit Bildern und je einer Frage, dazu 24 Situationen für „Was machst du?“ |
| `js/ueben.js` | Übungsplatz: Letzter Schlag, Zielen, Ausweichen, Kartenblick, Was machst du? und die Bunte Runde |
| `js/kampf.js`, `js/missionen.js`, `js/mission.js` | Missionen: Spielfeld in Echtzeit, neun Szenen in drei Stufen, Zeichnung und Steuerung |
| `js/kombos.js` | Kombo-Ecke: je Champion fünf Kombos und Rettungen als Clip, zum Mitmachen, allein und als Ernstfall |
| `momente.json`, `js/echt.js`, `werkzeug/momente.mjs` | Aufgaben aus Sharons eigenen Runden. Bei jeder neuen Runde kommen automatisch neue dazu, nur mit Champions, ohne Namen |
| `clips.json`, `js/clips.js` | YouTube-Clips mit Anhalten. Jede Szene hat Zeitmarke, Art und Beteiligte. Fällt ein Video weg, einfach den Eintrag löschen |
| `aufgaben.json`, `js/denkspiele.js`, `js/karte.js` | Reihenfolgen, Suchbilder und Kombo-Videos, dazu Augen stellen, sichere Wege, Blitz merken, Rein oder raus |
| `js/helfer.js`, `ueben.css` | Gemeinsames für alle Übungen |
| `js/welle.js`, `js/wellenlabor.js` | Wellen-Labor: rechnet eine Lane mit Minions, Türmen und zwei Spielerinnen aus. Dieselbe Rechnung zeigt auch die kleinen Filme in den Lektionen |
| `js/szenen.js` | Zeichnet Lane, Karte und Kampffeld für Lektionen und Übungen |
| `champions.json`, `bilder/champions/`, `bilder/faehigkeiten/` | Fähigkeiten aller Champions auf Deutsch, Porträts und Symbole |
| `js/frage.js` | „Frag Twi“ über den Dienst |
| `laden.json`, `js/einkauf.js`, `bilder/teile/` | Einkaufshilfe: Preise und Bauteile der Items |
| `js/ziele.js` | Herzen, Level, Wochenziele, Sticker, Lob und Tipps, alles ausgerechnet aus `runden.json` |
| `js/stickerliste.js`, `js/stickerbilder.js`, `js/sammelstand.js` | alle Sticker mit ihren Bedingungen, die bunten Zeichnungen dazu, und was außerhalb der Runden zählt |
| `js/kleider.js` | Sachen für den Kleiderschrank ab Level 18 |
| `js/zuhause.js`, `js/figuren.js`, `js/zeichen.js` | Zimmer, Album, Kleiderschrank und alle Zeichnungen |
| `js/geschenke.js`, `js/jahr.js` | Die zwei Geschenke in Zuhause (gehen am 24. Dezember 2026 um 16 Uhr auf) und „Dein Jahr 2026“ |
| `js/eier.js` | Twis Nest. Zählt Drachen ab dem 24. Dezember 2026, alle 12 Drachen schlüpft ein Kuscheltier. Neue Kuscheltiere kommen in die Liste `TIERE`, vor die Lane-Bande |
| `js/mythisch.js`, `js/gelenke.js`, `bilder/puppen/teile/` | Mythische Karten: spielt die kleinen Filme ab. Die Kuscheltiere bestehen dafür aus beweglichen Teilen |
| `bilder/champs/` | Riots Originalbilder der vier Champions. Neue holt `werkzeug/emotes_holen.mjs` |
| `bilder/champs/modell/` | Riots 3D-Modelle der vier, zerlegt in Kopf, Arme, Beine, Flügel und Schwanz. Maße und Gelenke stehen in `js/modelle.js` |
| `js/karten.js`, `karten.json`, `js/requisiten.js` | Kuschelkarten: Punkte, Booster-Packs, Karten, Kekse und Album |
| `js/alltag.js`, `beutel.css` | Was rund ums Spielen passiert ist und was davon schon geöffnet wurde. Zählt Runden ab dem 28. Dezember 2026, 5 Uhr |
| `js/beutel.js`, `js/funde.js`, `js/fund.js` | Der Beutel nach jeder Runde und der eine Platz im Zimmer, an dem immer höchstens eine Sache wartet: erst der Beutel, dann Feier, Gericht, Tagebuch, Comic |
| `js/puppen.js`, `bilder/puppen/`, `js/buehne.js` | Die Kuscheltiere mit gemalten Gesichtern und Hüten und die Bühne für Gericht und Comics |
| `js/leben.js` | Das lebendige Zimmer: 20 kleine Auftritte je nach Tageszeit. Ein Tipp ins Zimmer erwischt sie dabei |
| `js/gluecksbringer.js`, `js/orakel.js` | Wer in die Runde mitkommt, mit Siegquote, und Polinas Spruch vor jeder Runde |
| `js/kurier.js`, `js/kuriertexte.js`, `kurier.css`, `zeitung/` | Die Tageszeitung. Jeden Tag schreibt eine geplante Aufgabe eine Ausgabe nach `zeitung/JJJJ-MM-TT.json`, siehe `werkzeug/zeitung/ANLEITUNG.md`. Fehlt sie, baut die App selbst eine aus den Runden vom Vortag |
| `js/filmbau.js`, `bilder/kulissen/` | Macht aus einem Drehbuch in einer Ausgabe den kleinen Film, den `js/mythisch.js` abspielt |
| `js/regal.js` | Bernis Regal: Tagebuch, Comics, Zeitungen, Zeugnis, Glücksbringer und das Jahr 2026 |
| `js/tagebuch.js`, `js/tagebuchtexte.js`, `js/kritzel.js` | Bernis Tagebuch: nach jedem Spielabend eine Seite aus 221 Texten, mit Kritzelei |
| `js/koala.js`, `js/koalatexte.js` | Koalabernis Zeugnis: 117 Dinge, eins je Runde, danach eine Abschlussfeier |
| `js/gericht.js`, `js/gerichtstexte.js` | Das Kuschelgericht. Es tagt nur, wenn der Abend mit einer Niederlage aufhört |
| `js/serie.js`, `js/serientexte.js` | „Berni und Twi“: 40 Comics mit vier Bildern, alle vier Runden einer |
| `js/umarmung.js` | Umarmung von Darios Handy und der Schalter für 5 Karten pro Pack |
| `js/graphen.js`, `graphen.css` | Graphen in den Stats: Überblick, Vergleich und Rangverlauf. Gerechnet wird mit `runden.json`, der Rangverlauf steht in `woche.json` |
| `js/schloss.js`, `bilder/karten/` | Bilder, Texte und Werte der Karten, verschlüsselt. Geöffnet werden sie nur mit dem Zugangscode |
| `js/drache.js` | Die Drachenarten aus dem Spiel, für das Nest und die Missionen |
| `werkzeug/duo.json` | Runden bis zum 23. Dezember 2026, in denen Dario mitgespielt hat. Neue erkennt die Statistik selbst über `DUO` in `seite.yml`, mehrere Accounts mit Komma getrennt |
| `post.json` | Eine Nachricht an Sharon. Steht bei `text` etwas, liegt Zuhause ein Brief. Achtung: Das Repository ist öffentlich, jeder kann sie lesen. |
| `werkzeug/wissen_*`, `.github/workflows/wissen.yml` | Holt Fähigkeiten, Items und Preise nach einem Patch neu und baut sie ein |
| `js/foto.js`, `js/auftrag.js` | Foto verkleinern und auswerten, Aufträge an Claude |
| `js/portraits.js`, `bilder/portraits.json` | Erkennt die Champions im Tab-Foto direkt auf dem Gerät, mit den geschulten Daten |
| `werkzeug/portraits_*.py`, `.github/workflows/portraits.yml` | Holt die Porträts aus dem Spiel und schult die Erkennung neu, zum Beispiel nach neuen Champions oder Skins: Actions > Porträts > „Run workflow“ |
| `js/live.js`, `js/dienst.js` | Laufende Runde abfragen, Verbindung mit Zugangscode |
| `js/bilder.js`, `js/champions.js`, `bilder/riot/` | Riots Originalbilder, fest in der App |
| `js/symbole.js` | Gezeichneter Ersatz, falls ein Bild fehlt |
| `bilder/` | Berni, Twi und Polina, App-Icons, kleine Item-Bilder in `items/` |
| `sw.js`, `manifest.json` | Installation und Offline-Betrieb |
| `werkzeug/`, `.github/workflows/seite.yml` | Holt die Statistik und stellt die App online |
| `dienst/` | Dienst für Cloudflare: Fotos, Fragen an Twi und laufende Runden |
| `pruefe.mjs` | Prüft Daten und Regeln: `node pruefe.mjs` |

## Teil 1: GitHub

Damit laufen App, Builds, Wochenrückblick und Match History. Kein PC muss dafür an sein.

1. Neues öffentliches Repository `sharons-builds` anlegen und den Inhalt dieses Ordners hochladen, nicht den Ordner selbst. Der Ordner `.github` muss dabei sein.
2. Settings > Pages > Source: „GitHub Actions“ auswählen.
3. Auf developer.riotgames.com mit dem Riot-Konto anmelden und ein Produkt mit „Personal API Key“ registrieren. Der Entwicklungsschlüssel von der Startseite geht nur zum Testen, er läuft nach 24 Stunden ab.
4. Settings > Secrets and variables > Actions > „New repository secret“, zweimal:
   - `RIOT_KEY`: der Schlüssel
   - `RIOT_ID`: Sharons Riot-ID in der Form `Name#Kürzel`
5. Actions > Seite > „Run workflow“. Danach liegt die App unter `https://DEINNAME.github.io/sharons-builds/`.

GitHub holt die Zahlen jetzt jede halbe Stunde zwischen 7 und 1 Uhr nachts und stellt die App neu online. Bei viel Betrieb startet GitHub später oder lässt einen Lauf aus. Ohne Schlüssel läuft die App auch, nur Wochenrückblick und Match History bleiben auf dem letzten Stand. Passiert in einem öffentlichen Repository 60 Tage lang nichts, schaltet GitHub den Zeitplan ab. Jede Änderung, auch ein Build-Update, setzt die Frist zurück. Unter Actions lässt er sich wieder einschalten.

## Teil 2: Cloudflare

Nur nötig für die Foto-Auswertung, „Frag Twi“ und das Erkennen laufender Runden. Der Dienst läuft auf den Servern von Cloudflare, nicht auf dem eigenen PC, und braucht keinen Tunnel.

1. Bei Cloudflare unter Workers & Pages > Create application > „Import a repository“ das Repository `sharons-builds` auswählen.
2. Name: `sharon-dienst`. Root directory (Path): `dienst`. Dann Deploy. Den Zähler-Speicher legt Cloudflare selbst an.
3. Im Worker unter Settings > Variables and Secrets als Secret eintragen:
   - `ZUGANGSCODE`: ein selbst gewählter, langer Code für Sharons Handy
   - `ANTHROPIC_API_KEY`: für Fotos und Fragen, aus der Claude Console (platform.claude.com). Dort auch ein Ausgabenlimit setzen.
   - `RIOT_KEY` und `RIOT_ID`: wie bei GitHub, für laufende Runden und dafür, dass eine Runde gleich nach dem Spiel in der App ist
4. Die Adresse des Workers in `konfig.js` bei `DIENST` eintragen (seit dem 22.12.2026 erledigt).
5. Beim ersten Foto oder der ersten Frage an Twi fragt die App nach dem Zugangscode und merkt ihn sich.

Der Dienst nimmt höchstens 60 Fotos und 60 Fragen am Tag an und speichert nichts davon. Nach 20 falschen Codes ist für den Anschluss bis zum nächsten Tag Schluss. Ändert sich etwas im Ordner `dienst`, spielt Cloudflare es von selbst ein.

## Was die App im Spiel macht

- **Foto vor dem Spiel:** Champ Select oder Ladebildschirm. Im Ladebildschirm stehen alle zehn Champions fest.
- **Foto vom Tab:** nächstes Item, größte Gefahr und wem Sharon hilft. Sind Uhr und Gold im Bild, stellt sich der Rundenplan danach, und die Einkaufshilfe kennt das Gold. Gegner, die gerade nicht zu sehen sind, haben dort ein Fragezeichen. Darunter ist das Porträt nur abgedunkelt, deshalb erkennt die App den Champion auf dem Handy am Porträt. Geschult ist das mit den Porträts aus dem Spiel, alle Champions mit allen Skins. Ist ein Porträt nicht klar genug, nennt sie die Rolle, zum Beispiel „Achtung, der Jungler“.
- **Schuhe:** Sie wechseln nur, wenn mindestens vier von fünf Gegnern dieselbe Schadensart haben und mindestens drei davon viel aushalten. Gegen Squishies bleiben Zauberschuhe besser. Amumu wechselt schon bei vier Magiern.
- **Laufende Runde:** Ist die App offen, fragt sie alle 30 Sekunden nach. Startet eine Runde, stellen sich Champion, Schuhe und Matchup selbst ein, danach kommt das Ergebnis. Riot hat angekündigt, diese Abfrage abzuschalten. Antwortet sie nicht mehr, steht das unter „Stats“, und alles andere läuft weiter.

## Ausprobieren

Hinter die Adresse der App `?vorschau` hängen, dann gehen die Geschenke sofort auf. Das erste Ei schlüpft sofort. Mit `?vorschau=8` schauen beim zweiten zwei Augen heraus, mit `12` schlüpft es, mit `96` alle neun nacheinander. Gespeichert wird dabei nichts.

Weitere Vorschauen: `beutel` (eine Runde im Beutel), `beutel3` (drei Runden), `umarmung`, `karten-mehr` (5 Karten pro Pack) und `leben-NAME` für einen Auftritt im Zimmer, zum Beispiel `leben-wach`. Die Namen stehen in `js/leben.js`.

## Umarmung und 5 Karten pro Pack

Beides steht nur auf Darios Handy, ganz unten in Zuhause. Der Schalter gilt ab dem nächsten Pack und lässt sich jederzeit zurückstellen. Gemerkt wird das im Speicher des Dienstes unter `dario`.

## Neue Module

Jede neue Datei in `js/` kommt in die Liste in `sw.js` und als `modulepreload` in `index.html`. `pruefe.mjs` sagt, wenn dort etwas fehlt. Bei jedem Hochladen die Zahl hinter `sharons-builds-` in `sw.js` um eins erhöhen.

## Lernpfad und Übungsplatz

Was Sharon gelernt hat, steht nur auf ihrem Handy (`sharon-lernen` im Speicher des Browsers). Jede Lektion bringt 5 Herzen, jeder neue Stern beim Üben auch 5. Der Vorschlag ganz oben richtet sich nach ihren letzten zehn Runden, zum Beispiel wenn darin kaum Kontroll-Augen standen. Neue Lektionen kommen einfach in `lektionen.json` dazu, `pruefe.mjs` sagt, wenn etwas nicht passt. Im Wellen-Labor ist alles vereinfacht: Leben und Schaden der Minions sind gerundet, damit man das Prinzip in einer halben Minute sieht.

## Auf dem iPhone

Seite in Safari öffnen, Teilen antippen, dann „Zum Home-Bildschirm“.

## Daten

| Was | Quelle |
| --- | --- |
| Builds und Runen | OP.GG, Emerald und höher, Patch 16.24 |
| Matchups Neeko Support, Vex Mid, Amumu Support (`duelle`) | OP.GG, alle Ränge, Patch 16.24 |
| Matchups Neeko Mid | OP.GG, Emerald und höher, nur fünf Gegner |
| Matchups Morgana Support | OP.GG, alle Ränge, Patch 16.24 |
| Matchups Morgana Mid | OP.GG, alle Ränge, nur zehn Gegner |
| Zweite Meinung Neeko Support (`gegenprobe`) | U.GG, Emerald und höher |
| Sharons Stats | OP.GG |
| Deine Woche, Match History, Herzen, Sticker | Riot, alle Runden seit dem 8. Januar 2026 |
| Fähigkeiten, Items, Preise | Riot Data Dragon |
| Wer viel aushält (`zaeh`) | Riots Klassen Tank und Kämpfer, ohne Yasuo, Yone, Master Yi, Nilah und Jayce |

Für Vex Support gibt es keine Matchups, weil dort zu wenige Spiele zusammenkommen.

Die Zahlen sind immer die Winrate des eigenen Champions, nicht die des Gegners. `pruefe.mjs` schlägt an, wenn das vertauscht ist. „Wird schwer“ oder „liegt dir“ sagt die App nur, wenn der Abstand zum Schnitt größer ist als der Zufall und die zweite Quelle nicht widerspricht.

Bilder: Riots Data Dragon, Version 16.24.1. Porträts zum Schulen der Erkennung: CommunityDragon, Patch 16.24.

Schrift: Gabarito, SIL Open Font License (`schrift/LIZENZ.txt`).

Töne (`toene/`): 548 kleine Geräusche und Musikstücke, nichts Gesprochenes. Aufnahmen aus dem [SFX Kit](https://github.com/wyzowl/sfx-kit) von Wyzowl (CC0), von [Kenney](https://kenney.nl) (CC0), aus der [FilmCow Royalty Free Sound Effects Library](https://filmcow.itch.io/filmcow-sfx) (lizenzfrei nutzbar, hier zugeschnitten und nur als Teil der App) und einzelne gemeinfreie Aufnahmen (CC0) aus [ESC-50](https://github.com/karolpiczak/ESC-50). Die Musikschleifen sind eigene kleine Stücke aus Einzeltönen des SoundFonts FluidR3 GM von Frank Wen über [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts), CC BY 3.0. Wann was klingt, liest `js/klang.js` aus der Beschreibung eines Films ab. Der Ton ist am Anfang aus und wird mit dem Lautsprecher eingeschaltet.

## Rechtliches

Sharons Builds ist kein offizielles Produkt von Riot Games. Riot Games und alle zugehörigen Marken gehören Riot Games, Inc.

## Kuschelkarten

Die Seite ist öffentlich, die Karten sind privat. Deshalb liegt alles darüber verschlüsselt in `bilder/karten/`. Die App fragt beim ersten Öffnen einmal nach dem Zugangscode, holt damit den Bilderschlüssel beim Dienst und merkt ihn sich. Danach ist auf diesem Gerät immer alles offen. Noch einfacher geht es mit einem persönlichen Link: `https://darioschl.github.io/sharons-builds/#code=DEINCODE` einmal öffnen, dann fragt niemand mehr. Ohne Code ist nur der Knopf „Kuschelkarten freischalten“ zu sehen.

Ansehen, ohne dass etwas gespeichert wird: `?vorschau=karten` (drei Packs wie beim Start), `?vorschau=karten-viele` (60 Packs) und `?vorschau=karten-alle` (alle Karten schon im Album). Den Code braucht man dafür auch.

Im Album gibt es vier Reiter: Unsere, Sonder, Kluft und Mythisch. Bei den Karten aus der Kluft legt die App Riots Originalbilder an die Stellen, die in der Karte stehen. Mythische Karten haben zusätzlich einen Film (`filme/name.json` und `filme/film-name.webp`), der läuft, solange die Karte offen ist. Wer am Gerät Bewegung reduziert hat, sieht auf der Karte das Standbild und den Film erst im großen Bild.

Karten ändern oder neue Bilder aufnehmen:

1. Ein Ordner außerhalb des Repositorys enthält `karten.json` (Texte, Werte, Chancen), `bilder/` und `schluessel.txt`. Zu jeder Karte mit Bild gehören drei Dateien: `name.webp` (816 × 684), `name-klein.webp` (270 × 360) und `name-gross.webp`.
2. `node werkzeug/karten-packen.mjs <ordner> <ordner>/schluessel.txt` prüft alles und schreibt die verschlüsselten Dateien. Ausgeschnittene Figuren für Comics und Zimmer liegen im Ordner unter `extra/`. Nur wenn der Dienst ein neues Schloss hat, kommt als dritte Angabe der offene Teil dazu, den er unter `/schloss` zeigt.
3. `node pruefe.mjs` passt auf, dass in `bilder/karten/` nichts Unverschlüsseltes liegt.

In `karten.json` steht nur, ob die Karten an sind (`an`), ab wann Punkte zählen (`ab`) und der verpackte Schlüssel. Das Schloss selbst liegt im Speicher des Dienstes. Wird dieser Speicher gelöscht, legt `/schloss?neu` ein neues an, danach einmal neu packen.
