// Die Kuscheltiere mit Gesichtern: Das Bild ist immer dasselbe, Augen und Mund werden darübergemalt.
// Raster je Tier 1000 breit. a: beide Augen, r: ihre Größe, m: Mund, mb: seine Breite, w: Kopf schief, f und f2: Fell um Augen und Mund
const P = {
  twi: { h: 1017, a: [[320, 562], [652, 553]], r: 66, m: [485, 742], mb: 150, w: -1, f: "#eddcae", f2: "#e9d7a4", kopf: [500, 78, 560] },
  polina: { h: 1144, a: [[700, 148], [812, 292]], r: 48, m: [622, 332], mb: 62, w: 52, f: "#f4f0ea", f2: "#e9e6ee", kopf: [770, 66, 330] },
  pandoria: { h: 1214, a: [[358, 368], [550, 365]], r: 50, m: [456, 508], mb: 78, w: 0, f: "#2b2736", f2: "#f7f4ef", kopf: [452, 186, 330] },
  teddy: { h: 1513, a: [[392, 395], [628, 380]], r: 62, m: [515, 655], mb: 90, w: -3, f: "#c98d5a", f2: "#e9bd82", kopf: [470, 66, 560] },
  jamescharlie: { h: 1418, a: [[375, 335], [628, 315]], r: 58, m: [655, 722], mb: 70, w: -6, f: "#e08a68", f2: "#c9745a", kopf: [480, 140, 470] },
  berni: { h: 1332, a: [[505, 170], [722, 178]], r: 56, m: [610, 268], mb: 80, w: 2, f: "#5a3018", f2: "#5a3018", kopf: [615, 30, 420] },
  brownie: { h: 823, a: [[155, 245], [350, 235]], r: 54, m: [248, 402], mb: 62, w: -2, f: "#6d5047", f2: "#cb9f70", kopf: [238, 62, 340] },
  koalaberni: { h: 964, a: [[355, 306], [650, 318]], r: 52, m: [505, 472], mb: 66, w: 0, f: "#a3abbc", f2: "#f4f1ea", kopf: [505, 88, 430] }
};
export const PUPPEN = Object.keys(P);
export const RASTER = P;
export const NAMEN = { berni: "Berni", twi: "Twi", polina: "Polina", pandoria: "Pandoria", teddy: "Teddy", koalaberni: "Koalaberni", brownie: "Brownie", jamescharlie: "James Charlie" };
// Nur der Kopf, als Teil eines runden Stickers im Raster 100 x 100
export function kopfbild(wer, augen, mu, kopf = "") {
  const F = P[wer], [x, y, b] = F.kopf, mx = wer === "polina" ? x - 20 : x, k = b * (kopf ? 1.95 : 1.68), oben = y - b * (kopf ? 0.72 : 0.34);
  return `<clipPath id="skreis"><circle cx="50" cy="50" r="42"/></clipPath><g class="kopf" clip-path="url(#skreis)"><svg x="6" y="6" width="88" height="88" viewBox="${z(mx - k / 2)} ${z(oben)} ${z(k)} ${z(k)}" stroke="${T}" stroke-width="9" fill="none"><filter id="pw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter><image href="bilder/puppen/${wer}.webp" width="1000" height="${F.h}"/>${gesicht(wer, augen, mu)}${kopf ? hut(wer, kopf) : ""}</svg></g>`;
}
// Kopfbedeckungen, Raster: 0/0 ist die Stirnmitte, 400 breit
const HUT = {
  peruecke: () => '<path fill="#fff" d="M-190 170C-230 0 -160 -150 0 -150C160 -150 230 0 190 170L130 160C150 40 100 -20 0 -20C-100 -20 -150 40 -130 160Z"/>' + [[-160, 60], [-160, 130], [160, 60], [160, 130], [-90, -90], [0, -120], [90, -90]].map(([x, y]) => kreis(x, y, 30, "#f1eee6")).join(""),
  helm: () => '<path fill="#cfd8ea" d="M-170 60V-60C-170 -200 -90 -250 0 -250C90 -250 170 -200 170 -60V60Q0 110 -170 60Z"/><path fill="#9fb0cf" d="M-190 -60H190V0H-190Z"/><path fill="#e0304f" d="M0 -250C-30 -330 60 -390 120 -360C80 -340 70 -300 20 -250Z"/>',
  zylinder: () => '<path fill="#3a2d4d" d="M-130 0V-240Q0 -280 130 -240V0Z"/><path fill="#ff5d6e" d="M-130 -70V0H130V-70Z"/><path fill="#3a2d4d" d="M-220 -10Q0 40 220 -10V30Q0 80 -220 30Z"/>',
  cowboy: () => '<path fill="#b8743f" d="M-170 0C-240 -10 -330 -60 -340 -110C-250 -60 -190 -70 -150 -80C-140 -240 -100 -260 -40 -240Q0 -220 40 -240C100 -260 140 -240 150 -80C190 -70 250 -60 340 -110C330 -60 240 -10 170 0Q0 40 -170 0Z"/><path fill="#7a3a1e" d="M-152 -84Q0 -50 152 -84L156 -46Q0 -10 -156 -46Z"/>',
  koch: () => '<path fill="#fff" d="M-130 20V-70C-230 -70 -230 -200 -120 -200C-90 -280 90 -280 120 -200C230 -200 230 -70 130 -70V20Q0 60 -130 20Z"/><path fill="none" d="M-130 -40Q0 0 130 -40" stroke-width="8"/>',
  muetze: () => '<path fill="#8fc2ff" d="M-170 10C-160 -140 -60 -230 60 -230C160 -230 230 -160 240 -60C190 -90 170 -80 170 10Q0 60 -170 10Z"/><path fill="#fff" d="M-190 -20Q0 40 190 -20V50Q0 110 -190 50Z"/><circle cx="244" cy="-40" r="40" fill="#ffd257"/>',
  party: () => '<path fill="#ff8fb5" d="M0 -300L120 20Q0 60 -120 20Z"/><path fill="#ffd257" d="M-40 -190L62 -140L82 -86L-64 -130ZM-88 -66L104 -22L118 20L-104 -22Z"/><circle cy="-306" r="34" fill="#7fd6ff"/>',
  krone: () => '<path fill="#ffc93c" d="M-160 30L-190 -150L-90 -60L0 -200L90 -60L190 -150L160 30Q0 80 -160 30Z"/><circle cy="-10" r="24" fill="#ff5d8f"/><circle cx="-90" cy="-14" r="17" fill="#7fd6ff"/><circle cx="90" cy="-14" r="17" fill="#7fd6ff"/>',
  detektiv: () => '<path fill="#a5764a" d="M-170 10C-170 -150 -80 -230 0 -230C80 -230 170 -150 170 10Q0 60 -170 10Z"/><path fill="#8a5f38" d="M-170 0Q-290 40 -300 80Q-180 90 -90 30ZM170 0Q290 40 300 80Q180 90 90 30Z"/><path fill="none" stroke="#7a4f2a" stroke-width="7" d="M0 -230V40M-150 -80H150M-110 -170L110 30M110 -170L-110 30"/>',
  pirat: () => '<path fill="#2b2440" d="M-250 20C-240 -120 -120 -230 0 -230C120 -230 240 -120 250 20Q120 -50 0 -50Q-120 -50 -250 20Z"/><circle cy="-130" r="38" fill="#fff"/><path fill="none" stroke="#fff" stroke-width="16" d="M-50 -80L50 -30M50 -80L-50 -30"/>',
  doktor: () => '<path fill="#6a5cc4" d="M-150 -40V50Q0 110 150 50V-40Z"/><path fill="#4a3f94" d="M0 -170L270 -70L0 30L-270 -70Z"/><path fill="none" stroke="#ffd257" stroke-width="16" d="M0 -70L200 -30V70"/><circle cx="200" cy="86" r="22" fill="#ffd257"/>',
  super: () => ""
};
export const HUETE = Object.keys(HUT);
export const hut = (wer, art) => { const [x, y, b] = P[wer].kopf; return HUT[art] ? `<g transform="translate(${x} ${y + 34}) rotate(${wer === "polina" ? 40 : 0}) scale(${z(b / 400)})">${HUT[art]()}</g>` : ""; };
const T = "#1d1322", z = (n) => Math.round(n * 10) / 10;
const kreis = (x, y, r, f, e = "") => `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r)}" fill="${f}" ${e}/>`;
const oval = (x, y, a, b, f, e = "") => `<ellipse cx="${z(x)}" cy="${z(y)}" rx="${z(a)}" ry="${z(b)}" fill="${f}" ${e}/>`;
const linie = (d, w) => `<path d="${d}" fill="none" stroke-width="${z(w)}"/>`;
const OHNE = 'stroke="none"', d = (...l) => l.map((x) => (typeof x === "number" ? z(x) : x)).join(" ");
let nr = 0;

