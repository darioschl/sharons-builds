// Erkennt die Champions im Tab-Foto direkt auf dem Gerät: Jedes Porträt wird mit Riots Originalbildern
// verglichen. Das klappt auch bei Gegnern, über denen das Fragezeichen für „gerade nicht zu sehen“ liegt,
// denn darunter ist das Porträt nur abgedunkelt.
import { CHAMPIONS } from "./champions.js";

const FELD = 48, SPALTEN = 10, INNEN = 0.95; // Porträtbogen und der Teil davon, den das Spiel zeigt
// Aufbau der Übersicht, gemessen in Porträt-Durchmessern: Zeile zu Zeile und eigenes Team zu Gegner
const ZEILE = 1.566, SEITE = 3.84;
const SICHER = 0.62, ABSTAND = 0.1; // Mindestwert und Vorsprung vor dem Zweitbesten
const LESEN = { willReadFrequently: true };
const pause = () => new Promise((ok) => setTimeout(ok));

function leinwand(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
}
// Verkleinern in Schritten, damit keine Pixel verloren gehen
function skaliere(quelle, f) {
  let b = quelle, w = quelle.width, h = quelle.height;
  const zw = w * f, zh = h * f;
  while (zw < w / 2) { const c = leinwand(w / 2, h / 2); c.getContext("2d", LESEN).drawImage(b, 0, 0, c.width, c.height); b = c; w = c.width; h = c.height; }
  const c = leinwand(zw, zh), x = c.getContext("2d", LESEN);
  x.imageSmoothingQuality = "high";
  x.drawImage(b, 0, 0, c.width, c.height);
  return { px: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, fx: c.width / quelle.width, fy: c.height / quelle.height };
}

// Welche Pixel zählen: der Kreis ohne Stufe und Mana unten, bei Gegnern auch ohne das Fragezeichen
function maske(G, gegner) {
  const m = [], c = (G - 1) / 2;
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
    const u = (x + 0.5) / G, v = (y + 0.5) / G;
    if (Math.hypot(x - c, y - c) > G * 0.44 || (v > 0.62 && (u < 0.36 || u > 0.64))) continue;
    if (gegner && u > 0.34 && u < 0.66 && v > 0.2 && v < 0.8) continue;
    m.push(x, y);
  }
  return m;
}

// Was alle Porträts gemeinsam haben (helle Mitte, dunkler Rand, Farbstich), sagt nichts über den Champion.
// Die stärksten gemeinsamen Muster werden gesucht und aus den Vorlagen herausgerechnet.
const KERN = 6;
function gemeinsames(t, dim, anzahl) {
  const N = t.length / dim, u = [];
  for (let a = 0; a < anzahl; a++) {
    let v = Float64Array.from({ length: dim }, (_, j) => Math.sin(j * 7.3 + a) + 0.3);
    for (let runde = 0; runde < 25; runde++) {
      const w = new Float64Array(dim);
      for (let i = 0; i < N; i++) { let s = 0; const o = i * dim; for (let j = 0; j < dim; j++) s += t[o + j] * v[j]; for (let j = 0; j < dim; j++) w[j] += s * t[o + j]; }
      let l = 0; for (const x of w) l += x * x; l = Math.sqrt(l) || 1;
      v = w.map((x) => x / l);
    }
    u.push(Float32Array.from(v));
    for (let i = 0; i < N; i++) { let s = 0; const o = i * dim; for (let j = 0; j < dim; j++) s += t[o + j] * v[j]; for (let j = 0; j < dim; j++) t[o + j] -= s * v[j]; }
  }
  for (let i = 0; i < N; i++) { let s = 0; const o = i * dim; for (let j = 0; j < dim; j++) s += t[o + j] ** 2; s = 1 / Math.sqrt(s || 1); for (let j = 0; j < dim; j++) t[o + j] *= s; }
  return u;
}

