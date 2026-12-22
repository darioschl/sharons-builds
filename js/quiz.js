// Quiz mit fünf Fragen. Jede richtige Antwort bringt ein Herz, bis zu fünf am Tag.
import { esc } from "./ansicht.js";
import { bilder } from "./bilder.js";
import { CHAMPIONS } from "./champions.js";
import { figur } from "./figuren.js";
import { zeichen } from "./zeichen.js";
import { oeffne, neu, schliesse } from "./blatt.js";
import { tag } from "./ziele.js";

const klein = (n) => n.toLowerCase().replace(/[^a-z]/g, "");
const misch = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const AM_TAG = 5;
let konto = { herzen: 0, tag: "", heute: 0 };
try { const k = JSON.parse(localStorage.getItem("sharon-quiz")); if (Number.isInteger(k?.herzen)) konto = k; } catch {}
export const quizHerzen = () => konto.herzen;
function gutschrift(n) {
  const h = tag(Date.now());
  if (konto.tag !== h) konto = { ...konto, tag: h, heute: 0 };
  const plus = Math.max(0, Math.min(n, AM_TAG - konto.heute));
  konto = { ...konto, heute: konto.heute + plus, herzen: konto.herzen + plus };
  try { localStorage.setItem("sharon-quiz", JSON.stringify(konto)); } catch {}
  return plus;
}

export function fragen({ S, setup, daten }) {
  const c = setup.champion, F = { herz: null };
  const wer = () => { const [r, ...f] = misch(CHAMPIONS).slice(0, 3); return { frage: "Wer ist das?", bild: `<img class="q-champion" src="bilder/champions/${klein(r)}.webp" alt="">`, richtig: r, falsch: f, danach: daten.tipps[r] || "" }; };
  const tasten = () => { const [t, n, was] = misch(S.champions[c].slice(1))[0]; return { frage: `Auf welcher Taste liegt „${n}“?`, bild: `<img src="bilder/faehigkeiten/${c.toLowerCase()}-${t.toLowerCase()}.webp" alt="">`, richtig: t, falsch: ["Q", "W", "E", "R"].filter((x) => x !== t), danach: was, fest: true }; };
  const item = () => { const l = misch([...new Set(Object.values(daten.setups).flatMap((s) => s.weg))].filter((n) => n !== "@" && bilder[n])).slice(0, 3); return { frage: "Welches Item ist das?", bild: `<img src="${esc(bilder[l[0]])}" alt="">`, richtig: daten.namen[l[0]], falsch: l.slice(1).map((n) => daten.namen[n]), danach: "" }; };
  const wissen = misch(S.fragen).slice(0, 2).map(([f, [r, ...x], d]) => ({ frage: f, richtig: r, falsch: x, danach: d }));
  return misch([wer(), Math.random() < 0.5 ? tasten() : wer(), item(), ...wissen]).map((f) => ({ ...f, wahl: f.fest ? ["Q", "W", "E", "R"] : misch([f.richtig, ...f.falsch]) }));
}

export function starteQuiz(p) {
  let l = fragen(p), i = 0, gewaehlt = null, richtig = 0, plus = 0, fertig = false;
  const LOB = ["Kopf hoch, beim nächsten Mal klappt es!", "Ein guter Anfang!", "Schon ganz schön schlau!", "Richtig gut!", "Fast alles richtig!", "Alles richtig! Du bist ein Profi."];
  oeffne({ titel: "Quiz", farbe: "minze", zu: () => p.fertig?.(),
    male: () => {
      if (fertig) return `<div class="q-ende">${figur("twi")}<b>${richtig} von ${l.length}</b><p>${LOB[richtig]}</p>${plus ? `<p class="plus">${zeichen("herz")} ${plus} ${plus === 1 ? "Herz" : "Herzen"} für dich</p>` : "<p>Deine Quiz-Herzen für heute hast du schon.</p>"}<button type="button" class="haupt" data-q="neu">Nochmal</button><button type="button" class="leise" data-q="zu">Fertig</button></div>`;
      const f = l[i];
      return `<div class="q-stand" role="img" aria-label="Frage ${i + 1} von ${l.length}">${l.map((x, k) => `<i class="${k < i || (k === i && gewaehlt !== null) ? (x.ok ? "ok" : "ne") : k === i ? "da" : ""}"></i>`).join("")}</div>
        ${f.bild ? `<div class="q-bild">${f.bild}</div>` : ""}<h3 class="q-frage">${esc(f.frage)}</h3>
        <div class="q-wahl${f.fest ? " tasten" : ""}">${f.wahl.map((w) => `<button type="button" data-w="${esc(w)}"${gewaehlt === null ? "" : ` disabled class="${w === f.richtig ? "ok" : w === gewaehlt ? "ne" : ""}"`}>${esc(w)}</button>`).join("")}</div>
        ${gewaehlt === null ? "" : `<div class="q-danach" role="status"><p><b>${gewaehlt === f.richtig ? "Richtig!" : `Es ist ${esc(f.richtig)}.`}</b> ${esc(f.danach)}</p><button type="button" class="haupt" data-q="weiter">${i === l.length - 1 ? "Ergebnis" : "Weiter"}</button></div>`}`;
    },
    klick: (b, e) => {
      if (b?.dataset.w && gewaehlt === null) { gewaehlt = b.dataset.w; l[i].ok = gewaehlt === l[i].richtig; richtig += l[i].ok; neu(); document.querySelector("[data-q=weiter]")?.focus({ preventScroll: true }); document.querySelector(".q-danach")?.scrollIntoView({ block: "nearest" }); }
      else if (b?.dataset.q === "weiter") { gewaehlt = null; if (++i >= l.length) { fertig = true; plus = gutschrift(richtig); } neu(false); }
      else if (b?.dataset.q === "neu") { l = fragen(p); i = richtig = plus = 0; fertig = false; neu(false); }
      else if (b?.dataset.q === "zu") schliesse();
    } });
}
