// Streicheln an verschiedenen Stellen: Die Nase niest, der Bauch kichert, und wer lange gestreichelt wird, schläft ein.
import { tonZu } from "./buehne.js";
import { gesicht } from "./puppen.js";

// So liegt das Gesicht aus puppen.js auf den Bildern im Zimmer: Größe, Versatz x und y. Berni schaut dort nach oben und zeigt nur ein Auge.
const LAGE = { twi: [0.8145, -32.6, -34.2], polina: [0.7144, -27.3, -27.3], pandoria: [0.7468, -143.2, -119.5], teddy: [0.502, 0, 0], jamescharlie: [0.536, 0, 0], brownie: [0.76, 0, 0], koalaberni: [0.76, 0, 0] };
const EINAUGE = { x: 566, y: 112, q: 34 };
// Wo was ist, im Raster aus puppen.js: x, y, Umkreis. Berni im Raster ihres eigenen Bildes. Was zuerst passt, zählt.
const STELLEN = {
  berni: [["nase", 472, 62, 74], ["pfote", 78, 405, 95], ["pfote", 712, 470, 90], ["bauch", 420, 610, 200]],
  twi: [["nase", 535, 565, 105], ["fuss", 200, 905, 130], ["fuss", 520, 960, 130], ["stacheln", 500, 200, 330]],
  polina: [["nase", 700, 215, 85], ["fuss", 170, 1020, 150], ["fuss", 130, 800, 120], ["bauch", 480, 600, 210]],
  pandoria: [["nase", 456, 445, 62], ["bauch", 455, 780, 130]],
  teddy: [["nase", 520, 575, 90], ["fuss", 330, 1290, 250], ["fuss", 760, 1360, 190], ["bauch", 640, 900, 220]],
  jamescharlie: [["nase", 720, 565, 140], ["ohr", 160, 230, 150], ["ohr", 730, 130, 150], ["bauch", 560, 930, 210]],
  brownie: [["nase", 235, 320, 85], ["schwanz", 925, 360, 95], ["ohr", 90, 105, 75], ["ohr", 430, 95, 75], ["bauch", 640, 420, 260]],
  koalaberni: [["nase", 505, 400, 85], ["nabel", 505, 705, 105], ["ohr", 140, 220, 165], ["ohr", 870, 220, 165]]
};
// Was dabei passiert: [Augen, Mund, Bewegung, Texte]
const MACHT = {
  berni: { nase: ["kneif", "", "niesen", ["Hatschi! Hast du gesehen? Da kam ein Krümel raus!", "Hatschi! Meine Nase hat dir Hallo gesagt, Mama."]], pfote: ["stern", "", "huepfen", ["High Five! Oder High Eins? Ich hab nur eine Pfote dran.", "Pfote drauf, Mama! Was haben wir abgemacht?"]], bauch: ["froh", "", "kichern", ["Hihihi, nicht da! Doch, da! Weiter!", "Hihi, da wohnen die Kekse!"]], lang: ["zu", "", "", ["Nicht aufhören, Mama … ich bin gar nicht mü… zzz"]] },
  twi: { nase: ["kneif", "schrei", "niesen", ["HATSCHIII! WAS?! WER WAR DAS?!", "HATSCHI! Entschuldigung. HATSCHIII!"]], stacheln: ["schiel", "smile", "huepfen", ["Vorsicht, die sind echt! … Na gut. Sie sind aus Wolle.", "Piks! Hihi. Ich bin sehr gefährlich."]], fuss: ["kneif", "lach", "kichern", ["NICHT DIE FÜSSE!!! … Nochmal."]], lang: ["zu", "o", "", ["Ich bin gar nicht müde. Ich bin … WAS?! … zzz"]] },
  polina: { nase: ["kneif", "o", "niesen", ["Pa… pa… PAUTSCHI!"]], bauch: ["froh", "lach", "kichern", ["Pahahahau!"]], fuss: ["froh", "zunge", "kichern", ["Pau! (Twi übersetzt: Das kitzelt!)"]], lang: ["zu", "smile", "", ["Pau … pau … p… zzz"]] },
  pandoria: { nase: ["kneif", "o", "niesen", ["Achoo. Do not do that again. … Okay, once more."]], bauch: ["froh", "lach", "kichern", ["Ha. Ha. Stop it. I have a reputation."]], lang: ["zu", "smile", "", ["Five more minutes. This means nothing. … zzz"]] },
  teddy: { nase: ["kneif", "", "niesen", ["(Er niest. Man hört nichts, aber die Wimpel wackeln.)"]], bauch: ["froh", "", "kichern", ["(Er lacht so doll, dass man es fast hört.)"]], fuss: ["schock", "", "huepfen", ["(Er zieht den Fuß weg. Dann hält er ihn dir wieder hin.)"]], lang: ["zu", "", "", ["(Er deckt sich mit einer Decke zu, die nur er sieht.)"]] },
  jamescharlie: { nase: ["kneif", "schrei", "niesen", ["Oink-tschi! (Zwei Löcher, doppelt so laut.)"]], ohr: ["gross", "smile", "huepfen", ["Oink? (Jetzt hört er wieder besser.)"]], bauch: ["froh", "lach", "kichern", ["Oihihink!"]], lang: ["zu", "smile", "", ["Oink … (Endlich liegt mal keiner auf ihm.)"]] },
  brownie: { nase: ["kneif", "zaehne", "niesen", ["Wuff-tschi!", "Wuff! (Kalte Nase. Also gesunder Hund.)"]], schwanz: ["schock", "o", "drehen", ["Wuff?! (Wer war das? Ach so. Er selbst.)"]], ohr: ["froh", "zunge", "huepfen", ["Wuff! (Genau da. Seit Tagen juckt es genau da.)"]], bauch: ["froh", "zunge", "kichern", ["Wuff, wuff, wuff! (Das Bein wackelt ganz von allein.)"]], lang: ["zu", "smile", "", ["Wuff … (Er träumt schon vom Stöckchen.)"]] },
  koalaberni: { nase: ["schiel", "smile", "niesen", ["(Er schielt auf seine Nase. Da war doch was.)"]], nabel: ["stern", "lach", "boing", ["Boing!", "(Das war der Knopf. Jetzt lacht er drei Minuten.)", "Boing! (Er weiß nicht, wo das herkommt.)"]], ohr: ["gross", "o", "huepfen", ["(Er hört das Meer. Es ist sein eigenes Ohr.)"]], lang: ["zu", "smile", "", ["(Er hat schon vorher geschlafen.)"]] }
};
const WEG = {
  niesen: [[{ transform: "none" }, { transform: "rotate(5deg) scale(1.04,.98)", offset: 0.45 }, { transform: "rotate(-13deg) translateY(4%) scale(1.06,.93)", offset: 0.6 }, { transform: "rotate(4deg)", offset: 0.8 }, { transform: "none" }], { duration: 900, easing: "ease-in-out" }],
  kichern: [[{ transform: "none" }, { transform: "translateX(-1.500%) rotate(-3deg) scale(1.03,.97)" }, { transform: "translateX(1.500%) rotate(3deg) scale(.98,1.03)" }, { transform: "none" }], { duration: 170, iterations: 6 }],
  huepfen: [[{ transform: "none" }, { transform: "scale(1.07,.9)", offset: 0.2 }, { transform: "translateY(-14%) rotate(-5deg)", offset: 0.55 }, { transform: "scale(1.06,.92)", offset: 0.85 }, { transform: "none" }], { duration: 560, easing: "ease-out" }],
  drehen: [[{ transform: "none" }, { transform: "scaleX(-1)", offset: 0.25 }, { transform: "scaleX(-1)", offset: 0.6 }, { transform: "none", offset: 0.85 }, { transform: "none" }], { duration: 1300, easing: "steps(12)" }],
  boing: [[{ transform: "none" }, { transform: "scale(1.22,.76)" }, { transform: "scale(.84,1.2) translateY(-8%)" }, { transform: "scale(1.12,.9)" }, { transform: "scale(.95,1.06)" }, { transform: "none" }], { duration: 760, easing: "ease-out" }]
};
// Wie es dabei klingt, ohne Stimmen: erst was für die Bewegung immer gilt, dann die Ausnahmen. [ms, Name, laut, Tempo]
const KLINGT = {
  niesen: [[500, "hatschi", 0.6]], kichern: [[0, "wabbel", 0.45, 1.15], [430, "wabbel", 0.4, 1.35]], huepfen: [[60, "huepf", 0.4], [480, "dumpf", 0.45]], drehen: [[0, "dreh", 0.45], [900, "wuff", 0.45]], boing: [[60, "boing", 0.6]], lang: [[300, "stoff", 0.4], [900, "schnarch", 0.4]],
  berni: { pfote: [[250, "klatscher", 0.5]] }, twi: { nase: [[500, "hatschi2", 0.65, 1.1]], stacheln: [[0, "zapp", 0.35], [60, "huepf", 0.35]], fuss: [[0, "quietsch", 0.35], [420, "wabbel", 0.4, 1.3]] },
  polina: { nase: [[60, "bongo", 0.5], [260, "bongo", 0.55, 1.1], [520, "hatschi", 0.55, 1.25]], fuss: [[0, "wabbel", 0.45, 1.3], [380, "bongo", 0.55]] }, pandoria: { nase: [[500, "hatschi", 0.5, 1.12]] },
  teddy: { nase: [[520, "flattern", 0.4]], fuss: [[80, "schwupp", 0.45], [900, "stoff", 0.4]], bauch: [[0, "wabbel", 0.4], [430, "stoff", 0.35]], lang: [[200, "stoff", 0.5], [900, "flattern", 0.25]] }, // Teddy macht auch hier keinen Mucks
  jamescharlie: { nase: [[60, "quietschtier", 0.45], [500, "hatschi", 0.6, 0.92]], ohr: [[60, "gummi", 0.45], [480, "quietschtier", 0.4]], lang: [[200, "quietschtier", 0.35, 0.85], [900, "sofa", 0.35]] },
  brownie: { nase: [[500, "hatschi", 0.55, 0.95], [1050, "wuff", 0.4]], ohr: [[0, "kratzen", 0.45], [800, "wuff", 0.4]], bauch: [[0, "wabbel", 0.4], [500, "wuff", 0.4]] }, koalaberni: { nase: [[400, "jingle_frage", 0.35]], ohr: [[60, "gummi", 0.4]] }
};
const KREIS = 1.05, zaehl = {}, dran = (k, l) => l[(zaehl[k] = ((zaehl[k] ?? -1) + 1) % l.length)];
const puppenbild = (b) => b.querySelector("svg.puppe");

