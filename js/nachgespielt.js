// Nachgespielt: Nach jeder Runde spielt die Bande sie auf der Bühne nach. Jedes Stück entsteht hier aus den echten Zahlen der Runde.
// Wer spielt wen, was wird erzählt, wie geht es aus: Alles steht für eine Runde fest, aber nie gibt es zweimal dasselbe Stück.
import { derReiheNach, zufall } from "./alltag.js";
import { esc } from "./ansicht.js";
import { extraBilder } from "./karten.js";
import { FilmElement } from "./mythisch.js";
import { NAMEN, puppe } from "./puppen.js";
import { auffuehrung, filmAus, MUSTER } from "./regie.js";
import { bildAdresse } from "./schloss.js";
import { ANFANG, HEIMAT, LANE } from "./stueckanfang.js";
import { ANFANG2 } from "./stueckanfang2.js";
import { LANE2 } from "./stuecklane2.js";
import { farbeVon } from "./stueckbilder.js";
import { ABBRUCH, APPLAUS, NIEDERLAGE, SIEG } from "./stueckende.js";
import { ABBRUCH2, APPLAUS2, NIEDERLAGE2, SIEG2 } from "./stueckende2.js";
import { MOMENTE } from "./stueckmomente.js";
import { MOMENTE2 } from "./stueckmomente2.js";
import { MOMENTE3 } from "./stueckmomente3.js";
import { rolleVon } from "./stueckrollen.js";
import { vorschau } from "./vorschau.js";
import { echte, tag } from "./ziele.js";

