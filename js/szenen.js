// Zeichnungen für die Lektionen und Übungen: Lane, Karte und Kampffeld.
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";

const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
let nummer = 0;

// ---------- Bausteine ----------
// Minions: eigene mit runder Kapuze, Gegner mit zwei Spitzen. n = Nahkämpfer, f = Fernkämpfer, k = Kanone
export function minion(art, seite) {
  const kopf = seite ? "M-7 0C-8-5-8-9-6-12L-7-17-2-14.500H2L7-17 6-12C8-9 8-5 7 0Z" : "M-7 0C-8-6-7-15 0-16 7-15 8-6 7 0Z";
  const gesicht = '<ellipse class="haut" cx="1.500" cy="-6.500" rx="4.200" ry="3.800"/><path class="l" d="M.3-7.300v.9M3-7.300v.9"/>';
  if (art === "k") return `<g class="mini ${seite ? "rot" : "blau"}"><path class="holz" d="M-11-4h17v-8h-17z"/><path class="team" d="M-9-12h11c0-5-2-8-5.500-8S-9-17-9-12z"/><path class="rohr" d="M2-11l12-3v7l-12 1z"/><circle class="rad" cx="-7" cy="-2" r="4.200"/><circle class="rad" cx="4" cy="-2" r="4.200"/></g>`;
  const ding = art === "n" ? '<circle class="gelb" cx="7.500" cy="-4.500" r="3.600"/>' : '<path class="l" d="M8 1v-13"/><circle class="gelb" cx="8" cy="-14" r="2.600"/>';
  return `<g class="mini ${seite ? "rot" : "blau"}"><path class="team" d="${kopf}"/>${gesicht}${ding}</g>`;
}
export const turm = (seite, x, y) => `<g class="turmbild ${seite ? "rot" : "blau"}" transform="translate(${x} ${y})"><path class="stein" d="M-11 4l3-34h16l3 34z"/><path class="stein" d="M-13 4h26v5h-26z"/><path class="stein" d="M-11-30h22v-6h-22z"/><path class="team" d="M0-56l7 11-7 10-7-10z"/><path class="l" d="M-3-14h6M-4-4h8"/></g>`;
const EIGEN = { adc: "Jinx" };
// Porträt mit Ring. wer: "du", "adc" oder ein Champion. Seite 0 = euer Team, 1 = Gegner
export function kopf(wer, x, y, seite, ich, r = 15, leben) {
  const name = wer === "du" ? ich : EIGEN[wer] || wer, id = `k${++nummer}`;
  return `<g class="kopfbild ${wer === "du" ? "du" : seite ? "rot" : "blau"}" transform="translate(${x} ${y})"><clipPath id="${id}"><circle r="${r}"/></clipPath><circle class="ring" r="${r + 2.500}"/><image href="bilder/champions/${norm(name)}.webp" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" clip-path="url(#${id})"/>${leben === undefined ? "" : `<rect class="lb" x="${-r}" y="${-r - 9}" width="${2 * r}" height="5" rx="2.500"/><rect class="lv" x="${-r}" y="${-r - 9}" width="${2 * r * leben}" height="5" rx="2.500"/>`}${wer === "du" ? `<g transform="translate(0 ${r + 8})"><rect class="schild" x="-14" y="-8" width="28" height="16" rx="8"/><text class="schildtext" y="4.500">Du</text></g>` : ""}</g>`;
}
const breite = (t) => t.length * 6.700 + 14;
const zettel = (x, y, t, weit = 320) => { const b = breite(t), m = Math.max(b / 2 + 4, Math.min(weit - b / 2 - 4, x)); return `<g class="zettel" transform="translate(${m} ${y})"><rect x="${-b / 2}" y="-11" width="${b}" height="22" rx="11"/><text y="4.800">${esc(t)}</text></g>`; };
export const auge = (x, y, rosa) => `<g class="augebild${rosa ? " rosa" : ""}" transform="translate(${x} ${y})"><circle class="schein" r="17"/><path class="stiel" d="M0 2v9M-4 11h8"/><ellipse cx="0" cy="-3" rx="8" ry="6.500"/><circle class="k" cy="-3" r="2.800"/></g>`;
// Pfeil als dicke Linie mit Spitze. art: b = euer Team, r = Gegner, g = Schuss
function pfeil([x1, y1, x2, y2, art = "b"]) {
  const w = Math.atan2(y2 - y1, x2 - x1), s = (d, a) => `${(x2 - d * Math.cos(w + a)).toFixed(1)} ${(y2 - d * Math.sin(w + a)).toFixed(1)}`;
  return `<path class="pfeil ${art}" d="M${x1} ${y1}L${x2} ${y2}M${s(10, 0.6)}L${x2} ${y2}L${s(10, -0.6)}"/>`;
}
const busch = (x, y) => `<path class="busch" transform="translate(${x} ${y})" d="M-14 5c-4-5 0-10 4-9 1-6 8-7 10-2 4-5 11-1 9 4 5 0 6 6 2 7z"/>`;
const rahmen = (w, h, innen, klasse = "") => `<svg class="lbild ${klasse}" viewBox="0 0 ${w} ${h}" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${innen}</svg>`;

