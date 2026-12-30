// Kleine Geräusche: Alles wird hier aus Schwingungen gebaut, es gibt keine Aufnahmen. Die Kuscheltiere murmeln in Fantasiesprache mit,
// die Selbstlaute kommen aus dem Text. Teddy ist stumm, Menschen bekommen keine Stimme. Aus, bis man den Lautsprecher antippt.
import { vorschau } from "./vorschau.js";
import { esc } from "./ansicht.js";

const VOKAL = { a: [800, 1250, 2600], e: [480, 1900, 2600], i: [310, 2250, 3000], o: [480, 860, 2500], u: [340, 720, 2400], ä: [620, 1700, 2500], ö: [430, 1450, 2400], ü: [310, 1750, 2400], y: [310, 1750, 2400] };
const ZWEI = { au: "au", äu: "oi", eu: "oi", ei: "ai", ai: "ai", ie: "ii", ay: "ai", ow: "au", ou: "au", ee: "ii", oo: "uu" };
// hoch: Grundton in Hertz, kopf: kleiner Kopf klingt heller, takt: Länge einer Silbe, sprung: wie wild die Tonhöhe springt, rau: 0 bis 1
const STIMME = {
  polina: { hoch: 520, kopf: 1.5, takt: 0.2, sprung: 2, rau: 0, laut: 1.25 }, twi: { hoch: 300, kopf: 1.28, takt: 0.112, sprung: 5, rau: 0.35, laut: 0.85 }, berni: { hoch: 215, kopf: 1.12, takt: 0.165, sprung: 3, rau: 0, laut: 1.05 },
  pandoria: { hoch: 175, kopf: 1.05, takt: 0.125, sprung: 1, rau: 0.1, laut: 0.9, faellt: true }, koalaberni: { hoch: 150, kopf: 1.15, takt: 0.3, sprung: 1, rau: 0, laut: 0.8 }
};
const wuerfel = (saat) => () => { saat = (saat * 1664525 + 1013904223) >>> 0; return saat / 4294967296; };
const saatVon = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const hoeher = (f, halbtoene) => f * 2 ** (halbtoene / 12);

// Aus Text werden Silben: { v: Selbstlaute, zisch, knall, summ }
export function silben(text) {
  const t = text.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/…/g, "."), l = [];
  for (const m of t.matchAll(/([^aeiouyäöü\s.,!?–-]*)(äu|au|eu|ei|ai|ie|ay|ow|ou|ee|oo|[aeiouyäöü])([mn]?)/g)) l.push({ v: ZWEI[m[2]] || m[2], zisch: /s|z|f|v|h|x/.test(m[1]), knall: /[pbtdkgqc]/.test(m[1]), summ: !!m[3], pause: /[\s]/.test(t[m.index - 1] || "") });
  return l.slice(0, 16);
}

