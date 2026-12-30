// Der Geräuschemacher: liest aus der Beschreibung eines Films (mythisch.js), wann es ploppt, plumpst oder regnet. Gilt für alle Filme:
// mythische Karten, Tageszeitung, nachgespielte Runden. Was sich nicht ablesen lässt, steht im Film unter „ton“: [[Zeit, Name, Lautstärke, Tempo]], bei Schleifen ist das Vierte die Dauer.
import { KLAENGE } from "./klangliste.js";
import { lies, spur } from "./mythisch.js";

const { abs, hypot, max, min, round } = Math;
// Geschriebene Geräusche: Was groß im Bild steht, hört man auch. Der erste Treffer gilt.
const WORTE = [
  [/HATSCH|HAPTSCH/, "hatschi"], [/P+F{2,}T|PFFF|FFFT/, "luft"], [/MI+AU/, "miau"], [/WUFF|WAU/, "wuff"], [/CHR+|SCHNARCH/, "schnarch"], [/KLIRR|SCHEPPER|SPLITTER/, "scherben"], [/KRACKS|KNACK|KNACKS/, "scherben", 0.6], [/PLING|KLING|DING(?! ?DONG)|PING/, "ping"],
  [/DING ?DONG|KLINGEL/, "klingel"], [/R{2,}I+N+G/, "wecker"], [/KLICK|KNIPS/, "foto"], [/KLACK|KLONK|KLONG/, "schalter"], [/KA?WUMM|BUMM|BOOM|BÄMM|BAMM|WUMMS|KRACH/, "bumm"], [/PLATSCH|SPLASH|PATSCH/, "platsch"], [/BLUBB|GLUCK/, "blubb"], [/QUIETSCH/, "quietsch"], [/BR+U+M+|WRUMM|BRRR/, "motor"],
  [/TRÖÖ?|HUP|TUUT|MÖÖP/, "hupe"], [/TICK/, "uhr"], [/PLOPP|POPP/, "plopp3"], [/PLUMPS|RUMS|DONK|DUMM/, "rums"], [/DONG|BONG|GONG/, "metall"], [/PUFF|POOF/, "puff"], [/W+U+SCH|HUI|SAUS|ZOOM/, "wusch"], [/ZACK|ZAPP|ZIPP/, "zack"], [/ZISCH/, "zisch"], [/TADA|TATA/, "tada"], [/SCHNIPP|SCHNAPP/, "schere"], [/KLOPF|POCH|TOCK/, "klopf"],
  [/HAPS|MAMPF|KNUSPER|SCHMATZ|KNABBER|KNURPS/, "papier", 1, 1.4], [/KNUTSCH|KUSS|MUAH|SMACK/, "blubb"], [/BOING|HOPS/, "boing"], [/RITSCH|RATSCH/, "ritsch"], [/ZIRP/, "grillen1"], [/TROPF|PLITSCH/, "tropf"], [/KLATSCH/, "klatsch"], [/SCHLUCK|GULP|SCHLÜRF/, "schluck"], [/KNARR|KNARZ/, "knarz"], [/RASCHEL|KNISTER/, "papier"], [/PENG|KNALL|PAFF/, "knaller"], [/KIKERIKI/, "hahn"], [/QUAK/, "frosch"], [/MÄH/, "schaf"],
  [/SIEG|GEWONN|GEWINNER|JACKPOT|GESCHAFFT|BESTANDEN|PERFEKT|REKORD/, "tada"], [/NIEDERLAGE|VERLOREN|ZU SPÄT/, "ohno"], [/FALSCH|FEHLER|✗/, "falsch"], [/RICHTIG|✓/, "richtig"], [/APPLAUS|BRAVO/, "applaus"], [/^(3|2|1)$/, "holz"], [/^START|^LOS/, "zack"]
];
const wort = (t) => WORTE.find(([r]) => r.test(t));
// Was man an einem Ort hört
const ORTE = [[/strand|insel|schiff|meer/, "meer"], [/garten|wiese|wald|spielplatz|park/, "voegel"], [/regen|stau/, "regen"], [/camping|nacht_|abend/, "grillen"], [/winter|schnee|berg/, "wind"], [/zug$/, "zug"], [/hoehle|vulkan|kamin/, "feuer"]];
const schriftVon = (s) => [...(s || "").matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].replace(/&amp;/g, "&").trim()).filter(Boolean).join(" ");
const fuelltAlles = (e) => e.bb && e.bb[2] > 1390 && e.bb[3] > 1600;

