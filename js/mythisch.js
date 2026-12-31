// Mythische Karten: kleine Trickfilme, die von vorn beginnen, solange die Karte offen ist. Ein Film ist reine Beschreibung
// (wer steht wo, wer macht wann was) und liegt wie die Bilder verschlüsselt bei den Karten. Hier steht nur, wie er abläuft.
// Raster: 1400 breit, 1700 hoch, Zeiten in Sekunden. Alles hängt allein an der Zeit, deshalb schließt die Schleife ohne Ruck.
import { GELENKE } from "./gelenke.js";
import { MODELLE } from "./modelle.js";
import { auge, gesicht, RASTER } from "./puppen.js";
import { bildAdresse, holeInhalt } from "./schloss.js";
import { FilmTon, tonknopf } from "./toene.js";

const B = 1400, H = 1700, TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot } = Math, grenz = (x, a, b) => max(a, min(b, x));
const TEILE = "bilder/puppen/teile/", CHAMPS = "bilder/champs/";
// Wie eine Bewegung ankommt
const ART = {
  s: (x) => x * x * (3 - 2 * x), l: (x) => x, o: (x) => 1 - (1 - x) ** 3, i: (x) => x * x * x, "-": () => 0,
  b: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,
  a: (x) => 2.7 * x ** 3 - 1.7 * x * x, // holt erst aus
  e: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-9 * x) * sin((x * 8 - 0.75) * (TAU / 3)) + 1), // federt nach
  p: (x) => { const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375; }
};
const FELDER = ["x", "y", "s", "r", "o", "w"]; // Ort, Größe, Drehung, Deckkraft, Breite (−1 spiegelt)
const STAND = { x: 0, y: 0, s: 1, r: 0, o: 1, w: 1 };

// Füllt die Lücken: Was ein Zeitpunkt nicht nennt, bleibt wie davor
export function spur(liste, anfang) {
  let z = { ...STAND, ...anfang };
  const l = (liste || []).map(([t, w, art = "s"]) => { z = { ...z, h: 0, ...w }; return { t, art, ...z }; });
  return l.length ? l : [{ t: 0, art: "l", h: 0, ...z }];
}
export function lies(l, t) {
  if (t <= l[0].t) return l[0];
  let i = l.length - 1; while (l[i].t > t) i--;
  const a = l[i], b = l[i + 1]; if (!b) return a;
  const p = (t - a.t) / (b.t - a.t), q = (ART[b.art] || ART.s)(p), aus = {};
  for (const f of FELDER) aus[f] = a[f] + (b[f] - a[f]) * q;
  aus.boden = aus.y; if (b.h) aus.y -= b.h * 4 * p * (1 - p); // Sprungbogen, der Schatten bleibt unten
  return aus;
}
// Wo etwas aufkommt oder abspringt: Zeitpunkt, Wucht, Absprung. Davor holt der Körper Schwung, danach federt er nach.
export const stoesse = (l) => l.flatMap((b, i) => {
  const a = l[i - 1]; if (!a || b.t - a.t < 0.12 || b.art === "-") return [];
  const dy = b.y - a.y, h = abs(b.h || 0);
  return h > 50 ? [[b.t, min(1, h / 330), a.t]] : b.art === "i" && dy > 110 ? [[b.t, min(1, dy / 420), -9]] : [];
});

