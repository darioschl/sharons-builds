// Kleine Helfer für alle Übungen: mischen, Takt, Punktleiste, Vorspann, Ergebnis und die Serie aus mehreren Aufgaben.
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";
import { zeichen } from "./zeichen.js";
import { merkeSterne, sterne, sternzeile } from "./lernen.js";
import { neu, inhaltVon } from "./blatt.js";

export const misch = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const zufall = (a, b) => a + Math.random() * (b - a), eins = (l) => l[Math.floor(Math.random() * l.length)], suche = (s) => inhaltVon().querySelector(s);
export const herzchen = (n) => (n ? `<p class="plus">${zeichen("herz")} ${n} Herzen für dich</p>` : "");
export const vorher = (wer, titel, text, knopf = "Los!") => `<div class="q-ende vorher">${figur(wer)}<b class="klein">${esc(titel)}</b><p>${esc(text)}</p><button type="button" class="haupt" data-u="los">${knopf}</button></div>`;
export function ergebnis(wer, id, n, zahl, text) {
  const plus = merkeSterne(id, n);
  return `<div class="q-ende">${figur(wer)}${sternzeile(n)}${zahl ? `<b>${zahl}</b>` : ""}<p>${esc(text)}</p>${herzchen(plus)}<button type="button" class="haupt" data-u="los">Nochmal</button><button type="button" class="leise" data-u="liste">Andere Übung</button></div>`;
}
export function takt(fn) {
  let an = true, zuletzt = null;
  const bild = (t) => { if (!an) return; const dt = Math.min(0.05, zuletzt === null ? 0 : (t - zuletzt) / 1000); zuletzt = t; fn(dt); if (an) requestAnimationFrame(bild); };
  requestAnimationFrame(bild);
  return () => { an = false; };
}
// Punktleiste: grün getroffen, orange daneben
export const punkte = (l, n) => `<div class="q-stand" role="img" aria-label="${l.filter(Boolean).length} von ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < l.length ? (l[i] ? "ok" : "ne") : i === l.length ? "da" : ""}"></i>`).join("")}</div>`;

// Mehrere Aufgaben nacheinander. Jede Aufgabe ist { html(), da(feld, fertig), klick(knopf, fertig), zu() } und meldet sich mit fertig(gut, text, titel).
// marken: ab wie vielen richtigen es 3, 2 und 1 Stern gibt. lob: Text für 3, 2, 1 und 0 Sterne
export function serie({ id, titel, farbe, wer, start, N, zieh, marken, lob, zurueck, zu, vorab = "" }) {
  let stand = "vor", l = [], a = null, offen = false;
  const fertig = (gut, text = "", kopf) => {
    if (!offen || stand !== "spiel") return;
    offen = false; l.push(!!gut);
    const o = suche("#s-stand"), d = suche("#s-danach"); if (!d) return;
    o.innerHTML = punkte(l, N);
    d.innerHTML = `<div class="q-danach" role="status"><div class="erklaer schmal">${figur(a.wer || wer)}<div><p><b>${esc(kopf || (gut ? eins(["Richtig!", "Genau!", "Stark!", "Super!"]) : "Knapp daneben."))}</b> ${esc(text)}</p></div></div><button type="button" class="haupt" data-u="weiter">${l.length >= N ? "Ergebnis" : "Weiter"}</button></div>`;
    d.querySelector("button").focus({ preventScroll: true }); d.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  const weiter = () => { a?.zu?.(); if (l.length >= N) { stand = "aus"; a = null; return neu(false); } a = zieh(l.length); offen = true; stand = "spiel"; neu(false); a.da?.(suche("#s-aufgabe"), fertig); };
  return { titel, farbe, zu: () => { a?.zu?.(); stand = "zu"; zu?.(); },
    male: () => {
      if (stand === "vor") return vorher(wer, start[0], start[1]) + vorab;
      if (stand === "aus") { const n = l.filter(Boolean).length, s = marken.findIndex((m) => n >= m), w = s < 0 ? 0 : 3 - s; return ergebnis(wer, id, w, `${n} von ${N}`, lob[3 - w]); }
      return `<div id="s-stand">${punkte(l, N)}</div><div id="s-aufgabe" class="s-aufgabe">${a.html()}</div><div id="s-danach"></div>`;
    },
    klick: (b) => {
      const u = b?.dataset.u;
      if (u === "los") { l = []; weiter(); } else if (u === "weiter") weiter(); else if (u === "liste") zurueck(); else if (b && stand === "spiel" && (offen || a.auch?.(b))) a.klick?.(b, fertig);
    } };
}
// Eine Frage mit Antworten zum Antippen. wahl: [[text, gut, reaktion]], bild oben drüber
export function auswahl({ bild = "", frage, wahl, klasse = "", unten = "", wer, knopf = (t) => esc(t) }) {
  return { wer, html: () => `${bild}<h3 class="q-frage links">${esc(frage)}</h3><div class="q-wahl ${klasse}">${wahl.map(([t], i) => `<button type="button" data-w="${i}">${knopf(t)}</button>`).join("")}</div>${unten}`,
    klick: (b, fertig) => {
      if (b.dataset.w === undefined) return;
      const i = Number(b.dataset.w);
      suche("#s-aufgabe").querySelectorAll("[data-w]").forEach((x) => { x.disabled = true; const g = wahl[Number(x.dataset.w)][1]; x.className = g ? "ok" : x === b ? "ne" : ""; });
      fertig(wahl[i][1], wahl[i][2]);
    } };
}
export { sterne, sternzeile, merkeSterne };
