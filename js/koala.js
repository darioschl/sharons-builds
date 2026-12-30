// Koalaberni lernt in jeder Runde etwas. Das füllt sein Zeugnis, und wenn alles voll ist, gibt es eine Abschlussfeier.
import { esc } from "./ansicht.js";
import { alltag, derReiheNach, LOS, merkeAlltag } from "./alltag.js";
import { schliesse } from "./blatt.js";
import { szene, tierlaut, tonZu } from "./buehne.js";
import { FAECHER, GELERNT } from "./koalatexte.js";
import { puppe } from "./puppen.js";
import { klinge } from "./toene.js";
import { gemalt } from "./zeichen.js";
import { echte } from "./ziele.js";

const GANZ = GELERNT.length, LETZTES = GELERNT.at(-1), REST = GELERNT.slice(0, -1);
export const runden = (l) => echte(l).filter((r) => r.zeit >= LOS).length;
// Was er in der n-ten Runde lernt. Nach der Feier vergisst er alles und fängt neu gemischt von vorne an.
const lektion = (n) => { const jahr = Math.floor(n / GANZ), i = n % GANZ; return i === GANZ - 1 ? LETZTES : derReiheNach(REST, `koala${jahr}`, i); };
export function stand(l) { const n = runden(l), jahr = Math.floor(n / GANZ), im = n % GANZ; return { n, jahr, im, gelernt: Array.from({ length: im }, (_, i) => lektion(jahr * GANZ + i)) }; }
// Für den Beutel: was in diesen Runden dazukam, das Neueste zuerst
export const dazugelernt = (l, wieviele) => { const n = runden(l); return Array.from({ length: Math.min(wieviele, n) }, (_, i) => lektion(n - 1 - i)[1]); };

// ---------- Zeugnis ----------
const NOTE = (q) => (q >= 1 ? "1 mit Stern" : q >= 0.85 ? "1" : q >= 0.65 ? "2" : q >= 0.45 ? "3" : q >= 0.25 ? "4" : q > 0 ? "5" : "noch nicht");
const BEMERKUNG = ["He was present. That is all I can say.", "He tries. I think. It is hard to tell.", "Improved from nothing to almost nothing.", "He held my hand during the test. Nobody else was allowed to leave.", "Lovely child. Zero thoughts.", "He asked no questions. He answered no questions. Perfect balance.", "Strong grip. Weak everything else.", "He ate the homework. It was not his.", "I have started talking to his belly button. It listens better."];
export function zeugnisSeite(l, { fertig, ruhig }) {
  const s = stand(l), je = Object.fromEntries(Object.keys(FAECHER).map((f) => [f, [s.gelernt.filter((x) => x[0] === f).length, GELERNT.filter((x) => x[0] === f).length]]));
  const alle = [...s.gelernt].reverse();
  return { titel: "Koalabernis Zeugnis", farbe: "eis", zu: fertig, da: (el) => tonZu(el.firstElementChild).folge([[0, "papier", 0.5], [500, "stift", 0.3], [1900, "wabbel", 0.4]]), male: () => `<article class="z-blatt"><header>${puppe("koalaberni", { augen: s.im ? "stern" : "gross", mund: "smile", nah: true })}<div><h3>Zeugnis</h3><p>für Koalaberni, ${s.jahr + 1}. Schuljahr</p></div></header>
      <dl>${Object.entries(FAECHER).map(([id, name]) => { const [a, b] = je[id], note = id === "nabel" ? "1 mit Stern" : NOTE(a / b); return `<div><dt>${name}</dt><dd class="${note === "noch nicht" ? "offen" : ""}">${note}</dd></div>`; }).join("")}</dl>
      <p class="z-note" lang="en"><b>Remarks</b>„${esc(BEMERKUNG[(s.jahr * 3 + Math.floor(s.im / 13)) % BEMERKUNG.length])}“<i>P. Andoria, teacher</i></p></article>
    <span class="leiste z-leiste"><i style="width:${Math.max(2, Math.round((s.im / GANZ) * 100))}%"></i></span><p class="mitte"><b>${s.im} von ${GANZ}</b> gelernt. ${s.im ? `Noch ${GANZ - s.im} Runden bis zur Abschlussfeier.` : "In jeder Runde kommt etwas dazu."}</p>
    ${s.jahr ? `<button type="button" class="leise" data-k="feier">Abschlussfeier nochmal ansehen</button>` : ""}
    ${alle.length ? `<h3>Das kann er schon</h3><ul class="z-liste">${alle.map(([f, t], i) => `<li><b>${FAECHER[f]}</b>${esc(t)}${i ? "" : "<mark>Neu</mark>"}</li>`).join("")}</ul>` : ""}`,
    klick: (b) => { if (b?.dataset.k === "feier") import("./blatt.js").then(({ oeffne }) => oeffne(feierSeite({ fertig, ruhig }))); } };
}