// Gesten: Was der Körper macht, während er irgendwo steht. t läuft ab Beginn der Geste, k ist die Stärke, z sammelt alles ein.
// x und y sind Anteile der eigenen Breite. Arme: hoch heißt links plus, rechts minus. hubl und hubr heben die Füße der Champions.
const hoch = (z, l, r = l) => { z.arml += l; z.armr -= r; };
const beine = (z, a, b = 0) => { z.bein += a; z.beinl += a; z.beinr -= a; z.beinvl += a; z.beinhr += a; z.beinvr -= a; z.beinhl -= a; z.hubl += max(0, b); z.hubr += max(0, -b); };
const huepfer = (z, t, f, h, k) => { const q = (t * f) % 1, b = 4 * q * (1 - q), d = (1 - b) ** 4 * 0.12 * k; z.y -= h * b * k; z.sy += 0.05 * k * b - d; z.sx += d * 0.8 - 0.03 * k * b; return b; };
export const GESTEN = {
  lauf(z, t, k) { const w = t * TAU * 1.5, a = sin(w); z.y -= 0.035 * abs(a) * k; z.r += 3 * a * k; beine(z, 16 * a * k, cos(w) * 0.22 * k); z.arml += 11 * a * k; z.armr += 11 * a * k; z.kopf -= 3 * a * k; z.ohrl += 5 * abs(a) * k; z.ohrr -= 5 * abs(a) * k; z.schwanz += 9 * a * k; },
  renn(z, t, k) { const w = t * TAU * 2.6, a = sin(w); z.y -= 0.06 * abs(a) * k; z.sy += 0.03 * abs(a) * k; z.r += 4 * a * k; beine(z, 26 * a * k, cos(w) * 0.34 * k); hoch(z, 14 * k + 14 * a * k, 14 * k - 14 * a * k); z.kopf -= 4 * a * k; z.ohrl += 12 * abs(a) * k; z.ohrr -= 12 * abs(a) * k; z.schwanz += 22 * sin(t * TAU * 5) * k; },
  huepf(z, t, k) { const b = huepfer(z, t, 1.7, 0.17, k); hoch(z, (6 + 16 * b) * k); z.ohrl += (14 * b - 7) * k; z.ohrr -= (14 * b - 7) * k; beine(z, 0, 0); z.beinl += 7 * b * k; z.beinr -= 7 * b * k; },
  wink(z, t, k) { const a = sin(t * TAU * 2.2); z.arml += (24 + 18 * a) * k; z.kopf += 4 * sin(t * TAU * 1.1) * k; z.r += 1.5 * a * k; },
  winkr(z, t, k) { const a = sin(t * TAU * 2.2); z.armr -= (24 + 18 * a) * k; z.kopf += 4 * sin(t * TAU * 1.1) * k; z.r += 1.5 * a * k; },
  jubel(z, t, k) { const b = huepfer(z, t, 2.4, 0.1, k), a = sin(t * TAU * 2.4); hoch(z, (22 + 16 * b) * k); z.kopf += 5 * sin(t * TAU * 1.2) * k; z.ohrl += 9 * a * k; z.ohrr -= 9 * a * k; z.beinl += 8 * b * k; z.beinr -= 8 * b * k; z.schwanz += 20 * a * k; },
  tanz(z, t, k) { const a = sin(t * TAU * 1.1), b = sin(t * TAU * 2.2); z.r += 7 * a * k; z.x += 0.04 * a * k; z.y -= 0.03 * abs(a) * k; z.sy += 0.02 * b * k; z.arml += (12 + 20 * a) * k; z.armr += (-12 + 20 * a) * k; z.kopf -= 8 * a * k; z.bein += 9 * b * k; z.beinl += 9 * b * k; z.beinr -= 9 * b * k; z.beinvl += 9 * b * k; z.beinhr -= 9 * b * k; z.hubl += max(0, a) * 0.2 * k; z.hubr += max(0, -a) * 0.2 * k; z.ohrl += 8 * b * k; z.ohrr += 8 * b * k; z.schwanz += 16 * b * k; },
  nick(z, t, k) { const a = sin(t * TAU * 1.6); z.kopf += 5 * a * k; z.ky += 0.018 * a * k; z.sy -= 0.012 * a * k; },
  nein(z, t, k) { const a = sin(t * TAU * 2.1); z.kopf += 6 * a * k; z.kx += 0.02 * a * k; z.r += 1.5 * a * k; },
  guck(z, t, k) { const a = sin(t * TAU * 0.45); z.kopf += 8 * a * k; z.kx += 0.022 * a * k; z.r += 2 * a * k; },
  zitter(z, t, k) { z.x += 0.011 * sin(t * TAU * 13) * k; z.r += 1.3 * sin(t * TAU * 11) * k; z.arml += 5 * sin(t * TAU * 12) * k; z.armr += 5 * sin(t * TAU * 12.7) * k; z.ohrl += 5 * sin(t * TAU * 11.4) * k; z.ohrr += 5 * sin(t * TAU * 12.2) * k; },
  schrei(z, t, k) { const a = abs(sin(t * TAU * 2.2)); z.sx += 0.05 * a * k; z.sy += 0.07 * a * k; z.x += 0.008 * sin(t * TAU * 14) * k; z.kopf += 3 * sin(t * TAU * 9) * k; hoch(z, 14 * a * k); z.beinl += 6 * a * k; z.beinr -= 6 * a * k; },
  lach(z, t, k) { const a = abs(sin(t * TAU * 1.9)); z.y -= 0.022 * a * k; z.sy -= 0.02 * a * k; z.kopf += 4 * sin(t * TAU * 3.8) * k; z.ky -= 0.012 * a * k; hoch(z, 6 * a * k); z.ohrl += 6 * a * k; z.ohrr -= 6 * a * k; },
  schlaf(z, t, k) { const a = sin(t * TAU * 0.4); z.sy += 0.035 * a * k; z.sx -= 0.012 * a * k; z.kopf += (6 + 2.5 * a) * k; z.ky += 0.012 * k; z.ohrl -= 9 * k; z.ohrr += 9 * k; },
  schnauf(z, t, k) { const a = sin(t * TAU * 1.3); z.sy += 0.045 * a * k; z.sx -= 0.015 * a * k; z.kopf += 3 * a * k; hoch(z, 4 * a * k); },
  schweb(z, t, k) { z.y += 0.05 * sin(t * TAU * 0.5) * k; z.r += 3 * sin(t * TAU * 0.4) * k; beine(z, 7 * sin(t * TAU * 0.5) * k); hoch(z, (8 + 6 * sin(t * TAU * 0.5)) * k); },
  kreisel(z, t, k) { z.sx += (cos(t * TAU * 1.9) - 1) * k; z.arml += 26 * k; z.armr -= 26 * k; z.y -= 0.02 * abs(sin(t * TAU * 1.9)) * k; },
  wackel(z, t, k) { const a = sin(t * TAU * 1.4); z.r += 5 * a * k; z.kopf -= 3 * sin(t * TAU * 1.4 - 0.6) * k; },
  traurig(z, t, k) { z.kopf += 9 * k; z.ky += 0.02 * k; z.sy -= 0.03 * k; z.r += 1.4 * sin(t * TAU * 0.5) * k; z.arml -= 8 * k; z.armr += 8 * k; z.ohrl -= 16 * k; z.ohrr += 16 * k; },
  umarm(z, t, k) { z.arml -= 16 * k; z.armr += 16 * k; z.r += 3 * sin(t * TAU * 0.6) * k; z.kopf += 5 * k; },
  iss(z, t, k) { const a = sin(t * TAU * 3.4); z.kopf += 5 * a * k; z.sy -= 0.015 * abs(a) * k; z.ky += 0.01 * a * k; },
  wedel(z, t, k) { z.schwanz += 30 * sin(t * TAU * 4) * k; z.r += 1.2 * sin(t * TAU * 4) * k; },
  hochl(z, t, k) { z.arml += 34 * k + 2 * sin(t * TAU * 0.8); }, hochr(z, t, k) { z.armr -= 34 * k + 2 * sin(t * TAU * 0.8); },
  halt(z, t, k) { hoch(z, 34 * k + 2 * sin(t * TAU * 0.8)); },
  platt(z, t, k) { z.sy -= 0.45 * k; z.sx += 0.3 * k; },
  puls(z, t, k) { const a = 0.5 + 0.5 * sin(t * TAU * 1.2); z.sx += 0.07 * a * k; z.sy += 0.07 * a * k; },
  klatsch(z, t, k) { const a = sin(t * TAU * 3); z.arml += (-6 + 16 * a) * k; z.armr += (6 - 16 * a) * k; z.kopf += 3 * sin(t * TAU * 1.5) * k; z.y -= 0.012 * abs(a) * k; },
  boxen(z, t, k) { const a = sin(t * TAU * 2.4); z.arml += (14 + 26 * max(0, a)) * k; z.armr -= (14 + 26 * max(0, -a)) * k; z.r += 4 * a * k; z.x += 0.02 * a * k; beine(z, 8 * a * k); },
  ruder(z, t, k) { const a = sin(t * TAU * 0.9), b = cos(t * TAU * 0.9); z.arml += 26 * a * k; z.armr -= 26 * b * k; z.r += 5 * a * k; z.kopf -= 5 * a * k; },
  dirigier(z, t, k) { const a = sin(t * TAU * 1.3), b = sin(t * TAU * 2.6); z.arml += (20 + 24 * a) * k; z.armr -= (20 + 24 * b) * k; z.kopf += 7 * a * k; z.r += 3 * b * k; },
  tipp(z, t, k) { z.arml += (6 + 9 * sin(t * TAU * 5)) * k; z.armr -= (6 + 9 * sin(t * TAU * 5.6 + 1)) * k; z.kopf += 2 * sin(t * TAU * 2.8) * k; },
  verbeug(z, t, k) { z.r += 13 * k; z.kopf += 13 * k; z.sy -= 0.05 * k; },
  gaehn(z, t, k) { const a = sin(min(1, t / 1.4) * Math.PI); z.sy += 0.07 * a * k; z.kopf -= 9 * a * k; z.ky -= 0.02 * a * k; hoch(z, 26 * a * k); },
  hechel(z, t, k) { const a = sin(t * TAU * 5); z.sy += 0.012 * a * k; z.kopf += 1.6 * a * k; z.schwanz += 24 * sin(t * TAU * 3.6) * k; },
  stampf(z, t, k) { const w = t * TAU * 1.8, a = sin(w); z.r += 5 * a * k; z.sy -= 0.03 * abs(cos(w)) * k; beine(z, 12 * a * k, cos(w) * 0.3 * k); z.arml -= 6 * k; z.armr += 6 * k; },
  strampel(z, t, k) { const w = t * TAU * 3.2, a = sin(w); beine(z, 28 * a * k, cos(w) * 0.3 * k); hoch(z, (26 + 22 * a) * k, (26 - 22 * a) * k); z.r += 4 * sin(w * 0.5) * k; },
  schunkel(z, t, k) { const a = sin(t * TAU * 0.9), b = abs(cos(t * TAU * 0.9)); z.r += 3.5 * a * k; z.kopf += 13 * a * k; z.y -= 0.022 * b * k; z.sy += 0.02 * b * k; },
  kicher(z, t, k) { const a = sin(t * TAU * 5); z.sy -= 0.022 * abs(a) * k; z.r += 1.4 * sin(t * TAU * 2.5) * k; z.kopf += 4 * sin(t * TAU * 1.2) * k; },
  stups(z, t, k) { const a = Math.exp(-((t * 1.4) % 1) * 5); z.r += 9 * a * k; z.kopf += 10 * a * k; z.x += 0.03 * a * k; },
  klopf(z, t, k) { const a = max(0, sin(t * TAU * 2.6)); z.armr -= (18 + 22 * a) * k; z.x += 0.012 * a * k; }
};
const TEILLISTE = ["kopf", "arml", "armr", "bein", "beinl", "beinr", "beinvl", "beinhr", "beinvr", "beinhl", "ohrl", "ohrr", "schwanz"];
const NULL = { x: 0, y: 0, r: 0, sx: 1, sy: 1, kx: 0, ky: 0, hubl: 0, hubr: 0, ...Object.fromEntries(TEILLISTE.map((n) => [n, 0])) };
// Alles zusammen: das Atmen, das nie aufhört, der Schwung aus dem eigenen Weg und die Gesten, die gerade dran sind
export function haltung(e, t, dauer, lebt, weg) {
  const z = { ...NULL };
  if (lebt) {
    const rund = (f) => max(1, Math.round(f * dauer)) / dauer, u = (e.nr || 0) * 1.7, a = sin(t * TAU * rund(0.55) + u), b = sin(t * TAU * rund(0.3) + u * 2);
    z.sy += 0.012 * a; z.sx -= 0.005 * a; z.kopf += 1.7 * b; z.arml += 2.4 * a; z.armr += 2.4 * a; z.ohrl += 3 * b; z.ohrr -= 3 * b; z.schwanz += 9 * sin(t * TAU * rund(1.3)); z.beinl += b; z.beinr -= b;
    if (weg) {
      // Geschwindigkeit der letzten Zehntelsekunde: Kopf, Arme und Ohren kommen immer etwas zu spät an
      const j = lies(weg, t), v = lies(weg, max(weg[0].t, t - 0.11)), g = 0.11 * (e.b || (e.q || 100) * 2), still = abs(j.x - v.x) > 900 || abs(j.y - v.y) > 900 || abs(j.r - v.r) > 60;
      if (!still) {
        const vx = grenz((j.x - v.x) / g, -5, 5), vy = grenz((j.y - v.y) / g, -5, 5), s = j.w < 0 ? -1 : 1;
        z.r += vx * 1.7; z.kopf -= vx * 1.9 * s; z.sy += abs(vy) * 0.022; z.sx -= abs(vy) * 0.014; hoch(z, grenz(vy * 9, -10, 34)); z.ohrl += vy * 6 + vx * 2 * s; z.ohrr -= vy * 6 - vx * 2 * s; z.schwanz += vy * 7; z.beinl += grenz(vy, -1, 3) * 5; z.beinr -= grenz(vy, -1, 3) * 5;
      }
      for (const [an, k, ab] of (weg.st ||= stoesse(weg))) {
        const d = t - an, c = ab - t;
        if (d >= 0 && d < 0.6) { const q = k * Math.exp(-d * 7.5) * cos(d * 21); z.sy -= 0.24 * q; z.sx += 0.17 * q; z.ohrl -= 16 * q; z.ohrr += 16 * q; hoch(z, -10 * q); }
        if (c > 0 && c < 0.2) { const q = k * sin((c / 0.2) * Math.PI); z.sy -= 0.13 * q; z.sx += 0.09 * q; hoch(z, -14 * q); }
      }
    }
  }
  // Neues Bild derselben Person: kurz zusammenducken, dann mit Schwung auseinander
  for (const [an] of (e.po || []).slice(1)) {
    const d = t - an;
    if (d >= 0 && d < 0.55) { const q = Math.exp(-d * 8) * cos(d * 22); z.sy += 0.17 * q; z.sx -= 0.11 * q; z.r += 3 * Math.exp(-d * 7) * sin(d * 26); }
    else if (d < 0 && d > -0.13) { const q = sin(((d + 0.13) / 0.13) * (Math.PI / 2)); z.sy -= 0.16 * q; z.sx += 0.11 * q; }
  }
  for (const [von, bis, art, k = 1] of e.a || []) {
    if (t < von || t > bis) continue;
    if (art === "dreh") { const n = max(1, Math.round((bis - von) * abs(k))) * Math.sign(k); z.r += (360 * n * (t - von)) / (bis - von); continue; }
    const q = min(1, (t - von) / 0.18, (bis - t) / 0.18); GESTEN[art]?.(z, t - von, k * q * q * (3 - 2 * q));
  }
  return z;
}

