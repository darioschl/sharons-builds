// Ein Platz in Zuhause, an dem immer höchstens eine Sache liegt: erst der Beutel, danach das Nächste, das auf sie wartet.
import { imBeutel } from "./alltag.js";
import { beutelbild } from "./beutel.js";
import { schautNur } from "./stand.js";
import { buchbild, ungelesen } from "./tagebuch.js";
import { ausgeleert } from "./alltag.js";

export function wartet(runden) {
  if (schautNur()) return null;
  const neue = imBeutel(runden);
  if (neue.length) return { id: "beutel", name: neue.length > 1 ? `Beutel aus ${neue.length} Runden` : "Dein Beutel", bild: beutelbild(), vor: true, titel: neue.length > 1 ? `${neue.length} Runden!` : neue[0].sieg ? "Gewonnen, Mama!" : "Du bist wieder da!", text: "Guck mal, was für ein dicker Beutel. Mach auf!" };
  const l = ausgeleert(runden), seiten = ungelesen(l);
  if (seiten.length) return { id: "tagebuch", name: "Bernis Tagebuch", bild: buchbild(), titel: "Oh, mein Tagebuch!", text: "Das hab ich da liegen lassen. Aus Versehen. Lies mal." };
  return null;
}
export const fundknopf = (f) => (f ? `<button type="button" class="fundstueck ${f.id}" data-seite="${f.id}" aria-label="${f.name} öffnen">${f.bild}</button>` : "");
