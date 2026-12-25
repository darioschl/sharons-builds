// Aufgaben auf der Karte: Bild mit Köpfen, Nadel setzen und auflösen.
import { esc } from "./ansicht.js";
import { kartenGrund, kopf } from "./szenen.js";
import { suche } from "./helfer.js";

export const kartenbild = ({ seite = 0, innen = "", id = "k-bild", tippen = false, nebel = "" }) => `<svg class="lbild karte${tippen ? " tippbar" : ""}" id="${id}" viewBox="0 0 240 240" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="Karte">${kartenGrund(seite)}${nebel}<g class="k-innen">${innen}</g><g class="k-nadel"></g></svg>`;
// Eigene Leute blau, Gegner rot, „Du“ immer obenauf. Liste: [Champion, x, y]
export const koepfe = (wir, sie, ich, r = 10) => { const l = [...sie.map((p) => [...p, 1]), ...wir.filter((p) => p[0] !== ich).map((p) => [...p, 0]), ...wir.filter((p) => p[0] === ich).map((p) => [...p, 2])]; return l.map(([n, x, y, s]) => { const rand = s === 2 ? r + 14 : r + 2; return s === 2 ? kopf("du", Math.max(r + 2, Math.min(238 - r, x)), Math.max(r + 2, Math.min(240 - rand - 4, y)), 0, n, r) : kopf(n, Math.max(r + 2, Math.min(238 - r, x)), Math.max(r + 2, Math.min(238 - r, y)), s, "", r); }).join(""); };
// Wo ein Punkt liegt, in Worten. Seite 1 heißt, ihr seid oben rechts.
export function gegend(x, y, seite = 0) {
  const p = [["oben auf der Lane", 34, 34], ["oben auf der Lane", 20, 100], ["oben auf der Lane", 100, 20], ["in der Mitte", 120, 120], ["in der Mitte", 95, 145], ["in der Mitte", 145, 95], ["unten auf der Lane", 206, 206], ["unten auf der Lane", 140, 220], ["unten auf der Lane", 220, 140], ["bei der Baron-Grube", 82, 72], ["bei der Drachengrube", 159, 169], ["@0 oben", 58, 108], ["@0 unten", 118, 178], ["@1 oben", 122, 62], ["@1 unten", 182, 132], ["in der Nähe der Basis", 30, 210], ["in der Nähe der Basis", 210, 30]];
  const t = p.sort((a, b) => Math.hypot(a[1] - x, a[2] - y) - Math.hypot(b[1] - x, b[2] - y))[0][0];
  return t.replace(/^@(\d)/, (_, n) => (Number(n) === seite ? "in eurem Wald" : "im Wald der Gegner"));
}
export const wo = (svg, e) => { const r = svg.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 240, ((e.clientY - r.top) / r.height) * 240]; };
const nadel = (x, y) => `<g class="nadel" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0C-9-12-11-16-11-21a11 11 0 0 1 22 0C11-16 9-12 0 0z"/><circle cy="-21" r="4.500"/></g>`;

// Nadel setzen: ziel [x, y], weit: bis wohin es zählt, loese(abstand) → [text, Zeichnung], knopf: Aufschrift zum Bestätigen
export function nadelAufgabe({ kopfzeile = "", frage, seite, innen, ziel, weit, loese, knopf, unten = "", wer }) {
  let da = null;
  return { wer, html: () => `${kopfzeile}<h3 class="q-frage links">${esc(frage)}</h3>${kartenbild({ seite, innen, tippen: true })}${unten}<button type="button" class="haupt" data-n="ok" disabled>Tipp auf die Karte</button>`,
    da: (feld) => { const s = feld.querySelector("#k-bild"), setze = (e) => { if (!s.classList.contains("tippbar")) return; const [x, y] = wo(s, e); da = [Math.max(4, Math.min(236, x)), Math.max(24, Math.min(238, y))]; s.querySelector(".k-nadel").innerHTML = nadel(...da); const b = feld.querySelector("[data-n]"); b.disabled = false; b.textContent = knopf; }; s.addEventListener("pointerdown", (e) => { e.preventDefault(); setze(e); }); s.addEventListener("pointermove", (e) => { if (e.buttons) setze(e); }); },
    klick: (b, fertig) => {
      if (b.dataset.n !== "ok" || !da) return;
      const d = Math.hypot(da[0] - ziel[0], da[1] - ziel[1]), [text, bild] = loese(d), s = suche("#k-bild");
      s.classList.remove("tippbar"); b.remove();
      s.querySelector(".k-nadel").innerHTML = `<circle class="trefferkreis" cx="${ziel[0]}" cy="${ziel[1]}" r="${weit}"/><path class="pfeil ${d <= weit ? "" : "r"}" d="M${da[0].toFixed(1)} ${da[1].toFixed(1)}L${ziel[0]} ${ziel[1]}"/>${bild}${nadel(...da)}`;
      fertig(d <= weit, text, d <= weit / 2 ? "Volltreffer!" : d <= weit ? "Getroffen!" : d <= weit * 1.7 ? "Knapp daneben." : "Weit daneben.");
    } };
}
