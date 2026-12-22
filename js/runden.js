// Match History und die Zahlen daraus. Ist ein Champion gewählt, zählt nur er.
import { esc } from "./ansicht.js";
import { portraet } from "./bilder.js";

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
    std >= 1 ? [komma(std), "Stunden gespielt"] : [String(Math.round(std * 60)), "Minuten gespielt"]
  ].filter(Boolean);
}

function karte(r) {
  const art = r.abgebrochen ? "ab" : r.sieg ? "sieg" : "nieder", wort = r.abgebrochen ? "Abgebrochen" : r.sieg ? "Sieg" : "Niederlage";
  const lob = r.abgebrochen ? "" : r.mehr >= 3 ? MEHR[r.mehr] : !r.d ? "Kein Tod" : r.mehr === 2 ? MEHR[2] : "";
  const items = (r.items || []).filter((i) => i > 0).map((i) => `<img src="bilder/items/${Number(i)}.png" alt="" width="26" height="26" loading="lazy" data-klein>`).join("");
  return `<li class="runde ${art}">${portraet(r.champion)}
    <span class="r-was"><span><b>${wort}</b>${lob ? `<em>${lob}</em>` : ""}</span><span>${esc(r.modus)}, ${Math.max(1, Math.round(r.dauer / 60))} Min.</span></span>
    <span class="r-kda"><b>${r.k}/${r.d}/${r.a}</b>${typeof r.beteiligung === "number" && !r.abgebrochen ? `<span>${Math.round(r.beteiligung * 100)} % Beteiligung</span>` : ""}</span>
    ${items ? `<span class="r-items">${items}</span>` : ""}</li>`;
}

export function verlauf(daten, nur, jetzt = Date.now()) {
  if (!daten?.runden?.length) return "";
  const l = daten.runden.filter((r) => !nur || r.champion === nur), z = zahlen(l);
  const heute = tag(jetzt), gestern = tag(jetzt - 864e5), tage = new Map();
  for (const r of l) { const t = tag(r.zeit); tage.set(t, [...(tage.get(t) || []), r]); }
  const name = (t) => (t === heute ? "Heute" : t === gestern ? "Gestern" : t);
  return `<div class="verlauf"><div class="v-kopf"><h3>${nur ? `Runden mit ${esc(nur)}` : "Deine letzten Runden"}</h3>${nur ? '<button type="button" data-champ="">Alle zeigen</button>' : ""}</div>
    ${l.length ? `<dl class="kacheln">${z.map(([w, t]) => `<div><dt>${esc(t)}</dt><dd>${esc(w)}</dd></div>`).join("")}</dl>
    ${[...tage].map(([t, rs]) => `<section><h4>${esc(name(t))}</h4><ul class="runden-liste">${rs.map(karte).join("")}</ul></section>`).join("")}` : `<p class="leer">In deinen letzten ${daten.runden.length} Runden war ${esc(nur)} nicht dabei.</p>`}</div>`;
}
