// Ein Platz in Zuhause, an dem immer höchstens eine Sache liegt: erst der Beutel, danach das Nächste, das auf sie wartet.
import { imBeutel } from "./alltag.js";
import { beutelbild } from "./beutel.js";
import { schautNur } from "./stand.js";
import { buchbild, ungelesen } from "./tagebuch.js";
import { ausgeleert } from "./alltag.js";
import { heftbild, neueFolge } from "./serie.js";
import { hammerbild, wartetGericht } from "./gericht.js";
import { hutbild, wartetFeier } from "./koala.js";

export function wartet(runden) {
  if (schautNur()) return null;
  const neue = imBeutel(runden);
  if (neue.length) return { id: "beutel", name: neue.length > 1 ? `Beutel aus ${neue.length} Runden` : "Dein Beutel", bild: beutelbild(), vor: true, titel: neue.length > 1 ? `${neue.length} Runden!` : neue[0].sieg ? "Gewonnen, Mama!" : "Du bist wieder da!", text: "Guck mal, was für ein dicker Beutel. Mach auf!" };
  const l = ausgeleert(runden), seiten = ungelesen(l);
  if (wartetFeier(l)) return { id: "feier", name: "Koalabernis Abschlussfeier", bild: hutbild(), titel: "Mama, komm schnell!", text: "Koalaberni ist fertig mit der Schule! Er hat sogar einen Hut!" };
  if (wartetGericht(l)) return { id: "gericht", name: "Kuschelgericht", bild: hammerbild(), titel: "Verloren? Skandal!", text: "Das Kuschelgericht tagt. Ich weiß auch schon, wer’s war." };
  if (seiten.length) return { id: "tagebuch", name: "Bernis Tagebuch", bild: buchbild(), titel: "Oh, mein Tagebuch!", text: "Das hab ich da liegen lassen. Aus Versehen. Lies mal." };
  if (neueFolge(l)) return { id: "serie", name: "Neue Folge von Berni und Twi", bild: heftbild(), titel: "Wir sind berühmt!", text: "Eine neue Folge von „Berni und Twi“ ist da. Ich spiele mich selbst." };
  return null;
}
export const fundknopf = (f) => (f ? `<button type="button" class="fundstueck ${f.id}" data-seite="${f.id}" aria-label="${f.name} öffnen">${f.bild}</button>` : "");
