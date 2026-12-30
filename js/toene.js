// Kleine Geräusche: Alles wird hier aus Schwingungen gebaut, es gibt keine Aufnahmen. Die Kuscheltiere quietschen in Fantasiesprache mit,
// die Selbstlaute kommen aus dem Text. Teddy ist stumm, Menschen bekommen keine Stimme. Aus, bis man den Lautsprecher antippt.
import { vorschau } from "./vorschau.js";
import { esc } from "./ansicht.js";

const VOKAL = { a: [860, 1350], e: [520, 1850], i: [360, 2150], o: [520, 900], u: [380, 760], ä: [700, 1650], ö: [470, 1400], ü: [360, 1700], y: [360, 1700], m: [280, 900] };
const ZWEI = { au: "au", äu: "oi", eu: "oi", ei: "ai", ai: "ai", ie: "i", ay: "ai", ow: "au", ou: "au", ee: "i", oo: "u" };
// Alle klingen wie kleine Quietschtiere: hoch, rund und ohne Kratzen. Unterschiede kommen aus Tonhöhe, Tempo und Melodie.
// hoch: Grundton in Hertz, kopf: kleiner Kopf klingt heller, takt: Länge einer Silbe, lied: Tonsprünge in Halbtönen, die sich wiederholen, silben: so viele höchstens
const STIMME = {
  polina: { hoch: 525, kopf: 1.45, takt: 0.21, lied: [0, 2, -1], silben: 4, laut: 1 },
  twi: { hoch: 470, kopf: 1.35, takt: 0.125, lied: [0, 4, 2, 7, 3, 5], silben: 6, laut: 0.95 },
  berni: { hoch: 350, kopf: 1.25, takt: 0.2, lied: [0, 3, 1, 4, 0], silben: 5, laut: 1.05 },
  pandoria: { hoch: 330, kopf: 1.2, takt: 0.165, lied: [2, 0, 1, -2, -3], silben: 4, laut: 0.95 },
  koalaberni: { hoch: 400, kopf: 1.3, takt: 0.3, lied: [0, -2], silben: 2, laut: 0.8 }
};
const hoeher = (f, halbtoene) => f * 2 ** (halbtoene / 12);

// Aus Text werden Silben: { v: Selbstlaute, neu: beginnt hier ein Wort? }
export function silben(text) {
  const t = text.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/…/g, "."), l = [];
  for (const m of t.matchAll(/([^aeiouyäöü\s.,!?–-]*)(äu|au|eu|ei|ai|ie|ay|ow|ou|ee|oo|[aeiouyäöü])/g)) l.push({ v: ZWEI[m[2]] || m[2], neu: /[\s.,!?–-]/.test(t[m.index - 1] || " ") });
  return l;
}

