// Die Kuscheltiere mit Gesichtern: Das Bild ist immer dasselbe, Augen und Mund werden darübergemalt.
// Raster je Tier 1000 breit. a: beide Augen, r: ihre Größe, m: Mund, mb: seine Breite, w: Kopf schief, f und f2: Fell um Augen und Mund
const P = {
  twi: { h: 1017, a: [[320, 562], [652, 553]], r: 66, m: [485, 742], mb: 150, w: -1, f: "#eddcae", f2: "#e9d7a4", kopf: [500, 78, 560] },
  polina: { h: 1144, a: [[700, 148], [812, 292]], r: 48, m: [622, 332], mb: 62, w: 52, f: "#f4f0ea", f2: "#e9e6ee", kopf: [770, 66, 330] },
  pandoria: { h: 1214, a: [[358, 368], [550, 365]], r: 50, m: [456, 508], mb: 78, w: 0, f: "#2b2736", f2: "#f7f4ef", kopf: [452, 186, 330] },
  teddy: { h: 1513, a: [[392, 395], [628, 380]], r: 62, m: [515, 655], mb: 90, w: -3, f: "#c98d5a", f2: "#e9bd82", kopf: [470, 66, 560] },
  jamescharlie: { h: 1418, a: [[375, 335], [628, 315]], r: 58, m: [655, 722], mb: 70, w: -6, f: "#e08a68", f2: "#c9745a", kopf: [480, 140, 470] },
  berni: { h: 1332, a: [[505, 170], [722, 178]], r: 56, m: [610, 268], mb: 80, w: 2, f: "#5a3018", f2: "#5a3018", kopf: [615, 30, 420] },
  brownie: { h: 823, a: [[155, 245], [350, 235]], r: 54, m: [248, 402], mb: 62, w: -2, f: "#7a4a2c", f2: "#d9ac78", kopf: [238, 62, 340] },
  koalaberni: { h: 964, a: [[355, 306], [650, 318]], r: 52, m: [505, 472], mb: 66, w: 0, f: "#a3abbc", f2: "#f4f1ea", kopf: [505, 88, 430] }
};
export const PUPPEN = Object.keys(P);
export const NAMEN = { berni: "Berni", twi: "Twi", polina: "Polina", pandoria: "Pandoria", teddy: "Teddy", koalaberni: "Koalaberni", brownie: "Brownie", jamescharlie: "James Charlie" };
export const kopfVon = (wer) => P[wer].kopf;
const T = "#1d1322", z = (n) => Math.round(n * 10) / 10;
const kreis = (x, y, r, f, e = "") => `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r)}" fill="${f}" ${e}/>`;
const oval = (x, y, a, b, f, e = "") => `<ellipse cx="${z(x)}" cy="${z(y)}" rx="${z(a)}" ry="${z(b)}" fill="${f}" ${e}/>`;
const linie = (d, w) => `<path d="${d}" fill="none" stroke-width="${z(w)}"/>`;
const OHNE = 'stroke="none"', d = (...l) => l.map((x) => (typeof x === "number" ? z(x) : x)).join(" ");
let nr = 0;

