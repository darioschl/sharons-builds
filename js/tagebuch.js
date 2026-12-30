// Bernis Tagebuch: Nach jedem Spielabend schreibt sie eine Seite, immer über das, was wirklich passiert ist.
// Am nächsten Morgen liegt das Buch in Zuhause. Welcher Text zu welchem Abend gehört, bleibt gemerkt, die Zahlen kommen aus den Runden.
import { esc } from "./ansicht.js";
import { abend, alltag, LOS, merkeAlltag, zufall } from "./alltag.js";
import { inhaltVon, neu } from "./blatt.js";
import { tonZu } from "./buehne.js";
import { mitIn } from "./gluecksbringer.js";
import { kritzel } from "./kritzel.js";
import { NAMEN } from "./puppen.js";
import { schautNur } from "./stand.js";
import { TEXTE } from "./tagebuchtexte.js";
import { gemalt } from "./zeichen.js";
import { echte, stunde } from "./ziele.js";

const EIGENE = ["Neeko", "Vex", "Amumu", "Morgana"], hoechst = (l, f) => Math.max(0, ...l.map((r) => f(r) || 0)), summe = (l, f) => l.reduce((s, r) => s + (f(r) || 0), 0);
const dauer = (min) => (min < 90 ? `${Math.round(min)} Minuten` : `${Math.round(min / 60)} Stunden`);
// Alles, was an einem Abend war
export function abende(runden) {
  const l = new Map();
  for (const r of echte(runden)) { if (r.zeit < LOS) break; const t = abend(r.zeit); l.set(t, [...(l.get(t) || []), r]); }
  return [...l].map(([tag, r], i, alle) => {
    const mal = {}; for (const x of r) mal[x.champion] = (mal[x.champion] || 0) + 1;
    const duo = r.filter((x) => x.duo).map((x) => x.duo), mit = mitIn(r[0]), vorher = alle[i + 1]?.[0], sieg = r.find((x) => x.sieg);
    return { tag, r, n: r.length, s: r.filter((x) => x.sieg).length, a: hoechst(r, (x) => x.a), k: hoechst(r, (x) => x.k), d: hoechst(r, (x) => x.d), dmin: Math.min(...r.map((x) => x.d)), w: summe(r, (x) => x.wards), dr: summe(r, (x) => x.drachen),
      min: Math.round(hoechst(r, (x) => x.dauer) / 60), kurz: Math.round(Math.min(...r.map((x) => x.dauer)) / 60), st: dauer(summe(r, (x) => x.dauer) / 60), champ: sieg?.champion || Object.entries(mal).sort((x, y) => y[1] - x[1])[0][0], haupt: Object.entries(mal).sort((x, y) => y[1] - x[1])[0][0],
      duo: duo.length, dk: hoechst(duo, (x) => x.k), dd: hoechst(duo, (x) => x.d), dchamp: duo[0]?.champion || "", mit: mit ? NAMEN[mit] : "", mitWer: mit, spaet: r.some((x) => stunde(x.zeit) < 5), pause: vorher ? Math.round((Date.parse(tag) - Date.parse(vorher)) / 864e5) - 1 : 0, wochentag: new Date(`${tag}T12:00:00Z`).getUTCDay() };
  });
}
// Welche Anlässe zu dem Abend passen und wie gern sie genommen werden
function anlaesse(x) {
  const mt = x.tag.slice(5), l = [["immer", 5]], wenn = (b, id, g) => b && l.push([id, g]);
  if (mt === "12-31") return [["silvester", 1]]; if (mt === "01-01") return [["neujahr", 1]]; if (mt === "02-14") return [["valentin", 1]];
  wenn(x.s > 0 && x.s < 3, "sieg", 5); wenn(x.s >= 3, "viele", 7); wenn(x.s === x.n && x.n > 1, "allesieg", 9);
  wenn(!x.s, "niete", 6); wenn(!x.s && x.n > 2, "niete3", 7); wenn(x.n === 1, "eine", 5); wenn(x.n >= 6, "marathon", 7);
  wenn(x.duo, "dario", 9); wenn(x.dd >= 8, "dariotod", 6); wenn(x.dk >= 8, "dariogut", 4); wenn(!x.duo, "ohnedario", 3);
  wenn(x.a >= 15 && x.a < 25, "assist", 4); wenn(x.a >= 25, "assist25", 8); wenn(x.d >= 10, "tot", 4); wenn(x.dmin <= 2, "heil", 4); wenn(x.k >= 5, "kill", 5);
  wenn(x.spaet, "nacht", 6); wenn(x.min >= 40, "lang", 4); wenn(x.kurz < 20, "kurz", 2); wenn(x.dr >= 3, "drachen", 3); wenn(x.w >= 40, "augen", 3);
  wenn(EIGENE.includes(x.haupt), x.haupt.toLowerCase(), 4); wenn(!EIGENE.includes(x.haupt), "anders", 6); wenn(x.pause >= 3, "pause", 12);
  wenn(x.wochentag === 1, "montag", 1); wenn(x.wochentag === 5, "freitag", 1); wenn(x.wochentag === 0, "sonntag", 1);
  wenn(x.mitWer && x.mitWer !== "berni", "mit", 2); wenn(x.mitWer === "berni", "mitberni", 6);
  return l;
}
export function waehleText(x, vergeben) {
  const war = new Set(vergeben), offen = anlaesse(x).map(([id, g]) => [id, g, TEXTE[id].map((_, i) => `${id}.${i}`).filter((k) => !war.has(k))]).filter(([, , t]) => t.length);
  if (!offen.length) { const id = "immer"; return `${id}.${Math.floor(zufall(x.tag) * TEXTE[id].length)}`; }
  let r = zufall(`${x.tag}anlass`) * offen.reduce((s, [, g]) => s + g, 0);
  const wahl = offen.find(([, g]) => (r -= g) < 0) || offen[0];
  return wahl[2][Math.floor(zufall(`${x.tag}text`) * wahl[2].length)];
}
const PS = ["Dario wa auch da. Leider.", "Dario wa auch dabei. Ich hab nix dazu gesagt.", "Dario hat auch mitgemacht. Hat keiner gefragt.", "Dario auch.", "Der eine da wa auch da. Du weist schon.", "Dario hat Hallo gesagt. Ich hab geseufzt.", "Und Dario. Seufz.", "Dario sas daneben. Ich hab ein Kissen dazwischen gelegt."];
const fuelle = (t, x) => t.replace(/\{(\w+)\}/g, (_, k) => String(x[k]));
const HEUTE = (jetzt) => abend(jetzt);
// Abgeschlossene Abende, der älteste zuerst. Neue bekommen ihren Text, sobald sie zum ersten Mal gebraucht werden.
export function seiten(runden, jetzt = Date.now()) {
  const buch = { ...(alltag().buch || {}) }, l = abende(runden).filter((x) => x.tag < HEUTE(jetzt)).reverse();
  let frisch = false;
  for (const x of l) if (!buch[x.tag]) { buch[x.tag] = waehleText(x, Object.values(buch)); frisch = true; }
  if (frisch && !schautNur()) merkeAlltag({ buch });
  return l.map((x) => {
    const [id, i] = buch[x.tag].split("."), [text, bild] = (TEXTE[id]?.[i] || TEXTE.immer[0]).split(" #"), schon = /Dario/.test(text);
    return { ...x, text: fuelle(text, x), bild, ps: x.duo && !schon && zufall(`${x.tag}ps`) < 0.6 ? PS[Math.floor(zufall(`${x.tag}ps2`) * PS.length)] : "" };
  });
}
export const ungelesen = (runden, jetzt) => seiten(runden, jetzt).filter((x) => x.tag > (alltag().gelesen || ""));

