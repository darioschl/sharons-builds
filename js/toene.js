// Soundeffekte: echte Aufnahmen aus toene/ (Herkunft steht im LIESMICH), keine Stimmen. Was wann klingt, sagt für Filme js/klang.js.
// Aus, bis man den Lautsprecher antippt. Der Stummschalter am Handy gilt auch hier.
import { vorschau } from "./vorschau.js";
import { braucht, faellig, tonspur } from "./klang.js";
import { KLAENGE } from "./klangliste.js";

// Bis Dario die Töne gehört hat, gibt es den Lautsprecher nur in der Vorschau
export const TOENE_DA = vorschau === "toene";
const MERK = "sharon-ton", PEGEL = 0.9;
let an = false, c = null, ziel = null;
const geladen = new Map();
try { an = TOENE_DA || localStorage.getItem(MERK) === "1"; } catch {}
export const tonAn = () => TOENE_DA && an;
const hole = (n) => { if (!geladen.has(n)) geladen.set(n, fetch(new URL(`../toene/${n}.mp3`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then((b) => new Promise((ja, nein) => c.decodeAudioData(b, ja, nein))).then((b) => { geladen.set(n, b); return b; }).catch(() => { geladen.delete(n); return null; })); return geladen.get(n); };
// Ein Handy lässt Töne erst nach dem ersten Tippen zu. „ambient“: Musik im Hintergrund läuft weiter.
function wecke() {
  if (!tonAn()) return; const K = globalThis.AudioContext || globalThis.webkitAudioContext; if (!K) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = "ambient";
    if (!c) {
      c = new K(); const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 3; k.attack.value = 0.004; k.release.value = 0.18;
      ziel = c.createGain(); ziel.gain.value = PEGEL; ziel.connect(k).connect(c.destination); for (const n of ["blase", "tapp", "glitzer", "rums", "ritsch", "umdrehen", "tada"]) hole(n);
    }
    if (c.state !== "running") c.resume();
  } catch {}
}
const laeuft = () => tonAn() && c?.state === "running" && !document.hidden;
function spiel(b, laut, tempo, wohin = ziel, schleife = false) { const q = c.createBufferSource(), g = c.createGain(); q.buffer = b; q.loop = schleife; q.playbackRate.value = tempo; g.gain.value = laut; q.connect(g).connect(wohin); q.start(); return { q, g }; }
// Ein einzelnes Geräusch in der App, etwa wenn eine Karte umgedreht wird
export async function klinge(name, laut = 1, tempo = 1) {
  if (!laeuft() || !KLAENGE[name]) return ""; const soll = c.currentTime, b = await hole(name); if (!b || !laeuft() || c.currentTime - soll > 0.6) return ""; spiel(b, laut, tempo); return name;
}

// Der Ton zu einem Film. takt() kommt bei jedem Bild und startet, was seit dem letzten Bild dran war.
export class FilmTon {
  constructor(film) { this.film = film; this.d = film.d; this.offen = new Map(); }
  takt(von, bis) {
    if (!laeuft()) return this.still();
    if (!this.spur) { this.spur = tonspur(this.film); for (const n of braucht(this.spur)) hole(n); }
    if (!this.aus) { this.aus = c.createGain(); this.aus.connect(ziel); }
    if (bis >= von ? bis - von < 0.5 : bis < 0.5 && von > this.d - 0.5) for (const [, n, g, r] of faellig(this.spur.stellen, von, bis, this.d)) { const b = geladen.get(n); if (b?.duration) spiel(b, g, r || 1, this.aus); }
    this.spur.schleifen.forEach(([a, z, n, g], i) => {
      const soll = bis >= a && bis < z - 0.02, da = this.offen.get(i);
      if (soll && !da) { const b = geladen.get(n); if (b?.duration) { const s = spiel(b, 0, 1, this.aus, true); s.g.gain.linearRampToValueAtTime(g, c.currentTime + 0.25); this.offen.set(i, s); } }
      else if (!soll && da) { this.offen.delete(i); ausblenden(da); }
    });
  }
  still() { if (!this.aus) return; const a = this.aus; this.aus = null; for (const s of this.offen.values()) ausblenden(s); this.offen.clear(); try { a.gain.setTargetAtTime(0, c.currentTime, 0.05); setTimeout(() => a.disconnect(), 400); } catch {} }
}
const ausblenden = ({ q, g }) => { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, 0.08); q.stop(c.currentTime + 0.45); } catch {} };

const BILD = (x) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linejoin="round"/>${x ? '<path d="M15 9.200a4 4 0 0 1 0 5.600M17.600 6.800a7.500 7.500 0 0 1 0 10.400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<path d="M15.500 9.500l5 5M20.500 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
const NAME = () => (an ? "Töne ausschalten" : "Töne einschalten");
export const tonknopf = (klasse = "") => (TOENE_DA ? `<button type="button" class="tonknopf ${klasse}" aria-pressed="${an}" aria-label="${NAME()}">${BILD(an)}</button>` : "");
if (TOENE_DA && globalThis.document?.addEventListener) {
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.(".tonknopf"); if (!b) return wecke(); e.stopPropagation(); e.preventDefault(); an = !an; try { if (vorschau === null) localStorage.setItem(MERK, an ? "1" : "0"); } catch {}
    for (const x of document.querySelectorAll(".tonknopf")) { x.setAttribute("aria-pressed", an); x.setAttribute("aria-label", NAME()); x.innerHTML = BILD(an); } wecke(); if (an) setTimeout(() => klinge("plopp3"), 250);
  }, true);
}