// ---------- Lane von der Seite ----------
export const px = (x) => 10 + x * 3; // Platz auf der Lane (0 bis 100) in Bildpunkte
export const laneGrund = (kreise = true) => `<rect class="gras" width="320" height="150"/><path class="weg" d="M0 48h320v72H0z"/>${busch(118, 32)}${busch(196, 34)}${busch(152, 140)}${busch(246, 138)}${kreise ? `<ellipse class="kreis blau" cx="${px(12)}" cy="86" rx="30" ry="34"/><ellipse class="kreis rot" cx="${px(88)}" cy="86" rx="30" ry="34"/>` : ""}${turm(0, px(12) - 8, 72)}${turm(1, px(88) + 8, 72)}`;
const REIHE = [66, 86, 106];
function gruppe([x, nah = 3, fern = 3, kanone = 0], seite) {
  const r = seite ? 1 : -1, l = [];
  let s = 0;
  const spalte = (art, n) => { for (let i = 0; i < n; i += 3) { const k = Math.min(3, n - i); for (let j = 0; j < k; j++) l.push([art, px(x) + r * s * 16, k === 3 ? REIHE[j] : k === 2 ? REIHE[j] + 10 : 86]); s++; } };
  spalte("n", nah); for (let i = 0; i < kanone; i++) { l.push(["k", px(x) + r * (s * 16 + 6), 90]); s += 1.700; } spalte("f", fern);
  return l.map(([art, a, y], i) => [y, `<g transform="translate(${a.toFixed(1)} ${y}) scale(${seite ? -1 : 1} 1)"><g class="huepf" style="--v:${(i % 5) * 0.130}s">${minion(art, seite)}</g></g>`]);
}
function lane(roh, ich) {
  // Zwischen den vordersten Minions bleibt immer etwas Luft
  const luft = roh.b?.length && roh.r?.length ? Math.max(0, 10.500 - (roh.r[0][0] - roh.b[0][0])) / 2 : 0;
  const b = luft ? { ...roh, b: [[roh.b[0][0] - luft, ...roh.b[0].slice(1)], ...roh.b.slice(1)], r: [[roh.r[0][0] + luft, ...roh.r[0].slice(1)], ...roh.r.slice(1)] } : roh;
  const leute = [["du", 0], ["adc", 0], ["g", 1, "Draven"], ["gs", 1, "Leona"], ["jg", 0, "Vi"], ["gjg", 1, "Warwick"]].flatMap(([k, seite, name]) => (b[k] ? [[b[k][1] ?? 86, kopf(name || k, px(b[k][0]), b[k][1] ?? 86, seite, ich, 15, b[k][2])]] : []));
  const alle = [...(b.b || []).flatMap((g) => gruppe(g, 0)), ...(b.r || []).flatMap((g) => gruppe(g, 1)), ...leute].sort((p, q) => p[0] - q[0]);
  return rahmen(320, 150, `${laneGrund()}${b.zone ? `<rect class="zone" x="${px(b.zone[0])}" y="52" width="${(b.zone[1] - b.zone[0]) * 3}" height="64" rx="16"/>` : ""}${(b.auge || []).map(([x, y, k]) => auge(px(x), y, k)).join("")}${alle.map((x) => x[1]).join("")}${(b.pf || []).map(([x1, x2, art, y = 134, y2 = y]) => pfeil([px(x1), y, px(x2), y2, art])).join("")}${(b.t || []).map(([x, y, t]) => zettel(px(x), y, t)).join("")}`);
}

// ---------- Karte von oben, eure Basis unten links ----------
const TUERME = [[16, 71], [24, 132], [94, 137], [81, 162], [169, 223], [111, 216]], TUERME2 = [[70, 16], [128, 24], [145, 103], [158, 77], [224, 167], [215, 107]];
// seite 1: Ihr seid oben rechts. Eure Seite ist trotzdem immer blau.
export const kartenGrund = (seite = 0) => grund(...(seite ? ["rot", "blau"] : ["blau", "rot"]));
const grund = (unten, oben) => `<rect class="wald" width="240" height="240"/>
  <path class="fluss" d="M30 30C62 66 84 78 104 106S158 160 212 212"/><circle class="fluss2" cx="82" cy="72" r="15"/><circle class="fluss2" cx="159" cy="169" r="15"/>
  <path class="lanes" d="M22 200V40Q22 22 40 22H200M40 218H200Q218 218 218 200V40M46 194L194 46"/>
  <path class="basis ${unten}" d="M0 240V186A54 54 0 0 1 54 240z"/><path class="basis ${oben}" d="M240 0V54A54 54 0 0 1 186 0z"/>
  <path class="gruen" d="M176 190h16M186 176v13M126 151l9 8M112 90l9 8M48 62v14M62 48h14M200 230h16M230 196v14M10 52v14M52 9h14"/>
  ${TUERME.map(([x, y]) => `<circle class="t ${unten}" cx="${x}" cy="${y}" r="4.500"/>`).join("")}${TUERME2.map(([x, y]) => `<circle class="t ${oben}" cx="${x}" cy="${y}" r="4.500"/>`).join("")}`;
