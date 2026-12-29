// Was rund ums Spielen passiert: der Beutel nach einer Runde, der Glücksbringer davor, das Tagebuch am nächsten Morgen.
// Hier liegt nur, was sie davon schon geöffnet hat. Alles andere wird aus den Runden ausgerechnet.
import { sichere } from "./stand.js";
import { probe, vorschau } from "./vorschau.js";
import { echte, tag } from "./ziele.js";

export const LOS = Date.parse("2026-12-28T05:00:00+01:00"); // ab hier gibt es Beutel, Tagebuch und alles andere in dieser Datei
let A = { beutel: LOS };
try { const alt = !probe && JSON.parse(localStorage.getItem("sharon-alltag")); if (alt && typeof alt === "object") A = { ...A, ...alt }; } catch {}
export const alltag = () => A;
export const merkeAlltag = (x) => { A = { ...A, ...x }; sichere("sharon-alltag", A); };

export const ende = (r) => (r.zeit || 0) + (r.dauer || 0) * 1000;
// Ein Spielabend geht bis fünf Uhr morgens
export const abend = (ms) => tag(ms - 5 * 36e5);
// Fest ausgewürfelt: Derselbe Text ergibt immer dieselbe Zahl zwischen 0 und 1
export function zufall(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export const waehle = (l, text) => l[Math.floor(zufall(text) * l.length)];
// Reihenfolge ohne Wiederholung: Erst wenn alle dran waren, fängt es neu gemischt von vorne an
const gemischt = new Map();
export function derReiheNach(l, name, n) {
  const runde = Math.floor(n / l.length), k = `${name}${runde}`;
  if (!gemischt.has(k)) gemischt.set(k, l.map((_, i) => i).sort((a, b) => zufall(`${k}.${a}`) - zufall(`${k}.${b}`)));
  return l[gemischt.get(k)[n % l.length]];
}

// ---------- Beutel ----------
// In der Vorschau liegen die letzten Runden im Beutel: ?vorschau=beutel oder ?vorschau=beutel3
const wie = vorschau === "theater" ? [0, 4] : /^beutel(\d*)$/.exec(vorschau || "");
if (wie) A.beutel = -1;
const grenze = (runden) => (A.beutel === -1 ? (echte(runden)[Number(wie[1] || 1)]?.zeit || 0) : A.beutel);
// Runden, die noch im Beutel stecken, und die, die in Zuhause schon zählen
export const imBeutel = (runden) => { const g = grenze(runden); return echte(runden).filter((r) => (r.zeit || 0) > g); };
export const ausgeleert = (runden) => { const g = grenze(runden); return runden.filter((r) => (r.zeit || 0) <= g); };
export const leere = (runden) => merkeAlltag({ beutel: Math.max(LOS, ...runden.slice(0, 3).map((r) => r.zeit || 0)) });
