// Der Geräuschemacher: liest aus der Beschreibung eines Films (mythisch.js), wann es ploppt, plumpst oder regnet. Gilt für alle Filme:
// mythische Karten, Tageszeitung, nachgespielte Runden. Was sich nicht ablesen lässt, steht im Film unter „ton“: [[Zeit, Name, Lautstärke, Tempo]], bei Schleifen ist das Vierte die Dauer.
// Mehrere Namen in einem Text heißen: einer davon, jedes Mal ein anderer als zuletzt. Welche Aufnahme eines Geräuschs klingt, wird aus Film und Stelle ausgewürfelt und bleibt deshalb immer gleich.
import * as Liste from "./klangliste.js";
import { GELENKE } from "./gelenke.js";
import { lies, spur } from "./mythisch.js";

const { abs, hypot, max, min, round } = Math, { KLAENGE } = Liste;
// Alle Aufnahmen eines Geräuschs: NAME, NAME_2, NAME_3 …
const AUFNAHMEN = Object.fromEntries(Object.entries(Liste.VARIANTEN ?? {}).map(([n, z]) => [n, Array.from({ length: z }, (_, i) => (i ? `${n}_${i + 1}` : n)).filter((x) => KLAENGE[x])]));
export const grundname = (n) => n.replace(/_\d+$/, "");
export const aufnahmen = (n) => AUFNAHMEN[n] || [n];
export const aufnahme = (n, wurf, zuletzt) => { const l = (AUFNAHMEN[n] || []).filter((x) => x !== zuletzt); return l.length ? l[Math.floor(wurf * l.length) % l.length] : n; };
// Was wem ähnlich ist: Fehlt eine Datei, klingt das andere, und wer das andere mit „still“ abschaltet, meint beide
const ERSATZ = { dumpf: "plumps", brett: "holz", blech: "metall", topf: "metall", gong: "metall", stein: "tock", besteck: "klirr", poltern: "rums", krachen: "bumm", kette: "klirr", seil: "ratsche", pfeife_hoch: "steig", pfeife_runter: "fall", troete: "hupe", raetsche: "ratsche", quietschtier: "quietsch", quietschhammer: "quietsch", wabbel: "boing", gummi: "boing", flutsch: "weg", korken: "plopp3", ballon_tipp: "plopp3", bongo: "tock", zapp: "stoerung", piep: "ping", giessen: "fuell", spritzer: "platsch", platscher: "platsch", spruehen: "zisch", klatscher: "klatsch", knusper: "papier", schluerfen: "schluck", schlucken: "schluck", papier_reiss: "ritsch", papier_knuell: "papier", tuete: "papier", busch: "blatt", ast: "knarz", flattern: "stoff", schwupp: "huschs", matsch: "platsch", stuhl: "knarz", taste: "tippen", kratzen: "ritsch", schloss_auf: "schloss", waldluft: "voegel", wellen: "meer", teich: "grillen", pool: "meer", auto_innen: "fahren", schleich: "musik", walzer: "musik", schlaflied: "musik", jahrmarkt: "musik", heldin: "musik", strandmusik: "musik", herzmusik: "musik", detektiv: "musik" };
const familie = (n) => (n.startsWith("schritt_") ? "tapp" : ERSATZ[n] || n);
export const gibt = (n) => (KLAENGE[n] ? n : n.startsWith("schritt_") ? "tapp" : KLAENGE[ERSATZ[n]] ? ERSATZ[n] : "");
// Schritte, Stoff, Papier und alles, was plumpst oder ploppt, klingt nie zweimal gleich schnell. Musik, Tiere und Töne mit einer Melodie bleiben, wie sie sind.
const WEICH = /^(schritt|tapp|stoff|papier|tuete|plumps|rums|dumpf|tock|holz|brett|stein|poltern|plopp|blase|klatsch|klatscher|busch|blatt|husch|wusch|schwupp|flattern|sofa|knusper|bongo|spritzer|platsch|weg$)/;
// Davon reicht wenig: höchstens so oft in zwanzig Sekunden
const SELTEN = { pfeife_hoch: 1, pfeife_runter: 1, krachen: 1, poltern: 2, wabbel: 1, quietschhammer: 1, troete: 1, raetsche: 1, boing: 4, flutsch: 2, korken: 2, zauber: 1, bumm: 2, tropf: 1 };
const MUSIK = new Set(["musik", "disko", "schleich", "walzer", "schlaflied", "jahrmarkt", "heldin", "strandmusik", "herzmusik", "detektiv"]);

