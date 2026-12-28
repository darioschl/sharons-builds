// Kleine Zeichnungen: Sticker, Knöpfe der Leiste und die Hefte.
import { esc } from "./ansicht.js";
import { bilder } from "./bilder.js";
import { kopfbild } from "./puppen.js";
import { BILDER } from "./stickerbilder.js";

export const HERZ = "M12 20.500C5 15.500 2 11.800 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.800-3 7.500-10 12.500z";
const blueten = (r, d) => [0, 72, 144, 216, 288].map((w) => `<circle cx="12" cy="${12 - d}" r="${r}" transform="rotate(${w} 12 12)"/>`).join("");
const klee = [0, 90, 180, 270].map((w) => `<path transform="rotate(${w} 12 12)" d="M12 12C7.500 9 6.500 6 8.500 4.200 10 3 11.500 3.800 12 5.200c.5-1.400 2-2.200 3.500-1C17.500 6 16.500 9 12 12z"/>`).join("");
const FORMEN = {
  herz: `<path d="${HERZ}"/>`,
  stern: '<path d="M12 1.800l3.100 6.700 7.200.9-5.300 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.300-5 7.200-.9z"/>',
  blitz: '<path d="M13.500 1.500L4 13.800h6.200L8.800 22.500 20 9.500h-6.700z"/>',
  abspielen: '<path d="M6 3.200v17.600a1 1 0 0 0 1.500.9l14-8.800a1 1 0 0 0 0-1.800L7.500 2.300A1 1 0 0 0 6 3.200z"/>',
  krone: '<path d="M3.200 19L1.800 7.500l5.700 4L12 4.200l4.500 7.300 5.700-4L20.800 19z"/>',
  auge: '<path d="M12 5C6.500 5 3 9 1.200 12 3 15 6.500 19 12 19s9-4 10.800-7C21 9 17.500 5 12 5z"/><circle class="k" cx="12" cy="12" r="3.700"/>',
  mond: '<path d="M14.500 2.200a10 10 0 1 0 7.300 13.600A8.600 8.600 0 0 1 14.500 2.200z"/>',
  uhr: '<circle cx="12" cy="12" r="9.800"/><path class="l" d="M12 6.500V12l3.800 2.600"/>',
  blatt: `${klee}<path class="l" d="M12.500 13.500c.5 3.500 2 6 4.500 7.500"/>`,
  blume: `${blueten(4.300, 6)}<circle class="k" cx="12" cy="12" r="3.600"/>`,
  katze: '<path d="M3.500 3.500l5 3.200a12 12 0 0 1 7 0l5-3.200v9.700C20.500 18 16.700 21 12 21s-8.500-3-8.500-7.800z"/><path class="l" d="M8.200 11.500v1.200M15.800 11.500v1.200M10.300 15.800c.6.8 1.300.8 1.700 0 .4.800 1.100.8 1.700 0"/>',
  pflaster: '<g transform="rotate(-38 12 12)"><rect x="1" y="7" width="22" height="10" rx="5"/><path class="l" d="M8 7v10M16 7v10M12 10.300v.1M12 13.700v.1"/></g>',
  fluegel: '<path d="M11 18.500C8.500 20 6 19 5.800 17.200 4 17 3 15.300 3.700 13.800 2 13 1.500 11 2.600 9.700.9 8.300.7 5.900 1.500 4 6 5 10.300 8.500 11 13z"/><path d="M13 18.500c2.500 1.500 5 .5 5.200-1.300 1.800-.2 2.800-1.900 2.100-3.400 1.700-.8 2.200-2.800 1.100-4.100 1.700-1.400 1.900-3.800 1.100-5.700C18 5 13.700 8.500 13 13z"/>',
  schuh: '<path d="M2 18.500v-11c2.500 1.500 5 1.200 7.300-.8 1.200 3.300 3.800 5 7.500 5.500 3.200.4 5.200 1.700 5.200 4.300v2z"/><path class="l" d="M2 18.500h20M10.500 9.500l-2 1.500M12.800 11.300l-1.800 1.700"/>',
  drache: '<path d="M12 1.800C7.500 1.800 4 8.500 4 13.800a8 8 0 0 0 16 0c0-5.300-3.500-12-8-12z"/><path class="l" d="M4.200 12.500l3.300 2.300 2.800-3.300 3 3.300 2.700-3.300 3.700 2"/>'
};
// Runder Sticker mit Bögen am Rand
const ZACKEN = (() => {
  const n = 12, r = 45, p = Array.from({ length: n }, (_, i) => { const w = (i / n) * 2 * Math.PI; return [50 + r * Math.sin(w), 50 - r * Math.cos(w)].map((x) => x.toFixed(1)); });
  return `M${p[0]}${p.slice(1).concat([p[0]]).map((x) => `A12.500 12.500 0 0 1 ${x}`).join("")}Z`;
})();
export function sticker(s) {
  // Aufbau der Kennungen: siehe stickerliste.js
  const [z, schild] = s.zeichen.split("+"), champ = z.startsWith("@") && /^\D/.test(z.slice(1)) && z.slice(1);
  const innen = champ ? `<image href="bilder/champions/${champ.toLowerCase()}.webp" x="24" y="24" width="52" height="52" clip-path="inset(0 round 26px)"/>`
    : z.startsWith("@") ? `<text x="50" y="${z.length > 4 ? 59 : 61}" font-size="${z.length > 4 ? 25 : 32}">${esc(z.slice(1))}</text>`
    : z.startsWith("*") ? `<g class="bunt" transform="translate(${schild ? "24 17" : "22 22"}) scale(${schild ? 0.52 : 0.56})">${BILDER[z.slice(1)]}</g>`
    : z.startsWith("#") ? kopfbild(...z.slice(1).split(":"))
    : `<g transform="translate(26 26) scale(2)">${FORMEN[z]}</g>`;
  const b = schild ? 13 + schild.length * 10 : 0;
  return `<svg class="sticker${s.da ? "" : " zu"}${s.gold ? " goldig" : ""}" data-c="${s.farbe}" viewBox="-4 -4 108 108" aria-hidden="true"><path class="rand" d="${ZACKEN}"/><path class="grund" d="${ZACKEN}"/>${innen}${schild ? `<g class="schild"><rect x="${50 - b / 2}" y="70" width="${b}" height="22" rx="11"/><text x="50" y="87">${esc(schild)}</text></g>` : ""}</svg>`;
}
// Freie Zeichnung im Stil der Figuren: braune Tinte und ringsum ein weißer Stickerrand
export const gemalt = (feld, innen, klasse = "", dazu = "") => `<svg class="gemalt ${klasse}" viewBox="${feld}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><g class="rand">${innen}</g><g class="tinte">${innen}</g>${dazu}</svg>`;
export const zeichen = (n) => `<svg class="zeichen" viewBox="0 0 24 24" aria-hidden="true">${FORMEN[n]}</svg>`;

