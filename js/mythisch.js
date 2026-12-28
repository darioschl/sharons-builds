// Mythische Karten: kleine Trickfilme, die von vorn beginnen, solange die Karte offen ist. Ein Film ist reine Beschreibung
// (wer steht wo, wer macht wann was) und liegt wie die Bilder verschlüsselt bei den Karten. Hier steht nur, wie er abläuft.
// Raster: 1400 breit, 1700 hoch, Zeiten in Sekunden. Alles hängt allein an der Zeit, deshalb schließt die Schleife ohne Ruck.
import { GELENKE } from "./gelenke.js";
import { gesicht } from "./puppen.js";
import { bildAdresse, holeInhalt } from "./schloss.js";

const B = 1400, H = 1700, TAU = Math.PI * 2, sin = Math.sin, abs = Math.abs;
const TEILE = "bilder/puppen/teile/", CHAMPS = "bilder/champs/";
// Wie eine Bewegung ankommt
const ART = {
  s: (x) => x * x * (3 - 2 * x), l: (x) => x, o: (x) => 1 - (1 - x) ** 3, i: (x) => x * x * x, "-": () => 0,
  b: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,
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
  if (b.h) aus.y -= b.h * 4 * p * (1 - p); // Sprungbogen
  return aus;
}

// Gesten: Was der Körper macht, während er irgendwo steht. t läuft ab Beginn der Geste, k ist die Stärke, z sammelt alles ein.
// x und y sind Anteile der eigenen Breite. Arme: hoch heißt links plus, rechts minus.
const hoch = (z, l, r = l) => { z.arml += l; z.armr -= r; };
const beine = (z, a) => { z.bein += a; z.beinl += a; z.beinr -= a; z.beinvl += a; z.beinhr += a; z.beinvr -= a; z.beinhl -= a; };
const huepfer = (z, t, f, h, k) => { const q = (t * f) % 1, b = 4 * q * (1 - q), d = (1 - b) ** 4 * 0.1 * k; z.y -= h * b * k; z.sy -= d; z.sx += d * 0.8; };
export const GESTEN = {
  lauf(z, t, k) { const a = sin(t * TAU * 1.5); z.y -= 0.035 * abs(a) * k; z.r += 3 * a * k; beine(z, 15 * a * k); z.arml += 9 * a * k; z.armr += 9 * a * k; z.kopf -= 2.5 * a * k; },
  renn(z, t, k) { const a = sin(t * TAU * 2.6); z.y -= 0.06 * abs(a) * k; z.r += 4 * a * k; beine(z, 24 * a * k); hoch(z, 14 * k + 12 * a * k, 14 * k - 12 * a * k); z.kopf -= 4 * a * k; z.schwanz += 22 * sin(t * TAU * 5) * k; },
  huepf(z, t, k) { huepfer(z, t, 1.7, 0.17, k); hoch(z, 12 * k); },
  wink(z, t, k) { const a = sin(t * TAU * 2.2); z.arml += (20 + 16 * a) * k; z.kopf += 4 * sin(t * TAU * 1.1) * k; z.r += 1.5 * a * k; },
  winkr(z, t, k) { const a = sin(t * TAU * 2.2); z.armr -= (20 + 16 * a) * k; z.kopf += 4 * sin(t * TAU * 1.1) * k; z.r += 1.5 * a * k; },
  jubel(z, t, k) { huepfer(z, t, 2.4, 0.1, k); hoch(z, (24 + 12 * sin(t * TAU * 2.4)) * k); z.kopf += 5 * sin(t * TAU * 1.2) * k; z.ohrl += 8 * sin(t * TAU * 2.4) * k; z.ohrr -= 8 * sin(t * TAU * 2.4) * k; },
  tanz(z, t, k) { const a = sin(t * TAU * 1.1), b = sin(t * TAU * 2.2); z.r += 7 * a * k; z.x += 0.04 * a * k; z.y -= 0.03 * abs(a) * k; z.arml += (12 + 18 * a) * k; z.armr += (-12 + 18 * a) * k; z.kopf -= 7 * a * k; z.bein += 9 * b * k; z.beinl += 8 * b * k; z.beinr -= 8 * b * k; z.beinvl += 9 * b * k; z.beinhr -= 9 * b * k; z.ohrl += 7 * b * k; z.ohrr += 7 * b * k; z.schwanz += 16 * b * k; },
  nick(z, t, k) { const a = sin(t * TAU * 1.6); z.kopf += 7 * a * k; z.sy -= 0.012 * a * k; },
  nein(z, t, k) { z.kopf += 9 * sin(t * TAU * 2.1) * k; z.r += 1.5 * sin(t * TAU * 2.1) * k; },
  guck(z, t, k) { const a = sin(t * TAU * 0.45); z.kopf += 10 * a * k; z.r += 2 * a * k; },
  zitter(z, t, k) { z.x += 0.011 * sin(t * TAU * 13) * k; z.r += 1.3 * sin(t * TAU * 11) * k; z.arml += 5 * sin(t * TAU * 12) * k; z.armr += 5 * sin(t * TAU * 12.7) * k; },
  schrei(z, t, k) { const a = abs(sin(t * TAU * 2.2)); z.sx += 0.05 * a * k; z.sy += 0.07 * a * k; z.x += 0.008 * sin(t * TAU * 14) * k; z.kopf += 3 * sin(t * TAU * 9) * k; hoch(z, 12 * a * k); },
  lach(z, t, k) { const a = abs(sin(t * TAU * 1.9)); z.y -= 0.022 * a * k; z.sy -= 0.02 * a * k; z.kopf += 4 * sin(t * TAU * 3.8) * k; hoch(z, 5 * a * k); },
  schlaf(z, t, k) { const a = sin(t * TAU * 0.4); z.sy += 0.035 * a * k; z.sx -= 0.012 * a * k; z.kopf += (6 + 2.5 * a) * k; },
  schnauf(z, t, k) { const a = sin(t * TAU * 1.3); z.sy += 0.045 * a * k; z.sx -= 0.015 * a * k; z.kopf += 3 * a * k; },
  schweb(z, t, k) { z.y += 0.05 * sin(t * TAU * 0.5) * k; z.r += 3 * sin(t * TAU * 0.4) * k; beine(z, 6 * sin(t * TAU * 0.5) * k); },
  wackel(z, t, k) { z.r += 5 * sin(t * TAU * 1.4) * k; },
  traurig(z, t, k) { z.kopf += 11 * k; z.sy -= 0.03 * k; z.r += 1.4 * sin(t * TAU * 0.5) * k; },
  umarm(z, t, k) { z.arml -= 16 * k; z.armr += 16 * k; z.r += 3 * sin(t * TAU * 0.6) * k; z.kopf += 5 * k; },
  iss(z, t, k) { z.kopf += 5 * sin(t * TAU * 3.4) * k; z.sy -= 0.015 * abs(sin(t * TAU * 3.4)) * k; },
  wedel(z, t, k) { z.schwanz += 30 * sin(t * TAU * 4) * k; z.r += 1.2 * sin(t * TAU * 4) * k; },
  hochl(z, t, k) { z.arml += 30 * k + 2 * sin(t * TAU * 0.8); }, hochr(z, t, k) { z.armr -= 30 * k + 2 * sin(t * TAU * 0.8); },
  platt(z, t, k) { z.sy -= 0.45 * k; z.sx += 0.3 * k; },
  puls(z, t, k) { const a = 0.5 + 0.5 * sin(t * TAU * 1.2); z.sx += 0.07 * a * k; z.sy += 0.07 * a * k; }
};
const NULL = { x: 0, y: 0, r: 0, sx: 1, sy: 1, kopf: 0, arml: 0, armr: 0, bein: 0, beinl: 0, beinr: 0, beinvl: 0, beinhr: 0, beinvr: 0, beinhl: 0, ohrl: 0, ohrr: 0, schwanz: 0 };
// Alles zusammen: das Atmen, das nie aufhört, und die Gesten, die gerade dran sind
export function haltung(e, t, dauer, lebt) {
  const z = { ...NULL };
  if (lebt) {
    const rund = (f) => Math.max(1, Math.round(f * dauer)) / dauer, u = (e.nr || 0) * 1.7, a = sin(t * TAU * rund(0.55) + u), b = sin(t * TAU * rund(0.3) + u * 2);
    z.sy += 0.012 * a; z.sx -= 0.005 * a; z.kopf += 1.7 * b; z.arml += 2.2 * a; z.armr += 2.2 * a; z.ohrl += 3 * b; z.ohrr -= 3 * b; z.schwanz += 9 * sin(t * TAU * rund(1.3)); z.beinl += b; z.beinr -= b;
  }
  for (const [von, bis, art, k = 1] of e.a || []) {
    if (t < von || t > bis) continue;
    if (art === "dreh") { const n = Math.max(1, Math.round((bis - von) * abs(k))) * Math.sign(k); z.r += (360 * n * (t - von)) / (bis - von); continue; }
    GESTEN[art]?.(z, t - von, k * Math.min(1, (t - von) / 0.16, (bis - t) / 0.16));
  }
  return z;
}