// Was später dazukam, gilt erst für Runden ab diesem Zeitpunkt. So bleiben alle Stücke, die sie schon gesehen hat, genau wie sie waren.
// Zum Ansehen: Mit ?vorschau=theater spielen auch alle alten Runden mit den neuen Szenen.
export const NEU = vorschau === "theater" ? 0 : Date.UTC(2026, 11, 29, 13, 45);
const dazu = (alt, ...neu) => [...alt, ...neu.flat().map((b) => ((b.ab = NEU), b))];
const ANFAENGE = dazu(ANFANG, ANFANG2), LANES = dazu(LANE, LANE2), ALLE_MOMENTE = dazu(MOMENTE, MOMENTE2, MOMENTE3), SIEGE = dazu(SIEG, SIEG2), NIEDERLAGEN = dazu(NIEDERLAGE, NIEDERLAGE2), ABBRUECHE = dazu(ABBRUCH, ABBRUCH2), APPLAUSE = dazu(APPLAUS, APPLAUS2);
const PLATZ = { top: 0, jungle: 1, mid: 2, adc: 3, support: 4 }, ECHT = { Neeko: "neeko", Vex: "vex", Amumu: "amumu", Morgana: "morgana" };
const uhr = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "numeric", minute: "2-digit" }), wochentag = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "long" });
const ORTE = ["lane", "wiese", "fluss", "wald", "dschungel", "strand", "basis", "stadt", "winter", "wueste", "jahrmarkt", "weltall", "strasse", "manege", "abend", "unterwasser", "brunnen", "drachengrube", "vulkan", "regen"], NEUE_ORTE = ["garten", "spielplatz", "wolken", "schiff", "camping", "hoehle", "flugzeug", "zug", "turnhalle", "baeckerei", "dachboden", "bibliothek", "buero", "restaurant"], NACHTORTE = ["nachtwald", "stadtnacht", "weltall", "disco", "drachengrube", "abend", "jahrmarkt"];
const REKORDE = [["a", "Hilfen"], ["k", "Kills"], ["wards", "Augen"], ["cc", "Sek. festgehalten"], ["ausgewichen", "Mal ausgewichen"], ["getroffen", "Treffer"], ["cs", "Minions"], ["wardsWeg", "Augen weggeputzt"], ["drachen", "Drachen"], ["tuerme", "Türme"]];
// Momente, die vom selben erzählen, kommen nicht zusammen in ein Stück
const GRUPPE = { nullkills: "kills", schlange: "kills", domino: "kills", pokale: "kills", rennen: "hilfe", hotline: "hilfe", geklaut: "hilfe", sanitaeter: "hilfe", einehilfe: "hilfe", unsterblich: "tod", oper: "tod", dreimal: "tod", stempelkarte: "tod", brunnensofa: "tod", grau: "tod", taxi: "tod", langgelebt: "tod", lampen: "augen", stromrechnung: "augen", dunkel: "augen", staubsaugen: "augen", drachekraulen: "drache", kindergarten: "drache", turmkitzeln: "turm", turmwarnt: "turm", parade: "minion", minionfreund: "minion", zeitraffer: "zeit", ruckzuck: "zeit", klassenfoto: "leute", team: "leute", dariodabei: "dario", ohnedario: "dario", geklaut2: "dario", seilziehen: "stand", wippe: "stand", torte: "stand", katze: "quatsch", zuschauer: "quatsch", panne: "quatsch", koch: "schaden", liebgemeint: "schaden",
  bowling: "kills", kassiererin: "kills", luftballons: "kills", hauden: "kills", pinata: "kills", denkmal: "kills", waescheleine: "kills", blumenstrauss: "kills", steckbrief: "kills", beckenschlag: "kills", feuerwehr: "hilfe", raeuberleiter: "hilfe", kellnerin: "hilfe", krake: "hilfe", rettungsringe: "hilfe", scheinwerferin: "hilfe", fliessband: "hilfe", telefonjoker: "hilfe", dankeskarten: "hilfe", himmelstor: "tod", fahrstuhlnachoben: "tod", luftmatratze: "tod", kissenlandung: "tod", bananenschale: "tod", behoerde: "tod", schoenheitspause: "tod", nochmalbitte: "tod", gedenktafel: "tod", schneeengel: "tod", marathon: "tod", vorbeigeworfen: "tod", schutzengel: "tod", ochsamberg: "halten", klebeband: "halten", museum: "halten", schutz: "schutz", regenschirm: "schutz", luftpolster: "schutz", popcorntopf: "schaden", ausweichen: "ausweichen", limbo: "ausweichen", dosen: "treffer", schneeballschlacht: "treffer", gluehwuermchen: "augen", fotofalle: "augen", leuchtturm: "augen", lampenbeet: "augen", kammerjaeger: "augen", schaefchen: "minion", minionernte: "minion", fabrikhelm: "minion", drachensteigen: "drache", drachenbad: "drache", kartenhaus: "turm", abrissbirne: "turm", langerbart: "zeit", mikrowelle: "zeit", serie: "serie", hufeisen: "serie", siegestreppe: "serie", schneckenrennen: "stand", fussball: "stand", rekord: "rekord", guinness: "rekord", fruehstueck: "uhr", mitternachtssnack: "uhr", aufwaermen: "uhr", sofakuhle: "uhr", werbung: "quatsch", umbau: "quatsch", zwischenfrage: "quatsch", knochendieb: "quatsch", rissimkostuem: "quatsch", produzentin: "quatsch", katerpause: "quatsch", beleuchter: "dario" };
const SPAET = { rekord: 9, serie: 9, knapp: 8, unsterblich: 8, seilziehen: 7, wippe: 7, zeitraffer: 6, domino: 6, einkauf: 2, minionfreund: 1, parade: 1, lampen: 2, team: 0, dariodabei: 0, umarmungimregen: 9, guinness: 9, hufeisen: 9, siegestreppe: 9, schutzengel: 8, vorbeigeworfen: 8, schneckenrennen: 7, fussball: 7, langerbart: 6, mikrowelle: 6, beckenschlag: 6, gluehwuermchen: 2, lampenbeet: 1, fotofalle: 1, minionernte: 1, fabrikhelm: 1, schaefchen: 1, aufwaermen: 0, fruehstueck: 0, mitternachtssnack: 1, sofakuhle: 1, werbung: 5 };
const BESETZUNG = [["twi", 5], ["pandoria", 1.7], ["brownie", 1.1], ["polina", 1], ["jamescharlie", 0.9], ["koalaberni", 0.6], ["teddy", 0.5]];