export const PLAETZE = { drache: [159, 169], baron: [82, 72] };
function karte(b, ich) {
  const id = `m${++nummer}`, hell = [...(b.hell || []), ...(b.auge || []).map(([x, y]) => [x, y, 24]), ...(b.leute || []).filter((l) => !l[3]).map(([, x, y]) => [x, y, 26])];
  const ziel = (n, f) => (b[n] ? `<g class="ziel" transform="translate(${PLAETZE[n][0]} ${PLAETZE[n][1]})"><circle r="15"/><path d="${f}"/></g>` : "");
  return rahmen(240, 240, `${kartenGrund()}${b.dunkel ? `<mask id="${id}"><rect width="240" height="240" fill="#fff"/>${hell.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#000"/>`).join("")}</mask><rect class="nebel" width="240" height="240" mask="url(#${id})"/>` : ""}
    ${ziel("drache", "M0-9C-4-9-7-3-7 2A7 7 0 0 0 7 2C7-3 4-9 0-9zM-7 1l3 2 2.500-3 2.500 3L3.500 0 7 2")}${ziel("baron", "M-8 6L-9-4-4 0 0-8 4 0 9-4 8 6z")}
    ${(b.wege || []).map(pfeil).join("")}${(b.auge || []).map(([x, y, k]) => auge(x, y, k)).join("")}${[...(b.leute || [])].sort((p, q) => (p[0] === "du") - (q[0] === "du")).map(([n, x, y, s]) => kopf(n, x, n === "du" ? Math.min(y, 206) : y, s, ich, n === "du" ? 11 : 10)).join("")}${(b.t || []).map(([x, y, t]) => zettel(x, y, t, 240)).join("")}`, "karte");
}

// ---------- Kampffeld ----------
function feld(b, ich) {
  const leute = (b.leute || []).map(([n, x, y, s = 0, l]) => [y, kopf(n, x, y, s, ich, 17, l)]);
  const min = (b.minion || []).map(([art, s, x, y]) => [y, `<g transform="translate(${x} ${y}) scale(${s ? -1.200 : 1.200} 1.200)">${minion(art, s)}</g>`]);
  return rahmen(320, 170, `<rect class="gras" width="320" height="170"/><path class="weg weich" d="M-20 60C60 20 250 30 340 70V130C250 160 70 160-20 120z"/>${(b.gras || [[40, 24], [286, 150]]).map(([x, y]) => busch(x, y)).join("")}${(b.turm || []).map(([s, x, y, r]) => `${r ? `<circle class="kreis ${s ? "rot" : "blau"}" cx="${x}" cy="${y}" r="${r}"/>` : ""}${turm(s, x, y)}`).join("")}
    ${(b.kreis || []).map(([x, y, r, art = "b"]) => `<circle class="kreis ${art === "r" ? "rot" : "blau"}" cx="${x}" cy="${y}" r="${r}"/>`).join("")}${(b.schild || []).map(([x, y]) => `<circle class="schildkreis" cx="${x}" cy="${y}" r="27"/>`).join("")}${(b.pf || []).map(pfeil).join("")}${[...min, ...leute].sort((p, q) => p[0] - q[0]).map((x) => x[1]).join("")}${(b.auge || []).map(([x, y, k]) => auge(x, y, k)).join("")}${(b.t || []).map(([x, y, t]) => zettel(x, y, t)).join("")}`);
}

// Balken wie über den Minions: drei Beispiele nebeneinander
function balken(l) {
  return rahmen(320, 150, `<rect class="gras" width="320" height="150"/><path class="weg" d="M0 48h320v72H0z"/>${l.map(([anteil, t, gut], i) => { const x = 160 + (i - (l.length - 1) / 2) * 100; return `<g transform="translate(${x} 112) scale(-2.300 2.300)">${minion(i % 2 ? "f" : "n", 1)}</g><rect class="lb" x="${x - 26}" y="58" width="52" height="9" rx="4.500"/><rect class="lv${gut ? " reif" : ""}" x="${x - 26}" y="58" width="${52 * anteil}" height="9" rx="4.500"/>${zettel(x, 32, t)}`; }).join("")}`);
}

export function szene(b, ich = "Neeko") {
  if (!b) return "";
  if (b.film) return `<div class="film" data-film="${b.film}"></div>`;
  if (b.lane) return lane(b.lane, ich);
  if (b.karte) return karte(b.karte, ich);
  if (b.feld) return feld(b.feld, ich);
  if (b.balken) return balken(b.balken);
  if (b.trio) return `<div class="lbild dreier">${b.trio.map((n) => figur(n)).join("")}</div>`;
  return "";
}
