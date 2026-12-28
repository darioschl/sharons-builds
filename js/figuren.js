// Berni, Twi, Polina und alle, die aus den Eiern kommen, mit allem, was sie anziehen können. Die Sachen sind gezeichnet und liegen als SVG
// über dem Bild. Was sie gerade tragen, merkt sich das Gerät.
import { GLAESER, KLEIDER } from "./kleider.js";
import { sichere } from "./stand.js";
export const FIGUREN = {
  berni: { name: "Berni", b: 779, h: 760, kopf: [618, 66, 47, 0.82], hals: [497, 300, 8, 0.96], augen: null },
  twi: { name: "Twi", b: 750, h: 760, kopf: [372, 88, 0, 1.42], hals: [368, 668, 0, 1.42], augen: [363, 420, 0, 1.35] },
  polina: { name: "Polina", b: 659, h: 760, kopf: [604, 60, 51, 0.78], hals: [440, 258, 49, 0.7], augen: [510, 128, 51, 0.64] }
};
// Wo die Sachen bei den Tieren aus den Eiern sitzen, jeweils im Raster ihrer Zeichnung (siehe tierbild in eier.js): x, y, Drehung, Größe
export const TIERPLATZ = {
  pandoria: { kopf: [197, 54, 0, 0.92], hals: [200, 326, 0, 0.8], augen: [205, 205, 0, 0.5] },
  teddy: { kopf: [252, 64, -4, 1.02], hals: [262, 415, -4, 1.0], augen: [256, 196, -4, 0.64] },
  brownie: { kopf: [192, 66, -3, 1.2], hals: [205, 375, 0, 1.2], augen: [191, 182, -2, 0.82] },
  koalaberni: { kopf: [384, 80, 0, 1.45], hals: [384, 403, 0, 1.45], augen: [382, 237, 0, 1.18] },
  jamescharlie: { kopf: [252, 92, -4, 1.0], hals: [280, 420, -4, 1.0], augen: [269, 176, -6, 0.72] },
  shiggy: { kopf: [100, 22, 0, 0.38], hals: [100, 104, 0, 0.36], augen: [100, 60, 0, 0.27] },
  buschi: { kopf: [100, 27, 0, 0.4], hals: [100, 113, 0, 0.36], augen: [100, 62, 0, 0.28] },
  blinzel: { kopf: [100, 47, 0, 0.36], hals: [100, 118, 0, 0.42], augen: [100, 86, 0, 0.25] },
  kritzi: { kopf: [96, 29, 0, 0.38], hals: [96, 113, 0, 0.36], augen: [96, 66, 0, 0.27] },
  wardi: { kopf: [97, 25, 0, 0.38], hals: [100, 110, 0, 0.36], augen: [100, 74, 0, 0.24] }
};
// Dasselbe für die Kuscheltiere, wenn sie im Zimmer herumlaufen (Raster aus puppen.js, 1000 breit)
export const PUPPENPLATZ = {
  berni: { kopf: [614, 78, 0, 1.4], hals: [600, 420, 0, 1.4], augen: [613, 174, 2, 1.1] },
  twi: { kopf: [496, 118, 0, 1.9], hals: [490, 893, 0, 1.9], augen: [484, 560, 0, 1.8] },
  polina: { kopf: [917, 91, 51, 1.18], hals: [668, 391, 49, 1.06], augen: [774, 194, 51, 0.97] },
  pandoria: { kopf: [452, 226, 0, 1.12], hals: [452, 610, 0, 1.1], augen: [454, 366, 0, 1.0] },
  teddy: { kopf: [490, 116, -4, 2.0], hals: [522, 827, -4, 2.0], augen: [510, 390, -4, 1.27] },
  jamescharlie: { kopf: [474, 172, -4, 1.8], hals: [522, 784, -4, 1.86], augen: [502, 328, -6, 1.34] },
  brownie: { kopf: [252, 90, -3, 1.6], hals: [270, 490, 0, 1.7], augen: [252, 242, 0, 1.06] },
  koalaberni: { kopf: [505, 105, 0, 1.95], hals: [505, 530, 0, 1.95], augen: [502, 312, 0, 1.55] }
};
const T = "#2a1712", W = "#fffaf2";
const HERZ = "M0 26C-40 -4 -50 -22 -50 -38A26 26 0 0 1 0 -44A26 26 0 0 1 50 -38C50 -22 40 -4 0 26Z";
const bluete = (x, y, r, farbe, mitte = "#ffd257") => `<g transform="translate(${x} ${y}) scale(${r})" stroke-width="${(7 / r).toFixed(1)}">${[0, 72, 144, 216, 288].map((w) => `<circle cx="0" cy="-15" r="12.5" transform="rotate(${w})" fill="${farbe}"/>`).join("")}<circle r="9" fill="${mitte}"/></g>`;
const stern = (x, y, r, farbe) => `<path transform="translate(${x} ${y}) scale(${r})" stroke-width="${(7 / r).toFixed(1)}" fill="${farbe}" d="M0 -20L6 -7L20 -6L9.500 4L13 18L0 10.500L-13 18L-9.500 4L-20 -6L-6 -7Z"/>`;