// ---------- Bausteine. c: Klangwerkstatt, z: wohin es geht, t: wann ----------
let rausch = null;
function rauschen(c) { if (rausch?.sampleRate === c.sampleRate) return rausch; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); let s = 99; for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; } return (rausch = b); }
const huelle = (c, t, l, an, laut, aus = 0.05) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.setValueAtTime(laut, Math.max(t + an, t + l - aus)); g.gain.linearRampToValueAtTime(0, t + l); return g; };
function hauch(c, z, t, l, laut, f, q = 0.8, f2 = f) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = huelle(c, t, l, l * 0.4, laut, l * 0.55); s.buffer = rauschen(c); s.loop = true; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + l); s.connect(b).connect(g).connect(z); s.start(t, (t * 0.37) % 0.9); s.stop(t + l + 0.02); }
function ton(c, z, t, l, von, bis, laut, art = "sine", an = 0.008) { const o = c.createOscillator(), g = huelle(c, t, l, an, laut, l * 0.8); o.type = art; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + l * 0.9); o.connect(g).connect(z); o.start(t); o.stop(t + l + 0.02); return o; }
// Weiche Stimmbänder: nur wenige, schnell leiser werdende Obertöne. Darum schnarrt und kratzt nichts.
const klang = new WeakMap();
function stimmband(c) { if (!klang.has(c)) { const n = 9, a = new Float32Array(n), b = new Float32Array(n); for (let i = 1; i < n; i++) b[i] = 1 / i ** 1.7; klang.set(c, c.createPeriodicWave(a, b)); } return klang.get(c); }
// Eine Melodie in einem Atemzug. teile: [{ f: [Tonhöhen], v: "au", l: Sekunden, stark: 0 bis 1, luecke: Pause davor }]
function singe(c, z, t, teile, { kopf = 1.3, laut = 1, zitter = 0.012 } = {}) {
  if (pieps) return piepse(c, z, t, teile, { laut });
  const o = c.createOscillator(), g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), tief = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain(), t0 = t;
  o.setPeriodicWave(stimmband(c)); f1.type = f2.type = "peaking"; f1.Q.value = 1.6; f2.Q.value = 2.2; f1.gain.value = 11; f2.gain.value = 9; tief.type = "lowpass"; tief.frequency.value = 3400; tief.Q.value = 0.4;
  g.gain.setValueAtTime(0, t); lfo.frequency.value = 5.6; lg.gain.value = teile[0].f[0] * zitter; lfo.connect(lg).connect(o.frequency);
  teile.forEach((s, i) => {
    if (s.luecke && i) t += s.luecke; const an = Math.min(0.045, s.l * 0.35), voll = 0.21 * laut * (s.stark ?? 1), letzte = i === teile.length - 1, eng = !letzte && !teile[i + 1].luecke;
    if (i && s.luecke) g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(voll, t + an); g.gain.linearRampToValueAtTime(voll * 0.86, t + s.l * 0.6); g.gain.linearRampToValueAtTime(eng ? voll * 0.4 : 0, t + s.l);
    const nie = i && !s.luecke; s.f.forEach((h, n) => { const w = t + (s.l * n) / Math.max(1, s.f.length - 1) * 0.95; if (!n && !nie) o.frequency.setValueAtTime(h, t); else o.frequency.linearRampToValueAtTime(h, n ? w : t + 0.03); });
    [...s.v].forEach((x, n, a) => { const [p, q] = VOKAL[x] || VOKAL.a, w = n ? t + (s.l * n) / a.length + 0.02 : t + (nie ? 0.03 : 0); for (const [f, h] of [[f1, p], [f2, q]]) n || nie ? f.frequency.linearRampToValueAtTime(h * kopf, w) : f.frequency.setValueAtTime(h * kopf, w); });
    t += s.l;
  });
  o.connect(f1).connect(f2).connect(tief).connect(g).connect(z); for (const x of [o, lfo]) { x.start(t0); x.stop(t + 0.05); } return t;
}

// Zweite Spielart: reine Pieptöne wie bei einem Quietschtier, jede Silbe ein kleiner Hüpfer
let pieps = vorschau === "toene2";
export const nimmPieps = (x) => { pieps = x; };
function piepse(c, z, t, teile, { laut = 1 } = {}) {
  for (const s of teile) {
    t += s.luecke || 0; const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), l = s.l * 0.92, voll = 0.5 * laut * (s.stark ?? 1), h = s.f.map((x) => x * 1.12), start = h[0] * 0.78;
    o.type = "sine"; o2.type = "sine"; g2.gain.value = 0.13; for (const [x, m] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(start * m, t); x.frequency.exponentialRampToValueAtTime(h[0] * m, t + Math.min(0.05, l * 0.3)); h.slice(1).forEach((w, n) => x.frequency.exponentialRampToValueAtTime(w * m, t + 0.05 + ((l - 0.05) * (n + 1)) / (h.length - 1))); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(voll, t + Math.min(0.03, l * 0.25)); g.gain.linearRampToValueAtTime(voll * 0.75, t + l * 0.6); g.gain.linearRampToValueAtTime(0, t + l);
    o.connect(g); o2.connect(g2).connect(g); g.connect(z); for (const x of [o, o2]) { x.start(t); x.stop(t + l + 0.02); } t += s.l;
  }
  return t;
}