export function tonspur(d) {
  const roh = [], schleifen = [], D = d.d, auto = !(d.still || []).includes("alles"), stumm = new Set(d.still || []);
  const dazu = (t, n, g = 1, r = 1, wichtig = 0) => { if (t >= -0.01 && t < D && n && (KLAENGE[n] || n === "grillen1") && !stumm.has(n)) roh.push([max(0, t), n, g, r, wichtig]); };
  const lang = (von, bis, n, g = 1) => { if (bis - von > 0.3 && !stumm.has(n)) schleifen.push([von, min(D, bis), n, g]); };
  let schritte = 0;
  const bewegt = (e, ding, l, von, bis) => {
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], dt = b.t - a.t; if (b.art === "-" || dt < 0.07 || a.t < von - 0.01 || a.t >= bis || a.o < 0.1) continue;
      const dx = b.x - a.x, dy = b.y - a.y, weg = hypot(dx, dy), h = abs(b.h || 0), fuer = ding ? 0.6 : 1, land = b.t < bis + 0.05, gross = (e.b || e.bb?.[2] || 200) * (b.s || 1);
      const plumps = (k) => { if (land) dazu(b.t, ding ? (gross > 380 ? "plumps" : "tock") : k > 0.75 ? "rums" : "plumps", fuer * (0.45 + 0.5 * k), gross < 260 ? 1.15 : 1); };
      if (h > 50) { if (!ding) dazu(a.t, h > 260 ? "boing" : "huschs", h > 260 ? 0.55 : 0.6); else if (h > 180) dazu(a.t + dt / 2, "huschs", 0.5); plumps(min(1, h / 420)); }
      else if (b.art === "i" && dy > 110) { if (dt > 0.55 && dy > 550) dazu(a.t, "fall", 0.6 * fuer); if (b.y < 1750) plumps(min(1, dy / 700)); }
      else if (b.art === "p" && weg > 60) dazu(a.t + dt * 0.36, "huepf", 0.55 * fuer, gross < 260 ? 1.2 : 1);
      else if (b.art === "e" && weg + abs(b.r - a.r) > 40) dazu(a.t, "boing", 0.4 * fuer);
      else if (weg > 380 && weg / dt > 1300) dazu(a.t + dt / 2, weg / dt > 2600 ? "wusch" : "husch", 0.6 * fuer);
      else if (b.art === "b" && weg > 220 && dt < 0.6) dazu(a.t + dt * 0.3, "huschs", 0.6 * fuer);
      if (e.fest && abs(b.w - a.w) > 0.4) { if (e.x === 0) dazu(a.t, "stoff", 0.9, 0.75); continue; } // Vorhang
      if (abs(b.r - a.r) >= 300 && dt > 0.45 && dt < 2.5) dazu(a.t, "dreh", 0.45 * fuer, min(1.3, 0.9 / dt + 0.4));
      if (a.t - von < 0.05 && ding) continue;
      if (a.s > 0.05 && b.s / a.s > 1.55 && dt < 0.8 && a.s * gross > 40) dazu(a.t, "waechst", 0.5 * fuer);
      else if (b.s > 0 && a.s / max(0.02, b.s) > 1.8 && dt < 0.8) dazu(a.t, "schrumpf", 0.45 * fuer);
    }
  };
  if (auto) for (const e of d.e) {
    const von = max(0, e.von ?? 0), bis = min(D, e.bis ?? D), neu = e.von > 0.05 && e.auf !== 0;
    if (e.k === "teilchen") {
      const viel = min(1, 0.55 + (e.n || 24) / 80);
      if (e.art === "knall") {
        if (e.form === "staub") dazu(e.von, e.n >= 14 ? "stoff" : "tapp", 0.7); else if (e.form === "stern") dazu(e.von, "glitzer", 0.8); else if (e.form === "herz") dazu(e.von, "herz", 0.8); else if (e.form === "tropfen") dazu(e.von, "platsch", 0.7); else dazu(e.von, (e.v || 700) > 800 || e.n >= 24 ? "platz" : "papier", 0.75);
      } else if (e.art === "regen") lang(von, bis, "regen", viel * ((e.r?.[2] ?? 1400) < 700 ? 0.6 : 1)); else if (e.art === "schnee") lang(von, bis, "wind", 0.5); else if (e.art === "wind" || e.art === "blatt") lang(von, bis, "wind", 0.8);
      else if (e.art === "noten") lang(von, bis, "musik", 0.9); else if (e.art === "konfetti") dazu(von > 0.05 ? von : 0.2, "konfetti", 0.8); else if (e.art === "herzen") dazu(von + 0.1, "glitzer3", 0.7); else if (e.art === "funken") dazu(von + 0.1, "glitzer2", 0.7);
      else if (e.art === "blasen") { for (let t = von + 0.2, i = 0; t < bis; t += 0.62 + (i % 3) * 0.23, i++) dazu(t, "blubb", 0.4, 0.9 + (i % 4) * 0.12); } else if (e.art === "dampf") dazu(von + 0.05, "zisch", 0.35, 0.7);
      else if (e.art === "zzz") for (let t = von + 0.5; t < bis - 0.8; t += 3.4) dazu(t, "schnarch", 0.55, 1.12);
      continue;
    }
    const l = spur(e.f, { x: e.x ?? e.p?.[0] ?? 0, y: e.y ?? e.p?.[1] ?? 0, s: e.s0 ?? 1, r: e.r ?? 0, w: e.fl ?? 1 });
    if (e.k === "svg") {
      const schrift = schriftVon(e.s), laut = /#e0304f/i.test(e.s) && schrift === schrift.toUpperCase(), w = schrift && schrift === schrift.toUpperCase() && wort(schrift);
      if (e.zi >= 5000) { dazu(von, laut ? "blase2" : "blase", laut ? 0.9 : 0.8, laut ? 1 : 0.92 + ((schrift.length * 7) % 5) * 0.05); if (w) dazu(von + 0.03, w[1], (w[2] || 1) * 0.9, w[3], 1); continue; }
      if (schrift && neu) { if (w) dazu(von + 0.03, w[1], w[2] || 1, w[3], 2); else dazu(von, "plopp2", 0.8); }
      else if (fuelltAlles(e)) continue;
      else if (neu) dazu(von, "plopp", 0.85, 1.05);
      bewegt(e, true, l, von, bis); continue;
    }
    if (neu) dazu(von, "plopp2", 0.7);
    bewegt(e, false, l, von, bis);
    for (const [t] of (e.po || []).slice(1)) if (t > von && t < bis) dazu(t, "stoff", 0.4, 1.15);
    for (const [a0, b0, art, k = 1] of e.a || []) {
      const a = max(a0, von), b = min(b0, bis); if (b - a < 0.15) continue;
      const reihe = (f, versatz, n, g, r = 1) => { for (let i = 0, t = a0 + versatz; t < b; i++, t += f) if (t >= a) dazu(t, n, g, r * (i % 2 ? 1.06 : 0.96)); };
      if ((art === "lauf" || art === "renn") && k > 0.25) { if (++schritte <= 2) reihe(art === "lauf" ? 1 / 3 : 1 / 5.2, 0.02, "tapp", art === "lauf" ? 0.55 : 0.6, (e.b || 300) < 280 ? 1.25 : 1); }
      else if (art === "huepf" && k > 0.35) reihe(1 / 1.7, 1 / 1.7, "tapp", 0.6); else if (art === "jubel" && k > 0.9) reihe(1 / 2.4, 1 / 2.4, "tapp", 0.4, 1.1);
      else if (art === "stampf") reihe(1 / 3.6, 0.14, "plumps", 0.45); else if (art === "klatsch") reihe(1 / 3, 0.08, "klatsch", 0.6); else if (art === "klopf") reihe(1 / 2.6, 0.1, "holz", 0.8); else if (art === "boxen") reihe(1 / 2.4, 0.1, "plumps", 0.5, 1.2);
      else if (art === "tipp" && k > 0.2) reihe(0.9, 0, "tippen", 0.6); else if (art === "iss") reihe(0.29, 0.05, "papier", 0.42, 1.5); else if (art === "kreisel") dazu(a, "dreh", 0.5); else if (art === "schrei" && k > 1.2 && e.w === "jamescharlie") dazu(a, "quietsch", 0.8);
      else if (art === "platt" && k > 0.5) dazu(a, "quietsch", 0.5, 0.8); else if (art === "dreh") dazu(a, "dreh", 0.45); else if (art === "gaehn") dazu(a, "luft", 0.25, 0.8);
    }
  }
  if (auto) {
    for (const [a, b, st = 1] of d.beben || []) if (st >= 0.35) dazu(a, b - a > 1.2 ? "grollenl" : "grollen", min(1, 0.45 + st * 0.4));
    for (const [t] of d.bl || []) if (t > 0.1) dazu(t, "huschl", 0.8);
    const k = d.kam || []; for (let i = 1; i < k.length; i++) { const v = k[i][3] - k[i - 1][3], dt = k[i][0] - k[i - 1][0]; if (dt > 0.08 && dt < 0.7 && abs(v) >= 0.22) dazu(v > 0 ? k[i][0] : k[i - 1][0], v > 0 ? "nah" : "fern", 0.8); }
  }
  const g = Array.isArray(d.g) ? d.g : [[0, d.g]], orte = d.amb || g.map(([t, n]) => [t, ORTE.find(([r]) => r.test(String(n || "")))?.[1] || ""]);
  orte.forEach(([t, n], i) => { if (n && !schleifen.some((s) => s[2] === n && s[0] <= t + 0.5)) lang(t, orte[i + 1]?.[0] ?? D, n, n === "disko" || n === "musik" ? 0.9 : 0.55); });
  for (const [t, n, g_ = 1, r = 1] of d.ton || []) if (KLAENGE[n]?.[2]) lang(t, t + (r === 1 ? 3 : r), n, g_); else dazu(t, n, g_, r, 3);
  // Gleiche Geräusche dicht hintereinander klingen matschig, und mehr als vier Dinge auf einmal hört niemand.
  // Was im Bild geschrieben steht oder von Hand dazukam, geht vor: Dann schweigen die allgemeinen Geräusche daneben
  const nebenbei = new Set(["tapp", "stoff", "papier", "plopp2"]), klein = new Set(["tock", "plumps", "papier", "platz", "plopp", "plopp2", "stoff", "waechst", "rums", "huschs"]), vorrang = roh.filter((x) => x[4] > 1);
  const da = roh.filter((x) => x[4] > 1 || !klein.has(x[1]) || !vorrang.some((y) => abs(y[0] - x[0]) < 0.14)).sort((a, b) => a[0] - b[0] || b[4] - a[4] || b[2] - a[2]), aus = [];
  for (const x of da) {
    if (x[1] === "grillen1") { lang(x[0], x[0] + 1.6, "grillen", 1); continue; }
    const gleich = aus.filter((y) => y[1] === x[1]); if (gleich.some((y) => x[0] - y[0] < ((KLAENGE[x[1]]?.[1] || 0) > 0.8 ? 0.6 : 0.1))) continue;
    if (!x[4] && aus.filter((y) => x[0] - y[0] < 0.07).length >= 4) continue; aus.push(x.slice(0, 4).map((n) => (typeof n === "number" ? round(n * 1000) / 1000 : n))); aus.at(-1).w = x[4] ? 9 : (nebenbei.has(x[1]) ? 0 : 1) + x[2];
  }
  // Höchstens fünf Geräusche in einer Sekunde, sonst wird es Krach. Zuerst gehen Schritte und Rascheln
  for (let i = 0; i < aus.length; i++) for (;;) { const f = aus.filter((y) => y[0] >= aus[i][0] && y[0] < aus[i][0] + 1); if (f.length <= 5) break; const r = f.filter((y) => y.w < 9).sort((y, z) => y.w - z.w)[0]; if (!r) break; aus.splice(aus.indexOf(r), 1); if (i >= aus.length) break; }
  const musik = schleifen.filter((s) => s[2] === "disko" || s[2] === "musik").sort((a) => (a[2] === "disko" ? -1 : 1)).slice(1);
  return { stellen: aus, schleifen: schleifen.filter((s) => !musik.includes(s)) };
}
// Welche Dateien ein Film braucht
export const braucht = ({ stellen, schleifen }) => [...new Set([...stellen.map((s) => s[1]), ...schleifen.map((s) => s[2])])];
// Alles, was zwischen zwei Bildern losgehen muss. Das Geräusch beginnt etwas früher, damit sein Knall genau auf den Moment fällt.
export function faellig(stellen, von, bis, dauer) {
  const l = []; for (const s of stellen) { let a = s[0] - (KLAENGE[s[1]]?.[0] || 0) / (s[3] || 1); if (a < 0) a = s[0] < 0.4 ? 0 : a + dauer; if (von <= bis ? a >= von && a < bis : a >= von || a < bis) l.push(s); } return l;
}