// ---------- Titel ----------
const TITEL = [
  [() => 1, "{me} gegen {G}"], [() => 1, "Der Fall {G}"], [() => 1, "{min} Minuten Mama"], [() => 1, "{G} kommt zu Besuch"], [() => 1, "Böse, böser, {G}"], [() => 1, "Wer hat Angst vor {G}?"], [() => 1, "{G} nervt"], [() => 1, "Mama greift ein"], [() => 1, "Allein mit {G}"], [() => 1, "{me} räumt auf"], [() => 1, "Ein {tag} mit {G}"], [() => 1, "Viel Lärm um {G}"], [() => 1, "Warten auf {J}"], [() => 1, "{G} sucht Streit"], [() => 1, "Berni trifft {G}"], [() => 1, "Als {G} zu laut wurde"], [() => 1, "{me} macht Sachen"], [() => 1, "Neulich in der Lane"], [() => 1, "{G} hat kein Benehmen"], [() => 1, "Hilfe, {G}!"], [() => 1, "Drei Kekse für {G}"], [() => 1, "Der mit dem {hand} tanzt"], [() => 1, "{G} und das {hand2}"], [() => 1, "Es war einmal in der Lane"], [() => 1, "{me} gibt nicht auf"], [() => 1, "Der {tag} gehört Mama"], [() => 1, "{G}! Ab ins Bett!"], [() => 1, "Mama und die {fünf}"],
  [(c) => c.a >= 8 && 2, "{a} Mal Hilfe, bitte"], [(c) => c.a >= 8 && 2, "Mama hilft allen"], [(c) => c.a >= 12 && 3, "Die Frau mit den {a} Händen"], [(c) => c.k >= 5 && 3, "{k} auf einen Streich"], [(c) => c.k >= 5 && 2, "Mama wird gefährlich"], [(c) => c.k === 0 && 1.5, "Mama tut keinem was"], [(c) => c.d === 0 && 6, "Die Unsterbliche"], [(c) => c.d >= 8 && 1.5, "Der Brunnen ist mein Freund"], [(c) => c.d >= 8 && 1.5, "{d} Mal und kein bisschen müde"], [(c) => c.min >= 34 && 2.5, "Die unendliche Runde"], [(c) => c.min >= 34 && 2, "Ist heute immer noch heute?"], [(c) => c.min <= 18 && 2.5, "Ruckzuck"], [(c) => c.min <= 18 && 2, "Fast pünktlich zum Essen"], [(c) => c.r.drachen >= 2 && 2.5, "{dr} Drachen zum Streicheln"], [(c) => c.r.drachen >= 1 && 1.5, "Ein Drache für Mama"], [(c) => c.r.tuerme >= 2 && 2, "Umgefallen"], [(c) => c.r.wards >= 15 && 2, "Es werde Licht"], [(c) => c.r.wards >= 15 && 2, "{w} Lampen im Wald"], [(c) => c.nacht && 2, "Mitternacht mit {G}"], [(c) => c.nacht && 2, "Mama kann nicht schlafen"], [(c) => c.h >= 5 && c.h < 11 && 2.5, "Frühstück mit {G}"], [(c) => c.r.duo && 1.8, "Dario war auch da"], [(c) => c.r.duo && 1.6, "{me}, Dario und {G}"], [(c) => c.r.duo && 1.4, "Zu zweit gegen {G}"], [(c) => c.treffen >= 4 && 2, "{G}, die {n}. Folge"], [(c) => c.treffen >= 4 && 2, "Schon wieder {G}"], [(c) => c.r.mehr === 2 && 3, "Zwei auf einmal"], [(c) => c.r.mehr >= 3 && 5, "Alle auf einmal"], [(c) => Math.abs(c.wir - c.die) <= 3 && c.wir + c.die > 25 && 3, "Um Haaresbreite"], [(c) => c.imAbend >= 3 && 2, "Eine geht noch"], [(c) => c.imAbend >= 4 && 2, "Runde {ab} und kein Ende"], [(c) => c.serie >= 3 && 3, "Mama hat einen Lauf"], [(c) => c.rekord && 4, "Das gab es noch nie"],
  [(c) => c.echt === "neeko" && 1.4, "Rate, wer Neeko ist"], [(c) => c.echt === "neeko" && 1.4, "Neeko ist jetzt ein {ding}"], [(c) => c.echt === "vex" && 1.4, "Lachen verboten"], [(c) => c.echt === "vex" && 1.4, "Vex hat keine Lust"], [(c) => c.echt === "vex" && 1.4, "Schlechte Laune, gute Runde"], [(c) => c.echt === "amumu" && 1.6, "Ein Freund für Amumu"], [(c) => c.echt === "amumu" && 1.6, "Taschentücher für alle"], [(c) => c.echt === "morgana" && 1.6, "Drei Sekunden Ruhe"], [(c) => c.echt === "morgana" && 1.6, "Hausarrest für {G}"]
];
const TITEL2 = [
  [() => 1, "{G} und die {min} Minuten"], [() => 1, "Mama gegen den Rest der Welt"], [() => 1, "Berni spielt {me}"], [() => 1, "Bitte nicht füttern: {G}"], [() => 1, "{G} hat angefangen"], [() => 1, "Wer hat {G} eingeladen?"], [() => 1, "Keiner mag {G}. Außer Mama."], [() => 1, "{me} auf Abwegen"], [() => 1, "Kekse, Kampf und {G}"], [() => 1, "{G} braucht eine Umarmung"], [() => 1, "Stille Wasser sind {me}"], [() => 1, "{tag}skinder"], [() => 1, "Vorsicht, frisch gewischt"], [() => 1, "Ein Igel zu viel"], [() => 1, "Kein Keks für {G}"], [() => 1, "{G} macht Überstunden"], [() => 1, "Mama hat alles im Griff"], [() => 1, "Der Busch hat Augen"], [() => 1, "{me} und der verlorene Schuh"], [() => 1, "Gestatten, {G}"], [() => 1, "{G} sucht eine Socke"], [() => 1, "Bernis große Rolle"], [() => 1, "Sturm im Kakaobecher"], [() => 1, "Zwei Locken für ein Halleluja"], [() => 1, "Vom Winde verprügelt"], [() => 1, "Fünf Gegner und ein Sofa"], [() => 1, "Mission: Mama"], [() => 1, "Der Pau der Dinge"], [() => 1, "Die Lane ist voll"], [() => 1, "{G} und das große Aua"],
  [(c) => c.d >= 5 && 1.8, "Alarm im Brunnen"], [(c) => c.d >= 4 && 1.8, "{d} Mal Himmel und zurück"], [(c) => c.d >= 7 && 1.8, "Lauf, Mama, lauf"], [(c) => c.a >= 5 && 2, "Hilfe kommt! Und zwar {a} Mal"], [(c) => c.a >= 9 && 2, "Die Hilfe-Fabrik"], [(c) => c.k >= 3 && 2, "Zauber, Kekse, {k} Kills"], [(c) => c.k >= 1 && 1.5, "Mama hat nur geschubst"], [(c) => c.r.tuerme >= 2 && 2, "Alle Türme müssen weg"], [(c) => c.r.drachen >= 1 && 1.8, "Drachen füttern verboten"], [(c) => c.nacht && 2, "Nachts sind alle Igel grau"], [(c) => c.h >= 5 && c.h < 12 && 2.5, "Der frühe Twi fängt den Wurm"], [(c) => c.min <= 19 && 2.5, "Schon vorbei?"], [(c) => c.min >= 34 && 2.5, "Rente mit {min}"], [(c) => c.serie >= 2 && 2.5, "Gewinnen ist auch nur Arbeit"], [(c) => !c.sieg && !c.r.abgebrochen && 1.5, "Kopf hoch, Krone sitzt"], [(c) => c.r.duo && 1.6, "Dario hält die Lampe"], [(c) => c.r.duo && 1.6, "Zu zweit ist man weniger allein"],
  [(c) => c.echt === "neeko" && 1.5, "Neeko im Kleiderschrank"], [(c) => c.echt === "neeko" && 1.5, "Wer ist hier die echte Neeko?"], [(c) => c.echt === "vex" && 1.5, "Heiter bis Vex"], [(c) => c.echt === "vex" && 1.5, "Bitte keine Umarmungen"], [(c) => c.echt === "amumu" && 1.7, "Amumu wickelt alle ein"], [(c) => c.echt === "amumu" && 1.7, "Rolle vorwärts mit Amumu"], [(c) => c.echt === "morgana" && 1.7, "Morgana zählt bis drei"], [(c) => c.echt === "morgana" && c.sieg && 2, "Gefallen, gestolpert, gewonnen"]
];
const DINGWORT = { nudelholz: "Nudelholz", kochloeffel: "Kochlöffel", besen: "Besen", foen: "Föhn", wecker: "Wecker", hammer: "Hammer", spiegel: "Spiegel", buegel: "Kleiderbügel", topfdeckel: "Topfdeckel", poempel: "Pömpel", anker: "Anker", mikrofon: "Mikrofon", staubsauger: "Staubsauger", ventilator: "Ventilator", fernglas: "Fernglas", buch: "Buch", spazierstock: "Spazierstock" }, SAECHLICH = new Set(["nudelholz", "mikrofon", "fernglas", "buch"]);