// Weiter lassen sich die Teile nicht drehen, ohne dass man die Naht sieht
const WEIT = { kopf: [-15, 15], ohrl: [-22, 22], ohrr: [-22, 22], arml: [-22, 58], armr: [-58, 22], bein: [-22, 22], beinl: [-24, 24], beinr: [-24, 24], beinvl: [-30, 30], beinhr: [-30, 30], beinvr: [-30, 30], beinhl: [-30, 30], schwanz: [-34, 34] };
const ENG = { duff: { schwanz: [-12, 12], kopf: [-9, 9], arml: [-14, 14] }, fred: { kopf: [-5, 5], arml: [-16, 26], armr: [-40, 14] }, twi: { kopf: [-10, 10], beinl: [-14, 14], beinr: [-14, 14] }, polina: { beinl: [-14, 14], beinr: [-12, 12] }, teddy: { armr: [-52, 8] }, pandoria: { arml: [-14, 40], bein: [-16, 16] }, koalaberni: { arml: [-6, 50], armr: [-50, 6], beinl: [-14, 14], beinr: [-14, 14] }, jamescharlie: { beinl: [-14, 14], beinr: [-14, 14], arml: [-8, 58] } };
const el = (klasse, stil = "") => { const e = document.createElement("div"); e.className = klasse; if (stil) e.style.cssText = stil; return e; };
const proz = (n) => `${Math.round(n * 1000) / 1000}%`;
const kasten = ([x, y, b, h], bb, hh) => `left:${proz((x / bb) * 100)};top:${proz((y / hh) * 100)};width:${proz((b / bb) * 100)};height:${proz((h / hh) * 100)};`;
const svg = (feld, inhalt, stil = "", dick = 7) => `<svg viewBox="${feld.join(" ")}" style="${stil}" stroke="#1d1322" stroke-width="${dick}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inhalt}</svg>`;
const setze = (e, n, w) => { if (e["_" + n] !== w) { e["_" + n] = w; e.style[n] = w; } };
let nr = 0;
const r1 = (n) => Math.round(n * 100) / 100, r3 = (n) => Math.round(n * 1000) / 1000;
// Die Kater haben ihr eigenes Gesicht, gemalt werden nur Lider und große Augen
const KATER = { fred: { a: [[292, 482], [500, 442]], r: 50, f: "#6f5d57" }, duff: { a: [[152, 208], [276, 210]], r: 30, f: "#2f2826" } };
const katergesicht = (w, a) => { const k = KATER[w]; return a ? k.a.map(([x, y], i) => auge(x, y, k.r * (a === "zu" || a === "froh" ? 1.05 : 1), a, !i, k.f, [0, 0])).join("") : ""; };

