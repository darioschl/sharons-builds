// Der Beutel: Nach jeder Runde liegt er in Zuhause. Beim Aufmachen fällt alles heraus, was die Runde gebracht hat.
// Bis dahin zählt Zuhause die Runde noch nicht mit, deshalb wächst hier wirklich etwas.
import { klinge } from "./toene.js";
import { esc } from "./ansicht.js";
import { alltag, ausgeleert, derReiheNach, imBeutel, leere, merkeAlltag, waehle } from "./alltag.js";
import { portraet } from "./bilder.js";
import { inhaltVon, oeffne, schliesse } from "./blatt.js";
import { KENNT, tonZu } from "./buehne.js";
import { eibild, nest } from "./eier.js";
import { zeichnung, SACHEN } from "./figuren.js";
import { ausgepackt } from "./geschenke.js";
import { kartenstand, packbild } from "./karten.js";
import { lernHerzen } from "./lernen.js";
import { NAMEN, puppe } from "./puppen.js";
import { quizHerzen } from "./quiz.js";
import { gemalt, sticker as zeichneSticker, zeichen } from "./zeichen.js";
import { stickerstand } from "./sammelstand.js";
import { herzen, wochennummer, wochenziele } from "./ziele.js";
import { FUNDE } from "./funde.js";
import { dazugelernt } from "./koala.js";
import { bilanz, mitIn, urteil } from "./gluecksbringer.js";
import { aufgeloest } from "./orakel.js";
import { eintrittskarte, fuelle, stueckSeite } from "./theater.js";

// ---------- Der Beutel selbst ----------
const HERZCHEN = "M12 20.500C5 15.500 2 11.800 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.800-3 7.500-10 12.500z";
export const beutelbild = (n = 1, klasse = "") => gemalt("-6 -8 112 114", `<g class="b-sack"><path fill="#ff8fb5" d="M30 38C8 54 0 84 12 95C20 101 80 101 88 95C100 84 92 54 70 38Z"/><path fill="#ff6f9f" stroke="none" d="M74 44C92 60 96 84 87 93C82 97 72 97 66 97C84 86 84 60 68 42Z"/><path fill="none" stroke-width="2.400" stroke="#d94a80" d="M34 46C28 54 24 62 23 70M50 44V52M66 46C70 52 73 58 75 64"/><g transform="translate(32 52) scale(1.55)"><path fill="#fff6ee" stroke-width="2" d="${HERZCHEN}"/></g></g>
  <g class="b-hals"><path fill="#ff8fb5" d="M30 36C22 24 18 10 26 6C32 10 36 2 42 6C46 0 54 0 58 6C64 2 68 10 74 6C82 10 78 24 70 36Z"/><path fill="none" stroke-width="2.400" stroke="#d94a80" d="M40 32C38 24 37 18 38 12M60 32C62 24 63 18 62 12"/></g>
  <path fill="#ffd257" d="M26 33H74C79 33 79 42 74 42H26C21 42 21 33 26 33Z"/><g class="b-schleife"><path fill="#ffd257" d="M50 38C40 26 30 30 32 38C30 46 40 50 50 38C60 26 70 30 68 38C70 46 60 50 50 38Z"/><circle fill="#ffd257" cx="50" cy="38" r="5"/></g>`, `beutelbild ${klasse}`);

const mal = (n, eins, viele) => `${n.toLocaleString("de-DE")} ${n === 1 ? eins : viele}`;
const balken = (von, bis) => `<span class="leiste" style="--von:${Math.round(von * 100)}%;--bis:${Math.round(Math.max(0.03, bis) * 100)}%"><i></i></span>`;
// ton: womit es an seinem Platz landet, etwa ["herz", 0.6]
const zeile = (bild, titel, text = "", mehr = "", art = "", ton = null) => `<li class="b-zeile ${art}"${ton ? ` data-ton="${ton.join(" ")}"` : ""}><span class="b-bild">${bild}</span><div><b>${titel}</b>${text ? `<span>${text}</span>` : ""}${mehr}</div></li>`;