// ---------- Was in der Runde los war ----------
function blick(r, i, alle) {
  const vor = alle.slice(0, i), l = echte(vor), me = r.champion, gegner = r.gegner || [], G = gegner[PLATZ[r.rolle] ?? 4] || gegner[4] || "Teemo", h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).format(r.zeit)), t = tag(r.zeit - 5 * 36e5);
  let serie = r.sieg ? 1 : 0; for (let j = l.length - 1; serie && j >= 0 && l[j].sieg; j--) serie++;
  let pech = !r.sieg && !r.abgebrochen ? 1 : 0; for (let j = l.length - 1; pech && j >= 0 && !l[j].sieg; j--) pech++;
  const wo = (x) => x.gegner?.[PLATZ[x.rolle] ?? 4], nr = String(r.nr || r.zeit), top = !r.abgebrochen && l.length >= 30 && REKORDE.filter(([f]) => typeof r[f] === "number" && r[f] > 0 && l.every((x) => !(x[f] >= r[f]))).map(([f, w]) => [r[f], w])[0];
  return {
    r, nr, i, me, rolle: rolleVon(me), echt: ECHT[me] || "", G, gegnerrolle: rolleVon(G), J: gegner[1] === G ? "" : gegner[1] || "", A: gegner[3] === G ? "" : gegner[3] || "", gegner, team: r.team || [], k: r.k || 0, d: r.d || 0, a: r.a || 0, min: Math.max(1, Math.round(r.dauer / 60)), sieg: !!r.sieg && !r.abgebrochen, h, nacht: h >= 21 || h < 6, uhr: `${uhr.format(r.zeit)} Uhr`, tag: wochentag.format(r.zeit),
    wir: r.stand?.[0] ?? 0, die: r.stand?.[1] ?? 0, pech, imAbend: vor.filter((x) => tag(x.zeit - 5 * 36e5) === t).length + 1, serie, rekord: top || null, treffen: l.filter((x) => wo(x) === G).length + 1, duoZuletzt: vor.slice(-10).some((x) => x.duo), items: (r.items || []).filter((x) => x > 0 && ![3340, 3363, 3364].includes(x)),
    offen: !!extraBilder(), wieoft: (n) => l.filter((x) => (n === G ? wo(x) === n : (x.gegner || []).includes(n))).length
  };
}
// Welche Tiere ein Baustein selbst auftreten lässt. Steht dort auch der Gegner auf der Bühne, darf ihn keins davon spielen.
const TIERE = Object.keys(NAMEN), auftritte = new Map();
function belegt(b) {
  if (!auftritte.has(b)) { const t = b[2].toString(), s = new Set(); if (/s\.gegner\(|gegenspieler/.test(t) && !/[!=]== c\.gegenspieler|c\.gegenspieler ===/.test(t)) { for (const m of t.matchAll(/(?:fig|als)\("(\w+)"/g)) s.add(m[1]); for (const m of t.matchAll(/\[(?:-?\d+, )?((?:"[a-z]+"(?:, )?)+)[^\]]*\]/g)) for (const w of m[1].matchAll(/"([a-z]+)"/g)) if (TIERE.includes(w[1])) s.add(w[1]); } auftritte.set(b, s); }
  return auftritte.get(b);
}

// ---------- Planen: Runde für Runde, damit sich nichts wiederholt ----------
let plaene = null;
function plane(runden) {
  const l = runden.filter((r) => r.zeit && r.champion).sort((a, b) => a.zeit - b.zeit), kennung = `${l.length}|${l.at(-1)?.zeit}|${!!extraBilder()}`;
  if (plaene?.kennung === kennung) return plaene.nach;
  const nach = new Map(), zuletzt = new Map(), mal = new Map();
  l.forEach((r, i) => {
    const c = blick(r, i, l), wuerfel = (x) => zufall(`${c.nr}.${x}`);
    const frisch = (k) => { const d = zuletzt.has(k) ? i - zuletzt.get(k) : 99; return d === 99 && r.zeit >= NEU ? 1.8 : d <= 2 ? 0.01 : d <= 5 ? 0.12 : d <= 9 ? 0.4 : d <= 16 ? 0.75 : d >= 40 ? 1.2 : 1; };
    const nimm = (liste, art, passt = () => true) => { let best = null, w = 0; for (const b of liste) { if (b.ab > r.zeit) continue; const f = Number(b[1](c)) || 0; if (!f || !passt(b)) continue; const p = f ** 0.6 * frisch(`${art}.${b[0]}`) * (0.45 + 1.1 * wuerfel(`${art}.${b[0]}`)); if (p > w) { w = p; best = b; } } return best; };
    const merke = (art, b) => { const k = `${art}.${b[0]}`, n = mal.get(k) || 0; zuletzt.set(k, i); mal.set(k, n + 1); return [b, n]; };
    const spieler = nimm(BESETZUNG.map(([w, g]) => [w, () => g]), "spieler")[0]; merke("spieler", [spieler]);
    const frei = (b) => !belegt(b).has(spieler), P = { c, spieler, szenen: [] };
    P.szenen.push(merke("anfang", nimm(ANFAENGE, "anfang", frei)));
    if (r.abgebrochen) P.szenen.push(merke("abbruch", nimm(ABBRUECHE, "abbruch")));
    else {
      P.szenen.push(merke("lane", nimm(LANES, "lane", frei)));
      const da = new Set(), m = [], wieviele = c.min >= 30 || c.rekord || c.r.mehr >= 3 || c.serie >= 4 ? 3 : 2;
      while (m.length < wieviele) { const b = nimm(ALLE_MOMENTE, "moment", (x) => frei(x) && !m.includes(x) && !da.has(GRUPPE[x[0]] || x[0]) && !(x[0].endsWith("-echt") && P.szenen[0][0][0] === "echt")); if (!b) break; m.push(b); da.add(GRUPPE[b[0]] || b[0]); }
      m.sort((a, b) => (SPAET[a[0]] ?? 4) + wuerfel(a[0]) - (SPAET[b[0]] ?? 4) - wuerfel(b[0]));
      for (const b of m) P.szenen.push(merke("moment", b));
      const gast = P.szenen.some(([b]) => b[0] === "echt" || b[0].endsWith("-echt"));
      P.szenen.push(merke("ende", nimm(c.sieg ? SIEGE : NIEDERLAGEN, "ende", (b) => frei(b) && !(gast && b[0].startsWith("echt")))), merke("applaus", nimm(APPLAUSE, "applaus", frei)));
    }
    // Titel: was am besten passt und lange nicht dran war
    const T = nimm((r.zeit >= NEU ? [...TITEL, ...TITEL2] : TITEL).map(([f, t]) => [t, f]), "titel"); merke("titel", T);
    const ding = c.gegnerrolle.hand, w = DINGWORT[ding], fuell = { me: c.me, G: c.G, J: c.J || "den Jungler", min: c.min, tag: c.tag, k: c.k, d: c.d, a: c.a, dr: c.r.drachen, w: c.r.wards, n: c.treffen, ab: c.imAbend, hand: w && !SAECHLICH.has(ding) ? w : "Besen", hand2: w && SAECHLICH.has(ding) ? w : "Nudelholz", "fünf": "fünf Gegner", ding: ["Busch", "Kühlschrank", "Sofakissen", "Wecker"][Math.floor(wuerfel("d") * 4)] };
    P.titel = T[0].replace(/\{([^}]+)\}/g, (_, x) => fuell[x]); P.unter = `${c.tag}, ${c.uhr}${/\{G\}/.test(T[0]) ? `, ${c.me}` : `, ${c.me} und ${c.G}`}`; P.nummer = i + 1;
    nach.set(r.zeit, P);
  });
  plaene = { kennung, nach }; return nach;
}

