// Der Kuschelkurier: jeden Tag eine neue Ausgabe mit einem eigenen kleinen Film. Die meisten schreibt eine geplante Aufgabe
// (zeitung/JJJJ-MM-TT.json, Verzeichnis in zeitung/liste.json). Fehlt eine, baut die App selbst eine aus Sharons Runden vom Vortag.
import { esc } from "./ansicht.js";
import { abend, alltag, merkeAlltag, waehle, zufall } from "./alltag.js";
import { portraet } from "./bilder.js";
import { oeffne, schliesse } from "./blatt.js";
import { tonZu } from "./buehne.js";
import { baueFilm } from "./filmbau.js";
import { extraBilder } from "./karten.js";
import { ANZEIGEN, AUFMACHER, BILDTEXT, BROWNIE, FILME, HOROSKOP, JAMES, KOALA, mal, POLINA, PREIS, WETTER } from "./kuriertexte.js";
import { FilmElement } from "./mythisch.js";
import { bildAdresse } from "./schloss.js";
import { NAMEN, puppe, PUPPEN } from "./puppen.js";
import { schautNur } from "./stand.js";
import { BILDER } from "./stickerbilder.js";
import { probe, vorschau } from "./vorschau.js";
import { gemalt } from "./zeichen.js";
import { echte, stunde } from "./ziele.js";

const ERSTE = "2026-12-28", AB_STUNDE = 7; // Vor sieben Uhr wartet die App noch auf die geschriebene Ausgabe
const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"], MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const tagName = (t) => { const d = new Date(`${t}T12:00:00Z`); return `${TAGE[d.getUTCDay()]}, ${d.getUTCDate()}. ${MONATE[d.getUTCMonth()]}`; };
const davor = (t) => new Date(Date.parse(`${t}T12:00:00Z`) - 864e5).toISOString().slice(0, 10);
export const nummer = (t) => 1 + Math.round((Date.parse(t) - Date.parse(ERSTE)) / 864e5);

