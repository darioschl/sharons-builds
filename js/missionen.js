// Die Missionen: kurze Szenen aus der Runde, die Sharon selbst steuert. Jede hat drei Stufen und jedes Mal andere Gegner.
import { ab, champs, dazu, dazuIch, neueWelt, SICHT } from "./kampf.js";

const eins = (w, l) => l[Math.floor(w.zufall() * l.length)];
const mehr = (w, l, n) => { const a = [...l], r = []; while (r.length < n && a.length) r.push(a.splice(Math.floor(w.zufall() * a.length), 1)[0]); return r; };
const HAKEN = ["Blitzcrank", "Thresh", "Nautilus", "Pyke"], SCHUETZEN = ["Draven", "Caitlyn", "Ashe", "Jhin", "Ezreal", "Miss Fortune", "Kai'Sa", "Lucian"], KILLER = ["Zed", "Talon", "Katarina", "Akali", "Kha'Zix", "Rengar", "Master Yi", "Fizz", "Ekko", "Diana"], KAEMPFER = ["Warwick", "Vi", "Jarvan IV", "Hecarim", "Nocturne", "Lee Sin"], OBEN = ["Darius", "Garen", "Sett", "Aatrox", "Camille", "Jax", "Malphite"], MAGIER = ["Lux", "Ahri", "Syndra", "Brand", "Xerath", "Veigar", "Zyra", "Orianna", "Ziggs"], VORNE = ["Leona", "Alistar", "Rell", "Malphite"];
const welle = (w, y0, y1, x = 160) => { for (const [team, y, s] of [[0, y0, 1], [1, y1, -1]]) for (let i = 0; i < 6; i++) dazu(w, { art: i < 3 ? "n" : "f", team, x: x + (i % 3 - 1) * 27 + (w.zufall() - 0.5) * 10, y: y + s * ((i < 3 ? 0 : 24) + (w.zufall() - 0.5) * 9) }); };
const gut = (text) => ({ gut: true, text }), schade = (text) => ({ gut: false, text }), rest = (w, n) => ({ text: `noch ${Math.max(0, Math.ceil(n - w.t))} Sek.`, anteil: Math.min(1, w.t / n) });
const TOT = "Du bist gestorben. Lauf früher zurück, deine Fähigkeiten reichen weiter als deine Gegner denken.";

