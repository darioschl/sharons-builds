// Baut die drei Tafeln und die Sprechblase als HTML. Kein eigener Zustand.
import { davor, form, monate, rangweg, REITER, vergleich } from "./graphen.js";
import { SYMBOLE, FARBEN, BAEUME } from "./symbole.js";
import { bilder, portraet } from "./bilder.js";
import { verlauf } from "./runden.js";
import { fortschritt, echte } from "./ziele.js";

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const KURZ = { "Ionian Boots of Lucidity": "Ionische Stiefel" };
// Bedingte Trennstellen für lange deutsche Wörter in schmalen Fächern
const TRENNUNG = { "Zaubererschuhe": "Zauberer\u00adschuhe", "Raketengürtel": "Raketen\u00adgürtel", "Knochenpanzerung": "Knochen\u00adpanzerung", "Überlegenheit": "Überlegen\u00adheit", "Lebensskalierung": "Lebens\u00adskalierung", "Unerschrocken": "Uner\u00adschrocken", "Schattenflamme": "Schatten\u00adflamme", "Kekslieferung": "Keks\u00adlieferung" };
const trenne = (t) => esc(t).replace(/\p{L}+/gu, (w) => TRENNUNG[w] || w);
const HAKEN = '<svg class="strich" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.700 4.700L19.500 7"/></svg>';
const slug = (n) => n.toLowerCase().replace(/[^a-z]/g, "");
const komma = (x) => x.toFixed(1).replace(".", ",");

function bild(n) {
  const [a, b] = FARBEN[n] || [];
  const innen = bilder[n] ? `<img src="${esc(bilder[n])}" alt="" decoding="sync" data-bild="${esc(n)}">` : `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${SYMBOLE[n]}"/></svg>`;
  return `<span class="bild"${a ? ` style="--a:${a};--b:${b}"` : ""}>${innen}</span>`;
}

export function tafelBuild({ setup, liste, hat, laeuft, logik, namen }) {
  const name = (n) => KURZ[n] || namen[n] || n;
  const dran = laeuft ? logik.naechstes(setup, liste, hat) : null;
  const fach = (n, i) => {
    const stil = ` style="view-transition-name:i-${slug(n)}"`;
    if (n === dran) return `<button type="button" class="fach held" data-item="${esc(n)}" aria-label="Als Nächstes: ${esc(name(n))}. Antippen, wenn gekauft."${stil}><span>${bild(n)}<span><small>Als Nächstes</small>${trenne(name(n))}</span></span><em>${HAKEN}</em></button>`;
    const quest = logik.istQuest(setup, n), da = hat.includes(n);
    const marke = da ? `<i class="haken">${HAKEN}</i>` : `<i class="nr">${i + 1}</i>`;
    const inhalt = `<span>${bild(n)}<span>${trenne(name(n))}</span></span>${marke}`;
    // Das Support-Item ist kein Kauf und lässt sich deshalb nicht abhaken
    if (quest) return `<div class="fach"${stil}>${inhalt}</div>`;
    return `<button type="button" class="fach${da ? " da" : ""}" data-item="${esc(n)}" aria-pressed="${da}"${stil}>${inhalt}</button>`;
  };
  const faecher = liste.map(fach);
  if (dran) faecher.unshift(...faecher.splice(liste.indexOf(dran), 1));
  return `<div class="weg${dran ? " spiel" : ""}">${faecher.join("")}</div>`;
}

export function tafelRunen({ setup, namen }) {
  const name = (n) => trenne(namen[n] || n);
  const baum = (n) => BAEUME.find((b) => b.runen.includes(n));
  const [kern, ...r] = setup.runen;
  // Eine Nebenrune kann aus demselben Topf stammen, deshalb zählt jede Spalte für sich
  const spalte = (runen, mitKern) => {
    const b = baum(runen[0]);
    return `<h3>${esc(b.name)}</h3><ul style="--baum:${b.farbe}">${runen.map((n, i) => `<li${mitKern && !i ? ' class="kern"' : ""}>${bild(n)}<span>${name(n)}</span></li>`).join("")}</ul>`;
  };
  return `<div class="runen"><div>${spalte([kern, ...r.slice(0, 3)], true)}</div><div>${spalte(r.slice(3), false)}
    <p class="rest"><b>Splitter</b>${setup.splitter.split(", ").map(trenne).join("<br>")}</p><p class="rest"><b>Zauber</b>${esc(setup.zauber)}</p></div></div>`;
}