// ---------- Das fertige Stück ----------
// da(id): Gibt es das Bild von diesem Gegenstand?
export function stueck(r, runden, da = () => true) {
  const P = plane(runden).get(r.zeit); if (!P) return null;
  const { c } = P, alleOrte = c.r.zeit >= NEU ? [...ORTE, ...NEUE_ORTE] : ORTE, orte = new Set(), wuerfel = (x) => zufall(`${c.nr}.${x}`);
  let block = "", n = 0, z = 0;
  const C = { ...c, gegenspieler: P.spieler, titel: P.titel, unter: P.unter, items: c.items.filter(da),
    v: (l, k) => (k === "trost" ? derReiheNach(l, "ng.trost", c.i) : derReiheNach(l, `ng.${block}.${k}`, n)),
    z: (k) => wuerfel(`${block}.${k}`), wahl: (l, k) => l[Math.floor(wuerfel(`${block}.w.${k}`) * l.length)], streu: (l, k) => [...l].map((x, i) => [wuerfel(`${block}.${k}.${i}`), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]),
    get kulisse() { const h = HEIMAT[c.G]; let o = h && !orte.has(h) && wuerfel("heimat") < 0.7 ? h : ""; for (let i = 0; !o; i++) { const l = c.nacht && i < 6 && wuerfel(`nacht${i}`) < 0.6 ? NACHTORTE : alleOrte, x = l[Math.floor(wuerfel(`ort${z++}`) * l.length)]; if (!orte.has(x) || i > 30) o = x; } orte.add(o); return o; } };
  const szenen = P.szenen.map(([b, wieoft]) => { block = b[0]; n = wieoft; return b[2](C); });
  const wechsel = szenen.slice(1).map((_, i) => (wuerfel(`wechsel${i}`) < 0.62 ? "vorhang" : "blende"));
  const farben = [farbeVon(c.me), farbeVon(c.G), "#c8324f", "#3f4fa8", "#2f8f7a", "#d9608f", "#7a4fc4"];
  const S = auffuehrung(szenen, { farbe: farben[Math.floor(wuerfel("farbe") ** 1.4 * farben.length)], muster: MUSTER[Math.floor(wuerfel("muster") * MUSTER.length)], art: Math.floor(wuerfel("art") * 12), wechsel });
  return { ...S, titel: P.titel, unter: P.unter, nummer: P.nummer, namen: P.szenen.map(([b]) => b[0]), spieler: P.spieler, G: c.G, me: c.me };
}
export const programm = (r, runden) => { const P = plane(runden).get(r.zeit); return P && { titel: P.titel, unter: P.unter, nummer: P.nummer, spieler: P.spieler, G: P.c.G }; };

