// „Berni und Twi“: kurze Comics mit vier Bildern. Alle paar Runden gibt es eine neue Folge, gesammelt werden sie im Comicheft.
import { esc } from "./ansicht.js";
import { alltag, LOS, merkeAlltag } from "./alltag.js";
import { inhaltVon, neu } from "./blatt.js";
import { szene, tierlaut, tonZu } from "./buehne.js";
import { puppe } from "./puppen.js";
import { schautNur } from "./stand.js";
import { FOLGEN } from "./serientexte.js";
import { gemalt } from "./zeichen.js";
import { echte } from "./ziele.js";

const ALLE = 4; // so viele Runden liegen zwischen zwei Folgen
const BREIT = { berni: 37, twi: 40, polina: 44, pandoria: 32, teddy: 28, jamescharlie: 29, koalaberni: 36, brownie: 42, dario: 28, sharon: 35, fred: 40, duff: 46 }, HOCH = { dario: -14, sharon: -8 };
const DECKE = '<svg class="s-decke" viewBox="0 0 400 110" preserveAspectRatio="none" aria-hidden="true" stroke="#1d1322" stroke-width="2.600"><path fill="#8f7be8" d="M18 22Q110 4 200 20T382 16V114H18Z"/><path fill="#c7b8ff" d="M18 22Q110 4 200 20T382 16V40Q290 26 200 44T18 46Z"/></svg>';
// Aus der Kurzschrift in serientexte.js wird ein Bild
export function lies(bild) {
  const [grund, wer = "", sagt = "", was = "", mehr = ""] = bild.split(/;\s*/), figuren = [];
  const teile = [sagt, was, mehr].filter(Boolean), blasen = [], dinge = [];
  for (const f of wer.split(/,\s*/).filter(Boolean)) {
    const [name, x, ...rest] = f.split(" "), o = { wer: name, x: Number(x), b: BREIT[name], y: HOCH[name] ?? 3 };
    for (const r of rest) { const [k, v] = r.split("="); if (v !== undefined) o[k] = k === "hut" || k === "bild" ? v : Number(v); else if (r === "flip") o.flip = true; else { const [a, m] = r.split("/"); o.augen = a === "smile" || a === "zunge" ? "froh" : a; o.mund = m; } }
    figuren.push(o);
  }
  for (const t of teile) {
    const s = /^([!?]?)([a-z]*|#): (.*)$/s.exec(t);
    if (!s) { for (const d of t.split(/,\s*/)) { const [name, x, ...rest] = d.split(" "); dinge.push({ was: name, x: Number(x), ...Object.fromEntries(rest.map((r) => { const [k, v] = r.split("="); return [k, Number(v)]; })) }); } continue; }
    const [, art, name, text] = s, kasten = t.startsWith("#"), f = figuren.find((x) => x.wer === name);
    blasen.push({ t: text, art: kasten ? "text" : art === "!" ? "laut" : art === "?" ? "denkt" : "", f, en: name === "pandoria" });
  }
  const zwei = blasen.length > 1;
  for (const [i, b] of blasen.entries()) {
    const breit = b.art === "text" ? 60 : zwei ? 50 : b.t.length < 22 ? 46 : b.t.length < 48 ? 64 : 82, fx = b.f?.x ?? 50, x = Math.min(98 - breit / 2, Math.max(2 + breit / 2, zwei ? (fx < 50 ? 27 : 73) : fx));
    Object.assign(b, { b: b.art === "text" ? 0 : breit, x: b.art === "text" ? 50 : x, y: zwei && i ? 22 : 4, wo: fx < x - breit * 0.18 ? "links" : fx > x + breit * 0.18 ? "rechts" : "mitte" });
  }
  // Im Bett liegt, wer erhöht steht. Alle anderen stehen davor.
  if (grund === "bett") for (const f of figuren) f.vorne = f.y < 8;
  return { grund, figuren, blasen, dinge, vorn: grund === "bett" ? DECKE : "" };
}
// Wie viele Folgen es bisher gibt. Die erste liegt gleich nach der ersten Runde da.
export const erschienen = (l) => { const n = echte(l).filter((r) => r.zeit >= LOS).length; return n ? Math.min(FOLGEN.length, 1 + Math.floor((n - 1) / ALLE)) : 0; };
export const bisNaechste = (l) => { const n = echte(l).filter((r) => r.zeit >= LOS).length; return erschienen(l) >= FOLGEN.length ? 0 : n ? ALLE - ((n - 1) % ALLE) : 1; };
export const neueFolge = (l) => erschienen(l) > (alltag().folge || 0);

export function folge(i) {
  const [titel, ...bilder] = FOLGEN[i];
  return `<article class="comic"><header><small>Berni und Twi, Folge ${i + 1}</small><h3>${esc(titel)}</h3></header><div class="c-bilder">${bilder.map((b) => szene(lies(b))).join("")}</div></article>`;
}
// Aufschlagen, umblättern, und dann meldet sich der Erste, der in der Folge etwas ruft
function klingt(i, auf) {
  const el = inhaltVon().querySelector(".comic"); if (!el) return; const blasen = FOLGEN[i].slice(1).flatMap((b) => lies(b).blasen).filter((b) => b.art !== "text"), l = blasen.map((b) => tierlaut(b.t, 0.8)).find((x) => x.length) || [[0, blasen.some((b) => b.art === "laut") ? "blase2" : "blase", 0.45]];
  tonZu(el).folge([[0, auf ? "buch" : "blatt", 0.55], ...l.slice(0, 3).map(([ms, ...x]) => [ms + 620, ...x])]);
}
export function serienSeite(l, { ruhig, fertig, ganz = false }) {
  const n = erschienen(l); let i = ganz ? n - 1 : Math.min(n - 1, alltag().folge || 0);
  const gelesen = () => { if (!schautNur() && i + 1 > (alltag().folge || 0)) merkeAlltag({ folge: i + 1 }); };
  return { titel: "Berni und Twi", farbe: "beere", zu: fertig, da: () => { gelesen(); klingt(i, true); },
    male: () => (!n ? `<p class="mitte">Die erste Folge erscheint nach deiner nächsten Runde.</p><div class="c-leer">${puppe("berni", { augen: "gross", mund: "lach" })}${puppe("twi", { augen: "schock", mund: "schrei" })}</div>`
      : `${folge(i)}<div class="t-blaettern"><button type="button" class="leise" data-t="-1" data-fokus="t-1"${i ? "" : " disabled"}>Zurück</button><span>Folge ${i + 1} von ${n}</span><button type="button" class="leise" data-t="1" data-fokus="t1"${i < n - 1 ? "" : " disabled"}>Weiter</button></div>${i === n - 1 && bisNaechste(l) ? `<p class="mitte klein">Die nächste Folge kommt in ${bisNaechste(l) === 1 ? "einer Runde" : `${bisNaechste(l)} Runden`}.</p>` : ""}`),
    klick: (b) => {
      if (!b?.dataset.t) return;
      i += Number(b.dataset.t); gelesen(); neu(false); klingt(i);
      if (!ruhig.matches) inhaltVon().querySelectorAll(".szenchen").forEach((s, j) => s.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 240, delay: j * 90, fill: "backwards", easing: "ease-out" }));
    } };
}
export const heftbild = () => gemalt("-6 -6 112 112", '<g transform="rotate(6 50 50)"><path fill="#ffd257" d="M16 8H84V92H16Z"/><path fill="#fff" stroke-width="2.600" d="M24 30H48V56H24ZM52 30H76V56H52ZM24 60H48V84H24ZM52 60H76V84H52Z"/><path fill="#ff5d8f" stroke-width="2.600" d="M22 13H78V25H22Z"/><circle cx="36" cy="46" r="6" fill="#9a5a30" stroke-width="2.400"/><circle cx="64" cy="46" r="7" fill="#e9d7a4" stroke-width="2.400"/><path fill="#7fd6ff" stroke-width="2" d="M28 64H44V70H34L31 74V70H28Z"/><path fill="#ff8fb5" stroke-width="2" d="M64 80C56 74 56 66 60 66C63 66 64 69 64 70C64 69 65 66 68 66C72 66 72 74 64 80Z"/></g>', "heftbild");
