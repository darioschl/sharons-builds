// Erkennt die Champions im Tab-Foto direkt auf dem Gerät. Geschult ist das mit den Porträts aus dem Spiel,
// alle Champions mit allen Skins (werkzeug/portraits_lernen.py, Ergebnis in bilder/portraits.json).
// Es klappt auch bei Gegnern, über denen das Fragezeichen für „gerade nicht zu sehen“ liegt,
// denn darunter ist das Porträt nur abgedunkelt.

// Aufbau der Übersicht, gemessen in Porträt-Durchmessern: Zeile zu Zeile und eigenes Team zu Gegner
const ZEILE = 1.503, SEITE = 3.743;
const SICHER = 0.72, ABSTAND = 0.1; // Mindestwert und Vorsprung vor dem Zweitbesten
const GROESSEN = [0.94, 1, 1.065];
const LESEN = { willReadFrequently: true };
const pause = () => new Promise((ok) => setTimeout(ok));

// ---------- Geschulte Daten ----------
let daten = null;
const bytes = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
async function lade() {
  if (daten) return daten;
  const r = await fetch("bilder/portraits.json");
  if (!r.ok) throw new Error("Porträts fehlen");
  const { champions, wer, modelle, finder: F } = await r.json();
  const fertig = modelle.map((o) => {
    const n = o.m.length, dim = n * 3, P = Float32Array.from(new Int16Array(bytes(o.p).buffer)), C = Float32Array.from(new Int8Array(bytes(o.c).buffer), (v) => v * o.cs);
    for (let j = 0; j < P.length; j++) P[j] *= o.ps[j % o.k];
    return { G: o.g, K: o.k, n, dim, P, C, zeilen: C.length / o.k, off: o.off, x: o.m.map((v) => v % o.g), y: o.m.map((v) => Math.floor(v / o.g)), roh: new Float32Array(dim), kurz: new Float32Array(o.k) };
  });
  const gewicht = ({ w, s, b }) => ({ w: Float32Array.from(new Int16Array(bytes(w).buffer), (v) => v * s), b });
  return (daten = { champions, wer: Uint8Array.from(wer), team: fertig[0], gegner: fertig[1], finder: { G: F.g, fenster: F.fenster, team: gewicht(F.team), gegner: gewicht(F.gegner) } });
}

// ---------- Bild ----------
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

// Fasst den Ausschnitt ab (x0, y0) in wenigen Zahlen zusammen, M.kurz mit Länge 1. Gibt false zurück, wenn dort fast nichts zu sehen ist.
function fasse(bild, M, x0, y0) {
  const { px, w } = bild, { n, dim, K, P, off, x, y, roh, kurz } = M;
  if (x0 < 0 || y0 < 0 || x0 + M.G > w || y0 + M.G > bild.h) return false;
  let r = 0, g = 0, b = 0, q = 0;
  for (let j = 0, k = 0; j < n; j++) {
    const p = ((y0 + y[j]) * w + x0 + x[j]) * 4, R = px[p], G = px[p + 1], B = px[p + 2];
    roh[k++] = R; roh[k++] = G; roh[k++] = B;
    r += R; g += G; b += B; q += R * R + G * G + B * B;
  }
  const e = q - (r * r + g * g + b * b) / n;
  if (e < dim * 6) return false;
  const l = 1 / Math.sqrt(e);
  r /= n; g /= n; b /= n;
  kurz.fill(0);
  for (let j = 0, o = 0; j < dim; j += 3) {
    const R = (roh[j] - r) * l, G = (roh[j + 1] - g) * l, B = (roh[j + 2] - b) * l;
    for (let k = 0; k < K; k++, o++) kurz[k] += R * P[o] + G * P[o + K] + B * P[o + 2 * K];
    o += 2 * K;
  }
  let s = 0;
  for (let k = 0; k < K; k++) { kurz[k] -= off[k]; s += kurz[k] * kurz[k]; }
  s = 1 / Math.sqrt(s || 1);
  for (let k = 0; k < K; k++) kurz[k] *= s;
  return true;
}
const wert = ({ C, K, kurz }, i) => { let s = 0; for (let k = 0, o = i * K; k < K; k++) s += kurz[k] * C[o + k]; return s; };

