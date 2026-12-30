# Eine Ausgabe der Tageszeitung schreiben

Jeden Tag liegt in der App eine neue Zeitung, der Kuschelkurier. Eine Ausgabe ist eine Datei `zeitung/JJJJ-MM-TT.json`. Muster: `zeitung/2026-12-28.json`. Fehlt sie, baut die App ab 7 Uhr selbst eine aus festen Texten. Die geschriebene soll spürbar besser sein: ein neuer Einfall, ein eigener kleiner Film, und alles passt zusammen.

## Ablauf

1. Zahlen vom Vortag holen. `runden.json` im Repository ist alt, die frischen Zahlen stehen als Meldung „Gestern“ am letzten Lauf des Workflows „Seite“ (`werkzeug/zeitung/gestern.mjs`). `zahlenVon` sagt, wie frisch sie sind.
   Dazu `node werkzeug/zeitung/festtag.mjs JJJJ-MM-TT` fragen, ob in der App ein Quatsch-Feiertag ist (Kopfstandtag, Welt-Pau-Tag und so weiter). Dann dreht sich die Geschichte darum, ohne den Namen des Tages vorher anzukündigen.
2. Die letzten sieben Ausgaben ansehen. Nichts davon wiederholen: keine Schlagzeile, keinen Witz, keine Kulisse der letzten drei Tage, nicht zweimal hintereinander denselben Reporter.
3. Eine Geschichte ausdenken. Alles andere in der Ausgabe darf darauf anspielen, muss aber nicht.
4. Datei schreiben, dann prüfen: `node werkzeug/zeitung/neu.mjs zeitung/JJJJ-MM-TT.json`. Das trägt sie auch ins Verzeichnis ein.
5. Film ansehen: `python3 werkzeug/zeitung/blick.py zeitung/JJJJ-MM-TT.json /tmp/zeitung.png` macht einen Bilderbogen. Verdeckt eine Sprechblase ein Gesicht, steht jemand in der Luft oder ragt etwas aus dem Bild, dann nachbessern und wieder ansehen. Lässt sich Chromium nicht starten, reicht die Prüfung aus Schritt 4.
6. `node pruefe.mjs` muss „Alles in Ordnung“ sagen.

## Für wen

Für eine Anfängerin, die vor allem Neeko, Vex, Amumu und Morgana spielt, meistens Support. Für alle Kuscheltiere ist sie „Mama“. Sie soll morgens lachen. Witze gehen nie auf ihre Kosten: Über viele Tode darf man lachen, aber schuld sind das WLAN, der Pilz oder der Jungler, und am Ende ist die Bande stolz auf sie.

Witzig wird es durch das Konkrete und Verdrehte, nicht durch Ausrufezeichen. Einer nimmt etwas zu wörtlich, einer weiß es besser, einer schläft dabei ein. Kurze Sätze, gesprochenes Deutsch, keine Floskeln, keine Gedankenstriche. Lieber ein guter Witz als drei halbe.

## Die Bande

- **Berni** (Bär, sie): lieb, ein bisschen langsam im Kopf, liebt Mama über alles, isst ständig. Dario mag sie nicht, sie erträgt ihn. Sie meint es nie böse, sie meint es ernst.
- **Twi** (Igel, er): Bernis Mann, laut. Schreit in GROSSBUCHSTABEN mit !!!, ist immer viel zu früh wach: „Was?! Seid ihr schon wach?!“
- **Polina**: sagt nur „Pau“. Alle tun so, als wäre es tiefgründig.
- **Pandoria** (Panda, sie): spricht nur Englisch, versteht aber Deutsch. Trocken, müde, will nicht umarmt werden.
- **Teddy**: spricht nie. In der Zeitung hat er ein leeres Feld oder ein Bild, im Film spielt er Pantomime. Nie eine Sprechblase für Teddy.
- **James Charlie** (Schwein): sagt „Oink“. Er ist Darios Kopfkissen und leidet darunter.
- **Koalaberni**: kann nichts, schläft meistens, hat einen dicken Bauchnabel. Erklärt gern Dinge, die er nicht verstanden hat.
- **Brownie** (Braunbär auf vier Beinen): hält sich für einen Hund. „Wuff.“
- **Fred** (grauer Kater) stupst Dinge vom Tisch. **Duff Duff** (schwarz-weiß) ist rund und liegt im Weg.
- **Dario** ist Mamas Freund und spielt oft mit. Berni und James Charlie dürfen ihn liebevoll aufziehen.
- **Neeko** redet von sich in der dritten Person, verkleidet sich, mag alle und alles zu essen. **Vex** findet Freude anstrengend. **Amumu** weint und sucht Freunde. **Morgana** ist streng, hält alle drei Sekunden fest und hat Ärger mit ihrer Schwester.

