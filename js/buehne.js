// Eine kleine Bühne für Gericht und Comics: Hintergrund, Kuscheltiere mit Gesichtern, Sprechblasen und Requisiten.
// Ganz unten sitzt der Geräuschemacher für alles, was sich außerhalb der Filme bewegt.
import { esc } from "./ansicht.js";
import { darstellerBild } from "./karten.js";
import { kritzel } from "./kritzel.js";
import { PUPPEN, puppe } from "./puppen.js";
import { DINGE, requisit } from "./requisiten.js";
import { KLAENGE } from "./klangliste.js";
import * as Ton from "./toene.js";

const I = "#1d1322", r = (x, y, b, h, f, rx = 0, e = "") => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`, k = (x, y, q, f, e = "") => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${e}/>`, p = (d, f, e = "") => `<path d="${d}" fill="${f}" ${e}/>`;
const O = 'stroke="none"', streifen = (a, b) => r(0, 0, 400, 300, a, 0, O) + Array.from({ length: 10 }, (_, i) => r(i * 42, 0, 21, 300, b, 0, O)).join("");
const fenster = (x, y, nacht) => `${r(x, y, 82, 86, "#fff", 6)}${r(x + 7, y + 7, 68, 72, nacht ? "#1c1a4a" : "#bfe6ff", 3)}${nacht ? k(x + 54, y + 26, 10, "#fff3b8") : k(x + 56, y + 26, 9, "#ffe07a")}<path d="M${x + 41} ${y + 7}V${y + 79}M${x + 7} ${y + 43}H${x + 75}" stroke="#fff" stroke-width="4" fill="none"/>`;
const wolke = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${p("M-34 10C-48 10 -50 -8 -34 -10C-34 -26 -12 -30 -4 -18C6 -32 30 -26 30 -10C46 -10 46 10 32 10Z", "#fff")}</g>`;
const baum = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${r(-7, -40, 14, 42, "#8a5a3c")}${p("M0 -128C28 -128 36 -100 30 -92C50 -82 44 -50 20 -48H-20C-46 -48 -50 -82 -30 -92C-38 -104 -28 -128 0 -128Z", "#5fae5a")}</g>`;
const wiese = (y = 210) => p(`M-5 ${y}Q100 ${y - 22} 200 ${y - 4}T405 ${y - 8}V305H-5Z`, "#8cc46c") + p(`M-5 ${y + 40}Q120 ${y + 16} 230 ${y + 36}T405 ${y + 26}V305H-5Z`, "#76b25a");
const himmel = (a, b, id) => `<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${r(0, 0, 400, 300, `url(#${id})`, 0, O)}`;
const sterne = (n) => Array.from({ length: n }, (_, i) => k((i * 73) % 400, (i * 47) % 190, 1 + (i % 3) * 0.6, "#fff", O)).join("");
const boden = (f, y = 232) => r(-5, y, 410, 80, f) + r(-5, y - 8, 410, 9, "#fff");
let nr = 0;
export const GRUND = {
  zimmer: () => streifen("#ffe6ee", "#ffdbe7") + fenster(26, 24) + boden("#d9a273"),
  blau: () => streifen("#e3f0ff", "#d5e7ff") + fenster(292, 24) + boden("#c98f63"),
  nacht: () => r(0, 0, 400, 300, "#2b2767", 0, O) + fenster(26, 24, true) + r(-5, 232, 410, 80, "#4a3a6b"),
  kueche: () => streifen("#fff3d6", "#ffebc2") + r(270, 40, 100, 196, "#eef4fb", 10) + `<path d="M270 112H370M284 60V92M284 130V166" stroke="${I}" stroke-width="3" fill="none"/>` + r(14, 60, 210, 14, "#c98f63", 3) + ["#ff8fb8", "#8ee0a8", "#ffd257", "#7fd6ff"].map((f, i) => r(26 + i * 50, 34, 30, 26, f, 5)).join("") + boden("#e0b48f"),
  gericht: () => r(0, 0, 400, 300, "#a9683c", 0, O) + Array.from({ length: 6 }, (_, i) => r(8 + i * 67, 14, 56, 180, "#bd7a48", 4) + r(17 + i * 67, 24, 38, 160, "#c98a56", 3)).join("") + r(-5, 212, 410, 95, "#7d4826"),
  wiese: () => himmel("#8fd3ff", "#eafaff", `h${++nr}`) + k(344, 44, 22, "#ffe07a") + wolke(84, 54) + wolke(230, 34, 0.7) + wiese(),
  wald: () => himmel("#bfeaff", "#f0fbe2", `h${++nr}`) + baum(40, 220, 1.25) + baum(120, 206, 0.95) + baum(300, 208, 1) + baum(372, 222, 1.3) + wiese(214),
  strand: () => himmel("#7fd3ff", "#fff1cf", `h${++nr}`) + k(330, 46, 24, "#ffdf6b") + wolke(90, 46) + r(-5, 150, 410, 80, "#3fb4dd") + p("M-5 214Q80 200 170 212T405 204V305H-5Z", "#ffe2a3"),
  stadt: () => himmel("#1a1147", "#7a3fa0", `h${++nr}`) + sterne(30) + k(340, 44, 20, "#fff3cf") + [[0, 60, 110], [56, 52, 150], [104, 66, 90], [166, 50, 136], [212, 64, 104], [272, 56, 160], [324, 80, 120]].map(([x, b, h]) => r(x, 236 - h, b, h, "#2b2066") + Array.from({ length: Math.floor(h / 26) }, (_, j) => Array.from({ length: Math.floor((b - 12) / 18) }, (_, i) => r(x + 9 + i * 18, 246 - h + j * 26, 9, 13, (i * 3 + j * 5) % 4 ? "#ffe07a" : "#4a3a96", 2, O)).join("")).join("")).join("") + r(-5, 236, 410, 70, "#3b3566"),
  all: () => himmel("#120a35", "#3b2380", `h${++nr}`) + sterne(60) + k(330, 60, 28, "#ff9d6a") + `<ellipse cx="330" cy="60" rx="46" ry="11" fill="none" stroke="#ffd257" stroke-width="5" transform="rotate(-18 330 60)"/>` + p("M-5 240Q200 212 405 240V305H-5Z", "#d9d3ec"),
  klasse: () => r(0, 0, 400, 300, "#ffe9c9", 0, O) + r(44, 24, 312, 150, "#c98f63", 5) + r(52, 32, 296, 134, "#2f6b57", 3) + boden("#d9a273", 238),
  bett: () => r(0, 0, 400, 300, "#2b2767", 0, O) + fenster(26, 14, true) + r(30, 112, 340, 120, "#a56a3c", 14) + r(44, 126, 312, 90, "#bd7f4c", 8) + p("M60 226Q56 160 110 162T170 226Z", "#fff") + p("M230 226Q228 160 284 162T342 226Z", "#fff"),
  schnee: () => himmel("#a9d8ff", "#f3fbff", `h${++nr}`) + p("M-5 210L70 90L130 176L210 70L300 200L350 130L405 200V260H-5Z", "#cfe3f7") + p("M-5 226Q100 204 200 222T405 216V305H-5Z", "#fff") + Array.from({ length: 26 }, (_, i) => k((i * 61) % 400, (i * 43) % 290, 2 + (i % 3), "#fff", O)).join(""),
  buehne: () => r(0, 0, 400, 300, "#5a1430", 0, O) + k(200, 150, 130, "#ffe9b0", `${O} opacity=".55"`) + [0, 34, 332, 366].map((x) => p(`M${x} -4Q${x + 12} 120 ${x - 2} 246H${x + 34}Q${x + 26} 120 ${x + 36} -4Z`, "#d03a58")).join("") + r(-5, 240, 410, 65, "#b8743f"),
  bad: () => r(0, 0, 400, 300, "#d6f1f5", 0, O) + Array.from({ length: 60 }, (_, i) => r((i % 10) * 40, Math.floor(i / 10) * 40, 40, 40, (i + Math.floor(i / 10)) % 2 ? "#e6f8fa" : "#cdeaf0", 0, 'stroke="#aad4dd" stroke-width="1.500"')).join("") + r(-5, 238, 410, 70, "#9fd0da"),
  knall: () => r(0, 0, 400, 300, "#ff5d8f", 0, O) + Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return p(`M200 150L${(200 + 400 * Math.cos(a)).toFixed()} ${(150 + 400 * Math.sin(a)).toFixed()}L${(200 + 400 * Math.cos(a + 0.2)).toFixed()} ${(150 + 400 * Math.sin(a + 0.2)).toFixed()}Z`, "#ffb347", O); }).join("")
};
const bild = (f) => (PUPPEN.includes(f.wer) ? puppe(f.wer, { augen: f.augen ?? "gross", mund: f.mund ?? "", blick: f.blick, hut: f.hut }) : (f.bild && darstellerBild(`${f.wer}-${f.bild}`)) || darstellerBild(f.wer) || kritzel(f.wer === "sharon" ? "mama" : f.wer === "dario" ? "dario" : "katze"));
const zahl = (n) => `${n}%`;
// figuren: [{ wer, x, b, y, augen, mund, blick, flip, dreh }] mit x als Mitte und b als Breite in Prozent, y als Abstand vom Boden.
// blasen: [{ t, x, y, wo, art }] mit wo als Richtung der Spitze: links, rechts oder mitte. art: laut, denkt, text
export function szene({ grund = "zimmer", figuren = [], dinge = [], blasen = [], klasse = "", vorn = "" }) {
  return `<div class="szenchen ${klasse}"><svg class="s-grund" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" stroke="${I}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${(GRUND[grund] || GRUND.zimmer)()}</svg>
    ${figuren.map((f) => `<span class="s-fig ${f.wer}${f.klasse ? ` ${f.klasse}` : ""}" style="left:${zahl(f.x)};bottom:${zahl(f.y ?? 3)};width:${zahl(f.b)};--dreh:${f.dreh || 0}deg;--sx:${f.flip ? -1 : 1}${f.vorne ? ";z-index:3" : ""}"><span>${bild(f)}</span></span>`).join("")}
    ${dinge.map((d) => `<span class="s-ding" style="left:${zahl(d.x)};bottom:${zahl(d.y ?? 4)};width:${zahl(d.b)};--dreh:${d.dreh || 0}deg">${DINGE.includes(d.was) ? requisit(d.was) : kritzel(d.was)}</span>`).join("")}${vorn}
    ${blasen.map((s) => `<p class="s-blase ${s.art || ""} ${s.wo || "mitte"}" style="left:${zahl(s.x)};top:${zahl(s.y)};${s.b ? `width:${zahl(s.b)}` : ""}"${s.en ? ' lang="en"' : ""}>${esc(s.t)}</p>`).join("")}</div>`;
}