export const MISSIONEN = {
  haken: {
    titel: "Lass dich nicht haken", ziel: "Bleib 40 Sekunden bei Jinx, ohne dass der Haken dich erwischt.", wer: "polina", farbe: "minze", runden: 1, noetig: 1,
    tipp: { alle: "Hinter euren Minions fliegt kein Haken durch. Ein roter Strich zeigt dir, wohin er zielt.", Morgana: "Dein E blockt den Haken komplett ab. Drück es, sobald du den roten Strich siehst." },
    bau(w, c) {
      w.fern = 0; w.nachschub = 11; w.grenze = [1, 1, 0][w.stufe - 1];
      dazuIch(w, c, 120, 305); w.jinx = dazu(w, { name: "Jinx", team: 0, x: 195, y: 322, ki: "lane", wander: 1 });
      dazu(w, { name: eins(w, HAKEN), team: 1, x: 140, y: 112, ki: "lane", wander: 1, will: w.ich, zcd: 3, rolle: "tank" });
      dazu(w, { name: eins(w, SCHUETZEN), team: 1, x: 200, y: 82, ki: "lane", wander: 0.5, zauber: undefined });
      welle(w, 222, 178);
    },
    laeuft(w, dt) {
      if ((w.nachschub -= dt) <= 0) { w.nachschub = 12; welle(w, 395, 14); }
      if (w.stufe === 3 && w.t > 14 && !w.zweiter) w.zweiter = dazu(w, { name: eins(w, ["Lux", "Ahri", "Zyra"]), team: 1, x: 40, y: 60, ki: "lane", wander: 0.2, will: w.ich });
      w.fern += ab(w.ich, w.jinx) > 122 ? dt : -dt * 0.4; w.fern = Math.max(0, w.fern);
      if (w.zahl.gehakt > w.grenze) return schade("Der Haken saß. Lauf quer zum roten Strich oder stell dich hinter einen Minion.");
      if (w.ich.tot) return schade(TOT);
      if (w.fern > 5) return schade("Jinx war zu lange allein. Bleib in ihrem Kreis, auch wenn es brenzlig ist.");
      return w.t >= 40 ? gut(w.zahl.ausgewichen ? `${w.zahl.ausgewichen}-mal ausgewichen. Der Haken hat heute frei!` : "Er hat sich nicht mal getraut!") : null;
    },
    zeig: (w) => ({ ...rest(w, 40), ring: { mit: w.jinx, r: 122, warnt: w.fern > 1 }, sagt: w.fern > 1 ? "Zurück zu Jinx!" : "" })
  },
  rette: {
    titel: "Pass auf Jinx auf", ziel: "Gleich springt jemand auf Jinx. Halte ihn fest, damit sie überlebt.", wer: "berni", farbe: "pfirsich", runden: 3, noetig: 2,
    tipp: { alle: "Heb deine wichtigste Fähigkeit auf, bis er wirklich da ist.", Neeko: "Warte mit E, bis er bei Jinx steht. Dann trifft die Ranke sicher.", Vex: "Dein leuchtender Rand heißt: Der nächste Treffer macht Angst. Heb ihn für den Angreifer auf.", Amumu: "Erst Q auf den Angreifer, dann E. Kommen zwei, nimm R.", Morgana: "E auf Jinx, sobald er losspringt. Danach Q auf ihn." },
    bau(w, c) {
      dazuIch(w, c, eins(w, [95, 225]), 262); w.jinx = dazu(w, { name: "Jinx", team: 0, x: 160, y: 285, hieb: 9.5, takt: 0.7, leben: 0.6 });
      w.kommt = 1.2 + w.zufall() * 1.8; w.gegner = [];
    },
    laeuft(w) {
      const n = w.stufe === 1 ? 1 : 2;
      if (w.t > w.kommt && w.gegner.length < n && (!w.gegner.length || w.t > w.kommt + 0.6)) {
        const seite = eins(w, [-1, 1]), zwei = w.gegner.length === 1;
        w.gegner.push(zwei && w.stufe === 2 ? dazu(w, { name: eins(w, MAGIER), team: 1, x: 160, y: -20, draussen: true, will: w.ich, zcd: 1 }) : dazu(w, { name: eins(w, KILLER), team: 1, x: seite < 0 ? -20 : 340, y: 70 + w.zufall() * 120, draussen: true, will: w.jinx, zcd: 0.6, angst: 0.12, leben: [1.15, 1.25, 0.85][w.stufe - 1] }));
      }
      if (w.jinx.tot) return schade("Jinx ist gefallen. Halt den Angreifer fest, sobald er bei ihr landet.");
      if (w.ich.tot) return schade("Er hat dich statt Jinx erwischt. Stell dich nicht vor sie, sondern daneben.");
      if (w.gegner.length === n && w.gegner.filter((g) => !g.fern).every((g) => g.tot)) return gut(eins(w, ["Jinx lebt! Sie schuldet dir einen Muffin.", "Super beschützt!", "Der kommt so schnell nicht wieder."]));
      return w.t > w.kommt + 13 ? gut("Jinx hat überlebt!") : null;
    },
    zeig: (w) => ({ text: w.t < w.kommt ? "Pass auf …" : "Jetzt!", anteil: Math.min(1, w.t / (w.kommt + 13)) })
  },
  schnapp: {
    titel: "Schnapp ihn dir", ziel: "Der Schütze steht zu weit vorne. Halte ihn fest, dein Team macht den Rest.", wer: "twi", farbe: "beere", runden: 3, noetig: 2,
    tipp: { alle: "Dein Team springt erst los, wenn du triffst.", Neeko: "Dein E fliegt durch Minions durch. Ziel dahin, wo er gleich steht.", Vex: "Mit leuchtendem Rand macht dein Q oder E Angst. Das reicht deinem Team.", Amumu: "Such dir mit Q eine Lücke zwischen den Minions. Du hast zwei Versuche.", Morgana: "Dein Q geht nur durch einen Minion durch. Lauf zur Seite, bis der Weg frei ist." },
    bau(w, c) {
      dazuIch(w, c, 130, 300); dazu(w, { name: "Jinx", team: 0, x: 200, y: 312, ki: "lane", wander: 1, hieb: 10 }); dazu(w, { name: "Vi", team: 0, x: 60, y: 330, ki: "trupp", hieb: 11, zcd: 0 });
      w.ziel = dazu(w, { name: eins(w, SCHUETZEN), team: 1, x: 165, y: 132, ki: "lane", wander: 0.6, zauber: w.stufe > 1 ? undefined : null, angst: 0.3 });
      if (w.stufe > 1) dazu(w, { name: eins(w, [...VORNE, "Lulu", "Nami"]), team: 1, x: 110, y: 96, ki: "lane", wander: 0.8, will: w.ich, zcd: 4 });
      welle(w, 226, 180); w.zahl.start = w.zahl.gefangen;
    },
    laeuft(w) {
      if (w.ziel.tot && !w.ziel.entkommen) return gut(eins(w, ["Geschnappt! Das war ein Bilderbuch-Pick.", "Perfekt gezielt!", "Er wusste gar nicht, was los ist."]));
      if (w.ziel.entkommen) return schade("Er ist gerade noch entwischt. Leg gleich die nächste Fähigkeit nach.");
      if (w.ich.tot) return schade(TOT);
      return w.t > 16 ? schade("Zu lange gewartet, jetzt steht er wieder sicher. Wirf ruhig früher.") : null;
    },
    zeig: (w) => ({ ...rest(w, 16), pfeil: w.ziel })
  },
  flucht: {
    titel: "Nichts wie weg", ziel: "Du warst zu weit vorne. Lauf lebend bis zu eurem Turm.", wer: "twi", farbe: "eis", runden: 1, noetig: 1, hoch: 1060,
    tipp: { alle: "Lauf nicht geradeaus, wenn ein roter Strich kommt. Blitz geht auch durch Wände.", Neeko: "W schickt ein Ebenbild los und macht dich kurz unsichtbar.", Vex: "Mit W hältst du sie auf Abstand, dein Schild hilft auch.", Amumu: "Q nicht nach hinten werfen, sonst ziehst du dich zu ihnen hin. Nimm R zum Festhalten.", Morgana: "Dein Q hält sie zwei Sekunden fest. Dein E schützt dich vor dem Festhalten." },
    bau(w, c) {
      dazuIch(w, c, 160, 170, c === "Amumu" ? 0.95 : [0.5, 0.6, 0.6][w.stufe - 1]); if (c !== "Amumu") w.ich.cd.r = 99;
      w.turm = dazu(w, { art: "turm", team: 0, x: 160, y: 985 });
      const s = eins(w, [0, 1]), wand = (x, y, b, h) => w.mauern.push({ x: s ? 320 - x - b : x, y, b, h });
      wand(0, 270, 120, 34); wand(196, 390, 124, 34); wand(0, 520, 96, 40); wand(160, 560, 60, 60); wand(214, 720, 106, 34);
      dazu(w, { name: eins(w, KAEMPFER), team: 1, x: 120, y: 40, will: w.ich, zcd: [1, 1.4, 1.8][w.stufe - 1] });
      if (w.stufe > 1) dazu(w, { name: eins(w, MAGIER), team: 1, x: 210, y: 30, will: w.ich, zcd: 1.6, tempo: 66, reich: 60 });
      w.falle = w.stufe === 1 ? 480 : 420;
    },
    laeuft(w) {
      if (w.ich.y > w.falle && !w.zweiter) w.zweiter = dazu(w, { name: eins(w, [...KILLER, ...KAEMPFER]), team: 1, x: eins(w, [-20, 340]), y: w.ich.y + 130, draussen: true, will: w.ich, zcd: 1.2, leben: 0.8 });
      if (w.ich.tot) return schade("Fast! Benutz deine Fähigkeiten, bevor sie direkt hinter dir sind.");
      if (w.ich.y > 852) return gut("In Sicherheit! Ab nach Hause, heilen und einkaufen.");
      return w.t > 45 ? schade("Zu lange gebraucht. Lauf direkt Richtung Turm.") : null;
    },
    zeig: (w) => ({ text: w.ich.y > 700 ? "Gleich geschafft!" : "Lauf!", anteil: Math.max(0, Math.min(1, (w.ich.y - 170) / 682)), runter: true })
  },
  turm: {
    titel: "Unterm Turm überleben", ziel: "Sie springen dich unter eurem Turm an. Überleb, bis der Turm sie vertreibt.", wer: "berni", farbe: "butter", runden: 2, noetig: 2,
    tipp: { alle: "Der Turm schießt auf jeden, der dich angreift, und trifft immer härter. Bleib nah am Turm und gewinn Zeit.", Neeko: "R unterm Turm hält alle fest. Mit W verwirrst du sie.", Vex: "W, sobald sie bei dir sind. Dann rennen sie in den Turm.", Amumu: "Warte, bis beide im Kreis sind, dann R.", Morgana: "Q auf den Ersten. Wer unterm Turm festhängt, verliert." },
    bau(w, c) {
      dazuIch(w, c, 160, 362, [0.5, 0.45, 0.56][w.stufe - 1]); w.turm = dazu(w, { art: "turm", team: 0, x: 160, y: 318 }); w.gegner = [];
      const namen = [eins(w, KILLER), eins(w, [...KAEMPFER, ...VORNE]), eins(w, MAGIER)].slice(0, w.stufe === 3 ? 3 : 2);
      namen.forEach((name, i) => w.gegner.push(dazu(w, { name, team: 1, x: 90 + i * 70, y: -20 - i * 26, draussen: true, will: w.ich, zcd: 2 + i * [0.6, 0.2, 1.2][w.stufe - 1], angst: 0.1, leben: [1.15, 1.4, 0.85][w.stufe - 1] })));
    },
    laeuft(w) {
      if (w.ich.tot) return schade("Knapp. Halt sie fest, solange der Turm auf sie schießt, und lauf um ihn herum.");
      const da = w.gegner.filter((g) => !g.tot);
      if (!da.length) return gut(w.zahl.kills > 1 ? "Doppelkill unterm Turm!" : "Alle vertrieben!");
      return w.t > 20 ? gut("Überlebt! Dein Team ist jetzt da.") : null;
    },
    zeig: (w) => rest(w, 20)
  },
  ult: {
    titel: "Die perfekte Ult", ziel: "Warte im Busch, bis genug Gegner zusammenstehen. Dann rein!", wer: "polina", farbe: "lila", runden: 3, noetig: 2,
    tipp: { alle: "Je näher du kommst, desto eher sehen sie dich. Geduld lohnt sich.", Neeko: "Sie halten dich für einen Minion und sehen dich erst spät. R braucht eine Sekunde, also drück es kurz vorher.", Vex: "Dein W mit leuchtendem Rand macht allen um dich herum Angst.", Amumu: "Mit Q ziehst du dich mitten rein, dann sofort R.", Morgana: "R trifft alle in deinem Kreis. Blitz bringt dich schnell in die Mitte." },
    bau(w, c) {
      w.links = eins(w, [0, 1]); dazuIch(w, c, w.links ? 40 : 280, 330); w.buesche = [[w.ich.x, 332]]; w.brauche = [3, 4, 5][w.stufe - 1]; w.phase = w.zufall() * 6; w.gesehen = 0;
      for (const [name, x] of [["Vi", 130], ["Jinx", 190]]) dazu(w, { name, team: 0, x, y: 385, ki: "trupp" });
      w.gegner = mehr(w, [eins(w, VORNE), eins(w, KAEMPFER), eins(w, MAGIER), eins(w, SCHUETZEN), eins(w, OBEN)], 5).map((name, i) => dazu(w, { name, team: 1, x: 160 + Math.cos(i * 1.26) * 60, y: 130 + Math.sin(i * 1.26) * 60, ki: "steht", nr2: i, zcd: 3 }));
    },
    laeuft(w, dt) {
      const m = { x: 160 + Math.sin(w.t * 0.5 + w.phase) * 52, y: 165 + Math.sin(w.t * 0.37 + w.phase * 2) * 46 }, eng = [72, 70, 74][w.stufe - 1] + 44 * Math.sin(w.t * [1, 1.15, 1.5][w.stufe - 1] + w.phase);
      if (!w.alarm) {
        for (const g of w.gegner) if (!g.tot && !(g.s.stumm > 0)) g.nach = { x: m.x + Math.cos(g.nr2 * 1.26 + w.t * 0.25) * eng, y: m.y + Math.sin(g.nr2 * 1.26 + w.t * 0.25) * eng };
        const sicht = w.ich.name === "Neeko" ? 52 : 92;
        w.gesehen = w.gegner.some((g) => !g.tot && ab(g, w.ich) < sicht) ? w.gesehen + dt : 0;
        if (w.gesehen > [0.35, 0.25, 0.18][w.stufe - 1] || w.zahl.gefangen) { w.alarm = true; w.gegner.forEach((g) => { g.ki = { tank: "vorn", kaempfer: "vorn" }[g.fern ? "" : "tank"] || "fern"; g.will = w.ich; }); }
      }
      if (w.zahl.aufEinmal >= w.brauche) return gut(`${w.zahl.aufEinmal} auf einmal! Dein Team rastet aus.`);
      if (w.ich.tot) return schade(w.alarm ? "Sie haben dich gesehen, bevor du zugeschlagen hast. Geh erst rein, wenn du sofort drückst." : TOT);
      return w.t > 20 ? schade("Zu lange gewartet. Sobald sie eng stehen, musst du los.") : null;
    },
    zeig: (w) => ({ ...rest(w, 20), sagt: w.zahl.aufEinmal ? `${w.zahl.aufEinmal} erwischt, du brauchst ${w.brauche}.` : "" })
  },
  farmen: {
    titel: "Farmen unter Beschuss", ziel: "Hol dir die Minions, während dich die andere Seite ärgert.", wer: "berni", farbe: "butter", runden: 1, noetig: 1, nur: ["Neeko", "Vex", "Morgana"],
    tipp: { alle: "Tipp auf einen Minion, wenn sein Balken grün wird. Dann reicht ein Schlag.", Neeko: "Dein Q holt gleich mehrere schwache Minions.", Vex: "Dein Q fliegt durch die ganze Reihe.", Morgana: "W auf die Fernkämpfer hinten bringt oft zwei auf einmal." },
    bau(w, c) {
      w.farmen = true; w.nachschub = 14; w.wellen = 1; w.brauche = [8, 11, 13][w.stufe - 1];
      dazuIch(w, c, 160, 300); w.ich.cd.r = 99; dazu(w, { name: eins(w, ["Lux", "Ahri", "Syndra", "Brand", "Xerath", "Veigar", "Orianna"]), team: 1, x: 160, y: 92, ki: "lane", frech: true, wander: 1, will: w.ich, zcd: 3 });
      welle(w, 224, 176);
    },
    laeuft(w, dt) {
      if ((w.nachschub -= dt) <= 0 && w.wellen < 4) { w.nachschub = 13; w.wellen++; welle(w, 395, 14); }
      if (w.zahl.gold >= w.brauche) return gut(`${w.zahl.gold} Minions! Dein nächstes Item ist schon unterwegs.`);
      if (w.ich.tot) return schade("Ein Minion ist nie einen Tod wert. Weich erst aus, dann hol dir das Gold.");
      return w.t > 50 ? schade(`${w.zahl.gold} von ${w.brauche} Minions. Schau immer auf den kleinsten Balken.`) : null;
    },
    zeig: (w) => ({ ...rest(w, 50), sagt: `${w.zahl.gold} von ${w.brauche} Minions` })
  },
  drache: {
    titel: "Haltet die Grube", ziel: "Vi holt den Drachen. Lass keinen in seine Nähe, bis er fällt.", wer: "polina", farbe: "eis", runden: 1, noetig: 1,
    tipp: { alle: "Es gibt nur zwei Eingänge. Halt sie dort auf, nicht erst an der Grube.", Neeko: "E quer durch den Eingang trifft alle, die dort stehen.", Vex: "E in den Eingang, dann Q hinterher.", Amumu: "Stell dich in den Eingang. Da kommt keiner an dir vorbei.", Morgana: "W in den Eingang legen, Q auf den Ersten." },
    bau(w, c) {
      w.dauer = [24, 27, 30][w.stufe - 1]; w.stoer = 0; w.gegner = [];
      w.mauern.push({ x: 0, y: 196, b: 40, h: 24 }, { x: 104, y: 196, b: 112, h: 24 }, { x: 280, y: 196, b: 40, h: 24 });
      w.drache = dazu(w, { art: "drache", team: 1, x: 160, y: 352 }); w.vi = dazu(w, { name: "Vi", team: 0, x: 196, y: 362, ki: "steht", zauber: undefined });
      dazuIch(w, c, 110, 270); dazu(w, { name: "Jinx", team: 0, x: 210, y: 290, hieb: 9, heimat: { x: 160, y: 285 } });
      w.plan = [[1.5, 1], [8, 1], [14, w.stufe > 1 ? 2 : 1], [20, w.stufe > 2 ? 2 : 1]].flatMap(([t, n]) => Array.from({ length: n }, (_, i) => t + i * 0.5));
    },
    laeuft(w, dt) {
      while (w.plan.length && w.t > w.plan[0]) { w.plan.shift(); const x = eins(w, [72, 248]); w.gegner.push(dazu(w, { name: eins(w, [...KAEMPFER, ...OBEN, ...KILLER, ...MAGIER.slice(0, 3)]), team: 1, x, y: -20, draussen: true, pfad: [[x, 180], [x, 236], [160, 330]], pfadBis: 46, will: w.gegner.length % 2 ? w.vi : undefined, leben: [0.95, 0.6, 0.46][w.stufe - 1] })); }
      const n = w.gegner.filter((g) => !g.tot && ab(g, w.drache) < 74 && !(g.s.stumm > 0 || g.s.furcht > 0)).length;
      w.stoer += n * dt;
      if (w.stoer > 5) return schade("Zu viele Gegner in der Grube. Fang sie schon am Eingang ab.");
      if (w.vi.tot) return schade("Vi ist gefallen. Halt die Gegner von ihr fern.");
      if (w.ich.tot) return schade("Bleib in der Nähe von Jinx, dann seid ihr zu zweit.");
      return w.t >= w.dauer ? gut("Der Drache gehört euch! Berni jubelt.") : null;
    },
    zeig: (w) => ({ text: `Drache: ${Math.round(Math.min(1, w.t / w.dauer) * 100)} %`, anteil: Math.min(1, w.t / w.dauer), sagt: w.stoer > 1 ? "Gegner in der Grube!" : "" })
  },
  kampf: {
    titel: "Fünf gegen fünf", ziel: "Gewinnt den Teamkampf und bleib am Leben.", wer: "twi", farbe: "beere", runden: 1, noetig: 1, hoch: 520,
    tipp: { alle: "Lauf nicht als Erste rein. Schau, wer auf dich zukommt, und halt den fest.", Neeko: "Heb R auf, bis sie zusammenstehen.", Vex: "Bleib hinten. W ist für den, der dich anspringt.", Amumu: "Du bist der Anfang vom Kampf: Q rein, R drauf.", Morgana: "E auf Jinx, Q auf den, der springt." },
    bau(w, c) {
      w.staerke = [1.35, 1.25, 1.08][w.stufe - 1]; dazuIch(w, c, 160, 430);
      const nah = c === "Amumu", mein = nah ? ["Garen", "Vi", "Ahri", "Jinx"] : ["Garen", "Vi", eins(w, ["Leona", "Alistar"]), "Jinx"];
      [[110, 395], [200, 390], [nah ? 90 : 160, nah ? 455 : 380], [220, 465]].forEach(([x, y], i) => dazu(w, { name: mein[i], team: 0, x, y, hieb: mein[i] === "Jinx" ? 9 : 8 }));
      w.gegner = [eins(w, OBEN), eins(w, KAEMPFER), eins(w, [...MAGIER, ...KILLER]), eins(w, SCHUETZEN), eins(w, [...VORNE, ...HAKEN])].map((name, i) => dazu(w, { name, team: 1, x: [110, 210, 90, 230, 160][i], y: [120, 125, 70, 60, 140][i] }));
    },
    laeuft(w) {
      const sie = champs(w, 1).length, wir = champs(w, 0).length;
      if (w.ich.tot) return schade("Du bist gefallen. Halt mehr Abstand, solange deine Fähigkeiten laden.");
      if (!sie) return gut(w.zahl.tote ? "Kampf gewonnen!" : "Alle fünf, und von euch ist keiner gefallen!");
      if (wir === 1 && sie > 1) return schade("Dein Team ist gefallen. Hilf dem, der gerade am meisten abbekommt.");
      return w.t > 45 ? (wir > sie ? gut("Gewonnen, sie laufen weg!") : schade("Unentschieden. Schlagt zusammen auf denselben.")) : null;
    },
    zeig: (w) => ({ text: `${champs(w, 0).length} gegen ${champs(w, 1).length}`, anteil: 1 - champs(w, 1).length / 5 })
  }
};

export function bauWelt(id, champion, stufe, zufall) {
  const m = MISSIONEN[id], w = neueWelt({ stufe, hoch: m.hoch || SICHT, ...(zufall ? { zufall } : {}) });
  m.bau(w, m.nur && !m.nur.includes(champion) ? m.nur[0] : champion);
  return w;
}