// ---------- Champions: Riots eigene Modelle, zerlegt wie die Kuscheltiere ----------
// Haltung der Arme und Beine in Grad (links, rechts). hoch heißt links plus, rechts minus.
const ARME = {
  neeko: { runter: 0, hoch: 64, offen: 38, huefte: 14, weit: 76, vorn: 24, zu: 0 }, vex: { runter: 0, hoch: 98, offen: 44, huefte: 6, weit: 74, vorn: 28, zu: 0 },
  amumu: { runter: 0, hoch: 92, offen: 46, huefte: 8, weit: 72, vorn: 30, zu: 0 }, morgana: { runter: -12, hoch: 22, offen: 8, huefte: -6, weit: 16, vorn: 2, zu: -8 }
};
export const ARM = ARME.neeko, BEIN = { steht: 0, sitzt: 24, rennt: 16, haengt: 5, schwebt: 9 };
// g: Größe als Vielfaches von q, alles Weitere: so weit lassen sich die Teile drehen, ohne dass man die Naht sieht. ell: Unterarm dreht gegen den Oberarm
const FIGUR = {
  neeko: { g: 3.75, arml: [-3, 80], armr: [-80, 3], ell: 2.4, kopf: 9, bein: 15, schwanz: 9, lider: { a: [[331, 416, 34, 30, 8], [434, 431, 33, 31, 8]], f: "#cf9f97", s: "#3a1b3f" } },
  vex: { g: 3.2, arml: [-5, 112], armr: [-72, 5], kopf: 9, bein: 15, ohr: 13, lider: { a: [[497, 580, 62, 33, 5], [738, 546, 54, 30, -4]], f: "#33454c", s: "#0f1518" } },
  amumu: { g: 2.95, arml: [-8, 105], armr: [-110, 8], kopf: 11, bein: 17, schwanz: 9, kurz: 0.62, lider: { a: [[558, 431, 60, 84, -14], [818, 336, 82, 90, -8]], f: "#4a7a58", s: "#16301f" }, traenen: [[545, 505], [835, 425]] },
  morgana: { g: 3.8, arml: [-15, 26], armr: [-26, 15], kopf: 6, ohr: 15, schwanz: 3, fluegel: 1 },
  "amumu-porzellan": { g: 2.75, arml: [-6, 60], armr: [-70, 6], kopf: 8, bein: 15, schwanz: 8, kurz: 0.8 }, "amumu-feuer": { g: 3, arml: [-6, 60], armr: [-60, 6], kopf: 8, bein: 15, schwanz: 8, kurz: 0.75 }
};
const MODELLVON = { "amumu-kanne": "amumu-porzellan", "amumu-feuer": "amumu-feuer", "morgana-hexe": "morgana-hexe", "neeko-hexe": "neeko-hexe", "neeko-stern": "neeko-stern", "neeko-strasse": "neeko-strasse", "neeko-cosplay": "neeko-kda", "vex-sterne": "vex-stern", "vex-gold": "vex-licht", "amumu-emo": "amumu-emo", "amumu-robo": "amumu-robo" };
export const modellVon = (n) => MODELLVON[n] || n.split("-")[0];
const figur = (m) => ({ ...FIGUR[m.split("-")[0]], lider: null, traenen: null, ...(FIGUR[m] || { arml: [0, 0], armr: [0, 0], kopf: 0 }) });
const FUSS = { steht: 1.78, sitzt: 1.5, rennt: 1.7, haengt: 1.9, schwebt: 1.8 };
// Wie hoch ein Champion bei halber Breite q ist und wie weit seine Füße unter seiner Mitte stehen
export const champMass = (n, q, beine = "steht") => ({ h: figur(modellVon(n)).g * q, fuss: beine ? FUSS[beine] * q : q });
// Miene über die Augenlider. Für große Gefühle ploppt wie im Spiel das Emote über dem Kopf auf.
const MIENE = { "neeko-lacht": "froh", "neeko-traum": "zu", "neeko-wut": "halb", "vex-nerv": "halb", "vex-muede": "halb", "vex-kapuze": "zu", "amumu-wein": "traene", "amumu-traurig": "traene" };
const EMOTE = new Set("neeko-lacht neeko-wow neeko-wut neeko-spaeht neeko-fan neeko-weg neeko-kuschel vex-kapuze vex-torte vex-party vex-krikel amumu-wein amumu-medaille amumu-geschenk morgana-blick morgana-meins morgana-grinst".split(" "));
const lid = ({ a, f, s }, art) => a.map(([x, y, rx, ry, w]) => `<g transform="translate(${x} ${y}) rotate(${w})" stroke="none">${art === "halb" ? `<path d="M${-rx} ${-ry * 0.12}A${rx} ${ry * 0.95} 0 0 1 ${rx} ${-ry * 0.12}Z" fill="${f}"/><path d="M${-rx} ${-ry * 0.12}H${rx}" stroke="${s}" stroke-width="9" fill="none"/>` : `<ellipse rx="${rx}" ry="${ry}" fill="${f}"/><path d="${art === "froh" ? `M${-rx * 0.9} ${ry * 0.4}Q0 ${-ry * 1.1} ${rx * 0.9} ${ry * 0.4}` : `M${-rx * 0.95} ${ry * 0.1}Q0 ${ry * 0.95} ${rx * 0.95} ${ry * 0.1}`}" stroke="${s}" stroke-width="11" fill="none"/>`}</g>`).join("");

export class Film {
  // adresse(name) liefert die Adresse eines verschlüsselten Bildes
  constructor(ort, daten, adresse) {
    this.d = daten; this.ort = ort; this.adresse = adresse; this.warten = [];
    this.welt = el("m-welt"); this.fest = el("m-welt"); this.teile = []; this.dazu = [];
    this.gruende = (Array.isArray(daten.g) ? daten.g : [[0, daten.g]]).map(([t, n]) => { const o = el("m-grund"); this.welt.append(o); this.bild(n, (u) => { o.style.backgroundImage = `url("${u}")`; }); return { t, o }; });
    daten.e.forEach((e, i) => {
      e.nr = i; const t = this[`baue_${e.k}`](e); if (!t) return;
      t.e = e; t.f = spur(e.f, { x: e.x ?? 0, y: e.y ?? 0, s: e.s0 ?? 1, r: e.r ?? 0, w: e.fl ?? 1 });
      if (e.sch) { t.sch = el("m-sch"); t.sch.style.width = proz(((e.sch === 1 ? t.bb * 0.66 : e.sch) / B) * 100); this.welt.append(t.sch); }
      if (e.zi) { t.o.style.zIndex = e.zi; if (t.sch) t.sch.style.zIndex = e.zi - 1; }
      (e.fest ? this.fest : this.welt).append(t.o); this.teile.push(t);
    });
    this.kam = spur((daten.kam || []).map(([t, x, y, s, a]) => [t, { x, y, s }, a]), { x: B / 2, y: H / 2 });
    for (const w of [this.welt, this.fest]) for (const t of w.querySelectorAll("text")) Object.assign(t.style, { fontFamily: "Gabarito,sans-serif", fontSize: `${t.getAttribute("font-size")}px`, fontWeight: t.getAttribute("font-weight"), fill: t.getAttribute("fill"), letterSpacing: "normal", textRendering: "geometricPrecision" }); // Schriftregeln der Seite gelten hier nicht. geometricPrecision: Safari merkt sich sonst die Schriftgröße vom allerersten, noch winzigen Bild, und das Feld bleibt leer
    for (const t of this.teile) t.schrift = !!t.o.querySelector("text");
    ort.replaceChildren(this.welt, this.fest);
    if (daten.bl) { this.iris = el("m-iris"); ort.append(this.iris); }
    this.fertig = Promise.all(this.warten);
  }
  bild(name, setz) { this.warten.push(Promise.resolve(this.adresse(name)).then((u) => { setz(u); const i = new Image(); i.src = u; return i.decode().catch(() => {}); })); }
  foto(src, stil, klasse = "") { const i = new Image(); i.alt = ""; i.className = klasse; i.style.cssText = stil; i.src = src; this.warten.push(i.decode().catch(() => {})); return i; }
  anbauen(e, feld, dick, wohin, i) { for (const d of e.dazu || []) { const x = el("m-g"); x.innerHTML = svg(feld, d.s, "", d.dick || dick); if (d.hinten && i) i.prepend(x); else wohin(d).append(x); this.dazu.push({ x, von: d.von, bis: d.bis }); } }