// Geschriebene Geräusche: Was groß im Bild steht, hört man auch. Der erste Treffer gilt.
const WORTE = [
  [/HATSCH|HAPTSCH/, "hatschi hatschi2"], [/TR?Ö+T|TÄTÄ|TÖRÖ/, "troete"], [/P+F{2,}T|PFFF|FFFT|PUST/, "luft"], [/MI+AU/, "miau miau2"], [/SCHNURR|PURR/, "schnurren"], [/WUFF|WAU\b/, "wuff"], [/\bCHR+\b|SCHNARCH|\bZZZ/, "schnarch"], [/KLIRR|SCHEPPER|SPLITTER/, "scherben besteck topf"], [/TSCHÄNG/, "blech topf"], [/KRACKS?\b/, "scherben ast", 0.7], [/KNACK/, "knusper ast"], [/KNUSPER|MAMPF|HAPS|SCHMATZ|KNABBER|KNURPS|MJAM/, "knusper"],
  [/DING ?DONG|KLINGEL/, "klingel"], [/\bBING\b|\bDING\b|PLING|KLING\b|\bPING/, "ping pling"], [/\bR+I+N+G+\b/, "wecker telefon"], [/KNIPS|KLICK/, "foto klick"], [/KLACK|KLONK|KLONG/, "schalter schloss_auf"], [/PLONK/, "topf stein"], [/KLAPPE!|\bTSCHAK/, "holz brett"], [/\bTAPP|\bTAPS|TRIPPEL/, "tapp"], [/KRACH|RUMPEL|POLTER/, "krachen poltern"], [/KR?A?WUMM|BUMM|BOOM|BÄMM|BAMM|WUMMS/, "bumm krachen"], [/WUMP|\bFLUFF\b|PLUMPS|\bDUMM\b|\bRUM+S/, "rums dumpf"], [/BONK|DONK/, "quietschhammer brett"],
  [/PLATSCH|SPLASH/, "platsch platscher"], [/SPRITZ|PLITSCH|PLANSCH/, "spritzer"], [/BATSCH|PATSCH|KLATSCH\b/, "klatscher"], [/BLUBB/, "blubb"], [/GLUCK/, "gluck giessen"], [/SCHLÜ+RF/, "schluerfen"], [/SCHLUCK|GULP/, "schluck schlucken"], [/QUI+ETSCH/, "quietsch quietschtier"], [/\bBREMS/, "quietsch", 0.9, 0.8], [/BR+U+M+|W+RU+MM|[WB]RRR/, "motor"], [/TATÜ/, "sirene"], [/HUP|TUU+T|MÖÖP/, "hupe"], [/\bTICK/, "uhr"], [/PLO+PP|POPP/, "plopp3 korken"],
  [/\bGONG|\bDONG|\bBONG/, "gong"], [/PUFF|POOF/, "puff"], [/BZZ|ZAPP|BRZZ/, "zapp"], [/SCHWUPP|SCHWUPS/, "schwupp"], [/W+U+SCH|HU+I+|SAUS|ZOOM/, "wusch wuschl"], [/ZACK|ZIPP/, "zack"], [/ZISCH/, "zisch"], [/TA-?DA|TATA/, "tada"], [/SCHNIPP|SCHNAPP/, "schere schnipp"], [/KLOPF|\bPOCH|\bTOCK/, "klopf"], [/KNUTSCH|\bKUSS|MUAH|SMACK/, "blubb"], [/BOING|HOPS|WABBEL|SCHWABBEL/, "boing wabbel"], [/FLUTSCH|FLUPP/, "flutsch"], [/ZUPF|SCHNALZ/, "gummi"], [/HAU RUCK|\bZI+E+H\b/, "seil"], [/WICKEL/, "klett seil"],
  [/RI+TSCH|RA+TSCH/, "papier_reiss"], [/ZIRP/, "grillen1"], [/TROPF/, "tropf"], [/KNARR|KNARZ/, "knarz stuhl"], [/RASCHEL/, "busch tuete"], [/KNISTER/, "papier_knuell"], [/RASSEL/, "kette"], [/RATTER/, "raetsche"], [/\bKRATZ\b/, "kratzen"], [/FLATTER/, "flattern"], [/PENG|KNALL|PAFF/, "knaller"], [/PIE+P/, "piep"], [/TRR+Ü/, "telefon"], [/KIKERIKI/, "hahn"], [/QUAK/, "frosch"], [/MÄ+H/, "schaf"], [/GRUMMEL|KNURR/, "grollen", 0.6],
  [/JACKPOT|REKORD|\bSIEG\b|GEWONNEN|GEWINNER|GESCHAFFT|BESTANDEN|PERFEKT/, "tada jingle_sieg jingle_froh"], [/NIEDERLAGE|VERLOREN|ZU SPÄT/, "ohno jingle_ohje"], [/FALSCH|FEHLER|✗/, "falsch"], [/RICHTIG|✓/, "richtig"], [/APPLAUS|BRAVO/, "applaus"], [/ZU-?GA-?BE/, "applaus"], [/STRIKE|ALLE FÜNFE/, "poltern krachen"], [/KILL!|GERETTET/, "stufe jingle_froh"], [/HURRA+|\bTOR!/, "jubel"], [/GENEHMIGT|UNGÜLTIG|ABGELEHNT/, "brett holz"], [/FLATSCH|MATSCH/, "matsch"], [/SCHLECK/, "pumpen", 0.6], [/LICHT AN/, "schalter"], [/STUNDEN SPÄTER/, "uhrs uhr"], [/\bBÄNG/, "bumm krachen"], [/KNIRSCH/, "schritt_schnee knusper"], [/KLAPPER/, "besteck teller"], [/WUU+P/, "waechst"], [/\bP[IO]FF\b/, "puff"], [/^UPS/, "ohno"], [/KLEMM/, "knarz"], [/^(3|2|1)$/, "holz"], [/^START|^LOS/, "zack"]
];
const wort = (t) => WORTE.find(([r]) => r.test(t));