function auge(x, y, q, art, links, f, [bx, by]) {
  const s = links ? 1 : -1, fleck = oval(x, y, q * 1.02, q * 0.98, f, `${OHNE} filter="url(#pw)"`);
  if (["gross", "wut", "halb", "traurig", "traene"].includes(art)) {
    const px = x + bx * q * 0.42, py = y + by * q * 0.42, id = `pa${++nr}`;
    let g = kreis(x, y, q, "#fffdf6") + `<g class="pupille">${kreis(px, py, q * 0.56, "#17101c", OHNE)}${kreis(px - q * 0.2, py - q * 0.22, q * 0.2, "#fff", OHNE)}${kreis(px + q * 0.18, py + q * 0.2, q * 0.1, "#fff", OHNE)}</g>`;
    const deckel = (p) => `<clipPath id="${id}">${kreis(x, y, q, "#000")}</clipPath><path clip-path="url(#${id})" d="${p}" fill="${f}"/>`;
    if (art === "wut") g += deckel(d("M", x - q * 1.4, y - q * (links ? 0.95 : 0.05), "L", x + q * 1.4, y - q * (links ? 0.05 : 0.95), "V", y - q * 2, "H", x - q * 1.4, "Z")) + linie(d("M", x - q * 1.25, y - q * (links ? 1.35 : 0.45), "L", x + q * 1.25, y - q * (links ? 0.45 : 1.35)), q * 0.24);
    if (art === "halb") g += deckel(d("M", x - q * 1.4, y - q * 0.12, "H", x + q * 1.4, "V", y - q * 2, "H", x - q * 1.4, "Z"));
    if (art === "traurig" || art === "traene") g += linie(d("M", x - q * 1.1, y - q * (links ? 1.05 : 1.55), "Q", x, y - q * 1.75, x + q * 1.1, y - q * (links ? 1.55 : 1.05)), q * 0.22);
    if (art === "traene") g += `<path class="traene" d="${d("M", x - q * 0.5, y + q * 0.75, "C", x - q * 0.75, y + q * 1.8, x - q * 0.9, y + q * 2.6, x - q * 0.3, y + q * 3.1, "C", x + q * 0.4, y + q * 3.3, x + q * 0.7, y + q * 2, x + q * 0.5, y + q * 0.75, "Z")}" fill="#8fd6ff"/>`;
    return fleck + `<g class="auge">${g}</g>`;
  }
  if (art === "schock") return kreis(x, y, q * 1.2, "#fffdf6") + kreis(x + bx * q * 0.4, y + by * q * 0.4, q * 0.26, "#17101c", OHNE);
  if (art === "schiel") return kreis(x, y, q * 1.08, "#fffdf6") + kreis(x + s * q * 0.45, y + q * 0.18, q * 0.42, "#17101c", OHNE) + kreis(x + s * q * 0.45 - q * 0.14, y, q * 0.14, "#fff", OHNE);
  if (art === "herz") return fleck + `<path transform="translate(${d(x - q * 0.98, y - q * 0.9)}) scale(${z(q / 12.2)})" stroke-width="1.6" d="M12 20.500C5 15.500 2 11.800 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.800-3 7.500-10 12.500z" fill="#ff3f73"/>`;
  if (art === "stern") return fleck + `<path transform="translate(${d(x, y)}) scale(${z(q / 38)})" d="M0 -42L13 -14L44 -10L22 12L28 43L0 28L-28 43L-22 12L-44 -10L-13 -14Z" stroke-width="6" fill="#ffd257"/>`;
  if (art === "froh") return fleck + linie(d("M", x - q * 0.8, y + q * 0.35, "Q", x, y - q * 1.05, x + q * 0.8, y + q * 0.35), q * 0.24);
  if (art === "zu") return fleck + linie(d("M", x - q * 0.8, y - q * 0.15, "Q", x, y + q * 0.85, x + q * 0.8, y - q * 0.15), q * 0.24);
  if (art === "kneif") return fleck + linie(d("M", x - s * q * 0.7, y - q * 0.6, "L", x + s * q * 0.55, y, "L", x - s * q * 0.7, y + q * 0.6), q * 0.24);
  if (art === "wirr") return kreis(x, y, q * 1.05, "#fffdf6") + linie(d("M", x, y, "c", q * 0.3, -q * 0.1, q * 0.3, q * 0.4, -q * 0.05, q * 0.4, "c", -q * 0.6, 0, -q * 0.6, -q * 0.9, 0, -q * 0.9, "c", q * 0.9, 0, q * 0.95, q * 1.2, q * 0.1, q * 1.25), q * 0.16);
  return "";
}
function mund(x, y, b, art, f) {
  const fl = oval(x, y, b * 1.15, b * 0.5, f, `${OHNE} filter="url(#pw)"`), w = Math.max(6, b * 0.1);
  const zunge = (p) => `<path d="${p}" fill="#ff7f9f"/>`;
  if (art === "lach") return fl + `<path d="${d("M", x - b, y - b * 0.25, "Q", x, y + b * 0.02, x + b, y - b * 0.25, "Q", x + b * 0.85, y + b * 0.85, x, y + b * 0.85, "Q", x - b * 0.85, y + b * 0.85, x - b, y - b * 0.25, "Z")}" fill="#7c1836"/>` + zunge(d("M", x - b * 0.55, y + b * 0.62, "Q", x, y + b * 0.12, x + b * 0.55, y + b * 0.62, "Q", x, y + b * 1.02, x - b * 0.55, y + b * 0.62, "Z"));
  if (art === "schrei") return fl + oval(x, y + b * 0.35, b * 0.72, b * 0.85, "#7c1836") + oval(x, y + b * 0.8, b * 0.42, b * 0.3, "#ff7f9f", OHNE);
  if (art === "o") return fl + oval(x, y + b * 0.15, b * 0.32, b * 0.4, "#7c1836");
  if (art === "strich") return fl + linie(d("M", x - b * 0.6, y, "H", x + b * 0.6), w);
  if (art === "schief") return fl + linie(d("M", x - b * 0.6, y + b * 0.15, "Q", x, y + b * 0.2, x + b * 0.7, y - b * 0.25), w);
  if (art === "welle") return fl + linie(d("M", x - b * 0.8, y + b * 0.1, "q", b * 0.2, -b * 0.35, b * 0.4, 0, "t", b * 0.4, 0, "t", b * 0.4, 0, "t", b * 0.4, 0), w);
  if (art === "sad") return fl + linie(d("M", x - b * 0.65, y + b * 0.3, "Q", x, y - b * 0.4, x + b * 0.65, y + b * 0.3), w);
  if (art === "smile") return fl + linie(d("M", x - b * 0.8, y - b * 0.15, "Q", x, y + b * 0.6, x + b * 0.8, y - b * 0.15), w);
  if (art === "zunge") return fl + linie(d("M", x - b * 0.8, y - b * 0.1, "Q", x, y + b * 0.45, x + b * 0.8, y - b * 0.1), w) + zunge(d("M", x - b * 0.05, y + b * 0.16, "Q", x + b * 0.02, y + b * 0.95, x + b * 0.32, y + b * 0.9, "Q", x + b * 0.62, y + b * 0.8, x + b * 0.45, y + b * 0.1, "Z"));
  if (art === "zaehne") return fl + `<path d="${d("M", x - b * 0.7, y - b * 0.2, "H", x + b * 0.7, "V", y + b * 0.4, "H", x - b * 0.7, "Z")}" fill="#fff"/>` + linie(d("M", x - b * 0.7, y + b * 0.1, "H", x + b * 0.7, "M", x - b * 0.35, y - b * 0.2, "V", y + b * 0.4, "M", x, y - b * 0.2, "V", y + b * 0.4, "M", x + b * 0.35, y - b * 0.2, "V", y + b * 0.4), w * 0.5);
  return "";
}
// Nur das Gesicht, im Raster des Tiers
function gesicht(wer, augen, mu, blick) {
  const F = P[wer], [[x1, y1], [x2, y2]] = F.a, [al, ar] = Array.isArray(augen) ? augen : [augen, augen];
  if (wer !== "polina") return (al ? auge(x1, y1, F.r, al, true, F.f, blick) + auge(x2, y2, F.r, ar, false, F.f, blick) : "") + (mu ? mund(...F.m, F.mb, mu, F.f2) : "");
  // Polinas Kopf liegt schief, gemalt wird im gedrehten Raster
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, q = Math.hypot(x2 - x1, y2 - y1) / 2, w = (-F.w * Math.PI) / 180, c = Math.cos(w), s = Math.sin(w), ux = F.m[0] - mx, uy = F.m[1] - my;
  return `<g transform="translate(${mx} ${my}) rotate(${F.w})">${al ? auge(-q, 0, F.r, al, true, F.f, blick) + auge(q, 0, F.r, ar, false, F.f, blick) : ""}${mu ? mund(ux * c - uy * s, ux * s + uy * c, F.mb, mu, F.f2) : ""}</g>`;
}
// puppe("berni", { augen: "wut", mund: "schrei" }), mit nah: true nur der Kopf. Ohne Augen und Mund sieht das Tier aus wie in echt.
export function puppe(wer, { augen = "", mund: mu = "", blick = [0, 0], klasse = "", dazu = "", nah = false } = {}) {
  const F = P[wer], [kx, ky, kb] = F.kopf, feld = nah ? `${kx - kb * 0.72} ${ky - kb * 0.12} ${kb * 1.44} ${kb * 1.44}` : `0 0 1000 ${F.h}`;
  return `<svg class="puppe ${wer} ${klasse}${nah ? " nah" : ""}" viewBox="${feld}" aria-hidden="true" stroke="${T}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${augen || mu ? '<filter id="pw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>' : ""}<image href="bilder/puppen/${wer}.webp" width="1000" height="${F.h}"/><g class="gesicht">${gesicht(wer, augen, mu, blick)}</g>${dazu}</svg>`;
}