## Die Felder

| Feld | Inhalt | Höchstens |
| --- | --- | --- |
| `tag` | Datum der Ausgabe | |
| `titel` | Schlagzeile, wie echte Zeitungen sie schreiben würden | 64 Zeichen |
| `von` | Wer berichtet: Berni, Twi, Brownie, Koalaberni … | |
| `text` | ein bis drei kurze Absätze in der Stimme des Reporters | 340 je Absatz |
| `bildtext` | trockener Satz unter dem Film | 90 |
| `preis` | „2 Kekse“, „1 Umarmung“ | 26 |
| `film` | der kleine Film, siehe unten | |
| `wetter` | Pandoria, Englisch, einfache Wörter | 130 |
| `polina` | Kolumne aus lauter Pau, höchstens ein deutscher Satz dazwischen | 130 |
| `horoskop` | `{"Vex": "…"}`, ein oder zwei der vier Champions | 120 |
| `koala`, `brownie`, `james` | eine oder zwei dieser Rubriken | 130 |
| `teddy` | Name eines Dings oder `""` für das leere Feld | |
| `anzeigen` | drei bis fünf `["Anfang", "Rest"]` | 110 |
| `extra` | selten: `[{"titel": "…", "text": "…"}]` für Feiertage oder ein Interview | 240 |
| `tipp` | etwa jeden zweiten Tag: ein echter, richtiger Tipp fürs Spiel, passend zu gestern | 170 |

Den Sportteil mit Runden, Siegen, Assists und Drachen rechnet die App selbst aus. Zahlen im Text müssen zur Meldung „Gestern“ passen. Sind die Zahlen alt oder fehlen sie, dann nichts über gestern behaupten, sondern eine Geschichte ohne Spiel schreiben. Hat sie nicht gespielt, ist das kein Vorwurf, sondern ein Sofatag.

## Der Film

6 bis 16 Sekunden, am besten 11 bis 14, mit Anfang, Wendung und Pointe. Er läuft in Schleife, ein schwarzer Kreis schließt sich am Ende von selbst. Geräusche entstehen von allein, siehe „ton“. Bitte jeden Tag eine neue Idee, nicht nur zwei, die nebeneinanderstehen und reden: Etwas fällt um, jemand wird aufgegessen (nur Kekse), ein Trick geht schief.

Das Bild ist 1400 breit. Zu sehen ist y von 330 bis 1530. Wer steht, steht mit den Füßen auf y 1420 bis 1500. Eine Figur ist 250 bis 440 breit (`b`), zwei bis vier Figuren passen gut nebeneinander, etwa auf x 330, 700 und 1070. Außerhalb des Bildes warten heißt x −260 oder 1660.