// ---------- Vorführen ----------
const Bild = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = u; });
if (globalThis.customElements) customElements.define("stueck-film", class extends FilmElement {
  standbild = true;
  async hole() {
    const { r, runden } = this.was, da = new Map(await Promise.all((r.items || []).filter((x) => x > 0).map(async (x) => [x, await Bild(`bilder/items/${Number(x)}.png`)])));
    this.stueck = stueck(r, runden, (x) => da.get(x)); return filmAus(this.stueck, extraBilder());
  }
  adresse(n) { return n.startsWith("kulissen/") ? new URL(`../bilder/${n}.webp`, import.meta.url).href : bildAdresse(n); }
  // Zur Szene davor oder danach
  spring(vor) {
    const S = this.stueck; if (!S || !this.film) return; const m = S.marken, i = m.findLastIndex((x) => x <= this.t + 0.01);
    this.t = vor ? (m[i + 1] ?? S.ende) : this.t - m[i] > 2 ? m[i] : m[Math.max(0, i - 1)]; this.film.zeige(this.t);
  }
  // Das Stück läuft einmal durch, danach bleibt die Bande auf der Bühne stehen
  takt() {
    const S = this.stueck; if (!S || !this.film) return;
    if (this.t > S.dauer - 1) this.t = S.dauer - 6; // steht jemand lange davor, winken sie einfach weiter
    const m = S.marken, i = m.findLastIndex((x) => x <= this.t + 0.01); this.dispatchEvent(new CustomEvent("takt", { detail: { i, n: m.length, p: Math.min(1, (this.t - m[i]) / ((m[i + 1] ?? S.ende) - m[i])), aus: this.t >= S.ende } }));
  }
});