// Welche Stelle hat der Finger getroffen? Nichts Besonderes: leer
export function stelle(b, wer, x, y) {
  const l = STELLEN[wer], bild = puppenbild(b) || b.querySelector(".figur img") || b.querySelector("svg.gemalt image"); if (!l || !bild || !x) return "";
  const r = bild.getBoundingClientRect(); if (!r.width) return "";
  let px = ((x - r.left) / r.width) * 1000, py = ((y - r.top) / r.width) * 1000;
  if (!puppenbild(b)) { const breit = Number(bild.getAttribute("width")) || 1000; px = (px * breit) / 1000; py = (py * breit) / 1000; if (LAGE[wer]) { const [s, tx, ty] = LAGE[wer]; px = (px - tx) / s; py = (py - ty) / s; } }
  return l.find(([, a, c, q]) => Math.hypot(px - a, py - c) < q * KREIS)?.[0] || "";
}
export const kann = (wer, wo) => !!MACHT[wer]?.[wo];
// Malt für einen Moment ein anderes Gesicht darüber
function grimasse(b, wer, augen, mu, ms) {
  if (puppenbild(b)) { const g = puppenbild(b).querySelector(".gesicht"), vorher = g?.innerHTML; if (!g || b.dataset.grimasse) return; b.dataset.grimasse = "1"; g.innerHTML = gesicht(wer, augen, mu); setTimeout(() => { delete b.dataset.grimasse; if (g.isConnected) g.innerHTML = vorher; }, ms); return; }
  b.querySelector(".grimasse")?.remove();
  const filter = '<filter id="pw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>', art = 'stroke="#1d1322" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"';
  const f = b.querySelector(".figur"), svg = b.querySelector("svg.gemalt"), wohin = f || svg; if (!wohin) return;
  const bild = f?.querySelector("img"), breit = bild?.getAttribute("width"), hoch = bild?.getAttribute("height");
  const innen = wer === "berni" ? einAuge(augen) : `<g transform="translate(${LAGE[wer][1]} ${LAGE[wer][2]}) scale(${LAGE[wer][0]})">${gesicht(wer, augen, mu)}</g>`;
  if (f) f.querySelector("img").insertAdjacentHTML("afterend", `<svg class="grimasse" viewBox="0 0 ${breit} ${hoch}" aria-hidden="true" ${art}>${filter}${innen}</svg>`);
  else svg.querySelector("image").insertAdjacentHTML("afterend", `<g class="grimasse" ${art}>${filter}${innen}</g>`);
  const g = b.querySelector(".grimasse"); setTimeout(() => g.remove(), ms);
}
function einAuge(art) {
  const { x, y, q } = EINAUGE, f = "#a5523c", fleck = `<ellipse cx="${x}" cy="${y}" rx="${q}" ry="${q}" fill="${f}" stroke="none" filter="url(#pw)"/>`, l = (d) => `${fleck}<path d="${d}" fill="none" stroke-width="10"/>`;
  if (art === "froh") return l(`M${x - q * 0.8} ${y + q * 0.35}Q${x} ${y - q} ${x + q * 0.8} ${y + q * 0.35}`);
  if (art === "kneif") return l(`M${x + q * 0.7} ${y - q * 0.6}L${x - q * 0.5} ${y}L${x + q * 0.7} ${y + q * 0.6}`);
  if (art === "stern") return `${fleck}<path transform="translate(${x} ${y})" d="M0 -42L13 -14L44 -10L22 12L28 43L0 28L-28 43L-22 12L-44 -10L-13 -14Z" stroke-width="7" fill="#ffd257"/>`;
  return l(`M${x - q * 0.8} ${y - q * 0.1}Q${x} ${y + q * 0.8} ${x + q * 0.8} ${y - q * 0.1}`);
}
// Spielt die Reaktion ab und gibt zurück, was dazu gesagt wird
export function reagiere(b, wer, wo, ruhig) {
  const [augen, mu, weg, texte] = MACHT[wer][wo], hoer = tonZu(b), klang = KLINGT[wer]?.[wo] || KLINGT[weg || wo]; if (klang) hoer.folge(klang);
  if (wo === "lang" && wer !== "teddy") hoer.schleife("schlaflied", 3.6, 0.28); if (wer === "koalaberni" && wo === "ohr") hoer.schleife("wellen", 3, 0.28); // Er hört das Meer
  if (!ruhig) {
    grimasse(b, wer, augen, mu, wo === "lang" ? 3600 : 1500);
    if (WEG[weg]) b.firstElementChild.animate(...WEG[weg]);
    if (wo === "nase") tropfen(b, wer);
    if (wo === "lang") { b.firstElementChild.animate([{ transform: "none" }, { transform: "rotate(5deg) scale(1.02,.97)" }, { transform: "rotate(4deg)" }, { transform: "none" }], { duration: 3600, easing: "ease-in-out" }); schnarcht(b); }
  }
  return dran(`${wer}-${wo}`, texte);
}
const stueck = (b, html, x, y) => { const e = document.createElement("span"); e.className = "st-stueck"; e.innerHTML = html; e.style.cssText = `left:${x}%;top:${y}%`; b.append(e); return e; };
function tropfen(b, wer) {
  const r = b.getBoundingClientRect(), bild = (puppenbild(b) || b.querySelector(".figur img,svg.gemalt")).getBoundingClientRect(), [, nx, ny] = STELLEN[wer][0], [s, tx, ty] = puppenbild(b) || wer === "berni" ? [1, 0, 0] : LAGE[wer], breit = puppenbild(b) ? 1000 : Number(b.querySelector(".figur img")?.getAttribute("width") || b.querySelector("svg.gemalt image")?.getAttribute("width") || 1000);
  const x = ((bild.left - r.left + ((nx * s + tx) / breit) * bild.width) / r.width) * 100, y = ((bild.top - r.top + ((ny * s + ty) / breit) * bild.width) / r.height) * 100;
  for (let i = 0; i < 9; i++) { const e = stueck(b, '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" fill="#bfe9ff" stroke="#1d1322" stroke-width="2.4"/></svg>', x, y), w = Math.PI * (0.62 + Math.random() * 0.76), d = 34 + Math.random() * 46; e.animate([{ transform: "scale(.2)", opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${Math.cos(w) * d}px,${Math.sin(w) * d * 0.6 + 10}px) scale(1)`, opacity: 0 }], { duration: 560, delay: 480 + i * 14, easing: "ease-out", fill: "both" }).onfinish = () => e.remove(); }
}
function schnarcht(b) { for (let i = 0; i < 4; i++) { const e = stueck(b, "<b>Z</b>", 62, 14); e.animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: `translate(${18 + i * 6}px,-62px) scale(1.25) rotate(14deg)`, opacity: 0 }], { duration: 1500, delay: 300 + i * 620, easing: "ease-out", fill: "both" }).onfinish = () => e.remove(); } }