const el = (klasse, stil = "") => { const e = document.createElement("div"); e.className = klasse; if (stil) e.style.cssText = stil; return e; };
const proz = (n) => `${Math.round(n * 1000) / 1000}%`;
const kasten = ([x, y, b, h], bb, hh) => `left:${proz((x / bb) * 100)};top:${proz((y / hh) * 100)};width:${proz((b / bb) * 100)};height:${proz((h / hh) * 100)};`;
const svg = (feld, inhalt, stil = "", dick = 7) => `<svg viewBox="${feld.join(" ")}" style="${stil}" stroke="#1d1322" stroke-width="${dick}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${inhalt}</svg>`;
const setze = (e, n, w) => { if (e["_" + n] !== w) { e["_" + n] = w; e.style[n] = w; } };
let nr = 0;
const r1 = (n) => Math.round(n * 100) / 100;

export class Film {
  // adresse(name) liefert die Adresse eines verschlüsselten Bildes
  constructor(ort, daten, adresse) {
    this.d = daten; this.ort = ort; this.adresse = adresse; this.warten = [];
    this.welt = el("m-welt"); this.teile = [];
    const g = el("m-grund"); this.welt.append(g); this.bild(daten.g, (u) => { g.style.backgroundImage = `url("${u}")`; });
    daten.e.forEach((e, i) => { e.nr = i; const t = this[`baue_${e.k}`](e); if (!t) return; t.e = e; t.f = spur(e.f, { x: e.x ?? 0, y: e.y ?? 0, s: e.s0 ?? 1, r: e.r ?? 0, w: e.fl ?? 1 }); if (e.zi) t.o.style.zIndex = e.zi; this.welt.append(t.o); this.teile.push(t); });
    this.kam = spur((daten.kam || []).map(([t, x, y, s, a]) => [t, { x, y, s }, a]), { x: B / 2, y: H / 2 });
    for (const t of this.welt.querySelectorAll("text")) Object.assign(t.style, { fontFamily: "Gabarito,sans-serif", fontSize: `${t.getAttribute("font-size")}px`, fontWeight: t.getAttribute("font-weight"), fill: t.getAttribute("fill"), letterSpacing: "normal" }); // Schriftregeln der Seite gelten hier nicht
    ort.replaceChildren(this.welt);
    this.fertig = Promise.all(this.warten);
  }
  bild(name, setz) { this.warten.push(Promise.resolve(this.adresse(name)).then((u) => { setz(u); const i = new Image(); i.src = u; return i.decode().catch(() => {}); })); }
  foto(src, stil, klasse = "") { const i = new Image(); i.alt = ""; i.className = klasse; i.style.cssText = stil; i.src = src; this.warten.push(i.decode().catch(() => {})); return i; }