// ---------- Bausteine. c: Klangwerkstatt, z: wohin es geht, t: wann ----------
let rausch = null;
function rauschen(c) { if (rausch?.sampleRate === c.sampleRate) return rausch; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0), w = wuerfel(99); for (let i = 0; i < d.length; i++) d[i] = w() * 2 - 1; return (rausch = b); }
const huelle = (c, t, l, an, laut, aus = 0.05) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.setValueAtTime(laut, Math.max(t + an, t + l - aus)); g.gain.exponentialRampToValueAtTime(0.0001, t + l); return g; };
function hauch(c, z, t, l, laut, f, q = 0.8, f2 = f) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = huelle(c, t, l, Math.min(0.02, l / 4), laut, l * 0.6); s.buffer = rauschen(c); s.loop = true; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + l); s.connect(b).connect(g).connect(z); s.start(t, (t * 0.37) % 0.9); s.stop(t + l + 0.02); }
function ton(c, z, t, l, von, bis, laut, art = "sine", an = 0.005) { const o = c.createOscillator(), g = huelle(c, t, l, an, laut, l * 0.7); o.type = art; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + l * 0.9); o.connect(g).connect(z); o.start(t); o.stop(t + l + 0.02); return o; }
// Ein Laut mit Mund: Stimmbänder (Säge) durch drei Klangfarben, die von einem Selbstlaut zum nächsten gleiten
function laut(c, z, t, l, { f = [200], v = "a", kopf = 1, rau = 0, staerke = 1, an = 0.018, zitter = 0, schnarr = 0 }) {
  const o = c.createOscillator(), o2 = c.createOscillator(), mix = c.createGain(), g = huelle(c, t, l, an, 0.9 * staerke, Math.min(0.09, l * 0.4)); o.type = "sawtooth"; o2.type = "triangle"; mix.gain.value = 1;
  for (const x of [o, o2]) { x.frequency.setValueAtTime(f[0], t); f.slice(1).forEach((w, i) => x.frequency.linearRampToValueAtTime(w, t + (l * (i + 1)) / (f.length - 1))); if (rau) x.detune.value = x === o ? 0 : 18; }
  if (zitter) { const lfo = c.createOscillator(), tiefe = c.createGain(); lfo.frequency.value = 7; tiefe.gain.value = f[0] * zitter; lfo.connect(tiefe); tiefe.connect(o.frequency); tiefe.connect(o2.frequency); lfo.start(t); lfo.stop(t + l); }
  if (schnarr) { const lfo = c.createOscillator(), tiefe = c.createGain(); lfo.type = "square"; lfo.frequency.value = schnarr; tiefe.gain.value = 0.5; mix.gain.value = 0.5; lfo.connect(tiefe).connect(mix.gain); lfo.start(t); lfo.stop(t + l); }
  const grund = c.createGain(); grund.gain.value = 0.32; o2.connect(grund).connect(mix);
  [1, 0.62, 0.22].forEach((st, i) => { const b = c.createBiquadFilter(), a = c.createGain(); b.type = "bandpass"; b.Q.value = [5, 9, 11][i]; [...v].forEach((x, n, l2) => { const w = Math.min(7500, (VOKAL[x] || VOKAL.a)[i] * kopf); if (!n) b.frequency.setValueAtTime(w, t); else b.frequency.linearRampToValueAtTime(w, t + (l * n) / Math.max(1, l2.length - 1) * 0.85); }); a.gain.value = st * 1.5; o.connect(b).connect(a).connect(mix); });
  let aus = mix; if (rau) { const w = c.createWaveShaper(), k = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; k[i] = Math.tanh(x * (1 + rau * 5)) / Math.tanh(1 + rau * 5); } w.curve = k; mix.connect(w); aus = w; }
  aus.connect(g).connect(z); for (const x of [o, o2]) { x.start(t); x.stop(t + l + 0.03); }
}