// ---------- Welche Ausgabe gibt es? ----------
let liste = [];
const geholt = new Map(), hole = (pfad) => fetch(new URL(`../zeitung/${pfad}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(pfad); return r.json(); });
export const starteKurier = () => hole("liste.json").then((l) => { const neu = l.ausgaben || [], anders = JSON.stringify(neu) !== JSON.stringify(liste); liste = neu; return anders; }, () => false);
export const ausgaben = () => liste;
export const heute = (jetzt = Date.now()) => (/^kurier-\d/.test(vorschau || "") ? vorschau.slice(7) : abend(jetzt));
const geschrieben = (t) => (vorschau === "kurier-app" ? null : liste.find((a) => a.tag === t));

// ---------- Was gestern war ----------
export function gestern(runden, t) {
  const v = davor(t), l = echte(runden).filter((r) => r.zeit && abend(r.zeit) === v), sum = (f) => l.reduce((s, r) => s + (r[f] || 0), 0);
  const best = [...l].sort((a, b) => b.a - a.a || b.k - a.k)[0], oft = [...l].sort((a, b) => b.d - a.d)[0];
  return { l, n: l.length, s: l.filter((r) => r.sieg).length, a: sum("a"), k: sum("k"), d: sum("d"), dr: sum("drachen"), w: sum("wards"), best, oft, spaet: l.some((r) => stunde(r.zeit) < 4), duo: l.filter((r) => r.duo).length };
}
// Die Ausgabe aus der App: am selben Tag immer dieselbe
export function selbstGemacht(runden, t) {
  const g = gestern(runden, t), nimm = (l, x) => waehle(l, `${t}${x}`), lagen = [];
  if (!g.n) lagen.push("frei"); else {
    lagen.push(g.s === g.n && g.n > 1 ? "alles" : g.s > g.n / 2 ? "gut" : g.s === g.n / 2 ? "halb" : "schlecht");
    if (g.oft.d >= 12) lagen.push("tode", "tode"); if (g.best.a >= 20) lagen.push("helden", "helden"); if (g.spaet) lagen.push("nacht", "nacht"); if (g.dr >= 6) lagen.push("drachen"); if (g.duo > g.n / 2) lagen.push("dario");
  }
  const lage = nimm(lagen, "lage"), [titel, von, text] = nimm(AUFMACHER[lage], "titel");
  const paar = [...PUPPEN].filter((w) => !["teddy", "koalaberni"].includes(w)).sort((a, b) => zufall(t + a) - zufall(t + b)), eigen = ["Neeko", "Vex", "Amumu", "Morgana"];
  const z = { ...g, d1: mal(g.oft?.d || 0), D1: mal(g.oft?.d || 0).toUpperCase(), a1: g.best?.a || 0, best: g.best?.champion || "", b: paar[0], c: paar[1], champ: (eigen.includes(g.best?.champion) ? g.best.champion : nimm(eigen, "ch")).toLowerCase() };
  const setz = (s) => s.replace(/\{(\w+)\}/g, (_, k) => z[k]);
  const film = nimm(FILME[{ alles: "sieg", gut: "sieg", halb: "sieg", schlecht: "pech" }[lage] || lage], "film")(lage === "halb" && !z.s ? { ...z, s: 1 } : z);
  const mehr = [["koala", nimm(KOALA, "k")], ["brownie", nimm(BROWNIE, "br")], ["james", nimm(JAMES, "j")]].sort((a, b) => zufall(t + a[0] + 1) - zufall(t + b[0] + 1)).slice(0, 1), wen = nimm(eigen, "h");
  const an = [...ANZEIGEN].sort((a, b) => zufall(t + a[0]) - zufall(t + b[0])).slice(0, 4);
  return { tag: t, titel: setz(titel), von, text: [setz(text)], film, bildtext: nimm(BILDTEXT, "b"), preis: nimm(PREIS, "p"), wetter: nimm(WETTER, "w"), polina: nimm(POLINA, "po"), horoskop: { [wen]: nimm(HOROSKOP[wen], "ho") }, ...Object.fromEntries(mehr), teddy: zufall(`${t}te`) < 0.4 ? nimm(["keks", "umarmung", "geist", "sonne", "kakao", "taube", "sofa", "tulpe"], "tb") : "", anzeigen: an };
}
async function holeAusgabe(t, runden) {
  if (!geschrieben(t)) return selbstGemacht(runden, t);
  if (!geholt.has(t)) geholt.set(t, hole(`${t}.json`));
  try { return await geholt.get(t); } catch { geholt.delete(t); return selbstGemacht(runden, t); }
}

// ---------- Der Film oben ----------
if (globalThis.customElements) customElements.define("kurier-film", class extends FilmElement {
  standbild = true; mitTon = true;
  hole() { return Promise.resolve(baueFilm(this.drehbuch, extraBilder())); }
  adresse(n) { return n.startsWith("kulissen/") ? new URL(`../bilder/${n}.webp`, import.meta.url).href : bildAdresse(n); }
});

// ---------- In Zuhause ----------
// Liegt da, bis sie gelesen ist, danach nur noch im Regal. Kommt nach einer Ausgabe aus der App noch die geschriebene, ist das ein Extrablatt.
export function kurierknopf(runden, jetzt = Date.now()) {
  const t = heute(jetzt), a = geschrieben(t), art = a ? "blatt" : "app", zeig = /^kurier/.test(vorschau || "");
  if (t < ERSTE || (!a && !zeig && stunde(jetzt) < AB_STUNDE && stunde(jetzt) >= 5)) return "";
  const w = alltag().kurier || {}; if (!zeig && !schautNur() && w.tag === t && (w.art === "blatt" || art === "app")) return "";
  const x = a || selbstGemacht(runden, t), extra = w.tag === t && a;
  return `<button type="button" class="kurierknopf" data-seite="kurier"><span class="kk-blatt" aria-hidden="true"><b>Kurier</b><i></i><i></i><i></i></span><span><small>${extra ? "Extrablatt!" : `Der Kuschelkurier, ${tagName(t).split(",")[0]}`}</small><b>${esc(x.titel)}</b></span></button>`;
}

// ---------- Die Seite ----------
const kopf = (w, augen, mund) => puppe(w, { nah: true, augen, mund });
const kasten = (titel, text, bild = "", klasse = "") => `<section class="${klasse}">${bild}<h4>${titel}</h4>${text}</section>`;
function blattHtml(x, runden) {
  const g = gestern(runden, x.tag), von = Object.keys(NAMEN).find((k) => NAMEN[k] === x.von);
  const sport = g.n ? `<div class="ku-zahlen">${[[g.n, g.n === 1 ? "Runde" : "Runden"], [g.s, "gewonnen"], [g.a, "Assists"], [g.dr, g.dr === 1 ? "Drache" : "Drachen"]].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")}</div>
    <ul class="ku-runden">${g.l.slice(0, 8).map((r) => `<li class="${r.sieg ? "sieg" : ""}">${portraet(r.champion)}<b>${r.k}/${r.d}/${r.a}</b><span>${r.sieg ? "Sieg" : "verloren"}</span></li>`).join("")}</ul>` : '<p class="ku-frei">Gestern war spielfrei. Tabelle: Mama auf Platz eins.</p>';
  const h = Object.entries(x.horoskop || {}), k = [];
  if (x.wetter) k.push(kasten("Weather", `<p lang="en">${esc(x.wetter)}</p>`, kopf("pandoria", "halb", "strich")));
  if (x.polina) k.push(kasten("Polinas Kolumne", `<p>${esc(x.polina)}</p>`, kopf("polina", "froh", "lach")));
  if (h.length) k.push(kasten("Horoskop", h.map(([c, t]) => `<p><b>${esc(c)}:</b> ${esc(t)}</p>`).join(""), kopf("twi", "stern", "lach")));
  if (x.koala) k.push(kasten("Wissen mit Koalaberni", `<p>${esc(x.koala)}</p>`, kopf("koalaberni", "zu", "smile")));
  if (x.brownie) k.push(kasten("Brownies Hundeseite", `<p>${esc(x.brownie)}</p>`, kopf("brownie", "stern", "zunge")));
  if (x.james) k.push(kasten("James Charlie testet", `<p>${esc(x.james)}</p>`, kopf("jamescharlie", "froh", "smile")));
  if (x.teddy !== undefined) k.push(kasten("Teddys Meinung", `<div class="ku-leer">${BILDER[x.teddy] ? `<svg viewBox="-6 -6 112 112" stroke="#241019" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${BILDER[x.teddy].replaceAll("var(--c)", "#ffd3e2")}</svg>` : ""}</div>`));
  return `<article class="kurier"><h2>Der Kuschelkurier</h2><div class="ku-zeile"><span>${tagName(x.tag)}</span><span>Nr. ${nummer(x.tag)}</span><span>Preis: ${esc(x.preis || "1 Keks")}</span></div>
    <h3>${esc(x.titel)}</h3><div class="ku-film"><kurier-film></kurier-film></div>${x.bildtext ? `<p class="ku-unter">${esc(x.bildtext)}</p>` : ""}
    <div class="ku-text">${von ? kopf(von, x.von === "Twi" ? "stern" : "gross", x.von === "Twi" ? "schrei" : "smile") : ""}<p><b>Von unserem Reporter ${esc(x.von || "Berni")}.</b> ${(x.text || []).map(esc).join("</p><p>")}</p></div>
    ${(x.extra || []).map((e) => `<div class="ku-extra"><h4>${esc(e.titel)}</h4><p>${esc(e.text)}</p></div>`).join("")}
    <h4 class="ku-sport">${g.n ? "Sport: Gestern auf der Kluft" : "Sport"}</h4>${sport}
    <div class="ku-spalten">${k.join("")}</div>
    ${x.anzeigen?.length ? `<div class="ku-anzeigen"><h4>Kleinanzeigen</h4><ul>${x.anzeigen.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("")}</ul></div>` : ""}
    ${x.tipp ? `<p class="ku-tipp"><b>Twis echter Tipp:</b> ${esc(x.tipp)}</p>` : ""}</article>`;
}
export function kurierSeite(runden, { fertig, tag: t = heute(), alt = false }) {
  let x = null;
  const da = (el) => { const f = el.querySelector("kurier-film"); if (f && x) { const neu = document.createElement("kurier-film"); neu.drehbuch = x.film; f.replaceWith(neu); } };
  const seite = { titel: alt ? `Ausgabe vom ${tagName(t).split(", ")[1]}` : "Zeitung für Mama", farbe: "papier", zu: fertig, da: (el) => { da(el); if (!x) tonZu(el.firstElementChild).schleife("drucker", 4, 0.25); }, male: () => (x ? blattHtml(x, runden) : '<p class="mitte">Die Zeitung wird gedruckt …</p>') };
  holeAusgabe(t, runden).then((a) => { x = { ...a, tag: t }; const el = document.getElementById("seiteInhalt"); if (!el || document.getElementById("seite").dataset.c !== "papier") return; el.innerHTML = blattHtml(x, runden); da(el); tonZu(el.firstElementChild).folge([[0, "papier", 0.5], [300, "blatt", 0.4]]); });
  if (!alt && !schautNur()) merkeAlltag({ kurier: { tag: t, art: geschrieben(t) ? "blatt" : "app" } });
  return seite;
}
// Im Regal: alle geschriebenen Ausgaben, neueste zuerst
export function kurierArchiv({ fertig, weiter }) {
  let danach = "";
  return { titel: "Der Kuschelkurier", farbe: "papier", da: (el) => tonZu(el.firstElementChild).ton("papier", 0.45), zu: () => (danach ? weiter(danach) : fertig()),
    male: () => `<ul class="ku-archiv">${[...liste].sort((a, b) => (a.tag < b.tag ? 1 : -1)).map((a) => `<li><button type="button" data-ausgabe="${a.tag}"><small>Nr. ${nummer(a.tag)}, ${tagName(a.tag)}</small><b>${esc(a.titel)}</b></button></li>`).join("")}</ul>`,
    klick: (b) => { if (b?.dataset.ausgabe) { danach = `kurier:${b.dataset.ausgabe}`; schliesse(); } } };
}
export const kurierbild = () => gemalt("-6 -6 112 112", '<g transform="rotate(-6 50 50)"><path fill="#fff1e6" d="M14 10H86V92H14Z"/><path fill="#241019" d="M22 18H78V28H22Z"/><path fill="#9adcff" d="M22 36H50V60H22Z"/><path fill="none" stroke-width="2.800" d="M56 38H78M56 47H78M56 56H78M22 68H78M22 76H78M22 84H60"/></g>');
