// Zuhause bei Berni, Twi und Polina: Herzen, Wochenziele, Stickeralbum und Kleiderschrank.
import { esc } from "./ansicht.js";
import { KENNT, tierlaut, tonZu } from "./buehne.js";
import { RASCHELT } from "./kleider.js";
import { FIGUREN, SACHEN, an, zieheAn, figur, zeichnung } from "./figuren.js";
import { heft, sticker as zeichneSticker, zeichen, HERZ } from "./zeichen.js";
import { stickerstand } from "./sammelstand.js";
import { FEHLT, herzen, SEITEN, wochenziele, wochennummer, stunde, tag } from "./ziele.js";
import { quizHerzen } from "./quiz.js";
import { lernHerzen } from "./lernen.js";
import { oeffne, neu, inhaltVon, schliesse } from "./blatt.js";
import { geburt, nest, nestbuch, nestkarte, nestNeu, nestszene, TIERE, tierbild, tierSagt } from "./eier.js";
import { PUPPEN, puppe } from "./puppen.js";
import { albumSeite, freischalten, kartenstand, packknopf, packSeite, zeigeKarte } from "./karten.js";
import { ausgepackt, geschenkGruss, pakete } from "./geschenke.js";
import { probe } from "./vorschau.js";
import { schautNur, sichere } from "./stand.js";
import { gastzeile, standzeile, werSeite } from "./wer.js";
import { ausgeleert } from "./alltag.js";
import { beutelSeite } from "./beutel.js";
import { fundknopf, wartet } from "./fund.js";
import { fuerSharon } from "./umarmung.js";
import { gluecksSeite, vorDerRunde } from "./gluecksbringer.js";
import { regalheft, regalSeite } from "./regal.js";
import { tagebuchSeite } from "./tagebuch.js";
import { gerichtSeite } from "./gericht.js";
import { serienSeite } from "./serie.js";
import { feierSeite, zeugnisSeite } from "./koala.js";
import { kurierArchiv, kurierknopf, kurierSeite } from "./kurier.js";
import { festGruss, festHeute, festSagt, festTier, festTrio, festWort } from "./festtag.js";
import { filmSeite } from "./festfilm.js";
import { klinge, tonknopf } from "./toene.js";
import { kann, reagiere, stelle } from "./streicheln.js";

// ---------- Was sie schon gesehen hat, damit Neues auffällt ----------
let gesehen = null;
try { const x = JSON.parse(localStorage.getItem("sharon-gesehen")); if (x && !Array.isArray(x)) gesehen = x; } catch {}
const merke = (g) => { gesehen = g; sichere("sharon-gesehen", g); };

export function lage(runden, jetzt = Date.now()) {
  const l = runden?.runden || [], h = herzen(l, quizHerzen() + lernHerzen(), jetzt), st = stickerstand(l, h.level);
  if (!gesehen?.level) merke({ level: h.level, sticker: st.filter((s) => s.da).map((s) => s.id), post: gesehen?.post || "" });
  return { l, h, sticker: st, ziele: wochenziele(l, wochennummer(jetzt)), neueSticker: st.filter((s) => s.da && !gesehen.sticker.includes(s.id)), neueSachen: SACHEN.filter((x) => x.ab <= h.level && x.ab > gesehen.level) };
}
const naechste = (level) => SACHEN.find((x) => x.ab > level);
// Der Sticker, der am dichtesten vor dem Ziel ist
const fastDa = (st) => st.filter((s) => !s.da && FEHLT[s.id] && s.wert / s.ziel >= 0.7).sort((a, b) => b.wert / b.ziel - a.wert / a.ziel);
const zahl = (n) => n.toLocaleString("de-DE");
// „1 Sieg mit Amumu“, „37 Assists“
const fehlt = (s) => { const n = s.ziel - s.wert; return `${zahl(n)} ${n === 1 ? FEHLT[s.id].replace(/^(Assist|Kill)s/, "$1").replace(/^Siege/, "Sieg").replace(/^(Kontroll-)?Augen/, "$1Auge").replace(/^(Rettung|Runde)(en|n)/, "$1") : FEHLT[s.id]}`; };