let bogen = null;
async function ladeBogen() {
  if (bogen) return bogen;
  const b = new Image();
  b.src = "bilder/riot/champions.webp";
  await b.decode();
  const c = leinwand(b.naturalWidth, b.naturalHeight);
  c.getContext("2d", LESEN).drawImage(b, 0, 0);
  return (bogen = c);
}
// Vergleichswerte aller Champions in Größe G, je Farbkanal ohne Mittelwert und auf Länge 1 gebracht
const fertig = new Map();
function vorlagen(G, gegner) {
  const k = `${G}${gegner}`;
  if (fertig.has(k)) return fertig.get(k);
  const m = maske(G, gegner), n = m.length / 2, dim = n * 3, t = new Float32Array(CHAMPIONS.length * dim);
  const rand = (FELD * (1 - INNEN)) / 2, innen = FELD * INNEN;
  const c = leinwand(G, G), x = c.getContext("2d", LESEN);
  x.imageSmoothingQuality = "high";
  const halb = leinwand(FELD / 2, FELD / 2), hx = halb.getContext("2d", LESEN);
  CHAMPIONS.forEach((_, i) => {
    const sx = (i % SPALTEN) * FELD + rand, sy = Math.floor(i / SPALTEN) * FELD + rand;
    if (G <= 12) { hx.drawImage(bogen, sx, sy, innen, innen, 0, 0, FELD / 2, FELD / 2); x.drawImage(halb, 0, 0, G, G); }
    else x.drawImage(bogen, sx, sy, innen, innen, 0, 0, G, G);
    const p = x.getImageData(0, 0, G, G).data, o = i * dim;
    let s = 0;
    for (let k = 0; k < 3; k++) {
      let mu = 0;
      for (let j = 0; j < n; j++) mu += p[(m[2 * j + 1] * G + m[2 * j]) * 4 + k];
      mu /= n;
      for (let j = 0; j < n; j++) { const v = p[(m[2 * j + 1] * G + m[2 * j]) * 4 + k] - mu; t[o + j * 3 + k] = v; s += v * v; }
    }
    s = 1 / Math.sqrt(s || 1);
    for (let j = 0; j < dim; j++) t[o + j] *= s;
  });
  const v = { G, m, n, dim, t, u: gemeinsames(t, dim, G > 12 ? KERN : 2) };
  fertig.set(k, v);
  return v;
}

// Ausschnitt ab (x0, y0) holen. Gibt 1/Länge zurück oder 0, wenn dort fast nichts zu sehen ist.
function hole(bild, V, x0, y0, aus) {
  const { px, w } = bild, { m, n } = V;
  let r = 0, g = 0, b = 0, q = 0;
  for (let j = 0, k = 0; j < n; j++) {
    const p = ((y0 + m[2 * j + 1]) * w + x0 + m[2 * j]) * 4, R = px[p], G = px[p + 1], B = px[p + 2];
    aus[k++] = R; aus[k++] = G; aus[k++] = B;
    r += R; g += G; b += B; q += R * R + G * G + B * B;
  }
  let e = q - (r * r + g * g + b * b) / n;
  if (e < n * 3 * 9) return 0;
  for (const u of V.u) { let s = 0; for (let j = 0; j < u.length; j++) s += u[j] * aus[j]; e -= s * s; }
  return 1 / Math.sqrt(Math.max(e, 1));
}
const wert = (t, o, p, dim) => { let s = 0; for (let j = 0; j < dim; j++) s += t[o + j] * p[j]; return s; };

// Vergleicht rund um (x, y) alle Champions mit dem Porträt vom Durchmesser d, das Foto dabei um dreh zurückgedreht.
// Ergebnis: für jeden Champion der beste Wert und die Stelle im Foto.
function vergleiche(quelle, x, y, d, spanne, gegner, dreh = 0, G = 16) {
  const V = vorlagen(G, gegner), { t, dim } = V, puffer = new Float32Array(dim), N = CHAMPIONS.length;
  const werte = new Float32Array(N).fill(-1), ort = new Array(N), r = Math.ceil(spanne * G), cos = Math.cos(dreh), sin = Math.sin(dreh);
  if (x < d / 2 || y < d / 2 || x > quelle.width - d / 2 || y > quelle.height - d / 2) return { werte, ort };
  for (const gr of [0.93, 1, 1.075]) {
    const dd = d * gr, halb = (spanne + 0.6) * dd + 2, c = leinwand(2 * halb, 2 * halb), k = c.getContext("2d", LESEN), m = c.width / 2;
    k.translate(m, m); k.rotate(-dreh); k.translate(-x, -y); k.drawImage(quelle, 0, 0);
    const bild = skaliere(c, G / dd), mitte = m * bild.fx - G / 2;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const X = Math.round(mitte + dx), Y = Math.round(mitte + dy);
      if (X < 0 || Y < 0 || X + G > bild.w || Y + G > bild.h) continue;
      const l = hole(bild, V, X, Y, puffer);
      if (!l) continue;
      const u = (X + G / 2) / bild.fx - m, v = (Y + G / 2) / bild.fy - m;
      for (let i = 0; i < N; i++) { const s = wert(t, i * dim, puffer, dim) * l; if (s > werte[i]) { werte[i] = s; ort[i] = [x + u * cos - v * sin, y + u * sin + v * cos, dd]; } }
    }
  }
  return { werte, ort };
}
// Die besten n Champions einer Stelle, mit Vorsprung vor dem nächsten
function beste(r, n = 1) {
  const o = [...r.werte.keys()].sort((a, b) => r.werte[b] - r.werte[a]).slice(0, n + 1);
  return o.slice(0, n).filter((i) => r.ort[i]).map((i, k) => ({ i, name: CHAMPIONS[i], s: r.werte[i], vor: r.werte[i] - r.werte[o[k + 1]], x: r.ort[i][0], y: r.ort[i][1], d: r.ort[i][2] }));
}
const sicher = (r, vor = ABSTAND) => !!r && r.s >= SICHER && r.vor >= vor;

