// Der Film am Geburtstag und am Jahrestag. Er liegt wie die mythischen Karten verschlüsselt bei den Bildern und läuft auch genauso.
import { tagesfilm } from "./karten.js";
import { esc } from "./ansicht.js";
export const filmSeite = (f, fertig) => ({ titel: f?.film?.[0] || "Film", farbe: "rosa", zu: fertig,
  male: () => (tagesfilm(f?.id) ? `<div class="ff-kino"><mythos-film film="${tagesfilm(f.id)}" gross></mythos-film></div><p class="mitte">${esc(f.film[1])}</p>` : '<p class="mitte">Der Film kommt gleich. Schau kurz ins Kartenalbum, dann ist er da.</p>') });
