// Dario schickt von seinem Handy eine Umarmung. Beim nächsten Öffnen rennt Berni bei Sharon ins Bild und richtet sie aus.
import { esc } from "./ansicht.js";
import { alltag, merkeAlltag } from "./alltag.js";
import { puppe } from "./puppen.js";
import { schautNur, schicke, vonDario } from "./stand.js";
import { vorschau } from "./vorschau.js";
import { zeichen } from "./zeichen.js";

// Was Berni dazu sagt: erst widerwillig für ihn, dann freiwillig für sich
const EINE = ["Von Dario. Ich sollte das ausrichten.", "Die ist von Dario. Ich hab sie nur getragen.", "Dario drückt dich. Er hat extra gefragt. Zweimal.", "Post von Dario. War schwer. Hab trotzdem alles gebracht.", "Hier. Von dem da. Du weißt schon.", "Dario lässt dich drücken. Ich hab kurz überlegt, ob ich’s vergesse.", "Eine Umarmung von Dario. Ich hab sie nicht fallen lassen. Fast nicht.", "Dario sagt, du fehlst ihm. Mir auch. Mir zuerst.", "Von Dario, mit Liebe. Das hat er gesagt, nicht ich.", "Er hat mir einen Keks gegeben, damit ich das mache. Also: Drück!", "Dario hat dich lieb. Da sind wir uns mal einig.", "Lieferung! Bitte hier unterschreiben. Oder einfach drücken.", "Ich soll sagen: Du schaffst das. Sagt Dario. Sag ich auch, aber lauter.", "Von Dario. Sie ist ganz warm. Das bin aber ich.", "Dario konnte nicht kommen. Zum Glück gibt’s mich.", "Er hat gesagt, zehn Sekunden. Ich mach zwölf."];
const VIELE = ["{n} Stück von Dario. Die letzte fand ich übertrieben.", "{n} Umarmungen! Der hat ja heute Zeit.", "Dario hat {n}-mal gedrückt. Mein Arm ist jetzt länger.", "{n} auf einmal. Ich hab nur zwei Arme, Mama!", "Das sind {n}. Ich hab gezählt. Eins, zwei, drei, Mama."];
const EIGENE = ["Und die hier ist von mir!", "So. Und jetzt eine richtige!", "Und eine von mir. Die ist besser.", "Meine ist länger. Guck!", "Und die ist von Twi. Er piekst, darum mach ich das."];
const zahl = ["", "eine", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];

export const wartetUmarmung = () => (vorschau === "umarmung" ? 1 : schautNur() ? 0 : Math.max(0, (vonDario().n || 0) - (alltag().umarmt || 0)));

let offen = false;
export function umarme(ruhig, danach) {
  const n = wartetUmarmung();
  if (!n || offen || document.querySelector("dialog[open]")) return false;
  offen = true;
  const nr = vonDario().n || 0, wort = zahl[n] || String(n), satz = n > 1 ? VIELE[nr % VIELE.length].replace("{n}", wort).replace(/^./, (c) => c.toUpperCase()) : EINE[nr % EINE.length], meins = EIGENE[nr % EIGENE.length];
  const d = document.createElement("dialog");
  d.className = "umarmung"; d.setAttribute("aria-label", "Eine Umarmung von Dario");
  d.innerHTML = `<button type="button"><span class="u-herzen" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--x:${(i * 37) % 100};--v:${((i * 0.53) % 4).toFixed(2)}s;--g:${22 + (i * 13) % 34}px">${zeichen("herz")}</i>`).join("")}</span><span class="u-berni">${puppe("berni", { augen: "halb", mund: "strich", blick: [0.7, 0] })}</span><span class="u-blase" role="status"><b>${esc(satz)}</b></span></button>`;
  document.body.append(d); d.showModal();
  const b = d.querySelector(".u-berni"), t = d.querySelector(".u-blase");
  const druecke = (stark) => { try { navigator.vibrate?.(stark ? [60, 80, 160] : 80); } catch {} return b.animate([{ transform: "none" }, { transform: `scale(${stark ? 1.75 : 1.45},${stark ? 1.6 : 1.32})`, offset: 0.35 }, { transform: `scale(${stark ? 1.7 : 1.4},${stark ? 1.66 : 1.37})`, offset: 0.65 }, { transform: "none" }], { duration: stark ? 1700 : 1300, easing: "ease-in-out" }); };
  let schritt = 0;
  if (!ruhig.matches) {
    t.animate([{ opacity: 0, transform: "translateY(12px) scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: 2300, fill: "backwards" });
    b.animate([{ transform: "translate(-130vw,0) rotate(-14deg)" }, { transform: "translate(-90vw,-34px) rotate(10deg)" }, { transform: "translate(-58vw,0) rotate(-12deg)" }, { transform: "translate(-30vw,-34px) rotate(10deg)" }, { transform: "translate(-6vw,0) rotate(-8deg)" }, { transform: "none" }], { duration: 1100, easing: "linear" }).onfinish = () => druecke(false);
  }
  d.querySelector("button").onclick = () => {
    if (schritt++) return d.close();
    b.innerHTML = puppe("berni", { augen: "froh", mund: "lach" }); t.innerHTML = `<b>${esc(meins)}</b>`;
    if (!ruhig.matches) { druecke(true); d.classList.add("viel"); }
  };
  d.onclose = () => { d.remove(); offen = false; merkeAlltag({ umarmt: Math.max(alltag().umarmt || 0, nr) }); danach?.(); };
  return true;
}

// ---------- Auf Darios Handy ----------
const BERNI = ["Schon wieder? Na gut. Aber nur für Mama.", "Ist unterwegs. Widerwillig.", "Ich bin doch kein Postbote! … Bin schon weg.", "Das kostet dich einen Keks.", "Noch eine? Du bist ja schlimmer als ich.", "Die drück ich ihr. Meine drück ich doller.", "Notiert. Zugestellt wird, wenn sie die App aufmacht."];
let zuletzt = "", wartet = false;
export function fuerSharon() {
  if (!schautNur()) return "";
  const v = vonDario(), da = v.n && (alltag().umarmt || 0) >= v.n;
  return `<section class="fuersharon"><h3>Für Sharon</h3><p class="klein">Das siehst nur du.</p>
    <button type="button" class="u-knopf" data-dario="umarmung"${wartet ? " disabled" : ""}><span>${puppe("berni", { augen: "halb", mund: "strich", blick: [0.6, 0], nah: true })}</span><span><b>Umarmung schicken</b>${esc(zuletzt || (v.n ? (da ? "Die letzte ist angekommen." : "Die letzte wartet, bis sie die App öffnet.") : "Berni bringt sie vorbei, sobald sie die App öffnet."))}</span></button>
    <button type="button" class="u-schalter" role="switch" aria-checked="${!!v.mehr}" data-dario="mehr"${wartet ? " disabled" : ""}><span><b>5 Karten pro Pack</b>${v.mehr ? "Eingeschaltet. In jedem neuen Pack sind fünf." : "Aus. In jedem Pack sind drei."}</span><i></i></button></section>`;
}
export async function darioKlick(was, neu) {
  if (wartet) return;
  wartet = true; neu();
  try {
    const r = await schicke(was === "mehr" ? { mehr: !vonDario().mehr } : { umarmung: true });
    if (was !== "mehr") zuletzt = BERNI[(r?.n || 0) % BERNI.length];
  } catch { zuletzt = "Das hat gerade nicht geklappt. Versuch es gleich nochmal."; }
  wartet = false; neu();
}
