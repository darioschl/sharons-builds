// Was sie außerhalb der Runden gesammelt hat. Daraus rechnen die Sticker für Level, Karten, Nest, Schule und Beutel.
import { alltag } from "./alltag.js";
import { nest } from "./eier.js";
import { kartenzahlen } from "./karten.js";
import { lernzahlen } from "./lernen.js";
import { sticker } from "./ziele.js";
export const stickerstand = (l, level) => sticker(l, { level, ...kartenzahlen(), ...lernzahlen(), tiere: nest(l).tiere.length, beutel: alltag().funde || 0, umarmt: alltag().umarmt || 0 });