```json
{
  "kulisse": [[0, "kueche"], [7, "wiese"]], "blenden": [7], "dauer": 13, "standbild": 5,
  "figuren": [
    { "wer": "berni", "x": 400, "y": 1460, "b": 390, "hut": "koch",
      "gesicht": [[0, "froh|smile"], [4, "schock|o", [0.7, 0]]],
      "weg": [[0], [2], [3, { "x": 700 }, "o"]],
      "gesten": [[2, 3, "lauf"], [4, 6, "zitter", 0.6]] },
    { "wer": "vex", "x": 1000, "b": 340, "gesicht": [[0, "nerv"]], "arme": "huefte" }
  ],
  "dinge": [{ "was": "keks", "x": 700, "y": 900, "b": 160, "von": 1, "bis": 5, "weg": [[1, { "y": 400 }], [1.6, { "y": 900 }, "b"]] },
            { "was": "text", "text": "3x SIEG", "x": 700, "y": 640, "b": 130, "von": 8 }],
  "sagt": [{ "von": 4, "bis": 6.4, "wer": "berni", "text": "Wer war das?" }],
  "effekte": [{ "art": "konfetti", "von": 8 }, { "art": "staub", "bei": 1.6, "x": 700, "y": 1000 }],
  "beben": [[1.6, 2, 0.6]]
}
```

- `gesicht`: `[Zeit, "Augen|Mund", [Blick x, Blick y]]`. Champions haben stattdessen einen Namen (`"nerv"`): Er bestimmt Augenlider, Tränen und die kleine Reaktion, die kurz über dem Kopf auftaucht wie im Spiel. `"stumm": true` lässt sie weg.
- Champions stehen als ganze Figuren aus dem Spiel da, mit beweglichen Armen, Beinen und Flügeln. `b` ist die Breite des Körpers: Neeko und Morgana werden rund 1,9-mal so hoch, Vex 1,6-mal, Amumu 1,5-mal. `arme` nimmt runter, hoch, offen, huefte, weit, vorn oder zu, auch als Paar (`["hoch", "huefte"]`), `beine` nimmt steht, sitzt, rennt, haengt oder schwebt.
- `weg`: `[Zeit, { x, y, s, r, o, w, h }, Art]`. s ist die Größe (1 normal), r die Drehung in Grad, o die Deckkraft. Ein Eintrag ohne Klammer hält den Stand davor. Arten: `s` weich, `o` bremst ab, `i` wird schneller, `b` prallt auf, `p` federt, `a` holt aus, `l` gleichmäßig, `-` springt.
- `gesten`: `[von, bis, Name, Stärke]`.
- `sagt`: Die Blase steht von selbst über dem Kopf. Verdeckt sie jemanden, dann `x` und `y` dazuschreiben. `laut` ist für Twi, `leise` für Geflüster. Immer nur eine Blase zur Zeit, kurz halten, 2 bis 3 Sekunden stehen lassen.
- Kommt eine Figur zweimal vor, zum Beispiel nach einem Ortswechsel, bekommt jede einen eigenen `name`, und bei `sagt` steht dieser Name unter `wer`.
- `von` und `bis` gibt es bei Figuren und Dingen, `vorne: true` stellt jemanden nach vorn, `spiegel: true` dreht ihn um.
- `ton`: Geräusche entstehen von selbst, darum braucht es meistens nichts: Schritte je nach Boden der Kulisse, Sprünge, Stürze, Sprechblasen (jede Figur klingt anders), Wetter, Effekte, Beben, und alles, was groß im Bild steht (`KLIRR!`, `PLATSCH!`, `DING DONG!`). Nur was man daran nicht erkennt, kommt dazu, zwei bis sechs Stück: `"ton": [[2.4, "toaster", 0.7], [5, "schnurren", 0.5]]`, also Sekunde, Name, Lautstärke (bis 1) und wenn nötig Tempo (0.5 bis 2). Bei Schleifen ist das Vierte die Dauer in Sekunden: `[3, "hahn_wasser", 0.4, 2.5]`. Immer den Grundnamen, nie `_2`. `"still": ["schnarch"]` schaltet ein automatisches Geräusch ab, `["alles"]` alle. Keine Stimmen, nie mehr als fünf in einer Sekunde.
  - Küche: `toaster`, `ofen`, `topf`, `besteck`, `teller`, `glas`, `giessen`, `schluerfen`, `knusper`, `tuete`, `korken`, `papier_knuell`
  - Zuhause: `tuer_auf`, `tuer_zu`, `klopf`, `klingel`, `wecker`, `telefon`, `schalter`, `sofa`, `stuhl`, `kiste`, `poltern`, `scherben`, `taste`, `foto`
  - Tiere: `miau`, `schnurren`, `kratzen`, `wuff`, `schaf`, `hahn`, `frosch`, `quietschtier` (James Charlie), `bongo` (Polina)
  - Lustiges: `wabbel`, `flutsch`, `troete`, `quietschhammer`, `pfeife_hoch`, `pfeife_runter`, `boing`, `hatschi`, `ballon_quietsch`
  - Gefühle: `tada`, `jingle_froh`, `jingle_ohje`, `jingle_frage`, `jingle_spannend`, `ohno`, `richtig`, `falsch`, `applaus`, `glitzer`, `herz`
  - Schleifen: `regen`, `wind`, `wellen`, `feuer`, `fahren`, `hahn_wasser`, `blubbern`, `sauger`, und Musik nur, wenn im Bild welche spielt: `musik`, `disko`, `walzer`, `schlaflied`, `jahrmarkt`, `detektiv`. Alle Namen stehen in `js/klangliste.js`.