// Vergleicht an der Stelle (X, Y) alle Champions, jeder zählt mit seinem besten Skin. In aus[N] steht, wie sehr die Stelle
// nach „kein Porträt“ aussieht: danebengegriffen, Rand oder Hintergrund. Auch das ist geschult.
function miss(bild, M, X, Y, aus) {
  const { wer, champions } = daten, N = champions.length;
  if (!fasse(bild, M, X, Y)) return null;
  aus.fill(-1);
  for (let i = 0; i < M.zeilen; i++) { const s = wert(M, i), n = i < wer.length ? wer[i] : N; if (s > aus[n]) aus[n] = s; }
  let a = 0, z = -1;
  for (let n = 1; n < N; n++) if (aus[n] > aus[a]) { z = aus[a]; a = n; } else if (aus[n] > z) z = aus[n];
  return { i: a, name: champions[a], s: aus[a], vor: aus[a] - Math.max(z, aus[N]), da: aus[a] - aus[N] };
}

// Sucht rund um (x, y) ein Porträt vom Durchmesser d, das Foto dabei um dreh zurückgedreht.
// bester: der Champion mit der Stelle im Foto, karten: wie sehr jede Stelle nach einem Porträt aussieht, je Größe.
function suche(quelle, x, y, d, spanne, M, dreh = 0) {
  const { G } = M, karten = [], aus = new Float32Array(daten.champions.length + 1);
  let bester = null;
  if (x < d / 2 || y < d / 2 || x > quelle.width - d / 2 || y > quelle.height - d / 2) return { bester, karten };
  const schritt = spanne * G > 4 ? 2 : 1, r = schritt * Math.ceil((spanne * G) / schritt), cos = Math.cos(dreh), sin = Math.sin(dreh);
  for (const gr of GROESSEN) {
    const dd = d * gr, halb = (spanne + 0.65) * dd + 2, c = leinwand(2 * halb, 2 * halb), k = c.getContext("2d", LESEN), m = c.width / 2;
    k.translate(m, m); k.rotate(-dreh); k.translate(-x, -y); k.drawImage(quelle, 0, 0);
    const bild = skaliere(c, G / dd), mitte = Math.round(m * bild.fx - G / 2), karte = new Map();
    karten.push({ karte, schritt });
    for (let dy = -r; dy <= r; dy += schritt) for (let dx = -r; dx <= r; dx += schritt) {
      const e = miss(bild, M, mitte + dx, mitte + dy, aus);
      if (!e) continue;
      karte.set(dx * 1000 + dy, Math.max(0, e.da) * e.s);
      if (!bester || e.s + e.vor > bester.s + bester.vor) {
        const u = (mitte + dx + G / 2) / bild.fx - m, v = (mitte + dy + G / 2) / bild.fy - m;
        bester = { ...e, x: x + u * cos - v * sin, y: y + u * sin + v * cos, d: dd };
      }
    }
  }
  return { bester, karten };
}
// Der Wert der Karte an der Stelle (u, v), gemessen in Durchmessern ab der Mitte der Suche
function passung({ karten }, g, u, v, G) {
  if (!karten[g]) return 0;
  const { karte, schritt: t } = karten[g], a = t * Math.round((u * G) / t), b = t * Math.round((v * G) / t);
  let m = 0;
  for (const [p, q] of [[0, 0], [t, 0], [-t, 0], [0, t], [0, -t]]) m = Math.max(m, (karte.get((a + p) * 1000 + b + q) || 0) * (p || q ? 0.9 : 1));
  return m;
}
const sicher = (r) => !!r && r.s >= SICHER && r.vor >= ABSTAND && r.s + 2 * r.vor >= 1;