// Orte: was man dort leise hört, was unter den Füßen liegt, welche Musik passt, wenn Noten durchs Bild fliegen
const ORTE = [
  [/strand/, "wellen", "erde", "strandmusik"], [/schiff/, "meer", "holz", "strandmusik"], [/unterwasser/, "blubbern"], [/fluss/, "teich", "gras"], [/garten|wiese|spielplatz|lane/, "voegel", "gras"], [/nachtwald/, "grillen", "laub", "schlaflied"], [/wald|dschungel/, "waldluft", "laub"], [/regen/, "regen", "gras"], [/camping/, "grillen", "gras", "schlaflied"], [/abend/, "grillen", "gras", "strandmusik"],
  [/winter/, "wind", "schnee"], [/wueste/, "wind", "erde"], [/weltall/, "", "erde"], [/wolken/, "wind", "teppich", "herzmusik"], [/vulkan/, "feuer", "stein"], [/grube/, "wind", "stein", "heldin"], [/hoehle/, "", "stein", "schleich"], [/flugzeug|buero/, "luefter", "teppich"], [/aufzug|labor/, "luefter", "stein"], [/\bzug/, "zug", "holz"], [/stadt|strasse|basis|brunnen|burg/, "", "stein"], [/nacht$/, "", "teppich", "schlaflied"],
  [/jahrmarkt/, "", "stein", "jahrmarkt"], [/manege/, "", "erde", "jahrmarkt"], [/\bbad|praxis|baeckerei|friseur|kueche/, "", "stein"], [/restaurant/, "", "stein", "walzer"], [/kino|bibliothek/, "", "teppich", "detektiv"], [/museum/, "", "holz", "detektiv"], [/boxring/, "", "teppich", "heldin"], [/\bhalle/, "", "teppich", "walzer"], [/./, "", "holz"]
];
const ortVon = (n) => (/^film-/.test(n || "film-") ? null : ORTE.find(([r]) => r.test(n)));
const LEISE = { luefter: 0.3, blubbern: 0.4, teich: 0.4, wind: 0.45, zug: 0.45, feuer: 0.5, disko: 0.9 };