// ---------- Was drin ist ----------
// Vorher und nachher werden gleich ausgerechnet, der Unterschied fällt aus dem Beutel
function stand(l, jetzt) {
  const h = herzen(l, quizHerzen() + lernHerzen(), jetzt);
  return { h, k: kartenstand(l), n: ausgepackt("ei") ? nest(l) : null, st: stickerstand(l, h.level).filter((s) => s.da), z: wochenziele(l, wochennummer(jetzt)) };
}
export function packeBeutel(runden, jetzt = Date.now()) {
  const neue = imBeutel(runden), vor = stand(ausgeleert(runden), jetzt), nach = stand(runden, jetzt), aus = [], r = neue[0], siege = neue.filter((x) => x.sieg).length;
  if (nach.k) {
    const p = nach.k.packs - (vor.k?.packs || 0), punkte = neue.reduce((s, x) => s + (x.k || 0) + (x.a || 0), 0);
    if (p > 0) aus.push(zeile(packbild(), p === 1 ? "Ein Booster-Pack!" : `${p} Booster-Packs!`, `Mit ${mal(punkte, "Punkt", "Punkten")} aus Kills und Assists.`, "", "gross", ["tuete", 0.55]));
    else aus.push(zeile('<span class="k-stapel"><i></i><i></i><i></i></span>', mal(punkte, "Punkt", "Punkte"), `Noch ${nach.k.fehlt} bis zum nächsten Pack`, balken(vor.k ? vor.k.punkte / vor.k.brauch : 0, nach.k.punkte / nach.k.brauch), "", ["karte", 0.65]));
  }
  const plus = nach.h.herzen - vor.h.herzen, hoch = nach.h.level - vor.h.level, neueSachen = SACHEN.filter((x) => x.ab > vor.h.level && x.ab <= nach.h.level);
  if (plus > 0) aus.push(zeile(zeichen("herz"), mal(plus, "Herz", "Herzen"), hoch ? `<strong>Du bist jetzt Level ${nach.h.level}!</strong>` : `Noch ${nach.h.rest} bis Level ${nach.h.level + 1}`, balken(hoch ? 0 : vor.h.anteil, nach.h.anteil), "herz", hoch ? ["jingle_sieg", 0.45] : ["herz", 0.6]));
  for (const x of neueSachen.slice(0, 2)) aus.push(zeile(zeichnung(x.id), esc(x.name), "Neu im Kleiderschrank. Wer zieht das an?", "", "", ["stoff", 0.6]));
  if (nach.n?.ei && !vor.n.bereit && nach.n.warm > vor.n.warm) { const d = nach.n.zahl - vor.n.zahl; aus.push(zeile(eibild(Math.min(2, nach.n.stufe), nach.n.ei), nach.n.bereit ? "Da will jemand raus!" : `${mal(d, "Drache", "Drachen")} für das Ei`, nach.n.bereit ? "Tipp in Zuhause auf das Ei." : `Noch ${12 - nach.n.warm}, dann schlüpft jemand`, balken(vor.n.warm / 12, nach.n.warm / 12), "", nach.n.bereit ? ["klopf", 0.6] : ["tock", 0.5])); }
  for (const s of nach.st.filter((s) => !vor.st.some((x) => x.id === s.id)).slice(0, 3)) aus.push(zeile(zeichneSticker(s), `Sticker „${esc(s.titel)}“`, esc(s.was), "", "", ["klett", 0.45]));
  for (const z of nach.z.filter((z) => z.fertig && !vor.z.find((x) => x.id === z.id)?.fertig)) aus.push(zeile(zeichen("stern"), "Wochenziel geschafft!", `${esc(z.text)}. Das gibt 25 Herzen extra.`, "", "stern", ["stufe", 0.5]));
  // Der Spruch, den sie vor der ersten dieser Runden gesehen hat, und wer beim letzten Mal dabei war
  const o = aufgeloest(runden, neue.at(-1)), mit = mitIn(r), x = mit && bilanz(runden)[mit];
  if (o) aus.push(zeile(puppe("polina", { augen: o.recht ? "stern" : "schiel", mund: "lach", nah: true }), o.recht ? "Polina hatte recht!" : "Polina hatte irgendwie recht", `Sie hat gesagt: „${esc(o.text)}“ ${esc(o.fazit)}`, "", "fund", KENNT.polina));
  if (x?.n) aus.push(zeile(puppe(mit, { augen: r.sieg ? "froh" : "traurig", mund: mit === "teddy" ? "" : r.sieg ? "lach" : "sad", nah: true }), `${NAMEN[mit]} war dabei`, `Zusammen ${x.s} von ${x.n} gewonnen. ${esc(urteil(mit, x))}`, "", "fund", KENNT[mit]));
  const g = dazugelernt(runden, neue.length);
  if (g.length) aus.push(zeile(puppe("koalaberni", { augen: "stern", mund: "o", nah: true }), "Koalaberni hat was gelernt", `${esc(g[0])}${g.length > 1 ? ` Und noch ${g.length === 2 ? "etwas" : `${g.length - 1} Sachen`}, steht im Zeugnis.` : ""}`, "", "fund", KENNT.koalaberni));
  // Ganz unten liegt jedes zweite Mal noch irgendein Quatsch
  const f = derReiheNach(FUNDE, "fund", alltag().funde || 0);
  if ((alltag().funde || 0) % 2 === 0) aus.push(zeile(puppe(f[1], { augen: f[3] || "gross", mund: f[4] ?? "lach", nah: true }), `Ganz unten: ${esc(f[0])}`, f[2].startsWith("(") ? `${NAMEN[f[1]]} ${esc(f[2])}` : `${NAMEN[f[1]]}: „${esc(f[2])}“`, "", "fund", KENNT[f[1]]));
  const titel = neue.length > 1 ? siege ? `${neue.length} Runden, ${mal(siege, "Sieg", "Siege")}` : `${neue.length} Runden geschafft!` : r.sieg ? `Sieg mit ${r.champion}!` : waehle(["Kopf hoch!", "Nächstes Mal!", "Macht nichts!", "Trotzdem was drin!"], String(r.zeit));
  return { titel, runden: neue, aus, packs: nach.k?.packs || 0, bereit: nach.n?.bereit };
}
const kopf = (b) => `<div class="b-runden">${b.runden.slice(0, 6).map((r) => `<span class="${r.sieg ? "sieg" : ""}">${portraet(r.champion)}<b>${r.k}/${r.d}/${r.a}</b></span>`).join("")}${b.runden.length > 6 ? `<span class="mehr">und ${b.runden.length - 6} mehr</span>` : ""}</div>`;