// Schritt 1: ihren Champion im ganzen Foto suchen, in allen möglichen Größen
async function anker(quelle, nummern, stopp) {
  const G = 10, V = vorlagen(G, false), { t, dim } = V, puffer = new Float32Array(dim), funde = [];
  for (let d = quelle.width * 0.052; d >= Math.max(12, quelle.width * 0.0145); d /= 1.11) {
    if (stopp?.aborted) return [];
    const bild = skaliere(quelle, G / d), hier = [];
    for (let y = 0; y + G <= bild.h; y++) for (let x = 0; x + G <= bild.w; x++) {
      const l = hole(bild, V, x, y, puffer);
      if (!l) continue;
      for (const i of nummern) { const s = wert(t, i * dim, puffer, dim) * l; if (s > 0.55) hier.push({ i, s, x: (x + G / 2) / bild.fx, y: (y + G / 2) / bild.fy, d }); }
    }
    hier.sort((a, b) => b.s - a.s);
    funde.push(...hier.slice(0, 60));
    await pause();
  }
  funde.sort((a, b) => b.s - a.s);
  const eigen = [];
  for (const f of funde) if (eigen.length < 14 && !eigen.some((e) => Math.hypot(e.x - f.x, e.y - f.y) < 0.5 * f.d)) eigen.push(f);
  // Genauer nachmessen, dabei gegen alle anderen Champions
  const gut = [];
  for (const f of eigen) { const [r] = beste(vergleiche(quelle, f.x, f.y, f.d, 0.16, false)); if (sicher(r) && nummern.includes(r.i)) gut.push(r); await pause(); }
  return gut.sort((a, b) => b.s - a.s).slice(0, 4);
}

// Schritt 2: vom Anker aus die Zeilen darüber und darunter ablesen. Das Foto kann schief sein, deshalb
// wird zuerst die Linie gesucht, auf der die meisten Zeilen gut passen, und dann genau dort nachgesehen.
async function spalte(quelle, a) {
  // Wie schief das Foto ist, verrät schon das Ankerporträt selbst
  const winkel = [-9, -6, -3, 0, 3, 6, 9].map((g) => (g * Math.PI) / 180), passt = winkel.map((w) => vergleiche(quelle, a.x, a.y, a.d, 0.1, false, w).werte[a.i]);
  const o = passt.indexOf(Math.max(...passt)), l = passt[o - 1], re = passt[o + 1], m = passt[o];
  const schief = winkel[o] + (l === undefined || re === undefined ? 0 : ((l - re) / (2 * (l - 2 * m + re) || 1)) * (Math.PI / 60));
  const vx = -Math.sin(schief) * ZEILE * a.d, vy = Math.cos(schief) * ZEILE * a.d, grob = [];
  for (let k = -4; k <= 4; k++) if (k) {
    const v = vergleiche(quelle, a.x + vx * k, a.y + vy * k, a.d, 0.14 + 0.1 * Math.abs(k), false, schief);
    for (const b of beste(v, 4)) if (b.s > 0.5) grob.push({ ...b, k });
    await pause();
  }
  let linie = null;
  for (const g of grob) {
    const v = [(g.x - a.x) / g.k, (g.y - a.y) / g.k];
    if (Math.abs(v[0] - vx) > 0.16 * a.d || Math.abs(v[1] / a.d - ZEILE) > 0.24) continue;
    const je = new Map();
    for (const h of grob) if (Math.hypot(h.x - a.x - v[0] * h.k, h.y - a.y - v[1] * h.k) < 0.14 * a.d) je.set(h.k, Math.max(je.get(h.k) || 0, h.s - 0.45 + h.vor));
    let punkte = 0;
    for (let o = -4; o <= 0; o++) { let n = 0; for (let k = o; k < o + 5; k++) n += je.get(k) || 0; punkte = Math.max(punkte, n); }
    if (!linie || punkte > linie.punkte) linie = { punkte, v };
  }
  if (!linie) return null;
  const { v } = linie, dreh = -Math.atan2(v[0], v[1]), d = (Math.hypot(...v) / ZEILE + a.d) / 2, zeilen = new Map();
  for (let k = -4; k <= 4; k++) { zeilen.set(k, vergleiche(quelle, a.x + v[0] * k, a.y + v[1] * k, d, 0.16, false, dreh)); await pause(); }
  let best = null;
  for (let o = -4; o <= 0; o++) {
    const teil = [0, 1, 2, 3, 4].map((k) => zeilen.get(o + k)), n = teil.reduce((s, r) => { const [b] = beste(r); return s + (b && b.s > 0.55 ? b.s - 0.45 + b.vor : 0); }, 0);
    if (!best || n > best.n) best = { n, teil, o };
  }
  return { ...best, v, dreh, d, start: [a.x + v[0] * best.o, a.y + v[1] * best.o] };
}