// ---------- Wer wie klingt ----------
function rede(c, z, t, wer, text, schreit) {
  const S = STIMME[wer], l = silben(text), w = wuerfel(saatVon(wer + text)), frage = /\?/.test(text); let grund = hoeher(S.hoch, schreit ? 5 : 0);
  l.forEach((s, i) => {
    const letzte = i === l.length - 1, dauer = S.takt * (schreit ? 1.05 : 1) * (s.v.length > 1 ? 1.35 : 1) * (letzte ? 1.5 : 1), h = hoeher(grund, Math.round((w() - 0.5) * 2 * S.sprung) - (S.faellt ? (i / l.length) * 4 : 0));
    if (s.pause && i) t += S.takt * 0.35;
    if (s.zisch) { hauch(c, z, t, 0.045, 0.1 * S.laut, 5200, 1.2); t += 0.028; } if (s.knall) { hauch(c, z, t, 0.018, 0.16 * S.laut, 1500 * S.kopf, 1); t += 0.012; }
    const ende = letzte ? (frage ? 6 : schreit ? -3 : -5) : (w() - 0.5) * 3;
    laut(c, z, t, dauer, { f: [h, hoeher(h, ende * 0.3), hoeher(h, ende)], v: s.v, kopf: S.kopf, rau: S.rau + (schreit ? 0.4 : 0), staerke: S.laut * (schreit ? 1.1 : 0.8), zitter: letzte && schreit ? 0.035 : 0 }); t += dauer * 0.94;
  });
  return t;
}
const TIER = {
  // Grunzen: schnelles Schnarren, erst runter, dann mit Quietscher hoch
  jamescharlie(c, z, t, n) { for (let i = 0; i < n; i++) { laut(c, z, t, 0.13, { f: [150, 120], v: "oö", kopf: 1.25, schnarr: 34, rau: 0.5, staerke: 1.1 }); hauch(c, z, t, 0.12, 0.12, 900, 2, 500); laut(c, z, t + 0.12, 0.17, { f: [230, 520, 380], v: "üi", kopf: 1.5, schnarr: 40, rau: 0.35, staerke: 0.85 }); t += 0.46; } return t; },
  brownie(c, z, t, n) { for (let i = 0; i < n; i++) { hauch(c, z, t, 0.05, 0.22, 700, 1, 350); laut(c, z, t + 0.012, 0.15, { f: [250, 340, 190, 110], v: "uoa", kopf: 1.02, rau: 0.6, staerke: 1.25, an: 0.008 }); hauch(c, z, t + 0.14, 0.05, 0.1, 1400, 0.8, 900); t += 0.3; } return t; },
  katze(c, z, t, n) { for (let i = 0; i < n; i++) { laut(c, z, t, 0.62, { f: [430, 690, 720, 560, 380], v: "iaaou", kopf: 1.35, staerke: 0.8, an: 0.07, zitter: 0.02 }); t += 0.8; } return t; },
  koalaberni(c, z, t, n) { for (let i = 0; i < n; i++) { hauch(c, z, t, 0.55, 0.5, 420, 1.6, 900); laut(c, z, t + 0.05, 0.45, { f: [70, 82], v: "oö", kopf: 1.1, schnarr: 24, staerke: 0.8, an: 0.15 }); hauch(c, z, t + 0.72, 0.6, 0.3, 1500, 1.4, 600); ton(c, z, t + 0.78, 0.4, 900, 620, 0.11, "sine", 0.1); t += 1.55; } return t; }
};
const zaehl = (text, was) => Math.min(3, Math.max(1, (text.match(was) || []).length));
// Dinge: Plopp, Boing, Plumps, Herz, Fanfare, Karte
export const DING = {
  plopp(c, z, t) { ton(c, z, t, 0.09, 260, 720, 0.4); return t + 0.1; },
  boing(c, z, t) { const o = ton(c, z, t, 0.5, 190, 420, 0.32, "triangle"), l = c.createOscillator(), g = c.createGain(); l.frequency.setValueAtTime(22, t); l.frequency.linearRampToValueAtTime(9, t + 0.5); g.gain.setValueAtTime(110, t); g.gain.linearRampToValueAtTime(8, t + 0.5); l.connect(g).connect(o.frequency); l.start(t); l.stop(t + 0.5); return t + 0.5; },
  plumps(c, z, t) { ton(c, z, t, 0.22, 150, 48, 0.8); hauch(c, z, t, 0.08, 0.25, 300, 0.8, 120); return t + 0.25; },
  herz(c, z, t) { [659, 988].forEach((f, i) => { ton(c, z, t + i * 0.09, 0.4, f, f, 0.16); ton(c, z, t + i * 0.09, 0.25, f * 2, f * 2, 0.05); }); return t + 0.5; },
  fanfare(c, z, t) { [[392, 0, 0.13], [523, 0.13, 0.13], [659, 0.26, 0.13], [784, 0.39, 0.5]].forEach(([f, a, l]) => { ton(c, z, t + a, l, f, f, 0.12, "square", 0.01); ton(c, z, t + a, l, f / 2, f / 2, 0.14, "triangle", 0.01); }); return t + 0.9; },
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
export function ausgang(c, laut_ = 0.55) { const k = c.createDynamicsCompressor(), f = c.createBiquadFilter(), g = c.createGain(); k.threshold.value = -20; k.ratio.value = 5; k.attack.value = 0.004; k.release.value = 0.12; f.type = "lowpass"; f.frequency.value = 7200; g.gain.value = laut_; k.connect(f).connect(g).connect(c.destination); return k; }

// ---------- In der App ----------
// Bis Dario die Töne gehört hat, gibt es den Lautsprecher nur in der Vorschau
export const TOENE_DA = vorschau === "toene";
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