export function stueckSeite(r, runden, { zurueck, zu } = {}) {
  const p = programm(r, runden); if (!p) return null;
  return { titel: p.titel, farbe: ECHT[r.champion] ? r.champion : "rosa", zu,
    male: () => `<div class="ng"><div class="ng-buehne"><stueck-film gross></stueck-film><button type="button" class="ng-tipp links" data-ng="vor" aria-label="Szene zurück"></button><button type="button" class="ng-tipp rechts" data-ng="nach" aria-label="Nächste Szene"></button><div class="ng-punkte" aria-hidden="true"></div><div class="ng-aus" hidden><button type="button" data-ng="nochmal">Nochmal!</button></div><p class="ng-laedt">Die Bande zieht sich noch um …</p></div>
      <p class="ng-zettel"><b>Stück Nr. ${p.nummer.toLocaleString("de-DE")}</b>Mama: Berni. ${esc(p.G)}: ${NAMEN[p.spieler]}. Kostüme: aus der Küche.</p>${zurueck ? '<button type="button" class="haupt" data-ng="weg">Weiter</button>' : ""}</div>`,
    da: (el) => {
      const f = el.querySelector("stueck-film"), pu = el.querySelector(".ng-punkte"), aus = el.querySelector(".ng-aus"), laedt = el.querySelector(".ng-laedt"); f.was = { r, runden }; f.connectedCallback();
      const uhr = setInterval(() => { if (!f.isConnected) return clearInterval(uhr); if (f.classList.contains("laeuft")) { laedt.hidden = true; f.takt(); } }, 100);
      f.addEventListener("takt", ({ detail: d }) => { if (pu.childElementCount !== d.n) pu.innerHTML = "<i><b></b></i>".repeat(d.n); [...pu.children].forEach((x, i) => { x.firstChild.style.transform = `scaleX(${i < d.i || d.aus ? 1 : i === d.i ? d.p : 0})`; }); aus.hidden = !d.aus; });
    },
    klick: (k) => { const w = k?.dataset.ng, f = document.querySelector("stueck-film"); if (!w) return; if (w === "weg") return zurueck(); if (w === "nochmal") { f.t = 0; f.film?.zeige(0); f.takt(); } else f.spring(w === "nach"); } };
}
// Die Eintrittskarte, die nach der Runde im Beutel liegt und bei jeder alten Runde auch
export function eintrittskarte(r, runden, klein = false) {
  const p = programm(r, runden); if (!p) return "";
  return `<button type="button" class="ng-karte ${klein ? "klein" : ""}" data-stueck="${Number(r.zeit)}"><span class="ng-kopf">${puppe("berni", { nah: true, augen: "stern", mund: "lach" })}${puppe(p.spieler, { nah: true, augen: p.spieler === "koalaberni" ? "zu" : "wut", mund: p.spieler === "teddy" ? "" : "lach" })}</span><span class="ng-text"><small>Nachgespielt</small><b>${esc(p.titel)}</b><span>${esc(p.unter)}</span></span></button>`;
}