// ---------- Abschlussfeier ----------
export const wartetFeier = (l) => stand(l).jahr > (alltag().feier || 0);
export function feierSeite({ fertig, ruhig, l = null }) {
  if (l) merkeAlltag({ feier: stand(l).jahr });
  const reden = [
    { t: "Er kann jetzt alles! Also: ein bisschen!", wer: "twi" }, { t: "I’m not crying. It’s allergies.", wer: "pandoria", en: true }, { t: "Pau! Pau, pau, pau!", wer: "polina" }, { t: "(hält ein Schild hoch: „STOLZ“)", wer: "teddy" }, { t: "Mama, guck! Unser Kleiner hat einen Hut!", wer: "berni" }
  ];
  let i = 0;
  const male = () => `${szene({ grund: "buehne", klasse: "gross", figuren: [{ wer: "berni", x: 13, b: 25, y: 3, augen: "froh", mund: "lach" }, { wer: "twi", x: 28, b: 21, y: 2, augen: "traene", mund: "lach" }, { wer: "teddy", x: 72, b: 17, y: 2, augen: "herz", mund: "smile" }, { wer: "pandoria", x: 88, b: 19, y: 3, augen: "traene", mund: "strich" }, { wer: "koalaberni", x: 50, b: 38, y: 10, augen: "stern", mund: "lach", hut: "doktor", klasse: "huepft" }], blasen: [{ t: reden[i].t, x: 50, y: 6, b: 74, en: reden[i].en }] })}
    <h3 class="mitte z-dr">Dr. Koalaberni</h3><p class="mitte">Er hat alles gelernt, was es zu lernen gab. Morgen früh hat er es wieder vergessen, dann geht es von vorne los.</p>
    <button type="button" class="haupt" data-f="${i + 1 < reden.length ? "mehr" : "zu"}">${i + 1 < reden.length ? "Noch eine Rede" : "Hoch die Pfoten!"}</button>`;
  return { titel: "Abschlussfeier!", farbe: "eis", zu: fertig, male, da: (el) => { const hoer = tonZu(el.firstElementChild); hoer.folge([[100, "jingle_sieg", 0.55], [700, "konfetti", 0.5], [1300, "troete", 0.4]]); hoer.schleife("applaus", 3, 0.25); if (!ruhig.matches) konfetti(el); },
    klick: (b) => { if (b?.dataset.f === "zu") { klinge("tusch", 0.5)?.catch?.(() => {}); return schliesse(); } if (b?.dataset.f === "mehr") { i++; import("./blatt.js").then(({ neu, inhaltVon }) => { neu(); const l = tierlaut(reden[i].t); tonZu(inhaltVon().firstElementChild).folge([...(l.length ? l : [[0, reden[i].wer === "teddy" ? "brett" : "blase", 0.6]]), [650, "konfetti", 0.4]]); if (!ruhig.matches) konfetti(inhaltVon()); }); } } };
}
export function konfetti(el, n = 46) {
  const wo = el.querySelector(".szenchen") || el;
  for (let j = 0; j < n; j++) {
    const s = document.createElement("i"); s.className = "konfetti"; s.style.cssText = `left:${Math.random() * 100}%;background:${["#ffd257", "#ff5d8f", "#7fd6ff", "#8ee0a8", "#c7a8ff"][j % 5]}`; wo.append(s);
    s.animate([{ transform: "translateY(-20px) rotate(0)" }, { transform: `translate(${(Math.random() - 0.5) * 60}px,${wo.clientHeight + 30}px) rotate(${400 + Math.random() * 500}deg)` }], { duration: 1500 + Math.random() * 1700, delay: Math.random() * 700, easing: "cubic-bezier(.3,.2,.6,1)", fill: "both" }).onfinish = () => s.remove();
  }
}
export const zeugnisbild = () => gemalt("-6 -6 112 112", '<g transform="rotate(5 50 50)"><path fill="#fffdf6" d="M18 8H82V92H18Z"/><path fill="none" stroke-width="2.800" d="M30 24H70M30 40H54M30 54H50M30 68H56"/><path fill="none" stroke="#e8485f" stroke-width="3.400" d="M62 40l4 5l8 -11M60 54H72"/><path fill="#ffd257" stroke-width="2.600" d="M66 62L70 72L81 73L73 80L75 91L66 85L57 91L59 80L51 73L62 72Z"/></g>', "zeugnisbild");
export const hutbild = () => gemalt("-10 -6 120 112", '<path fill="#6a5cc4" d="M22 46V74C36 90 64 90 78 74V46Z"/><path fill="#4a3f94" d="M50 14L104 42L50 70L-4 42Z"/><path fill="none" stroke="#ffd257" stroke-width="5" d="M50 42L90 54V80"/><circle cx="90" cy="84" r="6" fill="#ffd257"/>', "hutbild");
