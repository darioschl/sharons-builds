// Twis Lernpfad: kleine Lektionen mit Bildern, je eine Frage am Ende. Gemerkt wird nur auf diesem Gerät.
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";
import { sticker, zeichen } from "./zeichen.js";
import { szene } from "./szenen.js";
import { filme } from "./wellenlabor.js";
import { oeffne, neu, inhaltVon } from "./blatt.js";
import { echte } from "./ziele.js";
import { sichere } from "./stand.js";

export const FUER_LEKTION = 5, FUER_STERN = 5; // Herzen
const misch = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Was sie schon kann ----------
let konto = { gelernt: [], sterne: {} };
try { const k = JSON.parse(localStorage.getItem("sharon-lernen")); if (Array.isArray(k?.gelernt) && k.sterne && typeof k.sterne === "object") konto = { gelernt: k.gelernt.filter((x) => typeof x === "string"), sterne: Object.fromEntries(Object.entries(k.sterne).filter(([, n]) => [1, 2, 3].includes(n))) }; } catch {}
const merke = () => sichere("sharon-lernen", konto);
export const gelernt = (id) => konto.gelernt.includes(id);
export const sterne = (id) => konto.sterne[id] || 0;
export const lernzahlen = () => ({ lektionen: konto.gelernt.length, sterne: Object.values(konto.sterne).reduce((a, b) => a + b, 0) });
export const lernHerzen = () => konto.gelernt.length * FUER_LEKTION + Object.values(konto.sterne).reduce((a, b) => a + b, 0) * FUER_STERN;
// Gibt zurück, wie viele Herzen dazugekommen sind
export function merkeSterne(id, n) {
  const alt = sterne(id);
  if (n <= alt) return 0;
  konto.sterne[id] = n; merke();
  return (n - alt) * FUER_STERN;
}
export const sternzeile = (n, von = 3) => `<span class="sterne" role="img" aria-label="${n} von ${von} Sternen">${Array.from({ length: von }, (_, i) => `<svg class="zeichen${i < n ? " an" : ""}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.700 7.200.9-5.300 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.300-5 7.200-.9z"/></svg>`).join("")}</span>`;
export const geschafft = (L) => L.lektionen.filter((l) => gelernt(l.id)).length;

// ---------- Welche Lektion passt gerade? ----------
// Schaut auf die letzten zehn Runden. Passt nichts, kommt einfach die nächste.
export function naechste(L, runden = []) {
  const l = echte(runden).slice(0, 10), m = (f) => { const w = l.map(f).filter((x) => typeof x === "number"); return w.length >= 5 ? w.reduce((a, b) => a + b, 0) / w.length : null; };
  const mid = l.filter((r) => r.rolle === "mid" && r.dauer > 600), cs = mid.length >= 3 ? mid.reduce((s, r) => s + (r.cs || 0) / (r.dauer / 60), 0) / mid.length : null;
  const vorschlag = [
    [m((r) => r.kontroll), (x) => x < 0.5, "kontroll", "In deinen letzten Runden stand fast nie ein Kontroll-Auge. Das ist schnell gelernt und hilft allen fünf."],
    [m((r) => r.d), (x) => x >= 8, "heim", "Du bist zuletzt oft gestorben. Wer rechtzeitig heimgeht, lebt viel länger."],
    [m((r) => r.d), (x) => x >= 7, "abstand", "Mit dem richtigen Abstand erwischen dich die anderen viel seltener."],
    [cs, (x) => x < 5.5, "last", "In der Mitte liegt noch viel Gold für dich herum."],
    [m((r) => r.beteiligung), (x) => x < 0.4, "zusammen", "Bist du öfter bei deinem Team, bist du auch bei mehr Kills dabei."],
    [m((r) => r.drachen), (x) => x < 1, "drache", "Zuletzt gingen viele Drachen an die anderen. Das ändern wir."]
  ].find(([x, passt, id]) => x !== null && passt(x) && !gelernt(id));
  if (vorschlag) return { lektion: L.lektionen.find((x) => x.id === vorschlag[2]), warum: vorschlag[3] };
  const offen = L.lektionen.find((x) => !gelernt(x.id));
  return offen ? { lektion: offen, warum: "" } : null;
}

// ---------- Der Pfad ----------
const titelbild = (k) => sticker({ zeichen: k.zeichen, farbe: k.farbe, da: true });
export function pfadSeite(p, start) {
  const { L } = p, dran = naechste(L, p.runden);
  const weg = (k) => {
    const l = L.lektionen.filter((x) => x.kapitel === k.id), da = l.filter((x) => gelernt(x.id)).length;
    return `<section class="kapitel" data-c="${k.farbe}" id="kapitel-${k.id}"><div class="k-kopf">${titelbild(k)}<div><h3>${esc(k.titel)}</h3><p>${esc(k.text)}</p><span class="leiste" role="img" aria-label="${da} von ${l.length} gelernt"><i style="width:${(da / l.length) * 100}%"></i></span></div></div>
      <ol>${l.map((x) => `<li><button type="button" data-lektion="${x.id}" class="${gelernt(x.id) ? "da" : dran?.lektion.id === x.id ? "dran" : ""}"><i>${gelernt(x.id) ? zeichen("herz") : ""}</i><b>${esc(x.titel)}</b>${x.ueben ? "<small>mit Übung</small>" : ""}</button></li>`).join("")}</ol></section>`;
  };
  return { titel: "Twis Lernpfad", farbe: "minze", zu: () => p.fertig?.(),
    da: () => { if (start) document.getElementById(`kapitel-${start}`)?.scrollIntoView({ block: "start" }); },
    male: () => `${dran ? `<div class="merke dran-karte">${figur("twi")}<div><p><b>${dran.warum ? "Das passt gerade zu dir" : "Als Nächstes"}</b>${dran.warum ? esc(dran.warum) : `„${esc(dran.lektion.titel)}“ dauert keine zwei Minuten.`}</p><button type="button" class="haupt" data-lektion="${dran.lektion.id}">${esc(dran.lektion.titel)}</button></div></div>` : `<div class="merke">${figur("twi")}<p><b>Du hast alles gelernt!</b>Ich bin so stolz auf dich. Du kannst jede Lektion nochmal anschauen.</p></div>`}
      ${L.kapitel.map(weg).join("")}`,
    klick: (b) => { if (b?.dataset.lektion) oeffneLektion(p, b.dataset.lektion); } };
}

