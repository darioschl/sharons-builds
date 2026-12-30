// Vor dem Spiel nimmt sie ein Kuscheltier mit. Danach wird ganz ernsthaft gezählt, wie oft sie mit ihm gewinnt.
import { esc } from "./ansicht.js";
import { abend, alltag, LOS, merkeAlltag } from "./alltag.js";
import { KENNT, tierlaut, tonZu } from "./buehne.js";
import { orakel } from "./orakel.js";
import { NAMEN, puppe } from "./puppen.js";
import { schautNur } from "./stand.js";
import { klinge } from "./toene.js";
import { echte } from "./ziele.js";

const WER = ["berni", "twi", "polina", "pandoria", "teddy", "koalaberni", "brownie", "jamescharlie"];
// Was sie beim Mitnehmen sagen, wenn es gut läuft und wenn nicht
const T = {
  berni: { ja: ["Ich komm mit, Mama! Ich pass auf dich auf!", "Ich hab extra meinen Pulli an.", "Kommt Dario auch? Ich frag nur so."], gut: "Sie sagt, das liegt am Kuscheln.", schlecht: "Sie hat aber ganz doll geguckt." },
  twi: { ja: ["WAS?! Jetzt schon?! … Bin bereit.", "Ich nehm die Augen, du nimmst den Rest.", "Ich roll schon mal vor."], gut: "Er schreibt sich das auf seine Visitenkarte.", schlecht: "Er sagt, es war das Team." },
  polina: { ja: ["Pau! Pau, pau!", "Pau, pau, pau.", "Paaaau!"], gut: "Pau. (Sie hat es gewusst.)", schlecht: "Pau … (Sie hat es auch gewusst.)" },
  pandoria: { ja: ["Fine. But I’m bringing snacks.", "Wake me up when we win.", "I believe in you. Quietly."], gut: "You’re welcome.", schlecht: "I was asleep. Not my fault." },
  teddy: { ja: ["(nickt ganz ernst)", "(schultert ein unsichtbares Schwert)", "(zeigt zwei Daumen. Er hat keine Daumen.)"], gut: "(verbeugt sich)", schlecht: "(schaut auf seine Füße)" },
  koalaberni: { ja: ["(hält sich schon mal fest)", "(weiß nicht, wohin, kommt aber mit)", "(winkt mit dem Bauchnabel)"], gut: "Er weiß nicht, wie er das gemacht hat.", schlecht: "Er kann halt nichts." },
  brownie: { ja: ["Wuff! Wuff!", "Wuff! (Er hat die Leine selbst geholt.)", "WUFF!"], gut: "Feiner Hund. Äh, Bär.", schlecht: "Er hat einen Ball gesehen." },
  jamescharlie: { ja: ["Oink, oink!", "Oink. (Dario muss ohne Kissen auskommen.)", "Oink, oink, oink!"], gut: "Glücksschwein bleibt Glücksschwein.", schlecht: "Oink. (Er war platt gelegen.)" }
};
const wahlen = () => alltag().wahl || [];
// Wen sie gerade dabeihat. Gilt für den ganzen Spielabend.
export function dabei(jetzt = Date.now()) { const w = wahlen().at(-1); return w && abend(w[0]) === abend(jetzt) ? w[1] : null; }
// Wer in dieser Runde dabei war: die letzte Wahl am selben Abend, spätestens bis zur Hälfte der Runde
export function mitIn(r) {
  const bis = r.zeit + r.dauer * 500; let wer = null;
  for (const [z, w] of wahlen()) if (z <= bis && abend(z) === abend(r.zeit)) wer = w;
  return wer;
}
export function bilanz(runden) {
  const b = Object.fromEntries(WER.map((w) => [w, { n: 0, s: 0 }]));
  for (const r of echte(runden)) { if (r.zeit < LOS) break; const w = mitIn(r); if (b[w]) { b[w].n++; b[w].s += r.sieg ? 1 : 0; } }
  return b;
}
const satz = (w, x) => (!x.n ? "Ihr habt noch keine Runde zusammen gespielt." : `Mit ${NAMEN[w]} ${x.s} von ${x.n} gewonnen.`);
export const urteil = (w, x) => (x.n < 2 ? "" : x.s / x.n >= 0.5 ? T[w].gut : T[w].schlecht);

