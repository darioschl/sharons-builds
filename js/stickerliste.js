// Alle Sticker, nach Seiten im Album. Gerechnet wird aus den Runden (l) und aus dem, was sie gesammelt hat (m, siehe sammelstand.js).
// Eine Zeile: id, Titel, was dafür nötig ist, Zielwert, Rechnung, Bild, Farbe, und dazu e = Einheit, gold = selten, tipp = geheim, bis er klebt.
// Bild: „herz“ = Zeichen, „@500“ = Zahl, „@Neeko“ = Champion, „*keks“ = bunte Zeichnung, „#twi:schock:schrei:party“ = Gesicht (Augen, Mund, Hut). „+50“ dahinter = kleines Schild.
export const SEITEN = { helfen: "Für andere da", stark: "Ganz schön stark", sehen: "Augen und Drachen", champs: "Deine Champions", zeit: "Immer dabei", jahr: "Durchs Jahr", level: "Dein Level", sammeln: "Gesammelt", quatsch: "Quatsch" };

export function liste({ tag, stunde, EIGENE }) {
  const summe = (l, f) => l.reduce((s, r) => s + (f(r) || 0), 0), anzahl = (l, f) => l.filter(f).length, hoechstes = (l, f) => l.reduce((m, r) => Math.max(m, f(r) || 0), 0);
  // Die Runden liegen neueste zuerst
  const amStueck = (l, f = (r) => r.sieg) => { let n = 0, m = 0; for (const r of l) { n = f(r) ? n + 1 : 0; m = Math.max(m, n); } return m; };
  const tage = (l) => { const t = new Map(); for (const r of l) t.set(tag(r.zeit), [...(t.get(tag(r.zeit)) || []), r]); return t; };
  const jeTag = (l) => [...tage(l).values()], mit = (n) => (l) => anzahl(l, (r) => r.champion === n && r.sieg), serie = (n) => (l) => amStueck(l.filter((r) => r.champion === n));
  const wochentag = (r) => new Date(`${tag(r.zeit)}T12:00:00Z`).getUTCDay(), md = (r) => tag(r.zeit).slice(5), monat = (r) => Number(tag(r.zeit).slice(5, 7)), am = (...d) => (l) => anzahl(l, (r) => d.includes(md(r)));
  const tageAmStueck = (l) => { let n = 0, m = 0, vor = 0; for (const t of [...tage(l).keys()].sort()) { const x = Date.parse(t); n = x - vor === 864e5 ? n + 1 : 1; m = Math.max(m, n); vor = x; } return m; };
  // Ostersonntag nach Gauß, dazu der Tag davor und danach
  const ostern = (j) => { const a = j % 19, b = j % 4, c = j % 7, d = (19 * a + 24) % 30, e = (2 * b + 4 * c + 6 * d + 5) % 7, t = 22 + d + e, x = d === 29 && e === 6 ? 50 : d === 28 && e === 6 && a > 10 ? 49 : t; return Date.UTC(j, 2, x); };
  const istOstern = (r) => Math.abs(Date.parse(tag(r.zeit)) - ostern(Number(tag(r.zeit).slice(0, 4)))) <= 864e5;
  const assists = (l) => summe(l, (r) => r.a), siege = (l) => anzahl(l, (r) => r.sieg), lang = (r) => r.dauer > 900, stufe = (_, m) => m.level || 0;
  const S = {
    helfen: [
      ["superhelferin", "Superhelferin", "25 Assists in einer Runde", 25, (l) => hoechstes(l, (r) => r.a), "herz", "rosa"],
      ["herzensgut", "Herzensgut", "35 Assists in einer Runde", 35, (l) => hoechstes(l, (r) => r.a), "herz", "beere"],
      ["zehnhilf", "Starke Schulter", "150 Runden mit mindestens 10 Assists", 150, (l) => anzahl(l, (r) => r.a >= 10), "#berni:stern:lach", "pfirsich"],
      ["zwanzighilf", "Allzweckheldin", "10 Runden mit mindestens 20 Assists", 10, (l) => anzahl(l, (r) => r.a >= 20), "#brownie:stern:lach", "eis"],
      ["tageshilf", "Hundert Hände", "100 Assists an einem Tag", 100, (l) => Math.max(0, ...jeTag(l).map(assists)), "*umarmung", "minze"],
      ["dreitausend", "3000-mal geholfen", "3000 Assists insgesamt", 3000, assists, "@3000", "rosa"],
      ["viertausend", "4000-mal geholfen", "4000 Assists insgesamt", 4000, assists, "@4000", "minze"],
      ["sechstausend", "6000-mal geholfen", "6000 Assists insgesamt", 6000, assists, "@6000", "lila"],
      ["zehntausend", "Zehntausend!", "10.000 Assists insgesamt", 10000, assists, "*ballon+10.000", "butter", { gold: 1 }],
      ["schutzengel", "Schutzengel", "Rette 25-mal jemandem das Leben", 25, (l) => summe(l, (r) => r.gerettet), "fluegel", "eis"],
      ["retter50", "Rettungsring", "Rette 50-mal jemandem das Leben", 50, (l) => summe(l, (r) => r.gerettet), "*ring", "eis"],
      ["retter100", "Engel mit Dauerkarte", "Rette 100-mal jemandem das Leben", 100, (l) => summe(l, (r) => r.gerettet), "#pandoria:froh:smile", "butter", { gold: 1 }],
      ["decke", "Kuscheldecke", "Heile und schütze dein Team, 200.000 Leben insgesamt", 200000, (l) => summe(l, (r) => r.schutz), "*decke", "eis"],
      ["klebstoff", "Klebstoff", "Halte in einer Runde 80-mal jemanden fest", 80, (l) => hoechstes(l, (r) => r.fest), "*kleber", "butter"],
      ["halt5", "Hiergeblieben!", "Halte Gegner insgesamt 5 Stunden lang fest", 5, (l) => Math.floor(summe(l, (r) => r.cc) / 3600), "#jamescharlie:wut:zaehne", "rosa", { e: " Stunden" }],
      ["halt10", "Zehn Stunden Pause", "Halte Gegner insgesamt 10 Stunden lang fest", 10, (l) => Math.floor(summe(l, (r) => r.cc) / 3600), "*sofa", "minze", { e: " Stunden" }]
    ],
    stark: [
      ["katze", "Sieben Leben", "Eine Runde ohne einen Tod", 1, (l) => anzahl(l, (r) => !r.d && lang(r)), "katze", "lila"],
      ["neunleben", "Neun Leben", "9 Runden ohne einen Tod", 9, (l) => anzahl(l, (r) => !r.d && lang(r)), "*kater+9", "butter"],
      ["knapp", "Puh, knapp!", "Überleb mit weniger als 10 Leben", 1, (l) => summe(l, (r) => r.knapp), "pflaster", "pfirsich"],
      ["serie5", "Nicht zu stoppen", "5 Siege am Stück", 5, (l) => amStueck(l), "blitz", "butter"],
      ["serie8", "Siegeszug", "8 Siege am Stück", 8, (l) => amStueck(l), "blitz", "beere"],
      ["serie10", "Zehn am Stück", "10 Siege am Stück", 10, (l) => amStueck(l), "*pokal+10", "butter", { gold: 1 }],
      ["siege200", "200 Siege", "200 Siege insgesamt", 200, siege, "@200", "minze"],
      ["siege300", "300 Siege", "300 Siege insgesamt", 300, siege, "@300", "eis"],
      ["siege500", "500 Siege", "500 Siege insgesamt", 500, siege, "*krone+500", "beere", { gold: 1 }],
      ["dreifach", "Drei auf einmal", "Ein Dreifachkill", 1, (l) => anzahl(l, (r) => r.mehr >= 3), "stern", "butter"],
      ["vierfach", "Vier gewinnt", "Ein Vierfachkill", 1, (l) => anzahl(l, (r) => r.mehr >= 4), "*klee+4", "pfirsich"],
      ["fuenffach", "PENTAKILL!!!", "Fünf Gegner auf einmal", 1, (l) => anzahl(l, (r) => r.mehr >= 5), "#twi:stern:schrei", "beere", { gold: 1 }],
      ["doppelt", "Zwei auf einen Streich", "75-mal zwei Kills auf einmal", 75, (l) => summe(l, (r) => r.mehrfach), "*zylinder+2", "rosa"],
      ["kaempferin", "Kleine Kämpferin", "10 Kills in einer Runde", 10, (l) => hoechstes(l, (r) => r.k), "krone", "butter"],
      ["fuenfzehn", "Wildes Bärchen", "15 Kills in einer Runde", 15, (l) => hoechstes(l, (r) => r.k), "#brownie:wut:zaehne", "pfirsich"],
      ["tausend", "1000 Kills", "1000 Kills insgesamt", 1000, (l) => summe(l, (r) => r.k), "@1000", "lila"],
      ["kills1500", "Kuscheln mit Krallen", "1500 Kills insgesamt", 1500, (l) => summe(l, (r) => r.k), "*pfote+1500", "minze"],
      ["wumms", "Wumms!", "Mach 45 % vom Schaden deines Teams", 45, (l) => Math.round(hoechstes(l, (r) => r.schaden) * 100), "*feuerwerk", "lila", { e: " %" }],
      ["dabei", "Mittendrin", "Sei bei 7 von 10 Kills dabei", 70, (l) => Math.round(hoechstes(l, (r) => r.beteiligung) * 100), "blume", "lila", { e: " %" }],
      ["flink", "Flinke Füße", "Weich in einer Runde 100 Fähigkeiten aus", 100, (l) => hoechstes(l, (r) => r.ausgewichen), "schuh", "minze"],
      ["ballerina", "Ballerina", "Weich in einer Runde 250 Fähigkeiten aus", 250, (l) => hoechstes(l, (r) => r.ausgewichen), "*spitzenschuh", "eis"],
      ["fangmich", "Fang mich doch!", "Weich insgesamt 20.000 Fähigkeiten aus", 20000, (l) => summe(l, (r) => r.ausgewichen), "*schmetterling", "butter"],
      ["volltreffer", "Volltreffer", "Triff in einer Runde 150-mal", 150, (l) => hoechstes(l, (r) => r.getroffen), "*ziel", "eis"],
      ["treffer", "Nichts entkommt dir", "Triff insgesamt 30.000-mal", 30000, (l) => summe(l, (r) => r.getroffen), "#polina:schiel:zunge", "pfirsich"],
      ["halbestunde", "Unkaputtbar", "Bleib 30 Minuten am Stück am Leben", 30, (l) => Math.floor(hoechstes(l, (r) => r.lebt) / 60), "*schild", "rosa", { e: " Minuten" }],
      ["leise", "Auf leisen Pfoten", "75 Runden mit höchstens 3 Toden", 75, (l) => anzahl(l, (r) => r.d <= 3 && lang(r)), "*pfote", "eis"],
      ["abriss", "Abrissbirne", "750 Türme mit deinem Team", 750, (l) => summe(l, (r) => r.tuerme), "*hammer", "butter"],
      ["turmtag", "Turm-Frühstück", "8 Türme in einer Runde", 8, (l) => hoechstes(l, (r) => r.tuerme), "*turm+8", "pfirsich"],
      ["ernte", "Fleißige Erntehelferin", "250 Minions in einer Runde", 250, (l) => hoechstes(l, (r) => r.cs), "*minion", "rosa"],
      ["buffet", "Minion-Buffet", "50.000 Minions insgesamt", 50000, (l) => summe(l, (r) => r.cs), "*korb", "minze"],
      ["rangsiege", "Mutig, mutig", "75 Siege in der Rangliste", 75, (l) => anzahl(l, (r) => r.sieg && /Rang|Flex/.test(r.modus || "")), "*medaille", "eis"]
    ],
    sehen: [
      ["augen", "Adlerauge", "30 Augen in einer Runde", 30, (l) => hoechstes(l, (r) => r.wards), "auge", "minze"],
      ["augen45", "Überall Augen", "45 Augen in einer Runde", 45, (l) => hoechstes(l, (r) => r.wards), "*fernglas", "rosa"],
      ["lichter", "Lichtermeer", "5000 Augen insgesamt", 5000, (l) => summe(l, (r) => r.wards), "auge", "eis"],
      ["laternen", "Lampenladen", "7500 Augen insgesamt", 7500, (l) => summe(l, (r) => r.wards), "*laterne", "eis"],
      ["himmel", "Sternenhimmel", "10.000 Augen insgesamt", 10000, (l) => summe(l, (r) => r.wards), "*himmel", "butter", { gold: 1 }],
      ["rosa", "Rosa Brille", "10 Kontroll-Augen insgesamt", 10, (l) => summe(l, (r) => r.kontroll), "auge", "rosa"],
      ["kontroll3", "Meisterdetektivin", "3 Kontroll-Augen in einer Runde", 3, (l) => hoechstes(l, (r) => r.kontroll), "*lupe", "lila"],
      ["kontroll50", "Alles in Rosa", "50 Kontroll-Augen insgesamt", 50, (l) => summe(l, (r) => r.kontroll), "*sonnenbrille", "butter"],
      ["putz10", "Staubwedel", "Räum in einer Runde 10 Augen der Gegner weg", 10, (l) => hoechstes(l, (r) => r.wardsWeg), "#twi:froh:lach", "minze"],
      ["putzen", "Frühjahrsputz", "Räum 250 Augen der Gegner weg", 250, (l) => summe(l, (r) => r.wardsWeg), "*besen", "eis"],
      ["durchblick", "Durchblick", "100 Sichtpunkte in einer Runde", 100, (l) => hoechstes(l, (r) => r.sicht), "*brille", "pfirsich"],
      ["drachen", "Drachenfreundin", "Hol 4 Drachen in einer Runde", 4, (l) => hoechstes(l, (r) => r.drachen), "drache", "pfirsich"],
      ["drachen300", "Drachenflüsterin", "300 Drachen mit deinem Team", 300, (l) => summe(l, (r) => r.drachen), "*drachenkopf", "eis"],
      ["drachen500", "Drachen-Mama", "500 Drachen mit deinem Team", 500, (l) => summe(l, (r) => r.drachen), "*drachenei+500", "butter", { gold: 1 }]
    ],
    champs: [
      ["neeko", "Neekos Freundin", "100 Siege mit Neeko", 100, mit("Neeko"), "@Neeko", "minze"],
      ["neeko200", "Neekos beste Freundin", "200 Siege mit Neeko", 200, mit("Neeko"), "@Neeko+200", "butter", { gold: 1 }],
      ["neekoserie", "Blumenwiese", "5 Siege am Stück mit Neeko", 5, serie("Neeko"), "*strauss", "eis"],
      ["vex", "Vex mag dich", "100 Siege mit Vex", 100, mit("Vex"), "@Vex", "lila"],
      ["vex200", "Vex gibt es zu", "200 Siege mit Vex", 200, mit("Vex"), "@Vex+200", "butter", { gold: 1 }],
      ["vexhusten", "Das war Husten", "3 Siege am Stück mit Vex. Sie hat fast gelacht.", 3, serie("Vex"), "*regenwolke", "butter"],
      ["amumu", "Amumu weint nicht mehr", "10 Siege mit Amumu", 10, mit("Amumu"), "@Amumu", "eis"],
      ["amumurunden", "Taschentuch, bitte", "25 Runden mit Amumu", 25, (l) => anzahl(l, (r) => r.champion === "Amumu"), "*taschentuch", "minze"],
      ["amumu50", "Amumu hat Freunde", "50 Siege mit Amumu", 50, mit("Amumu"), "@Amumu+50", "pfirsich"],
      ["dreisek", "Nur drei Sekunden", "3 Siege mit Morgana", 3, mit("Morgana"), "*sanduhr", "rosa"],
      ["morgana", "Unter Morganas Flügeln", "10 Siege mit Morgana", 10, mit("Morgana"), "@Morgana", "lila"],
      ["morgana50", "Ehren-Schwester", "50 Siege mit Morgana", 50, mit("Morgana"), "@Morgana+50", "pfirsich"],
      ["trio", "Kleeblatt", "Drei deiner Champions an einem Tag", 3, (l) => hoechstes(jeTag(l), (t) => new Set(t.map((r) => r.champion).filter((c) => EIGENE.includes(c))).size), "blatt", "minze"],
      ["kostuem", "Kostümwechsel", "Spiel 15 verschiedene Champions", 15, (l) => new Set(l.map((r) => r.champion).filter(Boolean)).size, "*maske", "lila"],
      ["palette", "Für alle etwas dabei", "Gewinn mit 6 verschiedenen Champions", 6, (l) => new Set(l.filter((r) => r.sieg).map((r) => r.champion).filter(Boolean)).size, "*palette", "eis"],
      ["pilze", "Pilzallergie", "50-mal gegen Teemo gespielt", 50, (l) => anzahl(l, (r) => r.gegner?.includes("Teemo")), "*pilz", "butter"],
      ["teemoheim", "Teemo kann nach Hause", "15 Siege gegen Teemo", 15, (l) => anzahl(l, (r) => r.sieg && r.gegner?.includes("Teemo")), "*koffer", "minze"],
      ["welt", "Einmal um die Welt", "150 verschiedene Gegner getroffen", 150, (l) => new Set(l.flatMap((r) => r.gegner || [])).size, "*globus", "pfirsich"]
    ],
    zeit: [
      ["stamm", "Stammgast", "500 Runden insgesamt", 500, (l) => l.length, "@500", "pfirsich"],
      ["runden750", "750 Runden", "750 Runden insgesamt", 750, (l) => l.length, "@750", "eis"],
      ["runden1000", "Tausend Runden", "1000 Runden insgesamt", 1000, (l) => l.length, "*pokal+1000", "rosa", { gold: 1 }],
      ["tage150", "150 Spieltage", "Spiel an 150 verschiedenen Tagen", 150, (l) => tage(l).size, "*kalender", "minze"],
      ["tage250", "250 Spieltage", "Spiel an 250 verschiedenen Tagen", 250, (l) => tage(l).size, "*kalender+250", "lila"],
      ["woche", "Eine ganze Woche", "7 Tage am Stück gespielt", 7, tageAmStueck, "*sonne", "eis"],
      ["dreiwochen", "Drei Wochen am Stück", "21 Tage am Stück gespielt", 21, tageAmStueck, "*sonne+21", "beere"],
      ["zelten", "Wochenendausflug", "200 Runden am Wochenende", 200, (l) => anzahl(l, (r) => wochentag(r) % 6 === 0), "*zelt", "minze"],
      ["sonntag", "Sonntagskind", "75 Siege an einem Sonntag", 75, (l) => anzahl(l, (r) => r.sieg && wochentag(r) === 0), "#polina:froh:lach:krone", "eis"],
      ["montag", "Montag, na und?", "50 Siege an einem Montag", 50, (l) => anzahl(l, (r) => r.sieg && wochentag(r) === 1), "#pandoria:halb:strich", "pfirsich"],
      ["sitzfleisch", "Sitzfleisch", "10 Runden an einem Tag", 10, (l) => hoechstes(jeTag(l), (t) => t.length), "#jamescharlie:zu:smile", "minze"],
      ["nacht", "Nachteule", "Spiel nach Mitternacht", 1, (l) => anzahl(l, (r) => stunde(r.zeit) < 4), "mond", "lila"],
      ["marathon", "Langer Atem", "Gewinn eine Runde über 45 Minuten", 1, (l) => anzahl(l, (r) => r.sieg && r.dauer >= 2700), "uhr", "eis"],
      ["popcorn", "Länger als der Film", "3 Runden über 50 Minuten", 3, (l) => anzahl(l, (r) => r.dauer >= 3000), "*popcorn", "lila"],
      ["schnell", "Schnell nach Hause", "60 Siege in unter 20 Minuten", 60, (l) => anzahl(l, (r) => r.sieg && r.dauer < 1200), "#koalaberni:stern:o", "rosa"],
      ["dario250", "Na gut, mit Dario", "250 Runden mit Dario. Berni hat es erlaubt.", 250, (l) => anzahl(l, (r) => r.duo), "#berni:halb:schief", "eis"],
      ["dreamteam", "Dreamteam", "100 Siege mit Dario", 100, (l) => anzahl(l, (r) => r.duo && r.sieg), "*umarmung+100", "beere"],
      ["dario500", "Berni gibt es auf", "500 Runden mit Dario", 500, (l) => anzahl(l, (r) => r.duo), "#berni:zu:welle", "butter", { gold: 1 }]
    ],
    jahr: [
      ["silvester", "Guten Rutsch!", "Spiel an Silvester", 1, am("12-31"), "*feuerwerk", "eis"],
      ["neujahr", "Glücksschwein", "Spiel an Neujahr", 1, am("01-01"), "#jamescharlie:froh:lach:party", "minze"],
      ["valentin", "Herzklopfen", "Spiel am Valentinstag", 1, am("02-14"), "*pralinen", "rosa"],
      ["fruehling", "Frühlingsgefühle", "40 Runden zwischen März und Mai", 40, (l) => anzahl(l, (r) => [3, 4, 5].includes(monat(r))), "*tulpe", "butter"],
      ["ostern", "Eiersuche", "Spiel an Ostern", 1, (l) => anzahl(l, istOstern), "*osterei", "minze"],
      ["sommer", "Hitzefrei", "100 Runden zwischen Juni und August", 100, (l) => anzahl(l, (r) => [6, 7, 8].includes(monat(r))), "*melone", "eis"],
      ["halloween", "Buh!", "Spiel an Halloween", 1, am("10-31"), "*kuerbis", "lila"],
      ["nikolaus", "Stiefel geputzt", "Spiel an Nikolaus", 1, am("12-06"), "*stiefel", "eis"],
      ["weihnachten", "Plätzchenpause", "Spiel zwischen Heiligabend und dem 26.", 1, am("12-24", "12-25", "12-26"), "*baum", "pfirsich"],
      ["monate", "Einmal rum", "Spiel in allen zwölf Monaten", 12, (l) => new Set(l.map(monat)).size, "*globus+12", "beere", { gold: 1 }]
    ],
    level: [
      ["level5", "Plüsch-Azubi", "Erreich Level 5", 5, stufe, "#koalaberni:gross:smile", "eis"],
      ["level10", "Kissenprinzessin", "Erreich Level 10", 10, stufe, "#polina:froh:lach:krone", "rosa"],
      ["level15", "Keks-Ministerin", "Erreich Level 15", 15, stufe, "*keks+15", "minze"],
      ["level20", "Bärenmama", "Erreich Level 20", 20, stufe, "#berni:herz:lach", "lila"],
      ["level25", "Igelflüsterin", "Erreich Level 25", 25, stufe, "#twi:stern:o", "butter"],
      ["level30", "Pau-Dolmetscherin", "Erreich Level 30. Pau!", 30, stufe, "#polina:gross:o:doktor", "pfirsich"],
      ["level35", "Kuschel-Kapitänin", "Erreich Level 35", 35, stufe, "#teddy:froh:smile:pirat", "eis"],
      ["level40", "Küchenchefin", "Erreich Level 40", 40, stufe, "#jamescharlie:froh:lach:koch", "minze"],
      ["level45", "Panda-Diplomatin", "Erreich Level 45. Very nice.", 45, stufe, "#pandoria:froh:smile:zylinder", "rosa"],
      ["level50", "Halbe Hundert", "Erreich Level 50", 50, stufe, "*krone+50", "beere", { gold: 1 }],
      ["level60", "Rudelführerin", "Erreich Level 60", 60, stufe, "#brownie:stern:zunge:cowboy", "butter"],
      ["level70", "Plüschprofessorin", "Erreich Level 70", 70, stufe, "#twi:froh:lach:doktor", "lila"],
      ["level80", "Großmeisterin der Umarmung", "Erreich Level 80", 80, stufe, "#berni:froh:lach:krone", "rosa"],
      ["level90", "Legende mit Locken", "Erreich Level 90", 90, stufe, "*locken+90", "pfirsich"],
      ["level100", "Kuschelkönigin", "Erreich Level 100", 100, stufe, "*krone+100", "beere", { gold: 1 }],
      ["level125", "Nur noch Herzen", "Erreich Level 125", 125, stufe, "*ballon+125", "eis"],
      ["level150", "Geh mal lüften", "Erreich Level 150. (Berni macht schon das Fenster auf.)", 150, stufe, "*fenster+150", "butter", { gold: 1 }]
    ],
    sammeln: [
      ["karten50", "Tütenweise", "50 verschiedene Karten", 50, (_, m) => m.karten, "*karten+50", "eis"],
      ["karten100", "Hundert Karten", "100 verschiedene Karten", 100, (_, m) => m.karten, "*karten+100", "rosa"],
      ["karten200", "Der Stapel wackelt", "200 verschiedene Karten", 200, (_, m) => m.karten, "*karten+200", "minze"],
      ["karten350", "Kein Platz im Regal", "350 verschiedene Karten", 350, (_, m) => m.karten, "*karten+350", "lila"],
      ["karten500", "Kartenkönigin", "500 verschiedene Karten", 500, (_, m) => m.karten, "*karten+500", "butter", { gold: 1 }],
      ["mythisch1", "Die bewegt sich ja!", "Deine erste mythische Karte", 1, (_, m) => m.mythisch, "*klappe", "lila"],
      ["mythisch10", "Eigenes Kino", "10 mythische Karten", 10, (_, m) => m.mythisch, "*klappe+10", "eis"],
      ["mythisch30", "Goldener Keks", "30 mythische Karten", 30, (_, m) => m.mythisch, "*keks+30", "beere", { gold: 1 }],
      ["legendaer10", "Glückspfote", "10 legendäre Karten", 10, (_, m) => m.legendaer, "*goldkarte", "eis"],
      ["voll10", "Alles vergoldet", "10 Karten auf Level 3", 10, (_, m) => m.voll, "*sterne", "lila"],
      ["voll50", "Dreifach gemoppelt", "50 Karten auf Level 3", 50, (_, m) => m.voll, "*sterne+50", "minze"],
      ["packs25", "Ratsch!", "25 Packs aufgerissen", 25, (_, m) => m.packs, "*tuete", "butter"],
      ["packs100", "Ratsch, ratsch, ratsch", "100 Packs aufgerissen", 100, (_, m) => m.packs, "*tuete+100", "rosa"],
      ["packs250", "Wer räumt das auf?", "250 Packs aufgerissen", 250, (_, m) => m.packs, "*tuete+250", "eis"],
      ["tiere3", "Volles Nest", "3 Tiere ausgebrütet", 3, (_, m) => m.tiere, "*nest", "eis"],
      ["tiere6", "Tierheim Sharon", "6 Tiere ausgebrütet", 6, (_, m) => m.tiere, "*nest+6", "rosa"],
      ["lektion10", "Streberin", "10 Lektionen in Twis Schule", 10, (_, m) => m.lektionen, "*buch", "rosa"],
      ["sterne25", "Sternchen im Heft", "25 Sterne beim Üben", 25, (_, m) => m.sterne, "*himmel+25", "minze"],
      ["sterne75", "Milchstraße", "75 Sterne beim Üben", 75, (_, m) => m.sterne, "*himmel+75", "pfirsich"],
      ["beutel25", "Was ist da drin?", "25 Beutel ausgeschüttet", 25, (_, m) => m.beutel, "*sack", "minze"],
      ["beutel150", "Beuteltier", "150 Beutel ausgeschüttet", 150, (_, m) => m.beutel, "*sack+150", "lila"],
      ["umarmt10", "Drück mich!", "10 Umarmungen von Dario", 10, (_, m) => m.umarmt, "#berni:froh:smile", "beere"]
    ],
    quatsch: [
      ["pau", "Pau, pau, pau", "Drei Siege an einem Tag", 3, (l) => hoechstes(jeTag(l), siege), "#polina:stern:lach", "eis"],
      ["schonwach", "WAS?! SCHON WACH?!", "Spiel vor 8 Uhr morgens", 1, (l) => anzahl(l, (r) => stunde(r.zeit) >= 5 && stunde(r.zeit) < 8), "#twi:schock:schrei", "butter"],
      ["nochwach", "IHR SEID NOCH WACH?!", "15 Runden nach 23 Uhr", 15, (l) => anzahl(l, (r) => stunde(r.zeit) >= 23 || stunde(r.zeit) < 4), "#twi:wut:schrei", "lila"],
      ["koalataktik", "Koalabernis Taktik", "40 Siege ohne einen einzigen Kill", 40, (l) => anzahl(l, (r) => r.sieg && !r.k && lang(r)), "#koalaberni:zu:smile", "minze"],
      ["stehauf", "Stehaufbärchen", "4000-mal wieder aufgestanden", 4000, (l) => summe(l, (r) => r.d), "#teddy:gross:smile", "eis"],
      ["trotzdem", "Trotzdem gewonnen", "60 Siege mit mindestens 10 Toden", 60, (l) => anzahl(l, (r) => r.sieg && r.d >= 10), "#jamescharlie:stern:lach", "butter"],
      ["kakao", "Trostkakao", "5 Runden am Stück verloren. Hier, für dich.", 5, (l) => amStueck(l, (r) => !r.sieg), "*kakao", "pfirsich"],
      ["erstrecht", "Jetzt erst recht!", "10-mal nach zwei verlorenen Runden gewonnen", 10, (l) => l.reduce((n, r, i) => n + (r.sieg && l[i + 1]?.sieg === false && l[i + 2]?.sieg === false ? 1 : 0), 0), "#berni:wut:zaehne", "rosa"],
      ["gleich", "Gerecht geteilt", "Genau gleich viele Kills, Tode und Assists", 1, (l) => anzahl(l, (r) => r.k > 0 && r.k === r.d && r.d === r.a), "*palette+3", "rosa", { tipp: "Drei Zahlen, alle gleich." }],
      ["doppelglueck", "Doppelglück", "Genau 7 Tode und 7 Assists", 1, (l) => anzahl(l, (r) => r.d === 7 && r.a === 7), "*klee", "butter", { tipp: "Zweimal die Glückszahl." }],
      ["schnaps", "Schnapszahl", "Genau 22 Assists", 1, (l) => anzahl(l, (r) => r.a === 22), "@22", "beere", { tipp: "Zwei Zwillinge helfen mit." }],
      ["tastatur", "Duff Duff auf der Tastatur", "Weniger als 10 Minions in einer langen Runde", 1, (l) => anzahl(l, (r) => r.cs < 10 && lang(r)), "*tastatur", "eis", { tipp: "Da lag bestimmt ein Kater drauf." }],
      ["freitag", "Schwarzer Kater", "Spiel an einem Freitag, dem 13.", 1, (l) => anzahl(l, (r) => wochentag(r) === 5 && md(r).endsWith("13")), "*kater", "lila", { tipp: "Ein Datum, vor dem sich viele fürchten." }],
      ["geister", "Geisterstunde", "Gewinn zwischen Mitternacht und 1 Uhr", 1, (l) => anzahl(l, (r) => r.sieg && stunde(r.zeit) === 0), "*geist", "eis", { tipp: "Buh! Schau mal auf die Uhr." }],
      ["unsichtbar", "Unsichtbar", "Eine Runde ohne Kill und ohne Tod", 1, (l) => anzahl(l, (r) => !r.k && !r.d && lang(r)), "#koalaberni:halb:strich", "pfirsich", { tipp: "Keiner hat dich gesehen. Gar keiner." }],
      ["achterbahn", "Achterbahn", "8 Runden lang immer abwechselnd gewonnen und verloren", 8, (l) => l.reduce(([n, m], r, i) => { n = i && r.sieg !== l[i - 1].sieg ? n + 1 : 1; return [n, Math.max(m, n)]; }, [0, 0])[1], "*achterbahn", "minze", { tipp: "Rauf, runter, rauf, runter, rauf, runter." }],
      ["zwilling", "Zwillingsrunden", "Zweimal am Stück dieselben Kills, Tode und Assists", 1, (l) => l.reduce((n, r, i) => n + (i && r.k === l[i - 1].k && r.d === l[i - 1].d && r.a === l[i - 1].a ? 1 : 0), 0), "*taube+2", "eis", { tipp: "Kommt dir das bekannt vor?" }],
      ["lessismore", "Less is more", "Gewinn eine lange Runde mit höchstens 2 Assists", 1, (l) => anzahl(l, (r) => r.sieg && r.a <= 2 && lang(r)), "#pandoria:halb:strich:zylinder", "lila", { tipp: "Pandoria says: do less." }],
      ["frisur", "Die Frisur sitzt", "Gewinn ohne Tod und mit mindestens 15 Assists", 1, (l) => anzahl(l, (r) => r.sieg && !r.d && r.a >= 15), "*locken", "butter", { gold: 1, tipp: "Perfekt, bis in die letzte Locke." }]
    ]
  };
  return Object.entries(S).flatMap(([seite, l]) => l.map(([id, titel, was, ziel, wert, zeichen, farbe, x = {}]) => ({ id, titel, was, ziel, wert, zeichen, farbe, einheit: x.e, gold: !!x.gold, tipp: x.tipp, seite })));
}
// Wovon noch etwas fehlt: „Noch 37 Assists“
export const FEHLT = { dreitausend: "Assists", viertausend: "Assists", sechstausend: "Assists", schutzengel: "Rettungen", retter50: "Rettungen", tausend: "Kills", kills1500: "Kills", lichter: "Augen", laternen: "Augen", rosa: "Kontroll-Augen", neeko: "Siege mit Neeko", vex: "Siege mit Vex", amumu: "Siege mit Amumu", morgana: "Siege mit Morgana", siege200: "Siege", siege300: "Siege", dreamteam: "Siege mit Dario", dario250: "Runden mit Dario", stamm: "Runden", runden750: "Runden", karten50: "Karten", karten100: "Karten", karten200: "Karten" };