export function beutelSeite(runden, { ruhig, fertig, weiter }) {
  const b = packeBeutel(runden);
  leere(runden); merkeAlltag({ funde: (alltag().funde || 0) + 1 });
  let danach = "", gesehen = false;
  const karten = () => b.runden.slice(0, 4).map((r) => eintrittskarte(r, runden, b.runden.length > 1)).join("");
  const seite = { titel: b.titel, farbe: "rosa", zu: () => (danach ? weiter(danach) : fertig()),
    male: () => `<div class="b-buehne">${beutelbild(1, "gross")}${kopf(b)}</div>${b.runden.length ? `<div class="ng-karten">${karten()}</div>` : ""}<ul class="b-liste">${b.aus.join("")}</ul><button type="button" class="haupt" data-b="${b.packs ? "pack" : "zu"}">${b.packs ? "Pack aufreißen" : "Alles einsammeln"}</button>${b.packs ? '<button type="button" class="leise" data-b="zu">Später</button>' : ""}`,
    klick: (k) => {
      // Eintrittskarte: Das Stück läuft im selben Blatt, danach geht es hier weiter
      if (k?.dataset.stueck) { gesehen = true; const r = b.runden.find((x) => x.zeit === Number(k.dataset.stueck)); return r && oeffne(stueckSeite(r, runden, { zurueck: () => oeffne(seite), zu: seite.zu })); }
      if (!k?.dataset.b) return; if (k.dataset.b === "pack") danach = "pack"; else klinge("huschs", 0.5)?.catch?.(() => {}); schliesse(); },
    da: (el) => { fuelle(el, runden); if (gesehen) return; if (ruhig.matches) tonZu(el.firstElementChild).ton("zip", 0.6); else schuette(el); } };
  return seite;
}
// Der Beutel hüpft, geht auf, und eins nach dem anderen fliegt an seinen Platz
function schuette(el) {
  const sack = el.querySelector(".beutelbild"), o = sack.getBoundingClientRect(), x0 = o.left + o.width / 2, y0 = o.top + o.height * 0.2;
  sack.animate([{ transform: "none" }, { transform: "translateY(-16px) rotate(-6deg)", offset: 0.25 }, { transform: "scale(1.12,.84)", offset: 0.45 }, { transform: "translateY(-10px) scale(.94,1.1)", offset: 0.62 }, { transform: "none" }], { duration: 700, easing: "ease-in-out" });
  const hoer = tonZu(sack); hoer.folge([[0, "huepf", 0.6], [430, "zip", 0.65]]); setTimeout(() => sack.classList.add("offen"), 430);
  const billett = el.querySelector(".ng-karten"); billett?.animate([{ opacity: 0, transform: `translateY(-60px) scale(.2) rotate(-14deg)` }, { opacity: 1, transform: "scale(1.06) rotate(2deg)", offset: 0.7 }, { transform: "none" }], { duration: 620, delay: 480, easing: "ease-out", fill: "backwards" });
  const zeilen = [...el.querySelectorAll(".b-zeile")], schluss = [...el.querySelectorAll(".haupt,.leise")];
  for (const [i, li] of zeilen.entries()) {
    const wann = 900 + i * 420, bild = li.querySelector(".b-bild"), b = bild.getBoundingClientRect(), dx = x0 - b.left - b.width / 2, dy = y0 - b.top - b.height / 2, dreh = (i % 2 ? 1 : -1) * 70;
    li.style.setProperty("--wann", `${wann + 420}ms`);
    bild.animate([{ transform: `translate(${dx}px,${dy}px) scale(.1)`, opacity: 0 }, { transform: `translate(${dx * 0.72}px,${dy - 70}px) scale(.9) rotate(${dreh}deg)`, opacity: 1, offset: 0.4 }, { transform: "translate(0,0) scale(1.16,.86)", offset: 0.86 }, { transform: "none" }], { duration: 640, delay: wann, easing: "ease-in", fill: "backwards" });
    li.lastElementChild.animate([{ opacity: 0, transform: "translateX(10px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: wann + 480, easing: "ease-out", fill: "backwards" });
    li.animate([{ backgroundColor: "transparent" }, {}], { duration: 260, delay: wann + 400, fill: "backwards" });
    setTimeout(() => { if (!inhaltVon().contains(sack)) return; const [n, laut] = li.dataset.ton?.split(" ") || ["plopp2", 0.8]; hoer.ton(n, Number(laut), 0, n === "plopp2" ? 0.9 + i * 0.07 : 1); sack.animate([{ transform: "none" }, { transform: "scale(1.06,.95)" }, { transform: "none" }], { duration: 200 }); if (i > 3) li.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, wann);
  }
  for (const k of schluss) k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 900 + zeilen.length * 420 + 200, fill: "backwards" });
}