- `standbild`: die Sekunde, die am besten allein wirkt. Sie wird gezeigt, wenn jemand bewegte Bilder abgeschaltet hat.
- `sharon`, `dario`, `fred` und `duff` sind nur auf freigeschalteten Handys zu sehen. Der Film muss auch ohne sie funktionieren. Ihre Gesichter ändern sich nie, sie bekommen keine Hüte, und nichts soll sie lächerlich machen. Der Bilderbogen zeigt sie nicht, also rechts und links genug Platz lassen und keine Blase davorsetzen (sharon ist bei b 430 etwa 750 hoch).
- Von `sharon` gibt es mehrere Bilder, `"bild": "ganz"` sucht eins aus. Nimm jeden Tag ein anderes, das zur Szene passt: `stand` (Pulli, steht), `ganz` (von Kopf bis Fuß mit Tasche), `sitzt` (Arme verschränkt, Kopf schräg, gut für Sofa und Bett), `boden` (sitzt auf dem Boden), `park` und `treppe` (bis zur Hüfte, gut hinter Tisch, Mauer oder Sofa), `schal` (Winter, großes Gesicht am unteren Rand), `pelz` (schick, oben gerade abgeschnitten, deshalb an den oberen Rand oder etwas davor), `kappe` (Selfie, am besten groß in der Mitte), `blick` (schaut zur Seite, unten rund), `hand` (greift nach vorn, muss am linken Rand anliegen: x = halbe Breite) und `handr` (dasselbe am rechten Rand). Dazu kommen `zunge` (streckt die Zunge raus, unten rund), `schnute` (Kussmund, unten rund), `peace` und `lehnt` (bis zur Hüfte, zwinkert), `haengt` (hängt lachend an den Händen, oben links festmachen: Seil, Ast, Drache) und `bowling` (von der Seite mit Kugel, schaut nach rechts). Neu und noch kaum benutzt, also gern nehmen: von Kopf bis Fuß `huefte` (Hände in den Hüften, 2,2), `wiese` (beugt sich vor, 2), `stufen` (sitzt vorgebeugt, 1,8), `greif` (kniet und greift nach vorn, 1,2), `ausschau` (Hand über den Augen, sucht etwas, 1,8), `seite` (von der Seite, 2,6). Von hinten `fenster` (2,8), `bruecke` (2,6) und `zopf` (hält ihren Dutt, 1,9), gut wenn sie auf etwas schaut. Bis zur Hüfte `zeigt` (zeigt auf den Zuschauer, 1,3), `prost` (mit Cocktail, 1,2), `tisch` (1,2), `cola` (1,4), `doppel` (zweimal Peace, 0,9), `sofa` (Kussmund nach oben, 1), `schlaf` (schläft im Sitzen, 1,6), `kuschel` (drückt Berni und Twi, lila Licht, 1,4), `zwei` (lila Licht, 1,4), `praxis` (sitzt lang ausgestreckt, 0,7), `umarm` (Arme weit offen, 0,8), `kapuze` (hebt die Kapuze, 0,7), `locken` (1,1). Große Gesichter, unten rund: `frech`, `denk` (Finger am Mund, hat eine Idee), `stuhl` (zwinkert), `herz` (Herzbrille, 1,5), `boese` (der böse Blick, 1,4), `halte`, `musik`, `trikot`. Mit `bild` ist `b` die echte Breite. Höhe zu Breite: zunge 1,2, schnute 1,1, peace 1,4, lehnt 1,3, haengt 1,3, bowling 1,6, ganz 2, sitzt 1,3, boden 1, park 1, treppe 0,9, schal 1,2, pelz 1,3, kappe 1,2, blick 1, hand 1,3. Bilder bis zur Hüfte so tief stellen, dass die gerade Kante unter 1530 verschwindet oder von etwas verdeckt ist.
- Von `dario` gibt es `stand`, `jacke` (von Kopf bis Fuß, Höhe zu Breite 2), `hocke` (lacht in der Hocke, rechts gerade abgeschnitten, deshalb an den rechten Rand oder etwas davor, 1,8) und `bus` (bis zur Hüfte, 1,6). Neu: `weste` (lächelt, 1,3), `nah` (guckt ertappt, 1,5), `grins` (grinst schief, 1,3), `dose` (mit Dose, 1,3) sind Brustbilder mit runder Kante, `bruecke` ist er von hinten (2).
- `posen` wechselt das Bild mitten im Film, dadurch wirken `sharon` und `dario` lebendig: `"posen": [[2.5, "zunge", 480], [5, "peace", 460], [8, "ganz", 380]]`, also Sekunde, Bild, Breite und wenn nötig noch eine Verschiebung in x und y. Ohne `posen` wechseln die Bilder nach ungefähr zwei Sekunden von selbst, `"posen": []` schaltet das ab, zum Beispiel wenn jemand genau hinter einem Möbelstück sitzt. Selbst geschriebene Posen, die zum Text passen, sind aber lustiger, und davon dürfen es gern vier oder fünf sein. Die letzte ist wieder die vom Anfang, mit derselben Breite. Der Kopf soll dabei ungefähr gleich groß bleiben: Kopfbreite geteilt durch den Anteil im Bild, stand 0,24, ganz 0,19, sitzt 0,31, boden 0,26, park 0,26, treppe 0,16, schal 0,47, kappe 0,27, blick 0,48, zunge 0,5, peace 0,23, haengt 0,23, lehnt 0,27, schnute 0,48, bowling 0,27, huefte, wiese und seite 0,31, stufen und zeigt 0,29, greif, doppel und prost 0,23, ausschau 0,27, fenster 0,3, bruecke 0,4, zopf 0,36, tisch, cola, sofa und frech 0,3, schlaf 0,36, denk, stuhl und herz 0,4, boese, halte und trikot 0,47, musik 0,6, bei dario stand 0,2, jacke 0,22, hocke 0,36, bus 0,48, weste 0,5, dose 0,56, nah 0,7, grins 0,74. Ein plötzlich riesiges Gesicht am unteren Rand ist aber auch lustig.

Alle Namen für Kulissen, Gesten, Hüte und Dinge: `node werkzeug/zeitung/neu.mjs --namen`.

## Was nicht hineingehört

- Namen von Mitspielern und Gegnern, Spielernamen mit Raute, Adressen, Links, alles Private. Die Datei ist öffentlich.
- Liedzeilen, Gedichte, Sprüche aus dem Spiel oder aus Filmen, bekannte Figuren aus anderen Werken.
- Echte Nachrichten, Politik, Religion, Krankheit, Trauer, Alkohol, alles unter der Gürtellinie, Witze über Aussehen oder Gewicht von Menschen.
- Erfundene Zahlen über ihre Runden und falsche Spieltipps. Im Zweifel den Tipp weglassen.