const datum = (t) => new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${t}T12:00:00Z`));
const zaehler = (x) => `<p class="t-zaehler" role="img" aria-label="${x.s} von ${x.n} gewonnen">${[...x.r].reverse().slice(0, 12).map((r) => kritzel(r.sieg ? "herz" : "wolke")).join("")}</p>`;
export function blattSeite(x, wo = "") {
  return `<article class="t-seite"><p class="t-datum">${esc(datum(x.tag))}</p><h3>Libes Tagebuch.</h3><p class="t-text">${esc(x.text)}</p>${zaehler(x)}<div class="t-bild">${kritzel(x.bild)}</div>${x.ps ? `<p class="t-ps">PS. ${esc(x.ps)}</p>` : ""}<p class="t-gruss">Deine Berni</p>${wo}</article>`;
}
export function tagebuchSeite(runden, { ruhig, fertig, ganz = false }) {
  const l = seiten(runden), neue = ungelesen(runden);
  let i = !ganz && neue.length ? l.indexOf(l.find((x) => x.tag === neue[0].tag)) : l.length - 1;
  const lies = () => { if (l[i] && l[i].tag > (alltag().gelesen || "")) merkeAlltag({ gelesen: l[i].tag }); };
  return { titel: "Bernis Tagebuch", farbe: "pfirsich", zu: fertig,
    male: () => (!l.length ? `<p class="mitte">Hier steht noch nichts. Sobald du einen Abend gespielt hast, schreibt Berni am nächsten Morgen hinein.</p><div class="t-bild">${kritzel("berni")}</div>`
      : `${schautNur() ? '<p class="t-verbot">Geheim!!! Nich für Dario!!!</p>' : ""}${blattSeite(l[i])}<div class="t-blaettern"><button type="button" class="leise" data-t="-1" data-fokus="t-1"${i ? "" : " disabled"}>Zurück</button><span>Seite ${i + 1} von ${l.length}</span><button type="button" class="leise" data-t="1" data-fokus="t1"${i < l.length - 1 ? "" : " disabled"}>Weiter</button></div>`),
    da: (el) => { lies(); tonZu(el.firstElementChild).folge(l.length ? [[0, "buch", 0.6], [420, "blatt", 0.4], [1100, "stift", 0.25]] : [[0, "buch", 0.6]]); },
    klick: (b) => {
      if (!b?.dataset.t) return;
      const w = Number(b.dataset.t); i += w; lies(); neu(false); tonZu(inhaltVon().firstElementChild).folge([[0, "blatt", 0.55], [620, "stift", 0.22, 1.05]]);
      if (!ruhig.matches) inhaltVon().querySelector(".t-seite").animate([{ transform: `perspective(900px) rotateY(${w * 38}deg)`, transformOrigin: w > 0 ? "0 50%" : "100% 50%", opacity: 0.2 }, { transform: "none", transformOrigin: w > 0 ? "0 50%" : "100% 50%", opacity: 1 }], { duration: 320, easing: "ease-out" });
    } };
}
export const buchbild = () => gemalt("-6 -6 112 112", `<g transform="rotate(-8 50 50)"><path fill="#ffd9a8" d="M22 12H84V92H22Z"/><path fill="#c9683f" d="M14 8H76C80 8 82 10 82 14V84C82 88 80 90 76 90H14Z"/><path fill="#a5502e" stroke-width="2.400" d="M14 8H24V90H14Z"/><path fill="#fff6e4" d="M34 24H72V46H34Z"/><path fill="none" stroke-width="2.600" d="M40 32H66M40 39H58"/><path fill="#ff5d8f" stroke-width="2.400" d="M53 78C42 70 38 64 41 58C45 52 52 56 53 61C55 55 63 53 66 59C68 65 63 71 53 78Z"/><path fill="#ffd257" d="M78 42H92V58H78Z"/><circle cx="85" cy="50" r="2.400" fill="#3b2430"/></g><g transform="rotate(34 86 78)"><path fill="#6fb0ff" d="M82 48H92V88H82Z"/><path fill="#ffe2b8" d="M82 88L87 100L92 88Z"/><path fill="#ff8fb5" d="M82 42H92V50H82Z"/></g>`, "buchbild");