// ---------- Was die drei sagen ----------
const SPRUECHE = {
  berni: ["Mama, komm her, lass dich drücken!", "Mama, was ist eine Lane? Kann man die essen?", "Ich kann bis drei zählen. Eins, zwei, Mama!", "Dario ist auch da? Na gut. Aber nur wegen dir, Mama.", "Ich helfe beim Drachen! Wo wohnt der?", "Wenn ich den Kopf schüttel, hört man was.", "Ich glaub, du gewinnst gleich, Mama. Oder ich hab Hunger.", "Twi ist mein Mann. Ich hab ihn ausgesucht, weil er piekst.", "Der Nexus ist kaputt? Hast du mal aus und wieder an gemacht?"],
  twi: ["Hihi, das kitzelt, Mama!", "Berni sucht seit gestern ihre Pfoten. Sag nichts.", "Ich habe viele Stacheln und noch mehr Tipps.", "Pssst: Kontroll-Augen kosten nur 75 Gold.", "Ich kann mich einrollen. Vex nennt das auch „Abstand halten“.", "Weißt du noch nicht alles? Macht nichts, Mama, komm in meine Schule.", "Berni ist die Schönste. Ich bin der mit den Stacheln."],
  polina: ["Pau, pau, pau!", "Pau? (Twi übersetzt: Kuscheln wir?)", "Pau. (Das war bestimmt sehr klug.)", "Pau, pau! (Twi übersetzt: Neue Runde, neues Glück!)", "Pau, pau, pau, pau. (Das war ein ganzer Witz. Sie lacht noch.)"]
};
const zuletzt = {};
function gruss(g, d, jetzt, fund, fest) {
  if (schautNur()) return { titel: "Hallo Dario!", text: "So sieht es gerade bei Sharon aus." };
  const schenk = geschenkGruss(jetzt), wuchs = d && nestNeu(d, gesehen?.ei);
  if (fest && (probe || !d?.bereit)) return festGruss(fest);
  // Hat sie das Ei schon, geht es vor. Sonst sind erst die Geschenke dran.
  if (schenk && !(d && wuchs)) return schenk;
  if (fund?.vor) return fund;
  if (wuchs) return wuchs;
  if (kartenstand(g.l)?.packs) { const s = kartenstand(g.l); return s.tages ? { titel: "Dein Pack des Tages ist da!", text: "Heute ist sicher eine mythische drin. Ich hab gelauscht." } : s.geschenkt ? { titel: "Ein Pack von Dario!", text: "Ich durfte es tragen. Es hat eine Schleife!" } : { titel: "Ein Booster-Pack!", text: "Reiß es schnell auf, ich will sehen, wer drin ist." }; }
  if (fund) return fund;
  const s = stunde(jetzt), r = g.l[0], heute = r && tag(r.zeit) === tag(jetzt), reihe = g.l.slice(0, 3);
  if (g.neueSachen.length) return { titel: `Level ${g.h.level}!`, text: `Im Kleiderschrank liegt etwas Neues: ${g.neueSachen.map((x) => x.name).join(" und ")}.` };
  if (g.neueSticker.length) return { titel: g.neueSticker.length > 1 ? `${g.neueSticker.length} neue Sticker!` : "Ein neuer Sticker!", text: `${g.neueSticker.map((x) => `„${x.titel}“`).slice(0, 2).join(" und ")} klebt jetzt in deinem Album.` };
  if (heute && reihe.length === 3 && reihe.every((x) => !x.sieg && !x.abgebrochen && tag(x.zeit) === tag(jetzt))) return { titel: "Kakaopause?", text: "Drei Runden waren doof. Komm kurz kuscheln, danach läuft es wieder." };
  const f = fastDa(g.sticker)[0];
  const hallo = s < 5 ? "Noch wach?" : s < 11 ? "Guten Morgen!" : s < 18 ? "Schön, dass du da bist!" : "Guten Abend!";
  if (heute && r.sieg && !r.abgebrochen) return { titel: "Gewonnen!", text: "Wir sind so stolz auf dich." };
  if (f) return { titel: hallo, text: `Noch ${fehlt(f)}, dann gibt es den Sticker „${f.titel}“.` };
  return { titel: hallo, text: "Wir haben auf dich gewartet." };
}

