// Match History und die Zahlen daraus. Ist ein Champion gewählt, zählt nur er.
import { esc } from "./ansicht.js";
import { portraet } from "./bilder.js";
import { EIGENE } from "./champions.js";
import { herzenFuer, lob, schnitt, tipp } from "./ziele.js";
import { zeichen } from "./zeichen.js";
import { figur } from "./figuren.js";
import { oeffne } from "./blatt.js";
import { eintrittskarte, fuelle, stueckSeite } from "./theater.js";

const ZONE = { timeZone: "Europe/Berlin" };
const tag = (ms) => new Intl.DateTimeFormat("de-DE", { ...ZONE, weekday: "long", day: "numeric", month: "long" }).format(ms);
export const stand = (iso) => `${new Intl.DateTimeFormat("de-DE", { ...ZONE, day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso))} Uhr`;
const komma = (x) => x.toFixed(1).replace(".", ",").replace(",0", "");
const MEHR = { 2: "Doppelkill", 3: "Dreifachkill", 4: "Vierfachkill", 5: "Pentakill" };

export function zahlen(l) {
  const g = l.filter((r) => !r.abgebrochen), n = g.length;
  if (!n) return [];
  const summe = (f) => g.reduce((s, r) => s + f(r), 0), mit = g.filter((r) => typeof r.beteiligung === "number");
  let serie = 0, beste = 0;
  for (const r of g) { serie = r.sieg ? serie + 1 : 0; beste = Math.max(beste, serie); }
  const std = summe((r) => r.dauer) / 3600;
  return [
    [komma(summe((r) => r.a) / n), "Assists pro Runde"],
    mit.length && [`${Math.round((mit.reduce((s, r) => s + r.beteiligung, 0) / mit.length) * 100)} %`, "der Kills mit dir"],
    [String(beste), beste === 1 ? "Sieg am Stück" : "Siege am Stück"],
    [String(Math.max(...g.map((r) => r.a))), "Assists in einer Runde"],
    [String(Math.max(...g.map((r) => r.k))), "Kills in einer Runde"],
    std >= 1 ? [std < 20 ? komma(std) : String(Math.round(std)), "Stunden gespielt"] : [String(Math.round(std * 60)), "Minuten gespielt"]
  ].filter(Boolean);
}

const items = (r) => (r.items || []).filter((i) => i > 0).map((i) => `<img src="bilder/items/${Number(i)}.png" alt="" width="26" height="26" loading="lazy" data-klein>`).join("");
const wort = (r) => (r.abgebrochen ? "Abgebrochen" : r.sieg ? "Sieg" : "Niederlage");
const auszeichnung = (r) => (r.abgebrochen ? "" : r.mehr >= 3 ? MEHR[r.mehr] : !r.d ? "Kein Tod" : r.mehr === 2 ? MEHR[2] : "");
function karte(r) {
  const art = r.abgebrochen ? "ab" : r.sieg ? "sieg" : "nieder", stolz = auszeichnung(r), bilder = items(r);
  return `<li><button type="button" class="runde ${art}" data-runde="${Number(r.zeit)}">${portraet(r.champion)}
    <span class="r-was"><span><b>${wort(r)}</b>${stolz ? `<em>${stolz}</em>` : ""}</span><span>${esc(r.modus)}, ${Math.max(1, Math.round(r.dauer / 60))} Min.</span></span>
    <span class="r-kda"><b>${r.k}/${r.d}/${r.a}</b>${typeof r.beteiligung === "number" && !r.abgebrochen ? `<span>${Math.round(r.beteiligung * 100)} % Beteiligung</span>` : ""}</span>
    ${bilder ? `<span class="r-items">${bilder}</span>` : ""}</button></li>`;
}