  // Ein Kuscheltier aus beweglichen Teilen, die Gesichter liegen am Kopf
  baue_tier(e) {
    const G = GELENKE[e.w], o = el(e.mi ? "m-t m-c" : "m-t", `width:${proz((e.b / B) * 100)};aspect-ratio:1000/${G.h}`), i = el("m-i"), g = {}, innen = {};
    for (const t of G.t) {
      const h = el("m-g", t.p ? `transform-origin:${proz(t.p[0] / 10)} ${proz((t.p[1] / G.h) * 100)}` : ""), b = this.foto(`${TEILE}${e.w}-${t.n}.webp`, kasten(t.l, 1000, G.h));
      h.append(b); g[t.n] = h; innen[t.n] = h;
      if (t.an) g[t.an].prepend(h); else i.append(h);
    }
    const kopf = innen.kopf || innen.rumpf, gesichter = new Map(), voll = [0, 0, 1000, G.h];
    const hol = (a, m, b = [0, 0]) => {
      const s = `${a}|${m}|${b}`;
      if (!gesichter.has(s)) { const x = document.createElement("div"); x.className = "m-g"; const f = `mw${++nr}`; x.innerHTML = svg(voll, `<filter id="${f}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>${gesicht(e.w, a.includes("+") ? a.split("+") : a, m, b).replaceAll("#pw", `#${f}`)}`, "", 9); x.style.display = "none"; kopf.append(x); gesichter.set(s, x); }
      return s;
    };
    const ge = (e.ge || [[0, "", ""]]).map(([t, a, m, b]) => ({ t, a, m, b, id: hol(a, m, b) }));
    const sp = (e.sp || []).map(([von, bis, m1 = "o", m2 = "lach"]) => ({ von, bis, m: [m1, m2] }));
    for (const s of sp) for (const x of ge) for (const m of s.m) hol(x.a, m, x.b);
    for (const d of e.dazu || []) { const x = el("m-g"); x.innerHTML = svg(voll, d.s, "", d.dick || 9); (innen[d.an || "kopf"] || kopf).append(x); (this.dazu ||= []).push({ x, von: d.von, bis: d.bis }); }
    o.append(i);
    return { o, i, g, lebt: true, mitte: e.mi, bb: e.b, hh: (e.b * G.h) / 1000, mimik: (t) => {
      let n = ge[0]; for (const x of ge) if (x.t <= t) n = x;
      let id = n.id; const s = sp.find((x) => t >= x.von && t < x.bis); if (s) id = `${n.a}|${s.m[Math.floor((t - s.von) * 7) % 2]}|${n.b || [0, 0]}`;
      const zu = (t + e.nr * 0.9) % 3.1 < 0.13;
      for (const [k, x] of gesichter) { setze(x, "display", k === id ? "block" : "none"); if (k === id) for (const a of (x._a ||= x.querySelectorAll(".auge"))) setze(a, "transform", zu ? "scaleY(.1)" : "none"); }
    } };
  }
  // Menschen und Kater: ein ausgeschnittenes Bild als Ganzes
  baue_bild(e) {
    const o = el("m-t", `width:${proz((e.b / B) * 100)};aspect-ratio:${e.v[0]}/${e.v[1]}`), i = el("m-i");
    const f = el("m-g"), hh = (e.b * e.v[1]) / e.v[0], [l, ob, br] = e.rund || [0, 0, 100]; // rund: Ausschnitt im Kreis, etwa hinter einem Fenster
    this.bild(e.n, (u) => f.append(this.foto(u, `left:${l}%;top:${ob}%;width:${br}%;height:${e.rund ? "auto" : "100%"}`)));
    if (e.rund) f.style.cssText = "border-radius:50%;overflow:hidden;background:#ffe9f2";
    i.append(f); o.append(i);
    for (const d of e.dazu || []) { const x = el("m-g"); x.innerHTML = svg([0, 0, 1000, (1000 * e.v[1]) / e.v[0]], d.s, "", d.dick || 9); i.append(x); (this.dazu ||= []).push({ x, von: d.von, bis: d.bis }); }
    return { o, i, g: {}, lebt: true, bb: e.b, hh };
  }
  // Ein Champion: Riots Originalbild, nur Rahmen, Arme und Beine sind gemalt. Raster: 100 ist die halbe Bildgröße, 0/0 die Mitte.
  baue_champ(e) {
    const o = el("m-t m-c", `width:${proz((e.q * 5) / B * 100)};aspect-ratio:1`), i = el("m-i"), g = {}, feld = [-250, -250, 500, 500], dick = 700 / e.q;
    for (const [n, [s, px, py]] of Object.entries(e.glied || {})) { const h = el("m-g", `transform-origin:${proz(50 + px / 5)} ${proz(50 + py / 5)}`); h.innerHTML = svg(feld, s, "", dick); g[n] = h; i.append(h); }
    if (e.ring) { const x = el("m-g"); x.innerHTML = svg(feld, e.ring, "", dick); i.append(x); }
    const fotos = e.c.map(([t, n]) => { const b = this.foto(`${CHAMPS}${n}.webp`, "left:30%;top:30%;width:40%;height:40%", e.form); i.append(b); return { t, b }; });
    for (const d of e.dazu || []) { const x = el("m-g"); x.innerHTML = svg(feld, d.s, "", dick); i.append(x); (this.dazu ||= []).push({ x, von: d.von, bis: d.bis }); }
    o.append(i);
    return { o, i, g, lebt: true, mitte: true, bb: e.q * 2, hh: e.q * 5, br: e.q * 5, mimik: (t) => { let n = fotos[0]; for (const f of fotos) if (f.t <= t) n = f; for (const f of fotos) setze(f.b, "display", f === n ? "block" : "none"); } };
  }
  // Requisiten und Sprechblasen: liegen da, wo sie gemalt wurden, und drehen sich um ihren Punkt p
  baue_svg(e) {
    const [x, y, b, h] = e.bb, [px, py] = e.p, o = el("m-t m-s", `width:${proz((b / B) * 100)};aspect-ratio:${b}/${h};transform-origin:${proz(((px - x) / b) * 100)} ${proz(((py - y) / h) * 100)}`), i = el("m-i", `transform-origin:${proz(((px - x) / b) * 100)} ${proz(((py - y) / h) * 100)}`);
    i.innerHTML = svg(e.bb, e.s, "display:block;width:100%;height:100%"); o.append(i);
    e.x ??= px; e.y ??= py;
    return { o, i, g: {}, lebt: false, dx: x - px, dy: y - py, bb: Math.min(b, 420) };
  }
  // Schnee, Regen, Konfetti, Herzen, Funken, Blasen, Zzz: Jedes Teilchen kehrt am Ende der Schleife an seinen Anfang zurück
  baue_teilchen(e) {
    const o = document.createElement("canvas"); o.className = "m-t m-n"; o.width = 700; o.height = 850;
    const zufall = (i, n) => { const x = sin(i * 127.1 + n * 311.7 + (e.saat || 1) * 74.7) * 43758.5453; return x - Math.floor(x); };
    const l = Array.from({ length: e.n || 24 }, (_, i) => ({ a: zufall(i, 1), b: zufall(i, 2), c: zufall(i, 3), d: zufall(i, 4), f: (e.farben || ["#fff"])[i % (e.farben || [1]).length] })), c = o.getContext("2d");
    c.lineCap = c.lineJoin = "round";
    return { o, teilchen: (t) => teilchen(c, e, l, t, this.d.d) };
  }

  groesse() { this.u = this.ort.clientWidth / B; }
  zeige(t) {
    const u = this.u || (this.groesse(), this.u); if (!u) return;
    const k = lies(this.kam, t); let bx = 0, by = 0, nah = k.s;
    for (const [von, bis, st = 1] of this.d.beben || []) if (t >= von && t < bis) { const w = st * Math.min(1, (t - von) / 0.08, (bis - t) / 0.25); bx += 13 * w * sin(t * 91); by += 13 * w * sin(t * 77 + 1); nah *= 1 + 0.024 * w; } // etwas näher, damit kein Rand blitzt
    setze(this.welt, "transform", `translate(${r1((k.x * (1 - nah) + bx) * u)}px,${r1((k.y * (1 - nah) + by) * u)}px) scale(${r1(nah * 1000) / 1000})`);
    for (const d of this.dazu || []) if (d.von !== undefined) setze(d.x, "display", t >= d.von && t < d.bis ? "block" : "none");
    for (const T of this.teile) {
      const e = T.e; let da = 1;
      if (e.von !== undefined) { if (t < e.von || t >= e.bis) { setze(T.o, "display", "none"); continue; } if (e.auf !== 0) da = Math.min(1, (e.bis - t) / 0.12); }
      setze(T.o, "display", "block");
      if (T.teilchen) { T.teilchen(t); if (e.f) { const p = lies(T.f, t); setze(T.o, "transform", `translate(${r1(p.x * u)}px,${r1(p.y * u)}px)`); } if (e.von !== undefined) setze(T.o, "opacity", String(r1(Math.min(1, (t - e.von) / 0.4, (e.bis - t) / 0.4)))); continue; }
      const p = lies(T.f, t), z = haltung(e, t, this.d.d, T.lebt); let s = p.s;
      if (e.von !== undefined && e.auf !== 0) s *= ART.b(Math.min(1, (t - e.von) / 0.24)) * (0.6 + 0.4 * da);
      if (T.mimik) T.mimik(t);
      if (e.tief) setze(T.o, "zIndex", String(Math.round(p.y))); // wer weiter vorn steht, verdeckt die anderen
      const x = p.x + z.x * T.bb, y = p.y + z.y * T.bb, ox = T.dx ?? -(T.br || T.bb) / 2, oy = T.dy ?? (T.mitte ? -T.hh / 2 : -T.hh);
      setze(T.o, "transform", `translate(${r1((x + ox) * u)}px,${r1((y + oy) * u)}px) rotate(${r1(p.r)}deg) scale(${r1(p.w * s * 1000) / 1000},${r1(s * 1000) / 1000})`);
      setze(T.o, "opacity", String(r1(Math.max(0, p.o * da))));
      if (T.i) setze(T.i, "transform", `rotate(${r1(z.r)}deg) scale(${r1(z.sx * 1000) / 1000},${r1(z.sy * 1000) / 1000})`);
      for (const n in T.g) if (n !== "rumpf") setze(T.g[n], "transform", `rotate(${r1(z[n] || 0)}deg)`);
    }
  }
}

function teilchen(c, e, l, t, dauer) {
  const [x0, y0, b, h] = e.r || [0, 0, B, H], g = e.g || 14;
  c.setTransform(0.5, 0, 0, 0.5, 0, 0); c.clearRect(0, 0, B, H);
  for (const q of l) {
    const n = Math.max(1, Math.round((e.v || 0.2) * dauer * (0.75 + 0.5 * q.c))), p = (q.b + (t / dauer) * n) % 1, w = sin(p * TAU * 2 + q.a * 9), gr = g * (0.6 + 0.8 * q.d);
    let x = x0 + q.a * b, y = y0 + p * h, o = 1;
    c.save();
    if (e.art === "schnee") { x += w * 26; c.fillStyle = "#fff"; o = 0.9; kreis(c, x, y, gr); }
    else if (e.art === "regen") { x += (p - 0.5) * -60; c.strokeStyle = e.farben?.[0] || "#9fd6f5"; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + gr * 3.4); c.stroke(); }
    else if (e.art === "konfetti") { x += w * 34; c.translate(x, y); c.rotate(p * 14 + q.d * 6); c.scale(1, 0.35 + 0.65 * abs(sin(p * 22 + q.a * 5))); c.fillStyle = q.f; c.fillRect(-gr, -gr * 0.55, gr * 2, gr * 1.1); }
    else if (e.art === "funken") { const k = Math.max(0, sin(p * Math.PI)) ** 2; y = y0 + q.d * h; c.translate(x, y); c.rotate(q.c); c.scale(k, k); c.fillStyle = q.f; stern(c, gr * 2); }
    else if (e.art === "sterne") { y = y0 + q.d * h; o = 0.35 + 0.65 * abs(sin(p * Math.PI)); c.fillStyle = q.f; kreis(c, x, y, gr * 0.5); }
    else { // steigt auf: Herzen, Blasen, Noten, Zzz, Dampf
      y = y0 + h - p * h; x += w * (e.weit ?? 30); o = Math.min(1, p * 7, (1 - p) * 4); const k = 0.5 + 0.6 * Math.min(1, p * 2); c.translate(x, y); c.scale(k, k);
      if (e.art === "herzen") { c.rotate(w * 0.25); c.fillStyle = q.f; c.strokeStyle = "#1d1322"; c.lineWidth = 6; herz(c, gr * 1.5); }
      else if (e.art === "blasen") { c.fillStyle = "#ffffff55"; c.strokeStyle = "#fff"; c.lineWidth = 6; kreis(c, 0, 0, gr * 1.4); c.stroke(); }
      else if (e.art === "dampf") { o *= 0.55; c.fillStyle = e.farben?.[0] || "#fff"; kreis(c, 0, 0, gr * 2.4); }
      else { c.font = `800 ${gr * 4}px Gabarito,sans-serif`; c.textAlign = "center"; c.lineWidth = 12; c.strokeStyle = "#1d1322"; c.fillStyle = q.f; c.rotate(w * 0.2); const z = e.art === "noten" ? "♪♫"[q.d > 0.5 ? 1 : 0] : e.z || "Z"; c.globalAlpha = o; c.strokeText(z, 0, 0); c.fillText(z, 0, 0); c.restore(); continue; }
    }
    c.globalAlpha = o; if (e.art === "herzen") { c.fill(); c.stroke(); } else c.fill();
    c.restore();
  }
}
const kreis = (c, x, y, r) => { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); };
const herz = (c, s) => { c.beginPath(); c.moveTo(0, s * 0.9); c.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.8, -s * 1.2, 0, -s * 0.4); c.bezierCurveTo(s * 0.8, -s * 1.2, s * 1.5, -s * 0.2, 0, s * 0.9); c.closePath(); };
const stern = (c, s) => { c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.28 : s, a = (i * Math.PI) / 4; c.lineTo(Math.cos(a) * r, sin(a) * r); } c.closePath(); };