  // Ein Kuscheltier oder Kater aus beweglichen Teilen, die Gesichter liegen am Kopf
  baue_tier(e) {
    const G = GELENKE[e.w], K = KATER[e.w], F = RASTER[e.w] || { r: K.r, w: 0 }, o = el(e.mi ? "m-t m-c" : "m-t", `width:${proz((e.b / B) * 100)};aspect-ratio:1000/${G.h}`), i = el("m-i"), g = {};
    for (const t of G.t) {
      const h = el("m-g", t.p ? `transform-origin:${proz(t.p[0] / 10)} ${proz((t.p[1] / G.h) * 100)}` : ""), wo = kasten(t.l, 1000, G.h);
      if (K) this.bild(e.teile[t.n], (u) => h.append(this.foto(u, wo))); else h.append(this.foto(`${TEILE}${e.w}-${t.n}.webp`, wo));
      g[t.n] = h; if (t.an) g[t.an].prepend(h); else i.append(h);
    }
    const kopf = g.kopf || g.rumpf, gesichter = new Map(), voll = [0, 0, 1000, G.h];
    const hol = (a, m) => {
      const s = `${a}|${m}`;
      if (!gesichter.has(s)) { const x = el("m-g", "display:none"), f = `mw${++nr}`, aa = a.includes("+") ? a.split("+") : a; x.innerHTML = svg(voll, `<filter id="${f}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>${(K ? katergesicht(e.w, a) : gesicht(e.w, aa, m)).replaceAll("#pw", `#${f}`)}`, "z-index:1;position:relative", 9); kopf.append(x); gesichter.set(s, x); }
      return s;
    };
    const ge = (e.ge || [[0, "", ""]]).map(([t, a, m, b = [0, 0]]) => ({ t, a, m, b, id: hol(a, m) }));
    const sp = (e.sp || []).map(([von, bis, m1 = "o", m2 = "lach"]) => ({ von, bis, m: [m1, m2] }));
    for (const s of sp) for (const x of ge) for (const m of s.m) hol(x.a, m);
    const lid = K ? hol("zu", "") : "";
    this.anbauen(e, voll, 9, (d) => (d.an === "vorn" ? i : g[d.an || "kopf"] || kopf), i);
    o.append(i);
    // Der Blick wandert weich zum nächsten Ziel und zuckt dabei ab und zu ein bisschen
    const blick = (t) => { let n = 0; while (ge[n + 1] && ge[n + 1].t <= t) n++; const j = ge[n].b, v = ge[n - 1]?.b || j, q = ART.s(grenz((t - ge[n].t) / 0.2, 0, 1)), u = Math.floor(t * 1.3 + e.nr) * 7.1; return [v[0] + (j[0] - v[0]) * q + sin(u) * 0.1, v[1] + (j[1] - v[1]) * q + cos(u * 1.7) * 0.07]; };
    return { o, i, g, lebt: true, mitte: e.mi, bb: e.b, hh: (e.b * G.h) / 1000, blick, mimik: (t, [bx, by]) => {
      let n = ge[0]; for (const x of ge) if (x.t <= t) n = x;
      let id = n.id; const s = sp.find((x) => t >= x.von && t < x.bis); if (s) id = `${n.a}|${s.m[[0, 1, 0, 0, 1, 1, 0, 1][Math.floor((t - s.von) * 8.5) % 8]]}`;
      const zu = (t + e.nr * 0.9) % 3.1 < 0.13; if (zu && K && !n.a) id = lid;
      const w = (-(F.w || 0) * TAU) / 360 * (e.w === "polina" ? 1 : 0), q = F.r * 0.42, px = (bx * cos(w) - by * sin(w)) * q, py = (bx * sin(w) + by * cos(w)) * q;
      for (const [k, x] of gesichter) {
        setze(x, "display", k === id ? "block" : "none"); if (k !== id) continue;
        for (const a of (x._a ||= x.querySelectorAll(".auge"))) setze(a, "transform", zu ? "scaleY(.1)" : "none");
        for (const p of (x._p ||= x.querySelectorAll(".pupille"))) setze(p, "transform", `translate(${r1(px)}px,${r1(py)}px)`);
      }
    } };
  }
  // Menschen: ein ausgeschnittenes Bild als Ganzes, an Gesicht und Körper ändert sich nichts
  baue_bild(e) {
    const o = el("m-t", `width:${proz((e.b / B) * 100)};aspect-ratio:${e.v[0]}/${e.v[1]}`), i = el("m-i");
    const f = el("m-g"), hh = (e.b * e.v[1]) / e.v[0], [l, ob, br] = e.rund || [0, 0, 100]; // rund: Ausschnitt im Kreis, etwa hinter einem Fenster
    let posen = null;
    if (e.po) { // mehrere Bilder derselben Person, unten bündig, jedes in seiner eigenen Größe
      posen = e.po.map(([ab, n, v, b, dx = 0, dy = 0]) => { const h = el("m-g", `inset:auto;left:${proz(50 + ((dx - b / 2) / e.b) * 100)};width:${proz((b / e.b) * 100)};height:auto;aspect-ratio:${v[0]}/${v[1]};bottom:${proz((-dy / hh) * 100)};display:none`); this.bild(n, (u) => h.append(this.foto(u, "left:0;top:0;width:100%;height:100%"))); f.append(h); return { ab, h }; });
    } else this.bild(e.n, (u) => f.append(this.foto(u, `left:${l}%;top:${ob}%;width:${br}%;height:${e.rund ? "auto" : "100%"}`)));
    if (e.rund) f.style.cssText = "border-radius:50%;overflow:hidden;background:#ffe9f2";
    i.append(f); o.append(i); this.anbauen(e, [0, 0, 1000, (1000 * e.v[1]) / e.v[0]], 9, () => i);
    return { o, i, g: {}, lebt: true, bb: e.b, hh, posen, neigt: !e.rund };
  }
  // Ein Champion: Riots Modell, zerlegt in Kopf, Arme, Beine, Flügel und Schwanz. x und y ist seine Körpermitte.
  baue_champ(e) {
    const seite = e.q * 6, { h: hoch_, fuss } = champMass(e.c[0][1], e.q, e.beine), o = el("m-t m-c", `width:${proz((seite / B) * 100)};aspect-ratio:1`), boden = 50 + (fuss / seite) * 100, i = el("m-i", `transform-origin:50% ${proz(boden)}`), rigs = {}, wer = e.c[0][1].split("-")[0];
    for (const [, n] of e.c) {
      const m = modellVon(n); if (rigs[m]) continue;
      const G = MODELLE[m], F = figur(m), h = F.g * e.q, b = (h / G.h) * 1000, oben = e.beine ? boden - (h / seite) * 100 : 50 + ((e.q * 1.02 - (h * G.taille) / G.h) / seite) * 100;
      const k = el("m-g", `left:${proz(50 - ((b * G.m) / 1000 / seite) * 100)};top:${proz(oben)};right:auto;bottom:auto;width:${proz((b / seite) * 100)};height:${proz((h / seite) * 100)};${e.beine ? "" : `clip-path:inset(-60% -60% ${proz(100 - (G.taille / G.h) * 100)} -60%)`}`), g = {};
      for (const t of G.t) { const x = el("m-g", t.p ? `transform-origin:${proz(t.p[0] / 10)} ${proz((t.p[1] / G.h) * 100)}` : ""); x.append(this.foto(`${CHAMPS}modell/${m}-${t.n}.webp`, kasten(t.l, 1000, G.h) + (F.kurz && t.n === "schwanz" ? `scale:${F.kurz};transform-origin:${proz(((t.p[0] - t.l[0]) / t.l[2]) * 100)} ${proz(((t.p[1] - t.l[1]) / t.l[3]) * 100)}` : ""))); g[t.n] = x; if (!t.an) k.append(x); else if (t.vor) g[t.an].append(x); else g[t.an].prepend(x); }
      const kopf = g.kopf || g.rumpf, lider = {}, voll = [0, 0, 1000, G.h];
      if (F.lider) for (const a of ["zu", "halb", "froh"]) { const x = el("m-g", "display:none"); x.innerHTML = svg(voll, lid(F.lider, a), "", 9); kopf.append(x); lider[a] = x; }
      const tropfen = (F.traenen || []).map(([x, y]) => { const w = el("m-g", "display:none"); w.innerHTML = svg(voll, `<path fill="#9fe0ff" d="M${x} ${y}C${x + 46} ${y + 62} ${x + 34} ${y + 92} ${x} ${y + 92}C${x - 34} ${y + 92} ${x - 46} ${y + 62} ${x} ${y}Z"/>`, "", 9); kopf.append(w); return w; });
      i.append(k); rigs[m] = { k, g, F, lider, tropfen };
    }
    this.anbauen(e, [-300, -300, 600, 600], 700 / e.q, () => i);
    o.append(i);
    const pops = e.stumm ? [] : e.c.filter(([, n]) => EMOTE.has(n)).map(([t, n]) => { const x = this.foto(`${CHAMPS}${n}.webp`, `left:${proz(50 + (0.78 * e.q / seite) * 100)};top:${proz(boden - ((hoch_ + 0.55 * e.q) / seite) * 100)};width:${proz((1.15 * e.q / seite) * 100)};height:auto;transform-origin:10% 90%`, "m-pop"); o.append(x); return { x, t: max(t, e.von || 0) + 0.15 }; });
    const A = ARME[wer], arm = Array.isArray(e.arme) ? e.arme : [e.arme, e.arme], ruhe = [A[arm[0]] || 0, A[arm[1]] || 0], b0 = BEIN[e.beine] || 0;
    let jetzt = "", t0 = 0;
    const rede = (t) => (e.sp || []).some(([von, bis]) => t >= von && t < bis);
    const glieder = (z) => {
      const R = rigs[jetzt]; if (!R) return; const { g, F } = R, dreh = (n, w, extra = "") => g[n] && setze(g[n], "transform", `${extra}rotate(${r1(w)}deg)`), kk = F.kopf || 0, n = sin(t0 * TAU * 0.5 + e.nr) , sprich = rede(t0) ? sin(t0 * TAU * 3.1) : 0;
      const l = grenz(ruhe[0] + z.arml * 1.15, ...F.arml), re = grenz(-ruhe[1] + z.armr * 1.15, ...F.armr);
      dreh("arml", l); dreh("armr", re); if (F.ell) { dreh("handl", -F.ell * max(0, l) + z.arml * 0.4); dreh("handr", -F.ell * min(0, re) + z.armr * 0.4); }
      dreh("kopf", grenz(z.kopf + 2.6 * sprich, -kk, kk), `translate(${proz(grenz(z.kx, -0.03, 0.03) * 60)},${proz(grenz(z.ky, -0.03, 0.03) * 30 - abs(sprich) * 0.35)}) `);
      const bw = F.bein || 0; dreh("beinl", grenz(b0 + z.beinl + z.hubl * 26, -bw, max(bw, b0))); dreh("beinr", grenz(-b0 + z.beinr - z.hubr * 26, -max(bw, b0), bw));
      const ow = F.ohr || 0, fl = F.fluegel ? 5 * n + ruhe[0] * 0.3 : 0; dreh("ohrl", grenz(z.ohrl + fl, -ow, ow)); dreh("ohrr", grenz(z.ohrr - fl, -ow, ow)); dreh("schwanz", grenz(z.schwanz * 0.6, -(F.schwanz || 0), F.schwanz || 0));
    };
    return { o, i, g: {}, lebt: true, mitte: true, bb: e.q * 2, hh: seite, br: seite, fuss, glieder, mimik: (t) => {
      let n = e.c[0][1]; for (const [a, w] of e.c) if (a <= t) n = w;
      jetzt = modellVon(n); t0 = t; for (const m in rigs) setze(rigs[m].k, "display", m === jetzt ? "block" : "none");
      const R = rigs[jetzt], art = MIENE[n], blinzelt = (t + e.nr * 0.77) % 3.3 < 0.13, zeig = blinzelt ? "zu" : art;
      for (const a in R.lider) setze(R.lider[a], "display", a === zeig ? "block" : "none");
      R.tropfen.forEach((x, j) => { const an = art === "traene", p = (t * 0.7 + j * 0.45 + (n === "amumu-wein" ? 0 : 0.2)) % 1; setze(x, "display", an ? "block" : "none"); if (an) { setze(x, "transform", `translate(${r1(j ? p * 1.5 : p * 2)}%,${r1(p * p * 17)}%)`); setze(x, "opacity", String(r1(min(1, p * 6, (1 - p) * 4)))); } });
      for (const { x, t: a } of pops) { const d = t - a, da = d >= 0 && d < 1.9; setze(x, "display", da ? "block" : "none"); if (da) setze(x, "transform", `scale(${r3(d < 0.35 ? ART.b(d / 0.35) : d > 1.7 ? max(0, (1.9 - d) / 0.2) : 1)}) rotate(${r1(3 * sin(t * 6))}deg)`); }
    } };
  }
  // Requisiten und Sprechblasen: liegen da, wo sie gemalt wurden, und drehen sich um ihren Punkt p
  baue_svg(e) {
    const [x, y, b, h] = e.bb, [px, py] = e.p, dreh = `transform-origin:${proz(((px - x) / b) * 100)} ${proz(((py - y) / h) * 100)}`, o = el("m-t m-s", `width:${proz((b / B) * 100)};aspect-ratio:${b}/${h};${dreh}`), i = el("m-i", dreh);
    i.innerHTML = svg(e.bb, e.s, "display:block;width:100%;height:100%"); o.append(i);
    e.x ??= px; e.y ??= py;
    return { o, i, g: {}, lebt: false, dx: x - px, dy: y - py, bb: min(b, 420) };
  }
  // Schnee, Regen, Konfetti, Herzen, Funken, Blasen, Zzz: Jedes Teilchen kehrt am Ende der Schleife an seinen Anfang zurück
  baue_teilchen(e) {
    const o = document.createElement("canvas"); o.className = "m-t m-n"; o.width = 700; o.height = 850;
    const zufall = (i, n) => { const x = sin(i * 127.1 + n * 311.7 + (e.saat || 1) * 74.7) * 43758.5453; return x - Math.floor(x); };
    const l = Array.from({ length: e.n || 24 }, (_, i) => ({ a: zufall(i, 1), b: zufall(i, 2), c: zufall(i, 3), d: zufall(i, 4), f: (e.farben || ["#fff"])[i % (e.farben || [1]).length] })), c = o.getContext("2d");
    c.lineCap = c.lineJoin = "round";
    return { o, teilchen: (t) => (e.art === "knall" ? knall(c, e, l, t) : teilchen(c, e, l, t, this.d.d)) };
  }

  groesse() { this.u = this.ort.clientWidth / B; }
  zeige(t) {
    const u = this.u || (this.groesse(), this.u); if (!u) return;
    const k = lies(this.kam, t); let bx = 0, by = 0, nah = k.s;
    for (const [von, bis, st = 1] of this.d.beben || []) if (t >= von && t < bis) { const w = st * min(1, (t - von) / 0.08, (bis - t) / 0.25); bx += 13 * w * sin(t * 91); by += 13 * w * sin(t * 77 + 1); nah *= 1 + 0.024 * w; } // etwas näher, damit kein Rand blitzt
    // kino: Die Kamera fährt wirklich, x und y ist die Mitte des Bildes. Sonst geht sie nur näher heran.
    const wx = this.d.kino ? B / 2 - k.x * nah : k.x * (1 - nah), wy = this.d.kino ? H / 2 - k.y * nah : k.y * (1 - nah);
    setze(this.welt, "transform", `translate(${r1((wx + bx) * u)}px,${r1((wy + by) * u)}px) scale(${r3(nah)})`);
    this.gruende.forEach((g, i) => { const da = t >= g.t && !(t >= this.gruende[i + 1]?.t); setze(g.o, "display", da ? "block" : "none"); if (this.d.kino) setze(g.o, "transform", `translate(${r1((k.x - B / 2) * u)}px,${r1((k.y - H / 2) * u)}px)`); });
    if (this.iris) this.blende(t, u);
    for (const d of this.dazu) if (d.von !== undefined) setze(d.x, "display", t >= d.von && t < d.bis ? "block" : "none");
    for (const T of this.teile) {
      const e = T.e; let da = 1;
      if (e.von !== undefined) { if (t < e.von || t >= e.bis) { setze(T.o, "display", "none"); if (T.sch) setze(T.sch, "display", "none"); continue; } if (e.auf !== 0) da = min(1, (e.bis - t) / 0.12); }
      setze(T.o, "display", "block"); if (T.sch) setze(T.sch, "display", "block");
      if (T.teilchen) { T.teilchen(t); if (e.f) { const p = lies(T.f, t); setze(T.o, "transform", `translate(${r1(p.x * u)}px,${r1(p.y * u)}px)`); } if (e.von !== undefined && e.art !== "knall") setze(T.o, "opacity", String(r1(min(1, (t - e.von) / 0.4, (e.bis - t) / 0.4)))); continue; }
      const p = lies(T.f, t), z = haltung(e, t, this.d.d, T.lebt, T.lebt && !e.starr ? T.f : null); let s = p.s;
      if (e.von !== undefined && e.auf !== 0) s *= ART.b(min(1, (t - e.von) / 0.24)) * (0.6 + 0.4 * da);
      if (T.schrift) s = max(s, 0.25); // Schrift nie winzig messen lassen
      if (T.mimik) { const b = T.blick?.(t); T.mimik(t, b); if (b) { z.kx += b[0] * 0.012; z.ky += b[1] * 0.009; z.kopf += b[0] * 1.6; } }
      if (T.glieder) T.glieder(z);
      if (e.tief) { const n = String(Math.round(p.boden ?? p.y)); setze(T.o, "zIndex", n); if (T.sch) setze(T.sch, "zIndex", n); } // wer weiter vorn steht, verdeckt die anderen
      const fern = e.px === undefined ? 0 : (1 - e.px) * (k.x - B / 2); // Weiter hinten zieht langsamer vorbei
      const x = p.x + fern + z.x * T.bb, y = p.y + z.y * T.bb, ox = T.dx ?? -(T.br || T.bb) / 2, oy = T.dy ?? (T.mitte ? -T.hh / 2 : -T.hh);
      setze(T.o, "transform", `translate(${r1((x + ox) * u)}px,${r1((y + oy) * u)}px) rotate(${r1(p.r)}deg) scale(${r3(p.w * s)},${r3(s)})`);
      setze(T.o, "opacity", String(r1(max(0, p.o * da))));
      if (T.posen) T.posen.forEach((q, i) => setze(q.h, "display", t >= q.ab && !(t >= T.posen[i + 1]?.ab) ? "block" : "none"));
      if (T.i) setze(T.i, "transform", `rotate(${r1(z.r)}deg)${T.neigt ? ` skewX(${r1(grenz(z.kopf * -0.32, -5, 5))}deg)` : ""} scale(${r3(z.sx)},${r3(z.sy)})`);
      for (const n in T.g) if (n !== "rumpf") { const [a, b] = ENG[e.w]?.[n] || WEIT[n], w = r1(grenz(z[n] || 0, a, b)); setze(T.g[n], "transform", n === "kopf" ? `translate(${proz(z.kx * 100)},${proz(z.ky * 100)}) rotate(${w}deg)` : `rotate(${w}deg)`); }
      if (T.sch) { const fuss = T.fuss ? T.fuss * p.s : 0, unten = (e.bo ?? p.boden ?? p.y) + (e.bo === undefined ? fuss : 0), hoehe = max(0, unten - (y + fuss)), g = p.s / (1 + hoehe / 420); setze(T.sch, "transform", `translate(${r1(x * u)}px,${r1((unten - 4) * u)}px) translate(-50%,-50%) scale(${r3(g)})`); setze(T.sch, "opacity", String(r1((max(0, p.o) * da) / (1 + hoehe / 260)))); }
    }
  }
  // Schwarze Kreisblende zwischen zwei Szenen
  blende(t, u) {
    let auf = 1, m = [B / 2, H / 2]; for (const [b, x, y] of this.d.bl) { const d = abs(t - b), rund = min(d, this.d.d - d); if (rund < 0.42) { auf = min(auf, max(0, rund - 0.04) / 0.38); m = [x ?? m[0], y ?? m[1]]; } }
    setze(this.iris, "display", auf < 1 ? "block" : "none"); if (auf >= 1) return;
    const q = Math.round(1250 * auf * auf * u); setze(this.iris, "background", `radial-gradient(circle at ${r1(m[0] * u)}px ${r1(m[1] * u)}px,transparent ${q}px,#1d1322 ${q + 1.5}px)`);
  }
}

function teilchen(c, e, l, t, dauer) {
  const [x0, y0, b, h] = e.r || [0, 0, B, H], g = e.g || 14;
  c.setTransform(0.5, 0, 0, 0.5, 0, 0); c.clearRect(0, 0, B, H);
  for (const q of l) {
    const n = max(1, Math.round((e.v || 0.2) * dauer * (0.75 + 0.5 * q.c))), p = (q.b + (t / dauer) * n) % 1, w = sin(p * TAU * 2 + q.a * 9), gr = g * (0.6 + 0.8 * q.d);
    let x = x0 + q.a * b, y = y0 + p * h, o = 1;
    c.save();
    if (e.art === "schnee") { x += w * 26; c.fillStyle = "#fff"; o = 0.9; kreis(c, x, y, gr); }
    else if (e.art === "regen") { x += (p - 0.5) * -60; c.strokeStyle = e.farben?.[0] || "#9fd6f5"; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + gr * 3.4); c.stroke(); }
    else if (e.art === "wind") { x = x0 + ((q.a + p) % 1) * (b + 500) - 250; y = y0 + q.d * h; if (e.rueck) x = 2 * x0 + b - x; o = 0.75 * sin(((q.a + p) % 1) * Math.PI); c.strokeStyle = q.f; c.lineWidth = 9; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (e.rueck ? 1 : -1) * gr * 11, y); c.stroke(); }
    else if (e.art === "blatt") { x += w * 60; c.translate(x, y); c.rotate(p * 9 + q.d * 6); c.scale(1, 0.4 + 0.6 * abs(sin(p * 15 + q.a * 5))); c.fillStyle = q.f; c.beginPath(); c.ellipse(0, 0, gr * 1.5, gr * 0.8, 0, 0, TAU); }
    else if (e.art === "konfetti") { x += w * 34; c.translate(x, y); c.rotate(p * 14 + q.d * 6); c.scale(1, 0.35 + 0.65 * abs(sin(p * 22 + q.a * 5))); c.fillStyle = q.f; c.fillRect(-gr, -gr * 0.55, gr * 2, gr * 1.1); }
    else if (e.art === "funken") { const k = max(0, sin(p * Math.PI)) ** 2; y = y0 + q.d * h; c.translate(x, y); c.rotate(q.c); c.scale(k, k); c.fillStyle = q.f; stern(c, gr * 2); }
    else if (e.art === "sterne") { y = y0 + q.d * h; o = 0.35 + 0.65 * abs(sin(p * Math.PI)); c.fillStyle = q.f; kreis(c, x, y, gr * 0.5); }
    else { // steigt auf: Herzen, Blasen, Noten, Zzz, Dampf
      y = y0 + h - p * h; x += w * (e.weit ?? 30); o = min(1, p * 7, (1 - p) * 4); const k = 0.5 + 0.6 * min(1, p * 2); c.translate(x, y); c.scale(k, k);
      if (e.art === "herzen") { c.rotate(w * 0.25); c.fillStyle = q.f; c.strokeStyle = "#1d1322"; c.lineWidth = 6; herz(c, gr * 1.5); }
      else if (e.art === "blasen") { c.fillStyle = "#ffffff55"; c.strokeStyle = "#fff"; c.lineWidth = 6; kreis(c, 0, 0, gr * 1.4); c.stroke(); }
      else if (e.art === "dampf") { o *= 0.55; c.fillStyle = e.farben?.[0] || "#fff"; kreis(c, 0, 0, gr * 2.4); }
      else { c.font = `800 ${gr * 4}px Gabarito,sans-serif`; c.textAlign = "center"; c.lineWidth = 12; c.strokeStyle = "#1d1322"; c.fillStyle = q.f; c.rotate(w * 0.2); const z = e.art === "noten" ? "♪♫"[q.d > 0.5 ? 1 : 0] : e.z || "Z"; c.globalAlpha = o; c.strokeText(z, 0, 0); c.fillText(z, 0, 0); c.restore(); continue; }
    }
    c.globalAlpha = o; if (e.art === "herzen") { c.fill(); c.stroke(); } else if (e.art !== "regen" && e.art !== "wind") c.fill();
    c.restore();
  }
}
// Ein einziger Ausbruch: Staub, Krümel, Sterne oder Tropfen fliegen vom Punkt x/y weg und fallen
function knall(c, e, l, t) {
  const d = t - e.von, dauer = e.bis - e.von, p = d / dauer, g = e.g || 16;
  c.setTransform(0.5, 0, 0, 0.5, 0, 0); c.clearRect(0, 0, B, H);
  for (const q of l) {
    const w = (e.w0 ?? -Math.PI) + q.a * (e.wb ?? Math.PI), v = (e.v || 700) * (0.35 + 0.65 * q.b), x = e.px0 + cos(w) * v * d * (1 - 0.3 * p), y = e.py0 + sin(w) * v * d + (e.fall ?? 900) * d * d, gr = g * (0.5 + q.c) * (e.form === "staub" ? 1 + 2.4 * p : 1);
    c.save(); c.globalAlpha = max(0, min(1, (1 - p) * 2.2)) * (e.form === "staub" ? 0.75 : 1); c.fillStyle = q.f; c.strokeStyle = "#1d1322"; c.lineWidth = 5; c.translate(x, y); c.rotate(q.d * 6 + d * 7);
    if (e.form === "stern") { stern(c, gr * 1.7); c.fill(); c.stroke(); } else if (e.form === "herz") { c.rotate(-q.d * 6 - d * 7); herz(c, gr * 1.3); c.fill(); c.stroke(); } else if (e.form === "fetzen") { c.fillRect(-gr, -gr * 0.6, gr * 2, gr * 1.2); } else { kreis(c, 0, 0, gr); c.fill(); if (e.form !== "staub") c.stroke(); }
    c.restore();
  }
}
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, max(0.1, r), 0, TAU); };
const herz = (c, s) => { c.beginPath(); c.moveTo(0, s * 0.9); c.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.8, -s * 1.2, 0, -s * 0.4); c.bezierCurveTo(s * 0.8, -s * 1.2, s * 1.5, -s * 0.2, 0, s * 0.9); c.closePath(); };
const stern = (c, s) => { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.28 : s, a = (i * Math.PI) / 4; c.lineTo(cos(a) * r, sin(a) * r); } c.closePath(); };