// ---------- Schritt 1: Wo ist die Übersicht? ----------
// Gesucht werden zehn Porträts in zwei Spalten, egal welche Champions. Woran man ein Porträt erkennt (Ring, Stufe,
// dunkler Rand), ist ebenfalls geschult. Alle Größen und Winkel werden durchprobiert.
async function findeUebersicht(quelle, stopp) {
  const { G, fenster, team, gegner } = daten.finder, dim = G * G * 3, lagen = [];
  for (let d = quelle.width * 0.054; d >= Math.max(13, quelle.width * 0.0145); d /= 1.14) {
    if (stopp?.aborted) return [];
    const bild = skaliere(quelle, G / (fenster * d)), { px, w, h } = bild, W = w - G + 1, H = h - G + 1;
    if (W < 40 || H < 40) continue;
    const T = new Float32Array(W * H).fill(-1), E = new Float32Array(W * H).fill(-1), roh = new Float32Array(dim);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0, q = 0, k = 0;
      for (let v = 0; v < G; v++) for (let u = 0, p = ((y + v) * w + x) * 4; u < G; u++, p += 4) {
        const R = px[p], N = px[p + 1], B = px[p + 2];
        roh[k++] = R; roh[k++] = N; roh[k++] = B;
        r += R; g += N; b += B; q += R * R + N * N + B * B;
      }
      const n = G * G, e = q - (r * r + g * g + b * b) / n;
      if (e < dim * 6) continue;
      r /= n; g /= n; b /= n;
      const l = 1 / Math.sqrt(e), A = team.w, C = gegner.w;
      let t = 0, z = 0;
      for (let j = 0; j < dim; j += 3) {
        const R = roh[j] - r, N = roh[j + 1] - g, B = roh[j + 2] - b;
        t += R * A[j] + N * A[j + 1] + B * A[j + 2]; z += R * C[j] + N * C[j + 1] + B * C[j + 2];
      }
      T[y * W + x] = Math.max(-1, Math.min(0.8, t * l + team.b)); E[y * W + x] = Math.max(-1, Math.min(0.8, z * l + gegner.b));
    }
    // Ein Feld Spielraum in jede Richtung
    const weiter = (a) => {
      const o = new Float32Array(a.length), t = new Float32Array(a.length);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; t[i] = Math.max(a[i], x ? a[i - 1] : -1, x < W - 1 ? a[i + 1] : -1); }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; o[i] = Math.max(t[i], y ? t[i - W] : -1, y < H - 1 ? t[i + W] : -1); }
      return o;
    };
    const Tw = weiter(T), Ew = weiter(E), e = G / fenster, hier = [];
    for (let grad = -9; grad <= 9; grad += 1.5) {
      const a = (grad * Math.PI) / 180, vx = -Math.sin(a) * ZEILE * e, vy = Math.cos(a) * ZEILE * e, qx = Math.cos(a) * SEITE * e, qy = Math.sin(a) * SEITE * e;
      const ox = [], oy = [];
      for (let k = 0; k < 5; k++) { ox.push(Math.round(vx * k), Math.round(vx * k + qx)); oy.push(Math.round(vy * k), Math.round(vy * k + qy)); }
      const L = Math.max(0, -Math.min(...ox)), O = Math.max(0, -Math.min(...oy)), R = W - Math.max(...ox), U = H - Math.max(...oy);
      for (let y = O; y < U; y++) for (let x = L; x < R; x++) {
        if (T[y * W + x] < -0.6) continue;
        let n = 0;
        for (let k = 0; k < 10; k += 2) n += Tw[(y + oy[k]) * W + x + ox[k]] + Ew[(y + oy[k + 1]) * W + x + ox[k + 1]];
        if (n > 0) hier.push({ n, x: (x + G / 2) / bild.fx, y: (y + G / 2) / bild.fy, d, a });
      }
    }
    lagen.push(...hier.sort((p, q) => q.n - p.n).slice(0, 200));
    await pause();
  }
  const gut = [];
  for (const l of lagen.sort((p, q) => q.n - p.n)) if (gut.length < 3 && !gut.some((g) => Math.hypot(g.x - l.x, g.y - l.y) < 0.7 * l.d && Math.abs(g.d / l.d - 1) < 0.2)) gut.push(l);
  return gut;
}