export function nimmMit(wer) {
  if (schautNur()) return;
  const jetzt = Date.now(), l = wahlen(), letzte = l.at(-1);
  klinge(...(dabei() === wer ? ["weg", 0.6] : KENNT[wer]))?.catch?.(() => {});
  // Umentscheiden innerhalb von zwei Minuten zählt nicht als neue Wahl
  const alt = letzte && jetzt - letzte[0] < 120000 ? l.slice(0, -1) : l;
  merkeAlltag({ wahl: dabei() === wer ? alt === l ? [...l, [jetzt, ""]] : alt : [...alt, [jetzt, wer]].slice(-500) });
}
// Tippt man auf das Orakel, trommelt Polina ihren Spruch nochmal
globalThis.document?.addEventListener("click", (e) => { const o = e.target.closest?.(".v-orakel"); if (o) tonZu(o).folge(tierlaut(o.querySelector("b").textContent)); });
let spruch = {};
export function vorDerRunde(runden, jetzt = Date.now()) {
  const wer = dabei(jetzt), b = bilanz(runden), o = orakel(runden), nur = schautNur();
  if (wer && spruch.wer !== wer) spruch = { wer, text: T[wer].ja[Math.floor(Math.random() * 3)] };
  if (!wer) spruch = {};
  return `<section class="vorrunde"><h3>Wer kommt mit in die Runde?</h3>
    <div class="v-reihe" role="group" aria-label="Glücksbringer">${WER.map((w) => `<button type="button" data-mit="${w}" aria-pressed="${w === wer}"${nur ? " disabled" : ""}>${puppe(w, { nah: true, ...(w === wer ? { augen: "stern", mund: w === "teddy" ? "" : "lach" } : {}) })}<span>${NAMEN[w].replace("James Charlie", "James")}</span></button>`).join("")}</div>
    ${wer ? `<p class="v-satz"><b>${NAMEN[wer]}${spruch.text.startsWith("(") ? " " : ": "}${esc(spruch.text)}</b> ${satz(wer, b[wer])} ${esc(urteil(wer, b[wer]))}</p>` : ""}
    ${o ? `<div class="v-orakel">${puppe("polina", { augen: "wirr", mund: "o", nah: true })}<p><b>Polinas Orakel: ${esc(o.pau)}</b>Twi übersetzt: „${esc(o.text)}“</p></div>` : ""}</section>`;
}
// Die ganze Rangliste, im Regal
export function gluecksSeite(runden, { fertig }) {
  const b = bilanz(runden), l = WER.map((w) => ({ w, ...b[w], q: b[w].n ? b[w].s / b[w].n : -1 })).sort((x, y) => y.q - x.q || y.n - x.n), gespielt = l.filter((x) => x.n);
  return { titel: "Glücksbringer", farbe: "pfirsich", zu: fertig, da: (el) => { if (l[0].q >= 0.5) tonZu(el.firstElementChild).folge([[150, "jingle_sieg", 0.45], [1500, ...KENNT[l[0].w]]]); }, male: () => `<p>${gespielt.length ? "Streng wissenschaftlich gezählt. Berni hat nachgerechnet, bis drei." : "Nimm vor der Runde jemanden mit, dann steht hier, wer dir Glück bringt."}</p>
    <ol class="g-liste">${l.map((x, i) => `<li class="${!x.n ? "leer" : !i && x.q >= 0.5 ? "gold" : ""}">${puppe(x.w, { nah: true, ...(x.n ? { augen: !i && x.q >= 0.5 ? "stern" : x.q >= 0.5 ? "froh" : "traurig", mund: x.w === "teddy" ? "" : x.q >= 0.5 ? "lach" : "sad" } : {}) })}<div><b>${NAMEN[x.w]}</b><span>${x.n ? `${x.s} von ${x.n} gewonnen. ${esc(urteil(x.w, x))}` : "War noch nie dabei."}</span>${x.n ? `<span class="leiste"><i style="width:${Math.max(3, Math.round(x.q * 100))}%"></i></span>` : ""}</div></li>`).join("")}</ol>` };
}
