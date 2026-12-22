// Einkaufshilfe: Was gibt es für das Gold, das Sharon gerade hat? Preise und Bauteile stehen in laden.json.
import { esc } from "./ansicht.js";

export const WARD = "2055", TRANK = "2003";
const START = { support: ["3865", TRANK, TRANK], mid: ["1056", TRANK, TRANK] };

// Was ein Item noch kostet, wenn sie manche Teile schon hat. Verbrauchte Teile fliegen aus der Liste.
function kosten(T, id, hab) {
  const i = hab.indexOf(id);
  if (i >= 0) { hab.splice(i, 1); return 0; }
  const [, preis, teile] = T[id];
  return preis - teile.reduce((s, t) => s + T[t][1], 0) + teile.reduce((s, t) => s + kosten(T, t, hab), 0);
}
// Erst das ganze Item, sonst das teuerste Teil, das geht, dann das nächste
export function kaufe(laden, ziel, gold, hab = []) {
  const T = laden.teile, id = laden.builds[ziel];
  if (!id) return null;
  const rest = kosten(T, id, [...hab]), kauf = [];
  let geld = gold, da = [...hab];
  const nimm = (x) => {
    const probe = [...da], c = kosten(T, x, probe);
    if (!c) { da = probe; return true; }
    if (c <= geld) { geld -= c; da = probe; kauf.push(x); return true; }
    for (const t of [...T[x][2]].sort((a, b) => T[b][1] - T[a][1])) nimm(t);
    return false;
  };
  const fertig = nimm(id);
  // Reicht es für nichts, sag, worauf sie spart
  const offen = []; const sammle = (x, l) => { if (l.includes(x)) return l.splice(l.indexOf(x), 1); offen.push(x); T[x][2].forEach((t) => sammle(t, l)); };
  T[id][2].forEach(((l) => (t) => sammle(t, l))([...hab]));
  const spar = !kauf.length && offen.length ? offen.sort((a, b) => T[a][1] - T[b][1])[0] : null;
  return { id, rest, fertig, kauf, uebrig: geld, spar };
}
// Teile nach dem Einkauf: gekaufte dazu, verbaute weg
export function nachKauf(laden, e, hab) {
  if (e.fertig) return [];
  const l = [...hab];
  for (const x of e.kauf) { for (const t of laden.teile[x][2]) kosten(laden.teile, t, l); l.push(x); }
  return l;
}

const bild = (nr) => `<img src="bilder/teile/${Number(nr)}.webp" alt="" width="44" height="44">`;
const regler = (gold) => `<div class="gold"><label for="gold">Dein Gold</label><output for="gold" id="goldzahl">${gold}</output><input type="range" id="gold" min="0" max="4000" step="50" value="${gold}" style="--p:${gold / 40}%"></div>`;

function ergebnis({ laden, setup, ziel, zielName, gold, hab, anfang }) {
  if (!ziel) return '<section class="ergebnis"><h3>Dein Build ist fertig</h3><p>Kauf einfach Kontroll-Augen und Tränke.</p></section>';
  const T = laden.teile, e = kaufe(laden, ziel, gold, hab);
  const zeile = (nr, n = 1) => `<li>${bild(nr)}<b>${n > 1 ? `${n} × ` : ""}${esc(T[nr][0])}</b><span>${T[nr][1] * n} Gold</span></li>`;
  let titel, liste, text = "", knopf = "";
  if (anfang && gold <= 500 && !hab.length) {
    const [erstes] = START[setup.rolle];
    titel = "Gleich am Anfang"; liste = zeile(erstes) + zeile(TRANK, 2); text = "Damit startest du in die Runde.";
  } else {
    const auge = setup.rolle === "support" && e.uebrig >= T[WARD][1], n = new Map();
    for (const x of e.kauf) n.set(x, (n.get(x) || 0) + 1);
    liste = [...n].map(([x, k]) => zeile(x, k)).join("") + (auge ? zeile(WARD) : "");
    titel = e.fertig ? `Das reicht für ${zielName}!` : e.kauf.length ? `Für ${zielName}` : auge ? "Ein Auge geht schon" : "Spar noch ein bisschen";
    if (!e.kauf.length && e.spar) text = `Als Nächstes kommt ${T[e.spar][0]} für ${T[e.spar][1]} Gold.`;
    else if (!e.fertig) text = `Danach fehlen noch ${e.rest - (gold - e.uebrig)} Gold.`;
    if (e.kauf.length) knopf = '<button type="button" class="haupt" data-gekauft>Hab ich gekauft</button>';
  }
  const haben = hab.length ? `<h3>Diese Teile hast du schon</h3><p class="hab">${hab.map((x, i) => `<button type="button" data-teil="${i}" aria-label="${esc(T[x][0])} wieder entfernen">${bild(x)}${esc(T[x][0])}</button>`).join("")}</p>` : "";
  return `<section class="ergebnis" aria-live="polite"><h3>${esc(titel)}</h3>${liste ? `<ul class="liste">${liste}</ul>` : ""}${text ? `<p>${esc(text)}</p>` : ""}</section>${knopf}${haben}`;
}

// lies() gibt { laden, setup, ziel, zielName, gold, hab }, aendere({ gold, hab, fertig }) speichert.
export function einkaufSeite({ lies, aendere, figur }) {
  const male = () => { document.getElementById("ergebnis").innerHTML = ergebnis(lies()); };
  return { titel: "Einkaufen mit Berni", farbe: "butter", male: () => `<div class="merke">${figur}<p><b>Wie viel Gold hast du?</b>Schieb den Regler, dann such ich dir was aus.</p></div>${regler(lies().gold)}<div id="ergebnis">${ergebnis(lies())}</div>`,
    eingabe: (e) => { if (e.target.id !== "gold") return; aendere({ gold: Number(e.target.value) }); e.target.style.setProperty("--p", `${e.target.value / 40}%`); document.getElementById("goldzahl").textContent = e.target.value; male(); },
    klick: (b) => {
      const p = lies();
      if (b?.dataset.teil) aendere({ hab: p.hab.filter((_, i) => i !== Number(b.dataset.teil)) });
      else if (b && "gekauft" in b.dataset) {
        const e = kaufe(p.laden, p.ziel, p.gold, p.hab), auge = p.setup.rolle === "support" && e.uebrig >= p.laden.teile[WARD][1];
        aendere({ gold: Math.floor((e.uebrig - (auge ? p.laden.teile[WARD][1] : 0)) / 50) * 50, hab: nachKauf(p.laden, e, p.hab), fertig: e.fertig ? p.ziel : null });
        const r = document.getElementById("gold"), g = lies().gold; r.value = g; r.style.setProperty("--p", `${g / 40}%`); document.getElementById("goldzahl").textContent = g;
      } else return;
      male();
    } };
}