// Nullpunkt ist die Stelle, an der das Teil aufsitzt. u = Umriss für den weißen Stickerrand, i = Zeichnung.
// art: kopf, augen oder hals. Jede Figur trägt von jeder Art höchstens ein Teil. ab = Level, ab dem es da ist.
const ERSTE = [
  { id: "schleife", name: "Schleife", art: "kopf", ab: 1, u: "M0 -4C-30 -52 -92 -66 -98 -30C-104 6 -96 44 -64 40C-36 36 -14 16 0 6C14 16 36 36 64 40C96 44 104 6 98 -30C92 -66 30 -52 0 -4Z",
    i: '<path fill="#ff7fae" d="M0 -4C-30 -52 -92 -66 -98 -30C-104 6 -96 44 -64 40C-36 36 -14 16 0 -4Z"/><path fill="#ff7fae" d="M0 -4C30 -52 92 -66 98 -30C104 6 96 44 64 40C36 36 14 16 0 -4Z"/><path fill="none" d="M-22 -14C-44 -22 -60 -22 -76 -16M22 -14C44 -22 60 -22 76 -16M-26 8C-44 14 -54 18 -66 18M26 8C44 14 54 18 66 18"/><ellipse cy="-2" rx="19" ry="21" fill="#e84f88"/>', wo: [0, 6] },
  { id: "weihnacht", name: "Weihnachts\u00admütze", art: "kopf", ab: 1, u: "M-88 14C-104 14 -108 -22 -88 -26C-84 -96 -36 -150 38 -146C84 -142 108 -116 116 -84C142 -76 138 -34 108 -36C84 -38 82 -62 92 -74C78 -90 66 -92 60 -90C76 -66 84 -46 88 -26C108 -22 104 14 88 14Z",
    i: '<path fill="#e5484d" d="M-86 -20C-84 -96 -36 -150 38 -146C84 -142 108 -116 114 -78L92 -72C78 -90 66 -92 60 -90C76 -66 84 -46 86 -20Z"/><path fill="none" d="M22 -118C40 -112 52 -102 60 -90"/><circle cx="110" cy="-58" r="23" fill="#fff"/><rect x="-102" y="-26" width="204" height="40" rx="20" fill="#fff"/><path fill="none" stroke-width="5" d="M-66 -6q8 -8 16 0M-14 -8q8 -8 16 0M36 -6q8 -8 16 0"/>' },
  { id: "blume", name: "Blume", art: "kopf", ab: 3, u: "M-52 0a52 52 0 1 0 104 0a52 52 0 1 0 -104 0Z", i: `<path fill="#7cc36b" d="M30 26C54 20 74 32 82 50C60 58 38 50 30 26Z"/>${bluete(0, 0, 1.75, "#fff")}`, wo: [-34, 8] },
  { id: "herzbrille", name: "Herzbrille", art: "augen", ab: 5, brille: "herz" },
  { id: "schal", name: "Schal", art: "hals", ab: 7, u: "M-112 -30C-60 -6 60 -6 112 -30C122 -10 120 14 108 24C92 32 76 36 60 38L66 116L16 120L14 40C-30 42 -80 36 -108 24C-120 14 -122 -10 -112 -30Z",
    i: '<path fill="#6fb7e8" d="M14 20L16 120L66 116L58 20Z"/><path fill="none" stroke="#fff" stroke-width="10" d="M20 66L60 63M21 92L62 89"/><path fill="#6fb7e8" d="M-112 -30C-60 -6 60 -6 112 -30C122 -10 120 14 108 24C50 46 -50 46 -108 24C-120 14 -122 -10 -112 -30Z"/><path fill="none" stroke="#fff" stroke-width="10" d="M-74 -12L-78 27M-26 -4L-28 35M26 -4L28 35M74 -12L78 27"/><path fill="none" d="M-112 -30C-60 -6 60 -6 112 -30C122 -10 120 14 108 24C50 46 -50 46 -108 24C-120 14 -122 -10 -112 -30Z"/>' },
  { id: "partyhut", name: "Partyhut", art: "kopf", ab: 9, u: "M-74 10C-40 24 40 24 74 10L12 -128C30 -152 -30 -152 -12 -128Z",
    i: '<path fill="#8f7be8" d="M-74 8L0 -132L74 8C40 24 -40 24 -74 8Z"/><path fill="none" stroke="#ffd257" stroke-width="13" d="M-50 -34C-26 -22 6 -30 32 -72M-68 0C-20 14 30 -8 56 -26"/><path fill="none" d="M-74 8L0 -132L74 8C40 24 -40 24 -74 8Z"/><circle cy="-134" r="20" fill="#ff7fae"/>' },
  { id: "kette", name: "Herzkette", art: "hals", ab: 11, u: "M-100 -28C-60 14 60 14 100 -28L96 -40C60 -4 -60 -4 -96 -40Z", i: `<path fill="none" stroke="#2a1712" stroke-width="17" d="M-98 -34C-60 10 60 10 98 -34"/><path fill="none" stroke="#ffd257" stroke-width="7" d="M-98 -34C-60 10 60 10 98 -34"/><path transform="translate(0 38) scale(.66)" stroke-width="11" fill="#ff5d8f" d="${HERZ}"/>` },
  { id: "krone", name: "Krone", art: "kopf", ab: 13, u: "M-86 14L-96 -70L-48 -36L0 -98L48 -36L96 -70L86 14C40 28 -40 28 -86 14Z",
    i: '<path fill="#ffcf4d" d="M-86 12L-96 -68L-48 -34L0 -96L48 -34L96 -68L86 12C40 26 -40 26 -86 12Z"/><path fill="none" d="M-88 -8C-40 8 40 8 88 -8"/><circle cx="-96" cy="-72" r="12" fill="#ff7fae"/><circle cy="-100" r="14" fill="#6fd3b0"/><circle cx="96" cy="-72" r="12" fill="#ff7fae"/><circle cx="0" cy="-26" r="11" fill="#ff5d8f"/>' },
  { id: "sonnenbrille", name: "Sonnenbrille", art: "augen", ab: 16, brille: "rund" },
  { id: "blumenkranz", name: "Blumenkranz", art: "kopf", ab: 19, u: "M-128 40C-112 -26 -50 -46 0 -46C50 -46 112 -26 128 40L96 44C80 4 40 -8 0 -8C-40 -8 -80 4 -96 44Z",
    i: `<path fill="none" stroke="#2a1712" stroke-width="26" d="M-112 34C-94 -16 -44 -28 0 -28C44 -28 94 -16 112 34"/><path fill="none" stroke="#7cc36b" stroke-width="14" d="M-112 34C-94 -16 -44 -28 0 -28C44 -28 94 -16 112 34"/>${bluete(-104, 22, 1, "#fff")}${bluete(-64, -18, 1.15, "#ff9cc0")}${bluete(64, -18, 1.15, "#ff9cc0")}${bluete(104, 22, 1, "#fff")}${bluete(0, -32, 1.4, "#c9b5ff")}` },
  { id: "fliege", name: "Fliege", art: "hals", ab: 23, u: "M0 0L-72 -34C-84 -10 -84 24 -72 46L0 12L72 46C84 24 84 -10 72 -34Z", i: '<path fill="#6fd3b0" d="M0 6L-72 -34C-84 -10 -84 24 -72 46Z"/><path fill="#6fd3b0" d="M0 6L72 -34C84 -10 84 24 72 46Z"/><path fill="none" stroke-width="6" d="M-58 -8L-36 0M-58 20L-36 12M58 -8L36 0M58 20L36 12"/><rect x="-17" y="-14" width="34" height="38" rx="13" fill="#3fae8b"/>' },
  { id: "headset", name: "Katzen-Headset", art: "kopf", ab: 27, u: "M-140 78C-158 -20 -104 -62 -84 -72L-92 -128L-34 -88C-12 -92 12 -92 34 -88L92 -128L84 -72C104 -62 158 -20 140 78L92 80C92 0 50 -34 0 -34C-50 -34 -92 0 -92 80Z",
    i: '<path fill="#ff9cc0" d="M-90 -56L-90 -124L-34 -84Z"/><path fill="#ff9cc0" d="M90 -56L90 -124L34 -84Z"/><path fill="#fff" stroke="none" d="M-80 -74L-80 -104L-54 -86ZM80 -74L80 -104L54 -86Z"/><path fill="none" stroke="#2a1712" stroke-width="42" d="M-116 40C-116 -40 -60 -66 0 -66C60 -66 116 -40 116 40"/><path fill="none" stroke="#fff" stroke-width="25" d="M-116 40C-116 -40 -60 -66 0 -66C60 -66 116 -40 116 40"/><rect x="-146" y="8" width="54" height="84" rx="25" fill="#ff7fae"/><rect x="92" y="8" width="54" height="84" rx="25" fill="#ff7fae"/>' },
  { id: "erdbeere", name: "Erdbeermütze", art: "kopf", ab: 32, u: "M-104 18C-122 -70 -60 -124 0 -124C60 -124 122 -70 104 18C50 36 -50 36 -104 18Z",
    i: '<path fill="#f0556a" d="M-102 16C-120 -70 -60 -122 0 -122C60 -122 120 -70 102 16C50 34 -50 34 -102 16Z"/><path fill="#7cc36b" d="M0 -106C-20 -84 -44 -84 -62 -92C-54 -114 -28 -126 -8 -126L-12 -152L12 -154L8 -126C28 -126 54 -114 62 -92C44 -84 20 -84 0 -106Z"/><g fill="#ffe08a" stroke="none"><ellipse cx="-58" cy="-46" rx="5" ry="9"/><ellipse cx="0" cy="-56" rx="5" ry="9"/><ellipse cx="58" cy="-46" rx="5" ry="9"/><ellipse cx="-30" cy="-12" rx="5" ry="9"/><ellipse cx="30" cy="-12" rx="5" ry="9"/><ellipse cx="-78" cy="-4" rx="5" ry="9"/><ellipse cx="78" cy="-4" rx="5" ry="9"/></g>' },
  { id: "zauberhut", name: "Zauberhut", art: "kopf", ab: 38, u: "M-128 18C-120 -10 -80 -14 -66 -16L-24 -146C-10 -186 40 -170 58 -150C40 -150 34 -140 36 -120L66 -16C80 -14 120 -10 128 18C70 42 -70 42 -128 18Z",
    i: `<path fill="#5b48b8" d="M-68 0L-24 -146C-10 -186 40 -170 58 -150C40 -150 34 -140 36 -120L68 0Z"/><path fill="#5b48b8" d="M-128 18C-116 -14 -60 -10 -64 -6C-20 8 20 8 64 -6C60 -10 116 -14 128 18C70 42 -70 42 -128 18Z"/><path fill="#ff7fae" d="M-64 -6L-58 -30C-20 -18 20 -18 58 -30L64 -6C20 8 -20 8 -64 -6Z"/>${stern(4, -76, 1.1, "#ffd257")}${stern(-24, -44, 0.55, "#ffd257")}` },
  { id: "einhorn", name: "Einhorn", art: "kopf", ab: 45, u: "M-108 34C-96 -20 -50 -34 -24 -36L0 -150L24 -36C50 -34 96 -20 108 34L82 40C70 6 40 -4 0 -4C-40 -4 -70 6 -82 40Z",
    i: `<path fill="none" stroke="#2a1712" stroke-width="24" d="M-96 34C-84 -8 -40 -20 0 -20C40 -20 84 -8 96 34"/><path fill="none" stroke="#c9b5ff" stroke-width="12" d="M-96 34C-84 -8 -40 -20 0 -20C40 -20 84 -8 96 34"/><path fill="#ffe08a" d="M-24 -26L0 -150L24 -26C10 -18 -10 -18 -24 -26Z"/><path fill="none" stroke-width="6" d="M-19 -52L15 -66M-13 -84L9 -98"/>${bluete(-42, -22, 1.05, "#ff9cc0")}${bluete(42, -22, 1.05, "#8fd3f4")}` }
];
export const SACHEN = [...ERSTE, ...KLEIDER].sort((a, b) => a.ab - b.ab);
const FORM = { ...GLAESER, herz: { glas: "#ff5d8f", d: HERZ, s: 1.22, y: 14 }, rund: { glas: "#33264f", d: "M-52 -34C-20 -44 20 -44 52 -34C60 10 34 40 0 40C-34 40 -60 10 -52 -34Z", s: 1.05, y: 4 } };