export function auge(x, y, q, art, links, f, [bx, by]) {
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
  if (art === "schock") return kreis(x, y, q * 1.2, "#fffdf6") + `<g class="pupille">${kreis(x + bx * q * 0.4, y + by * q * 0.4, q * 0.26, "#17101c", OHNE)}</g>`;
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
export function gesicht(wer, augen, mu, blick = [0, 0]) {
  const F = P[wer], [[x1, y1], [x2, y2]] = F.a, [al, ar] = Array.isArray(augen) ? augen : [augen, augen];
  if (wer !== "polina") return (al ? auge(x1, y1, F.r, al, true, F.f, blick) + auge(x2, y2, F.r, ar, false, F.f, blick) : "") + (mu ? mund(...F.m, F.mb, mu, F.f2) : "");
  // Polinas Kopf liegt schief, gemalt wird im gedrehten Raster
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, q = Math.hypot(x2 - x1, y2 - y1) / 2, w = (-F.w * Math.PI) / 180, c = Math.cos(w), s = Math.sin(w), ux = F.m[0] - mx, uy = F.m[1] - my;
  return `<g transform="translate(${mx} ${my}) rotate(${F.w})">${al ? auge(-q, 0, F.r, al, true, F.f, blick) + auge(q, 0, F.r, ar, false, F.f, blick) : ""}${mu ? mund(ux * c - uy * s, ux * s + uy * c, F.mb, mu, F.f2) : ""}</g>`;
}
// puppe("berni", { augen: "wut", mund: "schrei" }), mit nah: true nur der Kopf. Ohne Augen und Mund sieht das Tier aus wie in echt.
export function puppe(wer, { augen = "", mund: mu = "", blick = [0, 0], klasse = "", dazu = "", hut: kopf = "", nah = false } = {}) {
  const F = P[wer], [kx, ky, kb] = F.kopf, feld = nah ? `${kx - kb * 0.72} ${ky - kb * 0.12} ${kb * 1.44} ${kb * 1.44}` : `0 0 1000 ${F.h}`;
  return `<svg class="puppe ${wer} ${klasse}${nah ? " nah" : ""}" viewBox="${feld}" aria-hidden="true" stroke="${T}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">${augen || mu ? '<filter id="pw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>' : ""}<image href="bilder/puppen/${wer}.webp" width="1000" height="${F.h}"/><g class="gesicht">${gesicht(wer, augen, mu, blick)}</g>${kopf ? hut(wer, kopf) : ""}${dazu}</svg>`;
}