// Sprechblasen: Keiner spricht, aber jeder hat sein eigenes kleines Geräusch, wenn seine Blase aufgeht: [Namen, Lautstärke, Tempo]
const FIGUR = {
  berni: ["blase plopp3 ballon_tipp", 0.75, 0.8], twi: ["blase plopp3", 0.85, 1.06], polina: ["blase plopp", 0.7, 1.25], pandoria: ["tock holz", 0.5, 1.3], jamescharlie: ["blase blase2", 0.7, 0.9], koalaberni: ["blubb", 0.55, 0.6], brownie: ["blase tapp", 0.8, 0.85], teddy: ["stoff", 0.5, 1], fred: ["blase schwupp", 0.4, 1.2], duff: ["blase stoff", 0.45, 0.95],
  neeko: ["plopp3 blubb", 0.7, 1.35], vex: ["blase2 tock", 0.65, 0.75], amumu: ["blubb", 0.6, 1], morgana: ["blase plopp3", 0.7, 0.7], mensch: ["blase plopp3", 0.7, 1]
};
const figur = (e) => (e.k === "champ" ? e.c[0][1].split("-")[0] : e.k === "tier" ? e.w : "mensch");
// Wohin die Spitze einer Blase zeigt
function spitze(s) {
  const [x0, y0] = (/translate\((-?[\d.]+) (-?[\d.]+)\)/.exec(s) || [0, 0, 0]).slice(1).map(Number), k = /^<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)"/.exec(s); if (k) return [+k[1], +k[2]];
  const w = /<path [^>]*?d="M([^"]*)Z"/.exec(s)?.[1], z = w && /H-?[\d.]+L(-?[\d.]+) (-?[\d.]+)L/.exec(w); if (z) return [x0 + +z[1], y0 + +z[2]]; if (!w || /[HVCQ]/.test(w)) return null;
  const p = w.split("L").map((q) => q.split(" ").map(Number)); let da = null, weit = 0; // zackig: die Spitze ragt am weitesten heraus
  p.forEach(([x, y], i) => { const a = p.at(i - 1), b = p[(i + 1) % p.length], q = hypot(x - (a[0] + b[0]) / 2, y - (a[1] + b[1]) / 2); if (q > weit) { weit = q; da = [x0 + x, y0 + y]; } }); return da;
}
// Wem eine Blase gehört: Wer im selben Moment den Mund bewegt, sonst wer an ihrer Spitze steht
function sprecher(d, e, text) {
  const m = d.e.find((f) => f.sp?.some((s) => abs(s[0] - e.von - 0.05) < 0.02)); if (m) return figur(m);
  if (/\b(the|you|more|my|this|it’s|I’m|please)\b/i.test(text) && d.e.some((f) => f.w === "pandoria")) return "pandoria";
  const z = spitze(e.s); let wer = "mensch", nah = 330; if (!z) return wer;
  for (const f of d.e) {
    if (!["tier", "champ", "bild"].includes(f.k) || f.von > e.von + 0.1 || f.bis < e.von + 0.1) continue; const p = lies(spur(f.f, { x: f.x, y: f.y, s: f.s0 ?? 1 }), e.von + 0.15); if (p.o < 0.2) continue;
    const b = (f.b || f.q * 2) * p.s, h = f.k === "tier" ? (b * GELENKE[f.w].h) / 1000 : f.k === "bild" ? (b * f.v[1]) / f.v[0] : f.q * 3.4 * p.s, unten = f.k === "champ" ? p.y + h / 2 : p.y;
    const q = hypot(max(0, abs(z[0] - p.x) - b / 2), max(0, unten - h - z[1], z[1] - unten)) + abs(z[0] - p.x) * 0.2 + abs(z[1] - unten + h * 0.8) * 0.1 + (f.k === "bild" ? 60 : 0) - (f.w === "twi" && /#e0304f/i.test(e.s) ? 60 : 0); if (q < nah) { nah = q; wer = figur(f); }
  }
  return wer;
}
const schriftVon = (s) => [...(s || "").matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&amp;/g, "&").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).trim()).filter(Boolean).join(" ");
const fuelltAlles = (e) => e.bb && e.bb[2] > 1390 && e.bb[3] > 1600;
const streu = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export function tonspur(d) {
  const roh = [], schleifen = [], D = d.d, auto = !(d.still || []).includes("alles"), stumm = new Set(d.still || []), film = `${D}|${JSON.stringify(d.g)}|${d.e.length}`, wurf = (t, n) => streu(`${film}|${round(t * 100)}|${n}`);
  const ruhe = (n) => stumm.has(n) || stumm.has(familie(n));
  // dt: Das Geräusch beginnt mit der Bewegung und dauert ungefähr so lange wie sie
  const dazu = (t, n, g = 1, r = 1, wichtig = 0, dt = 0) => { if (t >= -0.01 && t < D && n) roh.push([max(0, t), n, g, r, wichtig, dt]); };
  const lang = (von, bis, n, g = 1, hand = 0) => { const m = gibt(n); if (bis - von > 0.3 && KLAENGE[m]?.[2] && (hand || !ruhe(n))) schleifen.push([von, min(D, bis), m, g, hand]); };
  const g = Array.isArray(d.g) ? d.g : [[0, d.g]], orte = d.amb || g.map(([t, n]) => [t, ortVon(n)?.[1] || ""]), boeden = d.boden || g.map(([t, n]) => [t, ortVon(n)?.[2] || ""]);
  const bei = (l, t) => { let n = ""; for (const x of l) if (x[0] <= t + 0.01) n = x[1]; return n; }, tritt = (t) => { const b = bei(boeden, t); return b ? `schritt_${b}` : "tapp"; };
  const laeufe = [], amGehen = (a, b) => { const n = laeufe.filter(([x, y]) => x < b && y > a).length; if (n < 2) laeufe.push([a, b]); return n < 2; };
  let gelacht = 0;

  const bewegt = (e, ding, l, von, bis) => {
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], dt = b.t - a.t; if (b.art === "-" || dt < 0.07 || a.t < von - 0.01 || a.t >= bis || a.o < 0.1) continue;
      const dx = b.x - a.x, dy = b.y - a.y, weg = hypot(dx, dy), h = abs(b.h || 0), fuer = ding ? 0.6 : 1, land = b.t < bis + 0.05, gross = (e.b || e.bb?.[2] || 200) * (b.s || 1);
      const plumps = (k) => { if (land) dazu(b.t, ding ? (gross > 620 ? "plumps poltern dumpf brett" : gross > 340 ? "plumps dumpf brett" : "tock holz") : k > 0.75 ? "rums dumpf" : "plumps dumpf", fuer * (0.45 + 0.5 * k), gross < 260 ? 1.15 : 1); };
      if (h > 50) { if (!ding) dazu(a.t, h > 260 ? "boing schwupp huschs" : "huschs schwupp", h > 260 ? 0.55 : 0.5); else if (h > 180) dazu(a.t + dt / 2, "huschs schwupp", 0.5); plumps(min(1, h / 420)); }
      else if (b.art === "i" && dy > 110) { if (dt > 0.55 && dy > 550) dazu(a.t, "fall pfeife_runter", 0.55 * fuer, 1, 0, dt); if (b.y < 1750) plumps(min(1, dy / 700)); }
      else if (b.art === "p" && weg > 60) dazu(a.t + dt * 0.36, "huepf", 0.55 * fuer, gross < 260 ? 1.2 : 1);
      else if (dy < -700 && dt > 0.3 && dt < 1.8) dazu(a.t, "pfeife_hoch schwupp", 0.45 * fuer, 1, 0, dt);
      else if (b.art === "e" && weg + abs(b.r - a.r) > 40) dazu(a.t, "boing wabbel gummi", 0.4 * fuer);
      else if (weg > 380 && weg / dt > 1300) dazu(a.t + dt / 2, weg / dt > 2600 ? "wusch schwupp" : "husch schwupp", 0.6 * fuer);
      else if (b.art === "b" && weg > 220 && dt < 0.6) dazu(a.t + dt * 0.3, "huschs schwupp", 0.55 * fuer);
      if (e.fest && abs(b.w - a.w) > 0.4) { if (e.x === 0) dazu(a.t, "stoff flattern", 0.9, 0.75); continue; } // Vorhang
      const kippt = abs(b.r) > 58 && abs(b.r) < 125 && abs(a.r) < 40; // fällt um
      if (kippt && dt < 1.2 && land && gross > 200) dazu(b.t, ding ? (gross > 420 ? "poltern brett dumpf" : "brett tock") : "dumpf plumps", 0.7 * fuer);
      if (abs(b.r - a.r) >= 300 && dt > 0.45 && dt < 2.5) dazu(a.t, "dreh", 0.45 * fuer, min(1.3, 0.9 / dt + 0.4));
      if (a.t - von < 0.05 && ding) continue;
      if (a.s > 0.05 && b.s / a.s > 1.55 && dt < 0.8 && a.s * gross > 40) dazu(a.t, "waechst auf", 0.5 * fuer);
      else if (b.s > 0 && a.s / max(0.02, b.s) > 1.8 && dt < 0.8) dazu(a.t, "schrumpf flutsch", 0.45 * fuer);
    }
  };
  // Eine Sprechblase geht auf. Gibt zurück, ob das geschriebene Geräusch damit schon da ist
  const sprich = (t, wer, text, laut) => {
    const mal = (r) => min(3, (text.match(r) || []).length); let n;
    if ((n = mal(/\bpa+u+\b/gi))) { for (let i = 0; i < n; i++) dazu(t + i * 0.17, "bongo", laut ? 0.9 : 0.7, [1, 1.12, 0.92][i], 1); return 1; }
    if ((n = mal(/\boi+nk/gi))) { for (let i = 0; i < min(2, n); i++) dazu(t + i * 0.3, "quietschtier", laut ? 0.8 : 0.6, 1, 1); return 1; }
    if ((n = mal(/\b(wuff|wau)\b/gi))) { for (let i = 0; i < min(2, n); i++) dazu(t + i * 0.32, "wuff", 0.65, i ? 1.08 : 1, 1); return 1; }
    if (/mi+au/i.test(text)) { dazu(t, "miau miau2", 0.7, 1, 1); return 1; }
    if (/schnurr/i.test(text)) { dazu(t, "schnurren", 0.6, 1, 1); return 1; }
    const [namen, g_, r] = FIGUR[wer] || FIGUR.mensch;
    dazu(t, laut ? namen.replace(/\bblase\b/, "blase2") : namen, g_ * (laut ? 1.15 : 1), r * (0.95 + 0.1 * wurf(t, "blase"))); if (wer === "koalaberni") dazu(t + 0.26, "blubb", 0.45, 0.53);
    if (laut && wer === "twi" && !gelacht && wurf(t, "spass") < 0.3) { gelacht = 1; dazu(t + 0.14, "wabbel quietschhammer troete", 0.45, 1, 1); } // höchstens einmal je Film
  };
  const geschrieben = (t, w, text, g_, wichtig) => { // „PIEP! PIEP!“ piept zweimal
    const oft = w[1].split(" ").every((n) => (KLAENGE[gibt(n)]?.[1] || 1) < 0.45) ? min(3, (text.match(new RegExp(w[0].source, "g")) || [1]).length) : 1; for (let i = 0; i < oft; i++) dazu(t + 0.03 + i * 0.24, w[1], (w[2] || 1) * g_, w[3] || 1, wichtig);
  };

  if (auto) for (const e of d.e) {
    const von = max(0, e.von ?? 0), bis = min(D, e.bis ?? D), neu = e.von > 0.05 && e.auf !== 0;
    if (e.k === "teilchen") {
      const viel = min(1, 0.55 + (e.n || 24) / 80), n = e.n || 12;
      if (e.art === "knall") {
        if (e.form === "staub") dazu(e.von, n >= 14 ? "stoff puff" : "stoff dumpf", n >= 14 ? 0.7 : 0.45); else if (e.form === "stern") dazu(e.von, "glitzer glitzer2 ping", 0.7); else if (e.form === "herz") dazu(e.von, "herz glitzer3", 0.75); else if (e.form === "tropfen") dazu(e.von, n >= 18 ? "platsch platscher" : "platsch spritzer", 0.7); else dazu(e.von, (e.v || 700) > 800 || n >= 24 ? "platz konfetti" : "papier papier_reiss tuete", 0.7);
      } else if (e.art === "regen") lang(von, bis, "regen", viel * ((e.r?.[2] ?? 1400) < 700 ? 0.6 : 1)); else if (e.art === "schnee") { if (bei(boeden, von) === "schnee" || (/gras|laub|erde/.test(bei(boeden, von)) && (e.farben || ["#fff"]).every((f) => /^#(fff|f[0-9a-f]f[0-9a-f]ff)/i.test(f)))) lang(von, bis, "wind", 0.5); } // können auch Federn sein else if (e.art === "wind") lang(von, bis, "wind", 0.8); else if (e.art === "blatt") { lang(von, bis, "wind", 0.5); for (let t = von + 0.3; t < bis - 0.5; t += 3.1) dazu(t, "busch blatt", 0.4); }
      else if (e.art === "noten") { const o = ortVon(bei(g, von)); lang(von, bis, o?.[3] || (o ? "musik" : { wellen: "strandmusik", grillen: "schlaflied" }[bei(orte, von)] || ["musik", "walzer", "jahrmarkt"][Math.floor(wurf(0, "noten") * 3)]), 0.8); }
      else if (e.art === "konfetti") { const t = von > 0.05 ? von : 0.2; dazu(t, "konfetti", 0.8); if (wurf(t, "fest") < 0.5) dazu(t + 0.45, "troete raetsche", 0.5); }
      else if (e.art === "herzen") dazu(von + 0.1, "glitzer3 herz", 0.7); else if (e.art === "funken") dazu(von + 0.1, "glitzer2 zauber", 0.7);
      else if (e.art === "blasen") { for (let t = von + 0.2, i = 0; t < bis; t += 0.62 + (i % 3) * 0.23, i++) dazu(t, "blubb", 0.4, 0.9 + (i % 4) * 0.12); } else if (e.art === "dampf") dazu(von + 0.05, "zisch spruehen", 0.35, 0.8);
      else if (e.art === "zzz") for (let t = von + 0.5; t < bis - 0.8; t += 3.4) dazu(t, "schnarch", 0.55, 1.12);
      continue;
    }
    const l = spur(e.f, { x: e.x ?? e.p?.[0] ?? 0, y: e.y ?? e.p?.[1] ?? 0, s: e.s0 ?? 1, r: e.r ?? 0, w: e.fl ?? 1 });
    if (e.k === "svg") {
      const schrift = schriftVon(e.s), rein = schrift.replace(/[()…. ]+/g, " ").trim(), laut = /#e0304f/i.test(e.s) && schrift === schrift.toUpperCase();
      // Groß geschrieben ist es ein Geräusch, klein nur, wenn es allein dasteht: „raschel“, „(schnurr)“
      const w = schrift && (schrift === schrift.toUpperCase() ? wort(schrift) : rein.split(" ").length <= 3 && (rein === rein.toLowerCase() || /^\(/.test(schrift)) && wort(rein.toUpperCase()));
      if (e.zi >= 5000) { const fertig = sprich(von + 0.02, sprecher(d, e, schrift), schrift, laut); if (w && !fertig) geschrieben(von + 0.04, w, schrift.toUpperCase(), 0.85, 1); continue; }
      if (schrift && neu) { if (w) geschrieben(von, w, schrift.toUpperCase(), 1, 2); else dazu(von, "plopp2 plopp3", 0.75); }
      else if (fuelltAlles(e)) continue;
      else if (neu) dazu(von, (e.bb?.[2] || 0) > 520 ? "plopp3 flutsch schwupp" : "plopp plopp3 korken", 0.75, 1.05);
      bewegt(e, true, l, von, bis);
      for (const [a, b, art, k = 1] of e.a || []) { if (b <= von || a >= bis) continue; if (art === "wackel" && k >= 1.4) dazu(max(a, von), "wabbel gummi", 0.35); else if (art === "dreh") dazu(max(a, von), "dreh", 0.4); }
      continue;
    }
    const wer = figur(e), klein = (e.b || (e.q || 150) * 2) < 280 ? 1.2 : 1;
    if (neu) dazu(von, "plopp2 schwupp", 0.65);
    bewegt(e, false, l, von, bis);
    for (const [t] of (e.po || []).slice(1)) if (t > von && t < bis) dazu(t, `stoff schwupp ${tritt(t)}`, 0.35, 1.1);
    if (e.k === "champ" && !e.stumm) for (const [t, n] of e.c.slice(1)) if (t > von && t < bis) { if (/wein$/.test(n)) dazu(t + 0.1, "tropf", 0.3); else if (/-(lacht|wow|wut|spaeht|torte|party|krikel|medaille|geschenk|blick|grinst|kapuze)$/.test(n)) dazu(t + 0.15, "plopp2 plopp", 0.45, 1.15); } // das kleine Bild über dem Kopf
    for (const [a0, b0, art, k = 1] of e.a || []) {
      const a = max(a0, von), b = min(b0, bis); if (b - a < 0.15) continue;
      const reihe = (f, versatz, n, g_, r = 1, oft = 99) => { for (let i = 0, t = a0 + versatz; t < b && i < oft; i++, t += f) if (t >= a) dazu(t, typeof n === "function" ? n(t) : n, g_, r * (i % 2 ? 1.04 : 0.97)); };
      if ((art === "lauf" || art === "renn") && k > 0.25) { if (amGehen(a, b)) reihe(art === "lauf" ? 1 / 3 : 1 / 3.8, 0.02, tritt, art === "lauf" ? 0.55 : 0.6, klein); }
      else if (art === "tanz" && k > 0.4) { if (amGehen(a, b)) reihe(1 / 2.2, 0.23, tritt, 0.4, klein); }
      else if (art === "huepf" && k > 0.35) reihe(1 / 1.7, 1 / 1.7, k > 0.8 ? () => "dumpf plumps" : tritt, 0.45, klein); else if (art === "jubel" && k > 0.9) reihe(1 / 2.4, 1 / 2.4, tritt, 0.35, klein, 6);
      else if (art === "stampf") reihe(1 / 3.6, 0.14, "plumps dumpf", 0.5); else if (art === "klatsch") reihe(1 / 3, 0.08, "klatsch", 0.5, 1, 9); else if (art === "klopf") reihe(1 / 2.6, 0.1, "holz", 0.8); else if (art === "boxen") reihe(1 / 2.4, 0.1, "plumps dumpf klatscher", 0.45, 1.1);
      else if (art === "stups") reihe(1 / 1.4, 0.05, "dumpf plumps", 0.35, 1.15, 3); else if (art === "tipp" && k > 0.2) reihe(0.9, 0, "tippen", 0.6); else if (art === "iss") reihe(0.58, 0.08, "knusper", 0.5);
      else if (art === "kreisel" || art === "dreh") dazu(a, "dreh", 0.45); else if (art === "schrei" && k > 1.2 && wer === "jamescharlie") dazu(a, "quietschtier", 0.7);
      else if (art === "platt" && k > 0.5) dazu(a, "quietsch quietschhammer", 0.5, 0.8); else if (art === "gaehn") dazu(a, "luft", 0.25, 0.8); else if (art === "umarm" || art === "verbeug") dazu(a, "stoff", 0.45, 0.9);
      else if (art === "wackel" && k >= 1.6) dazu(a, "wabbel gummi", 0.35); else if (art === "schweb" && wer === "morgana") dazu(a, "flattern", 0.4); else if (art === "ruder" && /blubbern|wellen|meer|teich/.test(bei(orte, a))) reihe(1.1, 0.2, "spritzer", 0.4);
      else if (art === "schlaf" && b - a > 1.5 && !d.e.some((x) => x.art === "zzz")) { if (wer === "fred" || wer === "duff") dazu(a + 0.3, "schnurren", 0.35); else if (wer === "koalaberni") dazu(a + 0.4, "schnarch", 0.4, 1.12); }
    }
  }
  if (auto) {
    for (const [a, b, st = 1] of d.beben || []) if (st >= 0.35) dazu(a, b - a > 1.2 ? "grollenl" : st >= 0.9 ? "grollen rums krachen" : "grollen dumpf", min(1, 0.45 + st * 0.4));
    for (const [t] of d.bl || []) if (t > 0.1) dazu(t, "huschl wuschl", 0.8);
    const k = d.kam || []; for (let i = 1; i < k.length; i++) { const v = k[i][3] - k[i - 1][3], dt = k[i][0] - k[i - 1][0]; if (dt > 0.08 && dt < 0.7 && abs(v) >= 0.22) dazu(v > 0 ? k[i][0] : k[i - 1][0], v > 0 ? "nah" : "fern", 0.8); }
  }
  for (const [t, n, g_ = 1, r = 1] of d.ton || []) if (KLAENGE[gibt(n)]?.[2]) lang(t, t + (r === 1 ? 3 : r), n, g_, 1); else dazu(t, n, g_, r, 3);
  // Der Ort schweigt, solange von Hand dasselbe klingt, und bei Regen singen keine Vögel
  const ohne = (von, bis, l) => l.reduce((r, y) => r.flatMap(([a, b]) => (y[0] >= b || y[1] <= a ? [[a, b]] : [[a, y[0]], [y[1], b]].filter(([p, q]) => q - p > 1))), [[von, bis]]);
  if (auto) for (const [i, [t, n]] of orte.entries()) if (n) for (const [a, b] of ohne(t, orte[i + 1]?.[0] ?? D, schleifen.filter((s) => familie(s[2]) === familie(n) || (s[2] === "regen" && familie(n) === "voegel")))) if (b - a > 1.2) lang(a, b, n, LEISE[n] ?? 0.55);

  // Aus „eins davon“ wird jetzt der Reihe nach ein Name, nie derselbe zweimal hintereinander. Vorn steht immer der Name, den „still“ meint.
  const zuletzt = {}, zahl = {}, viel = max(1, D / 20); roh.sort((a, b) => a[0] - b[0] || b[4] - a[4] || b[2] - a[2]);
  for (const x of roh) {
    const gruppe = x[1], namen = gruppe.split(" "), alle = x[4] < 3 && ruhe(namen[0]) ? [] : namen.filter((n) => x[4] > 2 || !ruhe(n)).map((n) => (n === "grillen1" ? n : gibt(n))).filter((n) => n && !(KLAENGE[n]?.[2]) && (x[4] > 2 || ((x[4] || (zahl[n] || 0) < (SELTEN[n] ?? 999) * viel))));
    const frei = alle.filter((n) => n !== zuletzt[gruppe]), l = frei.length ? frei : alle; x[1] = l[Math.floor(wurf(x[0], gruppe) * l.length)] || ""; zuletzt[gruppe] = x[1]; zahl[x[1]] = (zahl[x[1]] || 0) + 1; x[6] = gruppe;
  }
  // Gleiche Geräusche dicht hintereinander klingen matschig, und mehr als vier Dinge auf einmal hört niemand.
  // Was im Bild geschrieben steht oder von Hand dazukam, geht vor: Dann schweigen die allgemeinen Geräusche daneben
  const nebenbei = /^(schritt|tapp|stoff|papier|plopp2|schwupp)/, klein = /^(tock|plumps|dumpf|brett|holz|poltern|papier|platz|plopp|stoff|schwupp|waechst|rums|huschs)/, vorrang = roh.filter((x) => x[4] > 1), aus = [];
  for (const x of roh) {
    if (!x[1] || (x[4] < 2 && klein.test(x[1]) && vorrang.some((y) => abs(y[0] - x[0]) < 0.14))) continue;
    if (x[4] < 3 && vorrang.some((y) => y[4] > 2 && ((y[1] === x[1] && abs(y[0] - x[0]) < 0.5) || (y[1] === "applaus" && x[1] === "klatsch" && x[0] > y[0] && x[0] < y[0] + 2.6)))) continue; // dasselbe schon von Hand
    if (x[1] === "grillen1") { lang(x[0], x[0] + 1.6, "grillen", 1); continue; }
    const eng = (y) => (y[1] === x[1] || (y.gruppe === x[6] && !x[4])) && x[0] - y[0] < (y[1] === x[1] && (KLAENGE[x[1]]?.[1] || 0) > 0.8 ? 0.6 : 0.1);
    if (x[4] > 2) { for (let i = aus.length - 1; i >= 0; i--) if (!aus[i].hand && eng(aus[i])) aus.splice(i, 1); } else if (aus.some(eng)) continue;
    if (!x[4] && aus.filter((y) => x[0] - y[0] < 0.07).length >= 4) continue; const z = x.slice(0, 4); z.dt = x[5]; z.gruppe = x[6]; z.hand = x[4] > 2; z.w = x[4] > 2 ? 99 : x[4] ? 9 : (nebenbei.test(x[1]) ? 0 : 1) + x[2]; aus.push(z);
  }
  // Höchstens fünf Geräusche in einer Sekunde, sonst wird es Krach. Zuerst gehen Schritte und Rascheln, ab sieben auch Geschriebenes, von Hand Gesetztes nie
  for (let i = 0; i < aus.length; i++) for (;;) { const f = aus.filter((y) => y[0] >= aus[i][0] && y[0] < aus[i][0] + 1); if (f.length <= 5) break; const r = f.filter((y) => y.w < (f.length > 6 ? 99 : 9)).sort((y, z) => y.w - z.w)[0]; if (!r) break; aus.splice(aus.indexOf(r), 1); if (i >= aus.length) break; }
  // Zum Schluss die Aufnahme und ein Hauch Tempo
  // Wer von Hand mit verschiedenen Tempi eine Tonleiter baut, bekommt immer dieselbe Aufnahme, sonst wäre sie schief
  const letzte = {}, leiter = (n) => new Set((d.ton || []).filter((x) => x[1] === n).map((x) => x[3] ?? 1)).size > (WEICH.test(n) ? 2 : 1), stellen = aus.map((x) => {
    const [t, n, g_, r0] = x, w = wurf(t, n), fest = x.hand && leiter(n), datei = (letzte[n] = fest ? n : aufnahme(n, w, letzte[n])), [knall = 0, dauer = 1] = KLAENGE[datei] || []; let r = r0;
    if (x.dt) r *= min(1.2, max(0.85, dauer / x.dt)); if (WEICH.test(n) && !fest && !(x.hand && r0 !== 1)) r *= 0.94 + 0.12 * ((w * 7.3) % 1);
    return [x.dt ? min(D - 0.01, t + knall / r) : t, datei, g_, r].map((z) => (typeof z === "number" ? round(z * 1000) / 1000 : z));
  });
  // Nur eine Musik zur Zeit: Was von Hand gesetzt ist, geht vor, die andere macht so lange Pause
  const spielt = []; for (const s of schleifen.filter((x) => MUSIK.has(x[2])).sort((a, b) => b[4] - a[4] || (b[2] === "disko") - (a[2] === "disko"))) spielt.push(...(s[4] ? [[s[0], s[1]]] : ohne(s[0], s[1], spielt)).map(([a, b]) => [a, b, s[2], s[3]]));
  // Vier Flammen knistern nicht viermal so laut: Gleiches, das sich überschneidet, wird eins
  const eins = []; for (const s of [...schleifen.filter((s) => !MUSIK.has(s[2])), ...spielt].sort((a, b) => a[0] - b[0])) { const y = eins.find((y) => y[2] === s[2] && s[0] < y[1]); if (y) { y[1] = max(y[1], s[1]); y[3] = max(y[3], s[3]); } else eins.push([...s]); }
  return { stellen, schleifen: eins.map(([a, b, n, g_]) => [round(a * 1000) / 1000, round(b * 1000) / 1000, n, g_]) };
}
// Welche Dateien ein Film braucht
export const braucht = ({ stellen, schleifen }) => [...new Set([...stellen.map((s) => s[1]), ...schleifen.map((s) => s[2])])];
// Alles, was zwischen zwei Bildern losgehen muss. Das Geräusch beginnt etwas früher, damit sein Knall genau auf den Moment fällt.
export function faellig(stellen, von, bis, dauer) {
  const l = []; for (const s of stellen) { let a = s[0] - (KLAENGE[s[1]]?.[0] || 0) / (s[3] || 1); if (a < 0) a = s[0] < 0.4 ? 0 : a + dauer; if (von <= bis ? a >= von && a < bis : a >= von || a < bis) l.push(s); } return l;
}