const STUFEN = ["Eisen", "Bronze", "Silber", "Gold", "Platin", "Smaragd", "Diamant", "Meister"];
export function naechsterRang(rang) {
  const [stufe, nr] = rang.split(" ");
  if (nr > 1) return `${stufe} ${nr - 1}`;
  const s = STUFEN[STUFEN.indexOf(stufe) + 1];
  return !s || !nr ? "" : s === "Meister" ? s : `${s} 4`;
}

// Siege und Schnitt je Champion aus allen Runden der Saison. Ohne Runden gelten die Zahlen aus spieler.json.
export function jeChampion(spieler, runden) {
  const l = echte(runden?.runden || []);
  if (l.length < 20) return Object.entries(spieler.champions);
  return Object.keys(spieler.champions).map((n) => {
    const x = l.filter((r) => r.champion === n), m = (f) => x.reduce((s, r) => s + r[f], 0) / x.length;
    return [n, { spiele: x.length, siege: x.filter((r) => r.sieg).length, schnitt: x.length ? [m("k"), m("d"), m("a")] : [0, 0, 0] }];
  }).filter(([, c]) => c.spiele).sort((x, y) => y[1].spiele - x[1].spiele);
}

export function tafelStats({ spieler, daten, live, woche, runden, nur, statsteil }) {
  const reiter = `<div class="reiter" role="group" aria-label="Bereich der Stats">${Object.entries(REITER).map(([id, n]) => `<button type="button" data-reiter="${id}" aria-pressed="${id === statsteil}">${n}</button>`).join("")}</div>`;
  if (statsteil === "vergleich") return `<div class="stats">${reiter}${vergleich(runden?.runden || [])}</div>`;
  if (statsteil === "runden") return `<div class="stats">${reiter}${verlauf(runden, nur) || '<p class="leer">Noch keine Runden da.</p>'}</div>`;
  const neu = live.rang || woche?.rang, alt = davor(woche?.rangverlauf), best = alt?.[1] || (neu ? "" : woche?.fahne) || "", jetzt = neu || (best ? { rang: "Neue Season", lp: null } : spieler), ziel = jetzt.lp === null ? "" : naechsterRang(jetzt.rang), siege = jetzt.lp === null ? 0 : woche?.rang?.siege || spieler.saison?.siege;
  const eigene = (runden?.runden?.length || 0) >= 20, besser = fortschritt(runden?.runden || []);
  const zeilen = jeChampion(spieler, runden).map(([n, c]) => {
    const p = Math.round((c.siege / c.spiele) * 100);
    return `<li><button type="button" data-champ="${esc(n)}" data-c="${esc(n)}" aria-pressed="${n === nur}">${portraet(n)}<b>${esc(n)}</b><strong>${p} %</strong><span class="leiste"><i style="width:${p}%"></i></span><span>${c.siege} von ${c.spiele} gewonnen</span><span title="Kills / Tode / Assists im Schnitt">${c.schnitt.map(komma).join(" / ")}</span></button></li>`;
  }).join("");
  const alle = echte(runden?.runden || []);
  return `<div class="stats">${reiter}<div class="ueberblick"><div class="rang"><b>${esc(jetzt.rang)}</b>${jetzt.lp === null ? "" : `<span>${jetzt.lp} LP</span>`}${ziel ? `<span class="leiste"><i style="width:${Math.min(100, jetzt.lp)}%"></i></span>` : ""}
      <p>${ziel ? `<span>Noch ${Math.max(0, 100 - jetzt.lp)} LP bis ${esc(ziel)}</span>` : ""}${best ? `<span>Letzte Season: ${esc(best)}</span>` : ""}${siege ? `<span>${siege} ${siege === 1 ? "Sieg" : "Siege"} in der Rangliste</span>` : ""}</p></div>
    ${besser ? `<div class="besser"><b>${esc(besser.titel)}!</b><p><s>${esc(besser.vorher)}</s> <strong>${esc(besser.jetzt)}</strong> ${esc(besser.was)}</p><small>Deine letzten 10 Runden gegen die 10 davor</small></div>` : ""}
    <div><ul class="champs">${zeilen}</ul>${runden?.runden?.length ? '<p class="tipp">Tipp auf einen Champion, um nur seine Runden zu sehen.</p>' : ""}</div></div>
    <div class="ueberblick">${rangweg(woche?.rangverlauf)}${form(alle)}${monate(alle)}</div>
    <p class="quelle">Build für Patch ${esc(daten.patch)}. Die drei Zahlen sind Kills, Tode und Assists.${eigene ? " Gezählt sind alle Runden seit Januar 2026." : ` Champions vom ${esc(spieler.stand)}.`} Quellen: ${[...(neu ? ["Riot Games"] : []), ...daten.quellen].map(esc).join(", ")}. ${live.gesperrt ? "Laufende Runden gibt Riot gerade nicht heraus. " : ""}Sharons Builds ist kein offizielles Produkt von Riot Games und gibt nicht deren Ansichten wieder. Riot Games und alle zugehörigen Marken gehören Riot Games, Inc.</p></div>`;
}