// <mythos-film film="…"> spielt den Film, solange er zu sehen ist. Darunter liegt das Standbild, bis alles geladen ist.
// Wer Bewegung im Gerät abgestellt hat, sieht auf der Karte das Standbild und den Film erst im großen Bild.
const FILME = new Map();
if (globalThis.customElements) {
  customElements.define("mythos-film", class extends HTMLElement {
    async connectedCallback() {
      if (this.buehne) return this.los();
      if (matchMedia("(prefers-reduced-motion:reduce)").matches && !this.hasAttribute("gross")) return;
      const name = this.getAttribute("film");
      if (!FILME.has(name)) FILME.set(name, holeInhalt(name).catch((f) => { FILME.delete(name); throw f; }));
      try {
        const d = await FILME.get(name); if (!this.isConnected) return;
        this.buehne = el("m-buehne"); this.append(this.buehne);
        this.film = new Film(this.buehne, structuredClone(d), bildAdresse); await this.film.fertig;
      } catch { this.buehne?.remove(); this.buehne = null; return; } // dann bleibt das Standbild
      this.seh = new ResizeObserver(() => { this.film.groesse(); this.film.zeige(this.t || 0); });
      this.t = 0; this.los();
      this.film.zeige(0); this.classList.add("laeuft"); this.buehne.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    }
    los() {
      if (this.lauf || !this.isConnected) return;
      this.seh.observe(this.buehne); let vor = 0;
      const schritt = (jetzt) => { if (vor) this.t = (this.t + Math.min(0.1, (jetzt - vor) / 1000)) % this.film.d.d; vor = jetzt; this.film.zeige(this.t); this.lauf = requestAnimationFrame(schritt); };
      this.lauf = requestAnimationFrame(schritt); // im Hintergrund hält der Browser das von selbst an
    }
    disconnectedCallback() { cancelAnimationFrame(this.lauf); this.lauf = 0; this.seh?.disconnect(); }
  });
}