// Ein Schulheft oder Album als Knopf: Umschlag mit Rücken und aufgeklebtem Schild
export const heft = ({ id, titel, text = "", farbe, bild = "", breit = false }) => `<button type="button" class="heft${breit ? " breit" : ""}" data-seite="${id}" data-c="${farbe}">${bild ? `<span class="h-bild">${bild}</span>` : ""}<span class="h-schild"><b>${esc(titel)}</b>${text ? `<small>${esc(text)}</small>` : ""}</span></button>`;

const PLAN = {
  tuete: '<path d="M4.500 8h15l1 13h-17z"/><path class="l" d="M8.500 11V6.500a3.500 3.500 0 0 1 7 0V11"/>',
  minion: '<path d="M6 21c-1-5 0-8 1.500-9.500C5 9 6 3.500 12 3.500S19 9 16.500 11.500C18 13 19 16 18 21z"/><path class="l" d="M9.800 8.500v.8M14.200 8.500v.8"/>',
  krabbe: '<path d="M12 9c5 0 8 2.500 8 5.500S16.500 20 12 20s-8-2.500-8-5.500S7 9 12 9z"/><path class="l" d="M6.500 10C4 9 3 6.500 4 4M17.500 10C20 9 21 6.500 20 4M9.500 13.500v.8M14.500 13.500v.8"/>',
  drache: FORMEN.drache,
  larve: '<path d="M3 17.500c0-4 2.500-5 4.500-5S10.500 10 12 8s4-3 6-2 3 3.500 2 6-3 3-4.500 4.500S12 21 8.500 21 3 20 3 17.500z"/><path class="l" d="M16.500 9v.1M8 13c0 2-1 3-2 3.500M12 11c.5 2-.5 4-2 5"/>',
  herold: '<path d="M12 6.500c5 0 8.500 3.500 8.500 8 0 3.500-3.500 6-8.500 6s-8.500-2.500-8.500-6c0-4.500 3.500-8 8.500-8z"/><circle class="k" cx="12" cy="14" r="3.500"/><path class="l" d="M8 7.500L6 3M16 7.500L18 3"/>',
  baron: FORMEN.krone
};
export const planbild = (n) => `<svg class="zeichen" viewBox="0 0 24 24" aria-hidden="true">${PLAN[n]}</svg>`;
export const itembild = (n) => `<img src="${esc(bilder[n])}" alt="">`;