export function hinweisStats({ spieler, live, woche }) {
  const { siege, spiele } = spieler.zuletzt, l = live.letzte;
  if (l) return [{ wer: l.champion, titel: l.abgebrochen ? "Letzte Runde abgebrochen" : `Letzte Runde ${l.sieg ? "gewonnen!" : "verloren"}`, wert: `${l.k}/${l.d}/${l.a}` }];
  if (woche?.a) return [{ titel: `${woche.a}-mal hast du deinem Team geholfen!`, text: "" }];
  return [{ titel: `Zuletzt ${siege} von ${spiele} gewonnen${siege * 2 > spiele ? "!" : ""}`, text: "Weiter so!" }];
}

export const blase = (hinweise) => hinweise.map((h) => {
  const vorne = h.wer ? portraet(h.wer) : h.item ? bild(h.item) : "", titel = h.titel ? `<b>${esc(h.titel)}</b>` : "";
  if (h.wert) return `<p class="wert">${vorne}${titel}<span>${esc(h.wert)}</span></p>`;
  return vorne ? `<p class="mit">${vorne}<span>${titel}${esc(h.text || "")}</span></p>` : `<p>${titel}${esc(h.text || "")}</p>`;
}).join("");

export function erkannt({ foto, setup, hat, namen, logik }) {
  const imSpiel = foto.bild === "tab";
  const ich = setup.champion.toLowerCase();
  const team = (titel, l) => `<div><h3>${titel}</h3><ul>${l.map((s) => `<li>${s.champion ? portraet(s.champion) : '<i class="portraet leer" aria-hidden="true">?</i>'}${s.champion.toLowerCase() === ich && titel === "Dein Team" ? `<mark>${esc(s.champion)}</mark>` : `<b>${esc(s.champion || logik.name(s).replace(/^(der|ein) /, ""))}</b>`}${imSpiel ? `<span>${logik.kda(s)}</span>` : ""}</li>`).join("") || "<li>Nichts erkannt</li>"}</ul></div>`;
  const items = imSpiel ? `<p>${hat.length ? `Deine Items: ${hat.map((n) => esc(KURZ[n] || namen[n] || n)).join(", ")}.` : "Bei dir habe ich noch kein fertiges Item erkannt."} Fehlt eins, tipp es im Build an.</p>` : "";
  return `<div class="teams">${team("Dein Team", foto.team)}${team("Gegner", foto.gegner)}</div>${items}`;
}