function brille(f, art, nurRand) {
  const { glas, d, s, y, rahmen, farbe = T } = FORM[art];
  const linse = (x) => nurRand ? `<path transform="translate(${x} ${y}) scale(${s})"${rahmen ? ` stroke-width="${rahmen + 26}"` : ""} d="${d}"/>` : `<g transform="translate(${x} ${y}) scale(${s})">${rahmen ? `<path fill="none" stroke-width="${farbe === T ? rahmen - 6 : rahmen}" d="${d}"/>` : ""}<path fill="${Array.isArray(glas) ? glas[x > 0 ? 1 : 0] : glas}" fill-opacity=".9" d="${d}"/>${rahmen && farbe !== T ? `<path fill="none" stroke="${farbe}" stroke-width="${rahmen - 14}" d="${d}"/>` : ""}<path fill="none" stroke="#fff" stroke-width="7" stroke-opacity=".8" d="M-30 -20C-26 -28 -18 -31 -10 -31"/></g>`;
  if (f.augen) return `<path fill="none" d="M-52 -14C-20 -34 20 -34 52 -14"/>${linse(-100)}${linse(100)}`;
  // Bernis Kopf ist zur Seite gedreht: Man sieht nur ein Glas, der Bügel geht zum Ohr
  return `<path fill="none" d="M54 4L136 74M-46 -12L-66 -22"/>${linse(0)}`;
}
function teil(f, x) {
  if (x.brille) {
    const [px, py, w, s] = f.augen || [556, 108, 14, 0.8];
    return `<g transform="translate(${px} ${py}) rotate(${w}) scale(${s})"><g stroke="${W}" stroke-width="30" fill="${W}">${brille(f, x.brille, true)}</g><g stroke="${T}" stroke-width="11">${brille(f, x.brille)}</g></g>`;
  }
  const [px, py, w, s] = f[x.art], [dx, dy] = x.wo || [0, 0];
  return `<g transform="translate(${px} ${py}) rotate(${w}) scale(${s}) translate(${dx} ${dy})">${x.u ? `<path d="${x.u}" fill="${W}" stroke="${W}" stroke-width="28"/>` : `<g class="saum" stroke="${W}" stroke-width="34">${x.i}</g>`}<g stroke="${T}" stroke-width="8">${x.i}</g></g>`;
}