// ---------- Schritt 2: eine Spalte genau ablesen ----------
// Ein schräges Foto verschiebt die Zeilen etwas. Es gilt die Lage, an der alle fünf zusammen am besten passen.
async function spalte(quelle, { x, y, v, d }, M) {
  const dreh = -Math.atan2(v[0], v[1]), cs = Math.cos(dreh), sn = Math.sin(dreh), weit = [];
  for (let k = 0; k < 5; k++) { weit.push(suche(quelle, x + v[0] * k, y + v[1] * k, d, 0.32, M, dreh)); await pause(); }
  const lage = (karten, breite, schritt, neigung, ns) => {
    let best = null;
    for (let g = 0; g < GROESSEN.length; g++) for (let a = -ns; a <= ns; a++) for (let b = -ns; b <= ns; b++) for (let i = -breite; i <= breite; i++) for (let j = -breite; j <= breite; j++) {
      const u = i * schritt, w = j * schritt, su = a * neigung, sw = b * neigung;
      let n = -0.03 * Math.hypot(u, w) - 0.1 * Math.hypot(su, sw);
      for (let k = 0; k < 5; k++) n += passung(karten[k], g, u + su * (k - 2), w + sw * (k - 2), M.G);
      if (!best || n > best.n) best = { n, g, u, w, su, sw };
    }
    return best;
  };
  const best = lage(weit, 6, 0.05, 0.04, 2);
  const ab = (u, w) => [(u * cs - w * sn) * d, (u * sn + w * cs) * d], [sx, sy] = ab(best.su, best.sw), [hx, hy] = ab(best.u, best.w);
  const neu = { v: [v[0] + sx, v[1] + sy], d: d * GROESSEN[best.g] };
  neu.x = x + hx - 2 * sx; neu.y = y + hy - 2 * sy;
  const lies = async (spanne) => {
    const z = [], genau = -Math.atan2(neu.v[0], neu.v[1]);
    for (let k = 0; k < 5; k++) { z.push(suche(quelle, neu.x + neu.v[0] * k, neu.y + neu.v[1] * k, neu.d, spanne, M, genau).bester); await pause(); }
    return z;
  };
  // Die fünf Porträts sitzen auf einer Linie im gleichen Abstand. Wer aus der Reihe tanzt, hat danebengegriffen und
  // wird noch einmal genau dort angesehen, wo sein Porträt nach den anderen sitzen muss.
  const erste = await lies(0.15), da = erste.map((b, k) => b && { ...b, k }).filter(Boolean);
  let linie = null;
  for (const p of da) for (const q of da) if (q.k > p.k) {
    const n = q.k - p.k, w = [(q.x - p.x) / n, (q.y - p.y) / n];
    if (Math.hypot(w[0] - neu.v[0], w[1] - neu.v[1]) > 0.09 * d) continue;
    const mit = da.filter((r) => Math.hypot(r.x - p.x - w[0] * (r.k - p.k), r.y - p.y - w[1] * (r.k - p.k)) < 0.06 * d), g = mit.reduce((s, r) => s + r.s + 2 * Math.max(0, r.vor), 0);
    if (!linie || g > linie.g) linie = { g, mit };
  }
  if (linie?.mit.length > 2) {
    // Ausgleichsgerade durch alle, die dazugehören
    const m = linie.mit, n = m.length, mk = m.reduce((s, r) => s + r.k, 0) / n, mx = m.reduce((s, r) => s + r.x, 0) / n, my = m.reduce((s, r) => s + r.y, 0) / n;
    const kk = m.reduce((s, r) => s + (r.k - mk) ** 2, 0);
    neu.v = [m.reduce((s, r) => s + (r.k - mk) * (r.x - mx), 0) / kk, m.reduce((s, r) => s + (r.k - mk) * (r.y - my), 0) / kk];
    neu.x = mx - neu.v[0] * mk; neu.y = my - neu.v[1] * mk; neu.d = m.reduce((s, r) => s + r.d, 0) / n;
  }
  const zeilen = await lies(0.05);
  return { ...neu, zeilen, sicher: zeilen.filter(sicher).length };
}

// Liest die Champions beider Teams aus einem Tab-Foto.
// Gibt { team, gegner } mit je fünf Namen von oben nach unten zurück, null steht für „nicht sicher“.
// Findet sich keine Übersicht, kommt null.
export async function liesPortraits(quelle, stopp) {
  await lade();
  let best = null;
  for (const l of await findeUebersicht(quelle, stopp)) {
    if (stopp?.aborted) return null;
    const v = [-Math.sin(l.a) * ZEILE * l.d, Math.cos(l.a) * ZEILE * l.d];
    const beide = async (start) => {
      const t = await spalte(quelle, start, daten.team);
      return [t, await spalte(quelle, { x: t.x + (t.v[1] * SEITE) / ZEILE, y: t.y - (t.v[0] * SEITE) / ZEILE, v: t.v, d: t.d }, daten.gegner)];
    };
    let [t, g] = await beide({ ...l, v });
    // Eine Zeile zu hoch oder zu tief angesetzt? Dann passen die Porträts davor besser als die letzten oder umgekehrt.
    const guete = (b) => (b ? Math.max(0, b.s - 0.6) + Math.max(0, b.vor) : 0);
    const neben = (k) => [[t, daten.team], [g, daten.gegner]].reduce((n, [s, M]) => n + guete(suche(quelle, s.x + s.v[0] * k, s.y + s.v[1] * k, s.d, 0.12, M, -Math.atan2(s.v[0], s.v[1])).bester), 0);
    for (let n = 0; n < 2; n++) {
      const k = neben(-1) > guete(t.zeilen[4]) + guete(g.zeilen[4]) ? -1 : neben(5) > guete(t.zeilen[0]) + guete(g.zeilen[0]) ? 1 : 0;
      if (!k) break;
      [t, g] = await beide({ ...t, x: t.x + t.v[0] * k, y: t.y + t.v[1] * k });
    }
    const n = t.sicher + g.sicher;
    if (!best || n > best.n) best = { n, t, g };
    if (n > 7) break;
  }
  if (!best || best.n < 5) return null;
  const klar = (s) => s.zeilen.map((b) => (sicher(b) ? b.name : null));
  return { team: klar(best.t), gegner: klar(best.g), genau: { team: best.t.zeilen, gegner: best.g.zeilen } };
}