// Schritt 3: auf der anderen Seite die Gegner, jeweils in derselben Zeile
async function gegenseite(quelle, s, seite) {
  const quer = [(s.v[1] * seite * SEITE) / ZEILE, (-s.v[0] * seite * SEITE) / ZEILE];
  const suche = (k, dx, dy, spanne) => vergleiche(quelle, s.start[0] + s.v[0] * k + quer[0] + dx, s.start[1] + s.v[1] * k + quer[1] + dy, s.d, spanne, true, s.dreh);
  const zeilen = [], lage = [];
  for (let k = 0; k < 5; k++) {
    zeilen.push(suche(k, 0, 0, 0.45));
    for (const b of beste(zeilen[k], 3)) lage.push({ k, g: b.s - 0.45 + b.vor, x: b.x - s.start[0] - s.v[0] * k - quer[0], y: b.y - s.start[1] - s.v[1] * k - quer[1] });
    await pause();
  }
  // Alle fünf sitzen ähnlich weit daneben, bei schrägen Fotos von Zeile zu Zeile etwas mehr.
  // Es gilt die Lage, die am besten zu allen passt.
  let best = null;
  for (const p of lage) for (const q of lage) {
    if (q.k < p.k || (q.k === p.k && q !== p)) continue;
    const n = q.k - p.k, sx = n ? (q.x - p.x) / n : 0, sy = n ? (q.y - p.y) / n : 0;
    if (Math.hypot(sx, sy) > 0.09 * s.d) continue;
    let summe = -Math.hypot(sx, sy) / s.d;
    for (let k = 0; k < 5; k++) summe += Math.max(0, ...lage.filter((r) => r.k === k && Math.hypot(r.x - p.x - sx * (k - p.k), r.y - p.y - sy * (k - p.k)) < 0.12 * s.d).map((r) => r.g));
    if (!best || summe > best.summe) best = { summe, x: p.x - sx * p.k, y: p.y - sy * p.k, sx, sy };
  }
  if (!best) return null;
  return { n: best.summe, zeilen: [0, 1, 2, 3, 4].map((k) => suche(k, best.x + best.sx * k, best.y + best.sy * k, 0.16)) };
}

// Manche Porträts passen überall ein bisschen. Deshalb zählt, wie viel besser ein Champion hier passt als in den
// anderen Zeilen derselben Seite.
function entscheide(zeilen) {
  const N = CHAMPIONS.length, ueblich = new Float32Array(N);
  for (let i = 0; i < N; i++) ueblich[i] = zeilen.map((z) => z.werte[i]).sort((a, b) => a - b)[2];
  return zeilen.map((z) => {
    const [b] = beste({ werte: z.werte.map((w, i) => w - UEBLICH * Math.max(0, ueblich[i])), ort: z.ort });
    return b ? { ...b, s: z.werte[b.i] } : null;
  });
}
const UEBLICH = 0.5;

// Gibt { team, gegner } mit je fünf Namen von oben nach unten zurück, null steht für „nicht sicher“.
// Findet sich keine Übersicht, kommt null.
export async function liesPortraits(quelle, namen, stopp) {
  await ladeBogen();
  const nummern = namen.map((n) => CHAMPIONS.indexOf(n)).filter((i) => i >= 0);
  let best = null;
  for (const a of await anker(quelle, nummern, stopp)) {
    if (stopp?.aborted) return null;
    const s = await spalte(quelle, a);
    if (!s) continue;
    for (const seite of [1, -1]) {
      const g = await gegenseite(quelle, s, seite), punkte = s.n + (g?.n || 0);
      if (g && (!best || punkte > best.punkte)) best = { punkte, team: entscheide(s.teil), gegner: entscheide(g.zeilen) };
    }
    if (best && [...best.team, ...best.gegner].filter((r) => sicher(r)).length > 6) break;
  }
  if (!best) return null;
  // Je weniger im Ganzen passt, desto klarer muss die einzelne Zeile sein
  const n = [...best.team, ...best.gegner].filter((r) => sicher(r)).length, vor = n >= 5 ? ABSTAND : 0.2, klar = (r) => (sicher(r, vor) ? r.name : null);
  return { team: best.team.map(klar), gegner: best.gegner.map(klar), genau: best };
}