// ---------- Wer wie klingt ----------
function rede(c, z, t, wer, text, schreit) {
  const S = STIMME[wer], alle = silben(text), l = alle.slice(0, S.silben), frage = /\?\s*!*\s*$/.test(text.replace(/\([^)]*\)/g, "").trim()), grund = hoeher(S.hoch, schreit ? 3 : 0);
  return singe(c, z, t, l.map((s, i) => {
    const letzte = i === l.length - 1, h = hoeher(grund, S.lied[i % S.lied.length]), ende = letzte ? (frage ? 5 : schreit ? 2 : -3) : 0.5;
    return { f: [hoeher(h, -1), h, hoeher(h, ende)], v: s.v, l: S.takt * (s.v.length > 1 ? 1.35 : 1) * (letzte ? 1.45 : 1), stark: letzte ? 0.9 : 1, luecke: s.neu ? S.takt * 0.28 : 0 };
  }), { kopf: S.kopf, laut: S.laut * (schreit ? 1.15 : 0.95) });
}
const TIER = {
  // Ferkel: ein kleines „Oi“ mit Hüpfer nach oben
  jamescharlie(c, z, t, n) { for (let i = 0; i < n; i++) t = singe(c, z, t, [{ f: [430, 470, 700, 640], v: "oi", l: 0.24 }, { f: [560, 500], v: "m", l: 0.07, stark: 0.45 }], { kopf: 1.3, laut: 1, zitter: 0 }) + 0.14; return t; },
  // Welpe: kurz, weich, mit einem Hüpfer
  brownie(c, z, t, n) { for (let i = 0; i < n; i++) t = singe(c, z, t, [{ f: [330, 560, 400], v: "ua", l: 0.15 }], { kopf: 1.2, laut: 1.15, zitter: 0 }) + 0.13; return t; },
  katze(c, z, t, n) { for (let i = 0; i < n; i++) t = singe(c, z, t, [{ f: [560, 760, 860, 800, 600], v: "iau", l: 0.52 }], { kopf: 1.3, laut: 0.9 }) + 0.2; return t; },
  // Schlafen: leise ein, mit einem kleinen Pfeifen aus
  koalaberni(c, z, t, n) { for (let i = 0; i < n; i++) { hauch(c, z, t, 0.6, 0.1, 500, 1.2, 900); ton(c, z, t + 0.75, 0.55, 980, 560, 0.16, "sine", 0.14); t += 1.45; } return t; }
};
const zaehl = (text, was) => Math.min(3, Math.max(1, (text.match(was) || []).length));
// Dinge: Plopp, Boing, Plumps, Herz, Fanfare, Karte
export const DING = {
  plopp(c, z, t) { ton(c, z, t, 0.09, 260, 720, 0.4); return t + 0.1; },
  boing(c, z, t) { const o = ton(c, z, t, 0.5, 260, 520, 0.3, "sine"), l = c.createOscillator(), g = c.createGain(); l.frequency.setValueAtTime(22, t); l.frequency.linearRampToValueAtTime(9, t + 0.5); g.gain.setValueAtTime(110, t); g.gain.linearRampToValueAtTime(8, t + 0.5); l.connect(g).connect(o.frequency); l.start(t); l.stop(t + 0.5); return t + 0.5; },
  plumps(c, z, t) { ton(c, z, t, 0.22, 150, 48, 0.8); hauch(c, z, t, 0.08, 0.25, 300, 0.8, 120); return t + 0.25; },
  herz(c, z, t) { [659, 988].forEach((f, i) => { ton(c, z, t + i * 0.09, 0.4, f, f, 0.16); ton(c, z, t + i * 0.09, 0.25, f * 2, f * 2, 0.05); }); return t + 0.5; },
  fanfare(c, z, t) { [[392, 0, 0.13], [523, 0.13, 0.13], [659, 0.26, 0.13], [784, 0.39, 0.5]].forEach(([f, a, l]) => { ton(c, z, t + a, l, f, f, 0.12, "triangle", 0.01); ton(c, z, t + a, l, f / 2, f / 2, 0.14, "triangle", 0.01); }); return t + 0.9; },
  karte(c, z, t) { hauch(c, z, t, 0.14, 0.3, 1200, 0.7, 4200); ton(c, z, t + 0.1, 0.07, 500, 900, 0.12); return t + 0.18; }
};
// Baut einen Laut und gibt zurück, wann er zu Ende ist. wer: Kuscheltier, Kater oder ein Ding
export function baue(c, z, t, wer, text = "", schreit = false) {
  if (DING[wer]) return DING[wer](c, z, t);
  if (wer === "jamescharlie") return TIER.jamescharlie(c, z, t, zaehl(text, /oink/gi));
  if (wer === "brownie") return TIER.brownie(c, z, t, zaehl(text, /wuff/gi));
  if (wer === "fred" || wer === "duff") return TIER.katze(c, z, t, zaehl(text, /miau/gi));
  if (wer === "koalaberni" && /zzz|^…|^\(/i.test(text)) return TIER.koalaberni(c, z, t, 1);
  return STIMME[wer] && silben(text).length ? rede(c, z, t, wer, text, schreit) : t;
}
// Am Ende zusammendrücken, damit nichts erschrickt
export function ausgang(c, laut_ = 0.55) { const k = c.createDynamicsCompressor(), f = c.createBiquadFilter(), g = c.createGain(); k.threshold.value = -10; k.ratio.value = 2.5; k.attack.value = 0.02; k.release.value = 0.2; f.type = "lowpass"; f.frequency.value = 6000; g.gain.value = laut_; k.connect(f).connect(g).connect(c.destination); return k; }

// ---------- In der App ----------
// Bis Dario die Töne gehört hat, gibt es den Lautsprecher nur in der Vorschau
export const TOENE_DA = vorschau === "toene" || vorschau === "toene2";
const MERK = "sharon-ton";
let an = false, c = null, ziel = null, frei = 0;
try { an = TOENE_DA || localStorage.getItem(MERK) === "1"; } catch {}
export const tonAn = () => TOENE_DA && an;
// Ein Handy lässt Töne erst nach dem ersten Tippen zu. „ambient“: Der Stummschalter gilt, und Musik im Hintergrund läuft weiter.
function wecke() {
  if (!tonAn()) return; const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return;
  try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; if (!c) { c = new K(); ziel = ausgang(c); } if (c.state !== "running") c.resume(); } catch {}
}
// Wer etwas sagt oder was gerade passiert. Reden zwei zugleich, wartet der zweite kurz.
export function klinge(wer, text = "", laut_ = false) {
  if (!tonAn() || c?.state !== "running" || document.hidden) return;
  const jetzt = c.currentTime + 0.03, ding = !!DING[wer], t = ding ? jetzt : Math.max(jetzt, Math.min(frei, jetzt + 0.4)), e = baue(c, ziel, t, wer, text, laut_); if (!ding) frei = e;
}
const BILD = (x) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>${x ? '<path d="M15 9.200a4 4 0 0 1 0 5.600M17.600 6.800a7.500 7.500 0 0 1 0 10.400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M15.500 9.500l5 5M20.500 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
export const tonknopf = () => (TOENE_DA ? `<button type="button" class="tonknopf" aria-pressed="${an}" aria-label="${esc(an ? "Töne ausschalten" : "Töne einschalten")}">${BILD(an)}</button>` : "");
if (TOENE_DA && globalThis.document?.addEventListener) {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(".tonknopf"); if (!b) return wecke(); an = !an; try { if (!TOENE_DA || vorschau === null) localStorage.setItem(MERK, an ? "1" : "0"); } catch {}
    b.setAttribute("aria-pressed", an); b.setAttribute("aria-label", an ? "Töne ausschalten" : "Töne einschalten"); b.innerHTML = BILD(an); wecke(); if (an) setTimeout(() => klinge("polina", "Pau!"), 80);
  }, true);
}