// ---------- Der Geräuschemacher ----------
const RUHIG = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
// Ist das Ding noch da, sichtbar und nicht von einem Fenster verdeckt?
export const zuSehen = (el) => !!el?.isConnected && !document.hidden && el.getClientRects().length > 0 && [...document.querySelectorAll("dialog[open]")].every((d) => d.contains(el));
// Geräusche zu etwas, das man sieht. da() wird vor jedem einzelnen gefragt: Ist die Szene weg, bleibt es still.
// ms ist der Moment, den man hören soll, der Anlauf einer Aufnahme wird abgezogen. „nebenbei“ klingt nur, wenn gerade Platz ist.
export function geraeusche(da) {
  let zu = false, eben = []; const laufend = new Set(), darf = () => { try { return !zu && !document.hidden && !!da(); } catch { return false; } };
  const los = (name, laut, tempo, nebenbei) => {
    if (!name || !darf()) return; const t = performance.now(); eben = eben.filter((x) => t - x < 1000);
    if (eben.length >= (nebenbei ? 2 : laut < 0.5 ? 3 : 4) || (nebenbei && t - (eben.at(-1) ?? -999) < 240)) return;
    eben.push(t); try { Ton.klinge(name, laut, tempo)?.catch?.(() => {}); } catch {}
  };
  const ton = (name, laut = 0.6, ms = 0, tempo = 1, nebenbei = false) => { const wann = ms - ((KLAENGE[name]?.[0] || 0) * 1000) / tempo; if (wann < 20) return los(name, laut, tempo, nebenbei); try { Ton.lade?.(name); } catch {} setTimeout(los, wann, name, laut, tempo, nebenbei); };
  return {
    ton,
    // [[ms, Name, laut, tempo], …]. Bei reduzierter Bewegung bleibt davon nur das wichtigste, also das lauteste.
    folge(liste) { if (RUHIG?.matches) { const [, n, l, t] = liste.reduce((a, b) => ((b[2] ?? 0.6) > (a[2] ?? 0.6) ? b : a), liste[0] || []); return ton(n, l, 0, t); } for (const [ms, n, l, t] of liste) ton(n, l, ms, t); },
    // Musik oder Dauergeräusch. Hört nach den Sekunden auf, beim Aufruf der Rückgabe oder sobald nichts mehr zu sehen ist.
    schleife(name, sekunden, laut = 0.35) {
      if (RUHIG?.matches || !darf()) return () => {};
      let aus = null; try { aus = Ton.schleife?.(name, sekunden, laut); } catch {}
      const ende = () => { if (!laufend.delete(ende)) return; clearInterval(wache); clearTimeout(schluss); try { aus?.(); } catch {} }, wache = setInterval(() => darf() || ende(), 120), schluss = setTimeout(ende, sekunden * 1000); laufend.add(ende); return ende;
    },
    stopp() { zu = true; for (const f of [...laufend]) f(); }
  };
}
const zuEl = new WeakMap();
export const tonZu = (el) => zuEl.get(el) || (zuEl.set(el, geraeusche(() => zuSehen(el))), zuEl.get(el));
// Was jemand sagt, klingt nach ihm: Pau ist ein Bongo, Oink ein Quietschtier. Was in Klammern steht, sagt keiner. Leer heißt: nur eine Sprechblase.
const LAUTE = [[/z{3,}/gi, "schnarch", 0.4, 0, 1], [/hatsch/gi, "hatschi", 0.6, 0, 1], [/\bP[ao]+[uw]+(?![a-oq-zäöü])/gi, "bongo", 0.7, 200, 3], [/\bW[ui]+f+\b/gi, "wuff", 0.5, 380, 2], [/\bMiau\b/gi, "miau", 0.45, 0, 1], [/\bO+i+n+k/gi, "quietschtier", 0.5, 330, 3], [/\bBoing/gi, "boing", 0.6, 0, 1], [/\b(Muh|Mä+h)/gi, "schaf", 0.4, 0, 1], [/gluck/gi, "gluck", 0.5, 0, 1], [/snacks/gi, "tuete", 0.45, 0, 1]];
export function tierlaut(text, laut = 1) {
  const t = String(text).replace(/\(.*?\)/g, ""), x = LAUTE.find(([r]) => t.search(r) >= 0); if (!x) return [];
  const [r, name, l, abstand, bis] = x; return [...t.matchAll(r)].slice(0, bis).map(([wort], i) => [i * abstand, name, l * laut, name === "bongo" ? 1.06 - Math.min(wort.length, 8) * 0.02 + (i % 2) * 0.12 : name === "quietschtier" ? (wort.length > 4 ? 0.85 : 1) : 1]);
}
// Jedes Kuscheltier hat sein eigenes kleines Geräusch, etwa wenn es gewählt wird oder schlüpft
export const KENNT = { berni: ["huepf", 0.5], twi: ["zapp", 0.35], polina: ["bongo", 0.7], pandoria: ["jingle_frage", 0.35], teddy: ["stoff", 0.6], koalaberni: ["wabbel", 0.55], brownie: ["wuff", 0.5], jamescharlie: ["quietschtier", 0.5], shiggy: ["jingle_froh", 0.35], buschi: ["busch", 0.55], blinzel: ["zauber", 0.45], kritzi: ["tock", 0.6], wardi: ["schaf", 0.4], dario: ["klopf", 0.5], fred: ["miau", 0.45], duff: ["miau2", 0.45] };