// ---------- Das Zimmer ----------
function zimmer(jetzt, fest) {
  const s = stunde(jetzt), monat = Number(tag(jetzt).slice(5, 7)), nacht = s >= 17 && monat > 9 || s >= 17 && monat < 4 || s >= 21 || s < 7, schnee = monat === 12 || monat < 3;
  const flocken = schnee ? Array.from({ length: 14 }, (_, i) => `<circle class="flocke" cx="${52 + (i * 37) % 96}" cy="${40 + (i * 23) % 100}" r="${1.6 + (i % 3) * 0.7}" style="--v:${(i * 0.7) % 5}s"/>`).join("") : "";
  // Die Schnur hängt in zwei Bögen durch, die Wimpel hängen genau daran
  const hoehe = (x) => 6 + 26 * Math.abs(Math.sin(((x + 20) / 220) * Math.PI)), schnur = Array.from({ length: 45 }, (_, i) => `${i * 10 - 20} ${hoehe(i * 10 - 20).toFixed(1)}`).join("L");
  const wimpel = Array.from({ length: 11 }, (_, i) => { const x = 2 + i * 39.6, w = (Math.atan2(hoehe(x + 5) - hoehe(x - 5), 10) * 180) / Math.PI; return `<path class="w${i % 4}" transform="translate(${x.toFixed(1)} ${hoehe(x).toFixed(1)}) rotate(${w.toFixed(1)})" d="M-12 -1H12L0 21Z"/>`; }).join("");
  return `<svg class="zimmer" viewBox="0 0 400 300" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><defs><pattern id="tapete" width="46" height="46" patternUnits="userSpaceOnUse"><path class="t-herz" transform="translate(8 8) scale(.5)" d="${HERZ}"/><path class="t-herz" transform="translate(31 31) scale(.5)" d="${HERZ}"/></pattern><clipPath id="scheibe"><rect x="44" y="36" width="112" height="112" rx="14"/></clipPath></defs>
    <rect class="wand" width="400" height="300"/><rect width="400" height="300" fill="url(#tapete)"/>
    <g transform="translate(-20 6) scale(.94)"><g clip-path="url(#scheibe)"><rect class="himmel${nacht ? " nacht" : ""}" x="44" y="36" width="112" height="112"/>${nacht ? '<path class="mond" transform="translate(112 46) scale(1.25)" d="M14.500 2.200a10 10 0 1 0 7.300 13.600A8.600 8.600 0 0 1 14.500 2.200z"/><g class="mond"><circle cx="66" cy="58" r="1.800"/><circle cx="92" cy="74" r="1.400"/><circle cx="74" cy="98" r="1.400"/><circle cx="104" cy="104" r="1.800"/></g>' : '<circle class="sonne" cx="130" cy="62" r="13"/><path class="wolke" d="M56 96a9 9 0 0 1 9-9 13 13 0 0 1 25 1 8 8 0 0 1 3 15H64a8 8 0 0 1-8-7z"/>'}${schnee ? `<path class="huegel" d="M40 150V130q28-16 56-4t64-6v30z"/>${flocken}` : '<path class="huegel gruen" d="M40 150V130q28-16 56-4t64-6v30z"/>'}</g>
    <path class="rahmen" d="M100 36v112M44 92h112"/><rect class="rahmen" x="44" y="36" width="112" height="112" rx="14"/><rect class="brett" x="34" y="146" width="132" height="11" rx="5.500"/></g>
    <path class="schnur" d="M${schnur}"/>${wimpel}
    <rect class="boden" y="236" width="400" height="70"/><ellipse class="teppich" cx="200" cy="296" rx="236" ry="42"/></svg>${fest?.deko?.() || ""}`;
}