// ---------- Was sie gerade tragen ----------
let traegt = {};
try { const alt = JSON.parse(localStorage.getItem("sharon-anziehen")); if (alt && typeof alt === "object") traegt = alt; } catch {}
export const an = (figur) => (Array.isArray(traegt[figur]) ? traegt[figur] : []).filter((id) => SACHEN.some((x) => x.id === id));
export function zieheAn(figur, id) {
  const neu = SACHEN.find((x) => x.id === id), da = an(figur);
  traegt[figur] = da.includes(id) ? da.filter((x) => x !== id) : [...da.filter((x) => SACHEN.find((s) => s.id === x).art !== neu.art), id];
  sichere("sharon-anziehen", traegt);
}

const REIHE = ["hals", "augen", "kopf"], teileVon = (sachen) => sachen.map((s) => SACHEN.find((x) => x.id === s)).filter(Boolean).sort((a, b) => REIHE.indexOf(a.art) - REIHE.indexOf(b.art));
// Die Sachen als Gruppe zum Darüberlegen, für alle, die nicht als Bild mit .figur gezeichnet werden. ohne: diese Art bleibt weg
export const kleidung = (platz, sachen, ohne = "") => { const l = platz && Array.isArray(sachen) ? teileVon(sachen).filter((x) => x.art !== ohne) : []; return l.length ? `<g class="kleidung" fill="none" stroke-linejoin="round" stroke-linecap="round">${l.map((x) => teil(platz, x)).join("")}</g>` : ""; };
export const traegtArt = (sachen, art) => Array.isArray(sachen) && teileVon(sachen).some((x) => x.art === art);
export function figur(id, sachen = an(id), alt = "") {
  const f = FIGUREN[id], teile = teileVon(sachen);
  return `<span class="figur ${id}" style="aspect-ratio:${f.b}/${f.h}"><img src="bilder/${id}.webp" alt="${alt}" width="${f.b}" height="${f.h}" draggable="false">${teile.length ? `<svg viewBox="0 0 ${f.b} ${f.h}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${teile.map((x) => teil(f, x)).join("")}</svg>` : ""}</span>`;
}
// Ein Teil allein, für den Kleiderschrank
export function zeichnung(id) {
  const x = SACHEN.find((s) => s.id === id), f = { augen: [0, 0, 0, 1], kopf: [0, 0, 0, 1], hals: [0, 0, 0, 1] };
  const feld = x.brille ? "-190 -110 380 220" : x.art === "hals" ? "-140 -70 280 220" : id === "schleife" || id === "blume" ? "-130 -90 260 180" : "-180 -200 360 320";
  return `<svg viewBox="${feld}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${teil(f, { ...x, wo: [0, 0] })}</svg>`;
}