// <mythos-film film="…"> spielt den Film, solange er zu sehen ist. Darunter liegt das Standbild, bis alles geladen ist.
// Wer Bewegung im Gerät abgestellt hat, sieht auf der Karte das Standbild und den Film erst im großen Bild.
const FILME = new Map(), Basis = globalThis.HTMLElement || class {};
let klang = null; // Laufen mehrere Filme, hört man nur einen: den großen oder den zuletzt geöffneten
export class FilmElement extends Basis {
  // Woher der Film und seine Bilder kommen
  hole() {
    const name = this.getAttribute("film");
    if (!FILME.has(name)) FILME.set(name, holeInhalt(name).catch((f) => { FILME.delete(name); throw f; }));
    return FILME.get(name);
  }
  adresse(name) { return bildAdresse(name); }
  async connectedCallback() {
    if (this.buehne) return this.los();
    const ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches && !this.hasAttribute("gross");
    if (ruhig && !this.standbild) return;
    try {
      const d = await this.hole(); if (!this.isConnected) return;
      this.buehne = el("m-buehne"); this.append(this.buehne);
      this.film = new Film(this.buehne, structuredClone(d), (n) => this.adresse(n)); await this.film.fertig;
    } catch { this.buehne?.remove(); this.buehne = null; return; } // dann bleibt das Standbild
    this.seh = new ResizeObserver(() => { this.film.groesse(); this.film.zeige(this.t || 0); });
    this.sicht = new IntersectionObserver((l) => { this.weg = !l.at(-1).isIntersecting; if (this.weg) this.ton?.still(); });
    this.t = ruhig ? d0(this.film) : 0; if (ruhig) this.seh.observe(this.buehne); else this.los();
    this.film.zeige(this.t); this.classList.add("laeuft"); if (this.hasAttribute("gross") || this.mitTon) this.insertAdjacentHTML("beforeend", tonknopf("film")); this.buehne.animate([{ opacity: 0 }, { opacity: 1 }], 200);
  }
  los() {
    if (this.lauf || !this.isConnected) return;
    this.seh.observe(this.buehne); this.sicht.observe(this.buehne); let vor = 0;
    const schritt = (jetzt) => { if (vor && !this.weg) { const alt = this.t; this.t = (this.t + min(0.1, (jetzt - vor) / 1000)) % this.film.d.d; this.film.zeige(this.t); this.toent(alt); } vor = jetzt; this.lauf = requestAnimationFrame(schritt); };
    this.lauf = requestAnimationFrame(schritt); // im Hintergrund hält der Browser das von selbst an
  }
  toent(alt) {
    if (klang !== this) { if (klang?.lauf && !klang.weg && (klang.hasAttribute("gross") || !this.hasAttribute("gross"))) return; klang?.ton?.still(); klang = this; }
    try { (this.ton ||= new FilmTon(this.film.d)).takt(alt, this.t); } catch { this.toent = () => {}; } // Lieber stumm als ein stehendes Bild
  }
  disconnectedCallback() { cancelAnimationFrame(this.lauf); this.lauf = 0; this.ton?.still(); if (klang === this) klang = null; this.seh?.disconnect(); this.sicht?.disconnect(); }
}
const d0 = (f) => f.d.p || 0;
if (globalThis.customElements) customElements.define("mythos-film", FilmElement);