export function tafelZuhause({ runden, meldung, post, jetzt = Date.now() }) {
  // Was noch im Beutel steckt, zählt hier erst, wenn sie ihn aufgemacht hat
  const alle = runden?.runden || [], l = ausgeleert(alle), fund = wartet(alle), d = ausgepackt("ei") ? nest(l) : null, k = kartenstand(l);
  const fest = festHeute(jetzt), g = lage({ runden: l }, jetzt), { h } = g, w = meldung || gruss(g, d, jetzt, fund, fest), n = naechste(h.level), da = g.sticker.filter((s) => s.da).length, frei = SACHEN.filter((x) => x.ab <= h.level).length;
  const brief = post?.text ? `<button type="button" class="brief${gesehen?.post === post.text ? "" : " neu"}" data-seite="post"><svg viewBox="0 0 40 30" aria-hidden="true"><rect x="1.500" y="1.500" width="37" height="27" rx="4"/><path d="M2 4l18 13L38 4"/><path class="siegel" transform="translate(12.500 9) scale(.62)" d="${HERZ}"/></svg><span>Post von ${esc(post.von || "Dario")}</span></button>` : "";
  return `<div class="zuhause"><div class="szene">${zimmer(jetzt, fest)}<div class="sprech" id="sprech" role="status"><b>${esc(w.titel)}</b>${w.text ? ` ${esc(w.text)}` : ""}</div>${brief}
      <div class="trio">${["twi", "berni", "polina"].map((f) => `<button type="button" class="kuschel" data-figur="${f}" aria-label="${FIGUREN[f].name} streicheln">${festTrio(fest, f)}</button>`).join("")}</div>${pakete()}${d ? nestszene(d, fest && ((t) => festTier(fest, t, tierbild)), jetzt) : ""}${fundknopf(fund)}${tonknopf()}</div>
    ${gastzeile()}${fest?.film ? filmknopf(fest) : ""}${fuerSharon(l)}${kurierknopf(l, jetzt)}${packknopf(k)}${vorDerRunde(l, jetzt)}<div class="herzkonto"><span class="level">${zeichen("herz")}<b>${h.level}</b></span><div><p><b>Level ${h.level}</b><span>${zahl(h.herzen)} Herzen</span></p><span class="leiste"><i style="width:${Math.max(4, Math.round(h.anteil * 100))}%"></i></span><p class="klein">Noch ${h.rest} bis Level ${h.level + 1}${n ? n.ab === h.level + 1 ? `, dann gibt es: ${esc(n.name)}` : `. ${esc(n.name)} gibt es ab Level ${n.ab}` : ""}.</p></div></div>
    ${d ? nestkarte(d) : ""}<section class="wochenziele"><h3>Diese Woche</h3><ul>${g.ziele.map((z) => `<li class="${z.fertig ? "fertig" : ""}"><span class="kreis" style="--p:${(z.wert / z.ziel).toFixed(3)}">${z.fertig ? zeichen("herz") : `<b>${z.wert}</b>`}</span><div><b>${esc(z.text)}</b><span>${z.fertig ? "Geschafft! 25 Herzen extra" : `${z.wert} von ${z.ziel}`}</span></div></li>`).join("")}</ul></section>
    <div class="hefte">${heft({ id: "album", titel: "Stickeralbum", text: `${da} von ${g.sticker.length}${g.neueSticker.length ? ", neu!" : ""}`, farbe: "lila", bild: zeichneSticker(g.neueSticker[0] || g.sticker.filter((s) => s.da).at(-1) || g.sticker[0]) })}${heft({ id: "schrank", titel: "Kleiderschrank", text: `${frei} von ${SACHEN.length}${g.neueSachen.length ? ", neu!" : ""}`, farbe: "rosa", bild: zeichnung((g.neueSachen[0] || SACHEN.filter((x) => x.ab <= h.level).at(-1)).id) })}${k ? heft({ id: "karten", titel: "Kartenalbum", text: `${k.da} von ${k.von} Karten${k.neu ? ", neu!" : ""}`, farbe: "lila", bild: '<span class="k-stapel"><i></i><i></i><i></i></span>', breit: true }) : ""}${regalheft()}</div>
    <p class="quelle">Für jede Runde gibt es 5 Herzen, für jeden Assist eins und für einen Sieg 10. Ein Wochenziel bringt 25, jede Lektion und jeder neue Stern beim Üben bringt 5, jede richtige Antwort im Quiz eins.</p>${standzeile()}</div>`;
}

