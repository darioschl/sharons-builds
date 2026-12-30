// Kleine Geräusche: Jede Figur hat ihr eigenes Instrument und ein paar kurze Melodien (toene/*.mp3, echte Instrumente, siehe LIESMICH).
// Keine Stimmen. Teddy ist stumm, Menschen bekommen keinen Ton. Aus, bis man den Lautsprecher antippt.
import { vorschau } from "./vorschau.js";
import { esc } from "./ansicht.js";

// Welche Melodien es je Figur gibt. „frage“ geht am Ende nach oben, „laut“ ist schneller und kräftiger, „kurz“ für ein, zwei Wörter
export const MELODIEN = {
  polina: ["a", "b", "c", "frage", "laut"], berni: ["a", "b", "c", "kurz", "frage", "laut"], twi: ["a", "b", "c", "kurz", "frage", "laut"], pandoria: ["a", "b", "c", "kurz", "frage", "laut"],
  koalaberni: ["a", "b", "frage"], jamescharlie: ["a", "b", "c"], brownie: ["a", "b", "c"], fred: ["a", "b"], duff: ["a", "b"], bande: ["a", "b", "c"]
};
export const DING = { herz: ["a", "b"], plumps: ["a"], plopp: ["a"], boing: ["a"], karte: ["a"], fanfare: ["a"] };
const BANDE = ["shiggy", "buschi", "blinzel", "kritzi", "wardi"], ZAEHLT = { jamescharlie: /oink/gi, brownie: /wuff/gi };
const summe = (t) => [...t].reduce((n, z) => (n * 31 + z.charCodeAt(0)) >>> 0, 7);

// Sucht zu dem, was jemand sagt, die passende Melodie. Derselbe Satz klingt immer gleich.
export function melodie(wer, text = "", laut = false) {
  if (DING[wer]) return `${wer}-${DING[wer][Math.floor(Math.random() * DING[wer].length)]}`;
  const w = BANDE.includes(wer) ? "bande" : wer, da = MELODIEN[w], rein = text.replace(/\([^)]*\)/g, "").trim(); if (!da) return "";
  if (ZAEHLT[w]) return `${w}-${"abc"[Math.min(3, Math.max(1, (text.match(ZAEHLT[w]) || []).length)) - 1]}`;
  if (laut && da.includes("laut")) return `${w}-laut`;
  if (/\?\s*!*$/.test(rein) && da.includes("frage")) return `${w}-frage`;
  if (rein.length < 11 && da.includes("kurz")) return `${w}-kurz`;
  const abc = da.filter((x) => x.length === 1); return `${w}-${abc[summe(text) % abc.length]}`;
}

// ---------- In der App ----------
// Bis Dario die Töne gehört hat, gibt es den Lautsprecher nur in der Vorschau
export const TOENE_DA = vorschau === "toene";
const MERK = "sharon-ton", PEGEL = 0.8;
let an = false, c = null, ziel = null, frei = 0;
const geladen = new Map();
try { an = TOENE_DA || localStorage.getItem(MERK) === "1"; } catch {}
export const tonAn = () => TOENE_DA && an;
const hole = (n) => { if (!geladen.has(n)) geladen.set(n, fetch(`toene/${n}.mp3`).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then((b) => new Promise((ja, nein) => c.decodeAudioData(b, ja, nein))).catch(() => { geladen.delete(n); return null; })); return geladen.get(n); };
// Ein Handy lässt Töne erst nach dem ersten Tippen zu. „ambient“: Der Stummschalter gilt, und Musik im Hintergrund läuft weiter.
function wecke() {
  if (!tonAn()) return; const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = "ambient";
    if (!c) { c = new K(); ziel = c.createGain(); ziel.gain.value = PEGEL; ziel.connect(c.destination); for (const [w, l] of Object.entries({ ...MELODIEN, ...DING })) for (const x of l) hole(`${w}-${x}`); }
    if (c.state !== "running") c.resume();
  } catch {}
}
// Wer etwas sagt oder was gerade passiert. Reden zwei zugleich, wartet der zweite, bis die Melodie des ersten fast ausgeklungen ist.
export async function klinge(wer, text = "", laut = false) {
  if (!tonAn() || c?.state !== "running" || document.hidden) return "";
  const n = melodie(wer, text, laut); if (!n) return "";
  const soll = c.currentTime, b = await hole(n); if (!b || !tonAn() || c.currentTime - soll > 0.6) return "";
  const jetzt = c.currentTime + 0.01, ding = !!DING[wer], t = ding ? jetzt : Math.max(jetzt, Math.min(frei, jetzt + 0.5)), q = c.createBufferSource(); q.buffer = b; q.connect(ziel); q.start(t);
  if (!ding) frei = t + b.duration - 1.1; return n;
}
const BILD = (x) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>${x ? '<path d="M15 9.200a4 4 0 0 1 0 5.600M17.600 6.800a7.500 7.500 0 0 1 0 10.400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M15.500 9.500l5 5M20.500 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
export const tonknopf = () => (TOENE_DA ? `<button type="button" class="tonknopf" aria-pressed="${an}" aria-label="${esc(an ? "Töne ausschalten" : "Töne einschalten")}">${BILD(an)}</button>` : "");
if (TOENE_DA && globalThis.document?.addEventListener) {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(".tonknopf"); if (!b) return wecke(); an = !an; try { if (vorschau === null) localStorage.setItem(MERK, an ? "1" : "0"); } catch {}
    b.setAttribute("aria-pressed", an); b.setAttribute("aria-label", an ? "Töne ausschalten" : "Töne einschalten"); b.innerHTML = BILD(an); wecke(); if (an) setTimeout(() => klinge("polina", "Pau!"), 250);
  }, true);
}