// ---------- Eine Lektion ----------
export function oeffneLektion(p, id) {
  const { L } = p, l = L.lektionen.find((x) => x.id === id), k = L.kapitel.find((x) => x.id === l.kapitel), alle = L.lektionen;
  const [frage, [richtig, ...falsch], danach] = l.frage, wahl = misch([richtig, ...falsch]), n = l.karten.length;
  let i = 0, gewaehlt = null, fertig = false, plus = 0, halt = null;
  const zeig = (oben = true) => { halt?.(); neu(!oben); halt = filme(inhaltVon(), p.setup.champion); };
  const stand = () => `<div class="q-stand" role="img" aria-label="Karte ${Math.min(i + 1, n + 1)} von ${n + 1}">${Array.from({ length: n + 1 }, (_, j) => `<i class="${j < i || fertig ? "ok" : j === i ? "da" : ""}"></i>`).join("")}</div>`;
  const seite = { titel: l.titel, farbe: k.farbe, zu: () => { halt?.(); p.fertig?.(); }, da: () => { halt = filme(inhaltVon(), p.setup.champion); },
    male: () => {
      if (fertig) {
        const danachL = alle[alle.indexOf(l) + 1];
        return `<div class="q-ende">${figur(k.figur)}<b class="klein">Gelernt!</b><p>${esc(l.merk)}</p>${plus ? `<p class="plus">${zeichen("herz")} ${plus} Herzen für dich</p>` : ""}${l.ueben ? '<button type="button" class="haupt" data-l="ueben">Gleich ausprobieren</button>' : ""}${danachL ? `<button type="button" class="${l.ueben ? "leise" : "haupt"}" data-l="danach">Weiter mit „${esc(danachL.titel)}“</button>` : ""}<button type="button" class="leise" data-l="pfad">Zum Lernpfad</button></div>`;
      }
      if (i === n) return `${stand()}<h3 class="q-frage">${esc(frage)}</h3><div class="q-wahl">${wahl.map((w) => `<button type="button" data-w="${esc(w)}"${gewaehlt === null ? "" : ` disabled class="${w === richtig ? "ok" : w === gewaehlt ? "ne" : ""}"`}>${esc(w)}</button>`).join("")}</div>
        ${gewaehlt === null ? '<button type="button" class="leise" data-l="zurueck">Nochmal anschauen</button>' : `<div class="q-danach" role="status"><p><b>${gewaehlt === richtig ? "Richtig!" : `Es ist: ${esc(richtig)}.`}</b> ${esc(danach)}</p><button type="button" class="haupt" data-l="fertig">Fertig</button></div>`}`;
      const [t, text, b] = l.karten[i];
      return `${stand()}${szene(b, p.setup.champion)}<div class="erklaer">${figur(k.figur)}<div><h3>${esc(t)}</h3><p>${esc(text)}</p></div></div>
        <div class="blaettern"><button type="button" class="leise" data-l="zurueck"${i ? "" : " disabled"}>Zurück</button><button type="button" class="haupt" data-l="weiter" data-fokus="weiter">${i === n - 1 ? "Zur Frage" : "Weiter"}</button></div>`;
    },
    klick: (b) => {
      const w = b?.dataset.l;
      if (b?.dataset.w && gewaehlt === null) { gewaehlt = b.dataset.w; zeig(false); document.querySelector("[data-l=fertig]")?.focus({ preventScroll: true }); document.querySelector(".q-danach")?.scrollIntoView({ block: "nearest" }); }
      else if (w === "weiter") { i++; zeig(); }
      else if (w === "zurueck") { i = Math.max(0, i - 1); zeig(); }
      else if (w === "fertig") { fertig = true; if (!gelernt(id)) { konto.gelernt.push(id); merke(); plus = FUER_LEKTION; } zeig(); }
      else if (w === "ueben") { halt?.(); p.ueben(l.ueben); }
      else if (w === "danach") { halt?.(); oeffneLektion(p, alle[alle.indexOf(l) + 1].id); }
      else if (w === "pfad") { halt?.(); oeffne(pfadSeite(p, l.kapitel)); seite.zu = null; }
    } };
  oeffne(seite);
}

// Merksätze, die zu einer Frage an Twi passen
export function merksaetze(L, text) {
  const t = text.toLowerCase();
  return (L?.lektionen || []).filter((l) => l.worte.some((w) => t.includes(w))).slice(0, 4).map((l) => l.merk);
}