// Am Geburtstag und am Jahrestag wartet ein eigener Film
const filmknopf = (f) => `<button type="button" class="festfilm" data-seite="festfilm"><span class="ff-bild">${["berni", "twi", "polina"].map((x) => puppe(x, { nah: true, augen: x === "berni" ? "herz" : "stern", mund: "lach" })).join("")}</span><span><b>${esc(f.film[0])}</b>${esc(f.film[1])}</span></button>`;

// ---------- Streicheln ----------
export const sage = (titel, text) => { document.getElementById("sprech").innerHTML = `<b>${esc(titel)}</b> ${esc(text)}`; };
// Wer an einem Feiertag auffliegt, und was im Ei zu hören ist: erst wackelt es, dann knackt es, dann klopft jemand
const TIPPT = { versteck: { twi: ["stoff", 0.65], berni: ["kiste", 0.6], polina: ["busch", 0.6] }, doppel: { twi: ["jingle_ohje", 0.45], berni: ["jingle_froh", 0.45], polina: ["bongo", 0.7] } }, EI_KLINGT = [[[60, "wabbel", 0.4]], [[60, "tock", 0.45], [330, "knusper", 0.35, 1.3]], [[60, "klopf", 0.55], [800, "tock", 0.4, 1.2]], [[60, "klopf", 0.6]]];
export function streichle(b, ruhig, runden, e, lang = false) {
  const wer = b.dataset.figur || b.dataset.haustier, l = SPRUECHE[b.dataset.figur], fest = festHeute(), name = l ? (wer === "berni" && an("berni").includes("dutt") ? "Dutt Berni" : FIGUREN[wer].name) : TIERE.find((t) => t.id === wer)?.name;
  // Pau trommelt, Oink quietscht. Spricht keiner, weil alles in Klammern steht, klingt das Tier selbst, sonst nur die Sprechblase.
  const hoer = tonZu(b), sprich = (titel, text, ton) => { sage(titel, text); klinge("tapp", 0.8); const l = ton || tierlaut(text); hoer.folge(l.length || ton ? l : [[0, ...(/^\(.*\)$/.test(text) && KENNT[wer] ? KENNT[wer] : ["blase", 0.7])]]); };
  // An manchen Feiertagen passiert beim Tippen etwas Besonderes: Jemand fliegt auf oder kommt aus dem Versteck
  const auf = l && fest?.tipp?.(wer, fest);
  if (auf) { const alle = fest.id === "versteck" && fest.weg?.size === 3; sprich(...auf, [[0, ...(TIPPT[fest.id]?.[wer] || ["plopp3", 0.6])], ...(alle ? [[750, "tada", 0.6]] : [])]); b.innerHTML = festTrio(fest, wer); if (!ruhig.matches) { b.firstElementChild.animate([{ transform: "scale(.7)" }, { transform: "translateY(-16%) scale(1.06)", offset: 0.5 }, { transform: "none" }], { duration: 480, easing: "ease-out" }); fliegt(b, 8); } return; }
  const wo = lang ? "lang" : stelle(b, wer, e?.clientX, e?.clientY), trifft = kann(wer, wo) && !fest?.trio?.(wer, fest);
  if (trifft) { const t = reagiere(b, wer, wo, ruhig.matches); if (fest && !lang) { const s = festSagt(fest, wer, name); sprich(s.titel, s.text); } else sprich(name, festWort(fest, wer, t), []); if (!ruhig.matches) fliegt(b, lang ? 3 : 4); if (!l) merkeStufe(runden); return; }
  if (fest && name) { const s = festSagt(fest, wer, name); sprich(s.titel, s.text); }
  else if (l) { zuletzt[wer] = ((zuletzt[wer] ?? Math.floor(Math.random() * l.length)) + 1) % l.length; sprich(name, l[zuletzt[wer]]); }
  else { const s = tierSagt(nest(runden), wer); sprich(s.titel, s.text, wer === "ei" && EI_KLINGT[nest(runden).stufe]); merkeStufe(runden); }
  if (ruhig.matches) return;
  b.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-9%) rotate(-4deg)" }, { transform: "scale(1.05,.94)" }, { transform: "none" }], { duration: 420, easing: "ease-out" });
  fliegt(b, 6);
}
export function fliegt(b, n) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "flugherz"; s.innerHTML = zeichen("herz");
    s.style.left = `${20 + Math.random() * 60}%`;
    b.append(s);
    s.animate([{ transform: "translate(-50%,0) scale(.3)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 70}px),${-90 - Math.random() * 60}px) scale(${0.8 + Math.random() * 0.6})`, opacity: 0 }], { duration: 900 + Math.random() * 500, delay: i * 60, easing: "ease-out", fill: "both" }).onfinish = () => s.remove();
  }
}

// Hat sie die neue Stufe gesehen, wird sie beim nächsten Mal nicht nochmal gemeldet
export function merkeStufe(runden) { if (!probe && ausgepackt("ei")) { const { marke, bereit } = nest(runden); if (!bereit && marke !== gesehen?.ei) merke({ ...gesehen, ei: marke }); } }

// ---------- Stickeralbum ----------
// Oben steht, was neu ist und was am nächsten dran ist. Darunter kommen die Seiten. Von dem, was fehlt, zeigt jede Seite nur die nächsten drei,
// so bleibt das Album übersichtlich und hinten wartet immer noch eine Überraschung.
function album(g) {
  const da = g.sticker.filter((s) => s.da), neue = new Set(g.neueSticker.map((s) => s.id)), weit = (s) => s.wert / s.ziel, offen = g.sticker.filter((s) => !s.da).sort((a, b) => weit(b) - weit(a) || a.ziel - b.ziel), ganz = new Set();
  const feld = (s) => { const zu = !s.da && s.tipp; return `<li${s.gold && s.da ? ' class="goldig"' : ""}>${zeichneSticker(zu ? { ...s, zeichen: "@?" } : s)}${neue.has(s.id) ? "<mark>Neu</mark>" : ""}<b>${zu ? "Geheim" : esc(s.titel)}</b><span>${esc(zu ? s.tipp : s.was)}</span>${s.da || zu ? "" : `<span class="leiste"><i style="width:${Math.round(weit(s) * 100)}%"></i></span><span class="wert">${zahl(s.wert)} von ${zahl(s.ziel)}${s.einheit || ""}</span>`}</li>`; };
  const reihe = (l) => `<ul class="album">${l.map(feld).join("")}</ul>`, fast = offen.filter((s) => !s.tipp && s.ziel > 1 && weit(s) >= 0.6).slice(0, 3);
  const seite = ([id, name]) => {
    const hat = da.filter((s) => s.seite === id).sort((a, b) => neue.has(b.id) - neue.has(a.id)), fehlt = offen.filter((s) => s.seite === id), mehr = fehlt.length - 3, alle = ganz.has(id) || mehr < 2;
    return `<h3>${name} <small>${hat.length} von ${hat.length + fehlt.length}</small></h3>${reihe([...hat, ...(alle ? fehlt : fehlt.slice(0, 3))])}${alle ? "" : `<button type="button" class="leise" data-mehr="${id}">Noch ${mehr} weitere zeigen</button>`}`;
  };
  return { titel: "Stickeralbum", farbe: "lila", da: (el) => tonZu(el.firstElementChild).folge([[0, "buch", 0.5], ...(neue.size ? [[520, "klett", 0.45], [1100, "glitzer", 0.45]] : [])]),
    male: () => `<div class="albumstand"><b>${da.length} von ${g.sticker.length}</b><span class="leiste"><i style="width:${Math.round((da.length / g.sticker.length) * 100)}%"></i></span></div>
      ${neue.size ? `<h3>Frisch eingeklebt</h3>${reihe(g.neueSticker.slice(0, 6))}` : ""}${fast.length ? `<h3>Gleich geschafft</h3>${reihe(fast)}` : ""}${Object.entries(SEITEN).map(seite).join("")}`,
    klick: (b) => { if (!b?.dataset.mehr) return; ganz.add(b.dataset.mehr); neu(); } };
}

// ---------- Kleiderschrank ----------
// Umziehen kann sie alle, die schon da sind: Berni, Twi, Polina und jeden, der aus einem Ei geschlüpft ist
function schrank(g, fertig) {
  const tiere = ausgepackt("ei") ? nest(g.l).tiere : [], leute = [...["twi", "berni", "polina"].map((id) => ({ id, name: FIGUREN[id].name, bild: () => figur(id), kopf: () => puppe(id, { nah: true }) })), ...tiere.map((t) => ({ id: t.id, name: t.name, bild: () => tierbild(t, an(t.id)), kopf: () => (PUPPEN.includes(t.id) ? puppe(t.id, { nah: true }) : tierbild(t)) }))];
  let wer = "twi", roll = 0;
  const neue = new Set(g.neueSachen.map((x) => x.id)), ART = { kopf: "Für den Kopf", augen: "Brillen", hals: "Für den Hals" };
  return { titel: "Kleiderschrank", farbe: "rosa", zu: fertig, da: (el) => tonZu(el.firstElementChild).ton("schranktuer", 0.55, 60),
    male: () => { const trae = an(wer), dran = leute.find((x) => x.id === wer); return `<div class="probe"><div class="werziehtan" role="group" aria-label="Wen anziehen">${leute.map((x) => `<button type="button" data-wer="${x.id}" data-fokus="${x.id}" aria-pressed="${x.id === wer}"><i>${x.kopf()}</i><span>${esc(x.name)}</span></button>`).join("")}</div>
      <div class="spiegel">${dran.bild()}</div></div>${schautNur() ? '<p class="mitte">Umziehen kann sie nur Sharon.</p>' : ""}
      ${Object.entries(ART).map(([art, t]) => `<h3>${t}</h3><div class="sachen">${SACHEN.filter((x) => x.art === art).map((x) => (x.ab <= g.h.level ? `<button type="button" data-ding="${x.id}" data-fokus="${x.id}" aria-pressed="${trae.includes(x.id)}">${zeichnung(x.id)}${neue.has(x.id) ? "<mark>Neu</mark>" : ""}<span>${esc(x.name)}</span></button>` : `<div class="zu">${zeichnung(x.id)}<span>Ab Level ${x.ab}</span></div>`)).join("")}</div>`).join("")}
      ${tiere.length < TIERE.length && ausgepackt("ei") ? '<p class="klein">Wer noch im Ei sitzt, kommt dazu, sobald er schlüpft.</p>' : ""}`; },
    klick: (b) => {
      const reihe = () => inhaltVon().querySelector(".werziehtan"); roll = reihe()?.scrollLeft || 0;
      if (b?.dataset.wer) wer = b.dataset.wer; else if (b?.dataset.ding && !schautNur()) { zieheAn(wer, b.dataset.ding); klinge(...(an(wer).includes(b.dataset.ding) ? [RASCHELT[b.dataset.ding] || "stoff", 0.55] : ["weg", 0.6]))?.catch?.(() => {}); } else return;
      neu(); const r = reihe(); if (r) { r.scrollLeft = roll; if (b.dataset.wer) r.querySelector("[aria-pressed=true]")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); }
      if (b.dataset.ding) inhaltVon().querySelector(".spiegel>*")?.animate?.([{ transform: "scale(.96)" }, { transform: "scale(1.03)" }, { transform: "none" }], { duration: 260 });
    } };
}

