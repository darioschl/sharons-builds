// Bernis Regal: alles, was sich mit der Zeit füllt, an einem Ort, damit Zuhause übersichtlich bleibt.
import { tonZu } from "./buehne.js";
import { ausgepackt } from "./geschenke.js";
import { paketJahr } from "./jahr.js";
import { puppe } from "./puppen.js";
import { heft } from "./zeichen.js";
import { buchbild, seiten } from "./tagebuch.js";
import { erschienen, heftbild } from "./serie.js";
import { stand as schulstand, zeugnisbild } from "./koala.js";
import { ausgaben, kurierbild } from "./kurier.js";

const faecher = (runden) => [
  { id: "buch", titel: "Bernis Tagebuch", text: ((n) => (n ? `${n} ${n === 1 ? "Seite" : "Seiten"}` : "Noch leer"))(seiten(runden).length), farbe: "rosa", bild: buchbild() },
  { id: "comics", titel: "Berni und Twi", text: ((n) => (n ? `${n} ${n === 1 ? "Folge" : "Folgen"}` : "Bald geht’s los"))(erschienen(runden)), farbe: "lila", bild: heftbild() },
  ausgaben().length && { id: "kurierarchiv", titel: "Der Kuschelkurier", text: ausgaben().length === 1 ? "1 Ausgabe" : `${ausgaben().length} Ausgaben`, farbe: "butter", bild: kurierbild() },
  { id: "zeugnis", titel: "Koalabernis Zeugnis", text: ((s) => `${s.im} Sachen gelernt`.replace(/^1 Sachen/, "1 Sache").replace(/^0 Sachen/, "Noch nichts"))(schulstand(runden)), farbe: "eis", bild: zeugnisbild() },
  { id: "glueck", titel: "Glücksbringer", text: "Wer bringt dir Glück?", farbe: "pfirsich", bild: puppe("jamescharlie", { augen: "froh", mund: "smile", nah: true }) },
  ausgepackt("jahr") && { id: "jahr", titel: "Dein Jahr 2026", text: "Nochmal ansehen", farbe: "beere", bild: paketJahr() }
].filter(Boolean);
export const regalheft = () => heft({ id: "regal", titel: "Bernis Regal", text: "Hier sammelt sich einiges an", farbe: "minze", bild: `<span class="regalbild">${["berni", "koalaberni", "twi"].map((w) => puppe(w, { augen: w === "twi" ? "gross" : "froh", mund: "smile", nah: true })).join("")}</span>`, breit: true });
export function regalSeite(runden, { fertig, weiter }) {
  let danach = "";
  return { titel: "Bernis Regal", farbe: "minze", da: (el) => tonZu(el.firstElementChild).folge([[60, "brett", 0.4], [330, "buch", 0.4]]), zu: () => (danach ? weiter(danach) : fertig()), male: () => `<div class="hefte">${faecher(runden).map(heft).join("")}</div>`,
    klick: (b) => { if (b?.dataset.seite) { danach = b.dataset.seite; document.getElementById("seite").close(); } } };
}