// Eine Runde im Einzelnen: Lob, ein Tipp, beide Teams und ein paar Zahlen
export function rundenSeite(r, alle) {
  const m = schnitt(alle, r), n = herzenFuer(r), ort = { top: "Oben", jungle: "Jungle", mid: "Mitte", adc: "ADC", support: "Support" };
  const team = (titel, l, eigene) => (l?.length ? `<div><h3>${titel}</h3><ul>${l.map((c) => `<li>${portraet(c)}${eigene && c === r.champion ? `<mark>${esc(c)}</mark>` : `<b>${esc(c)}</b>`}</li>`).join("")}</ul></div>` : "");
  const werte = [[r.wards, "Augen gestellt"], [r.kontroll, r.kontroll === 1 ? "Kontroll-Auge" : "Kontroll-Augen"], [r.ausgewichen, "Mal ausgewichen"], [r.cc, "Sek. Gegner gestoppt"], [r.drachen, r.drachen === 1 ? "Drache" : "Drachen"], [r.cs, "Minions und Monster"]].filter(([x]) => typeof x === "number");
  const seite = { titel: r.sieg && !r.abgebrochen ? `Sieg mit ${r.champion}!` : `Runde mit ${r.champion}`, farbe: EIGENE.includes(r.champion) ? r.champion : "eis", male: () => `<div class="einzeln"><b>${r.k}/${r.d}/${r.a}</b>${n ? `<span class="plus" aria-label="${n} Herzen">${zeichen("herz")} ${n}</span>` : ""}<p>${r.sieg ? "" : `${wort(r)}, `}${esc(r.modus)}${ort[r.rolle] ? `, ${ort[r.rolle]}` : ""}, ${Math.max(1, Math.round(r.dauer / 60))} Min.<br>${esc(tag(r.zeit))}</p></div>
    ${eintrittskarte(r, alle)}
    ${r.abgebrochen ? "<p>Die Runde wurde gleich am Anfang abgebrochen. Sie zählt nirgends mit.</p>" : `<div class="merke gutgemacht">${figur("polina")}<p><b>Das war stark</b>${esc(lob(r, m))}</p></div><div class="merke">${figur("twi")}<p><b>Für nächstes Mal</b>${esc(tipp(r, m))}</p></div>`}
    ${items(r) ? `<p class="r-items gross">${items(r)}</p>` : ""}
    ${r.stand ? `<p class="stand"><b>${r.stand[0]}</b> Kills für euch, <b>${r.stand[1]}</b> für die anderen</p>` : ""}
    <div class="teams">${team("Dein Team", r.team, true)}${team("Gegner", r.gegner)}</div>
    ${werte.length && !r.abgebrochen ? `<dl class="kacheln klein">${werte.map(([x, t]) => `<div><dt>${esc(t)}</dt><dd>${x}</dd></div>`).join("")}</dl>` : ""}`,
    da: (el) => fuelle(el, alle),
    klick: (k) => { if (k?.dataset.stueck) oeffne(stueckSeite(r, alle, { zurueck: () => oeffne(seite) })); } };
  return seite;
}

export function verlauf(daten, nur, jetzt = Date.now()) {
  if (!daten?.runden?.length) return "";
  const passend = daten.runden.filter((r) => !nur || r.champion === nur), l = passend.slice(0, 40), z = zahlen(passend);
  const heute = tag(jetzt), gestern = tag(jetzt - 864e5), tage = new Map();
  for (const r of l) { const t = tag(r.zeit); tage.set(t, [...(tage.get(t) || []), r]); }
  const name = (t) => (t === heute ? "Heute" : t === gestern ? "Gestern" : t);
  return `<div class="verlauf ganz"><div class="v-kopf"><h3>${nur ? `Runden mit ${esc(nur)}` : "Deine Saison"}</h3>${nur ? '<button type="button" data-champ="">Alle zeigen</button>' : ""}</div>
    ${l.length ? `<dl class="kacheln">${z.map(([w, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(w)}</dd></div>`).join("")}</dl>
    ${[...tage].map(([t, rs]) => `<section><h4>${esc(name(t))}</h4><ul class="runden-liste">${rs.map(karte).join("")}</ul></section>`).join("")}` : `<p class="leer">In dieser Saison war ${esc(nur)} nicht dabei.</p>`}</div>`;
}