export function oeffneZuhause(id, { runden, post, fertig, jahr }) {
  if (schautNur() && ["pack", "geburt", "beutel", "gericht", "feier"].includes(id)) return sage("Psst!", "Das darf nur Sharon aufmachen.");
  if (id === "wer") return oeffne(werSeite(fertig));
  const alle = runden?.runden || [], ruhig = matchMedia("(prefers-reduced-motion: reduce)"), weiter = (naechste) => oeffneZuhause(naechste, { runden, post, fertig, jahr });
  if (id === "jahr") return jahr?.();
  if (id === "festfilm") return oeffne(filmSeite(festHeute(), fertig));
  if (id === "beutel") return oeffne(beutelSeite(alle, { ruhig, fertig, weiter }));
  const g = lage({ runden: ausgeleert(alle) });
  if (id === "regal") return oeffne(regalSeite(g.l, { fertig, weiter }));
  if (id === "tagebuch" || id === "buch") return oeffne(tagebuchSeite(g.l, { ruhig, fertig, ganz: id === "buch" }));
  if (id === "serie" || id === "comics") return oeffne(serienSeite(g.l, { ruhig, fertig, ganz: id === "comics" }));
  if (id === "gericht") return oeffne(gerichtSeite(g.l, { ruhig, fertig }));
  if (id.startsWith("kurier:")) return oeffne(kurierSeite(alle, { fertig: () => weiter("kurierarchiv"), tag: id.slice(7), alt: true }));
  if (id === "kurier") return oeffne(kurierSeite(alle, { fertig }));
  if (id === "kurierarchiv") return oeffne(kurierArchiv({ fertig: () => weiter("regal"), weiter }));
  if (id === "zeugnis") return oeffne(zeugnisSeite(g.l, { ruhig, fertig }));
  if (id === "feier") return oeffne(feierSeite({ ruhig, fertig, l: g.l }));
  if (id === "glueck") return oeffne(gluecksSeite(g.l, { fertig }));
  if (id === "album") { oeffne({ ...album(g), zu: fertig }); merke({ ...gesehen, sticker: g.sticker.filter((s) => s.da).map((s) => s.id) }); }
  if (id === "schrank") { oeffne(schrank(g, fertig)); merke({ ...gesehen, level: g.h.level }); }
  if (id === "nest") { oeffne({ ...nestbuch(g.l), zu: fertig }); merkeStufe(g.l); }
  if (id === "pack" || id === "karten") oeffne((id === "pack" ? packSeite : albumSeite)(g.l, { ruhig, fertig }));
  if (id.startsWith("karte:")) zeigeKarte(id.slice(6), g.l, { ruhig, fertig });
  if (id === "schloss") freischalten(document.querySelector('[data-seite="schloss"]')).then((auf) => auf && fertig());
  if (id === "geburt") oeffne(geburt(g.l, { ruhig, fertig, schliesse }));
  if (id === "post") { oeffne({ titel: `Post von ${post.von || "Dario"}`, farbe: "rosa", zu: fertig, da: (el) => tonZu(el.firstElementChild).folge([[0, "papier_reiss", 0.45], [450, "papier", 0.45], [1000, "herz", 0.6]]), male: () => `<div class="briefpapier">${post.text.split(/\n+/).map((t) => `<p>${esc(t)}</p>`).join("")}</div>` }); merke({ ...gesehen, post: post.text }); }
}
