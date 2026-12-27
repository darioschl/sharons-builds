// Hält Sharons Runden frisch, solange die App offen ist. Es gibt zwei Wege:
// 1. runden.json von GitHub, die jede Stunde neu kommt. Geht immer.
// 2. Den eigenen Dienst. Der fragt Riot direkt, dann ist eine Runde etwa eine Minute nach dem Ende da.
//    Dafür müssen RIOT_KEY und RIOT_ID bei Cloudflare stehen, sonst bleibt es bei Weg 1.
import { AN, hatCode, rufe } from "./dienst.js";
import { fasseZusammen } from "./wochenzahlen.js";
import { probe } from "./vorschau.js";

const PAUSE = 180000, SCHONZEIT = 40000, MERK = "sharon-neu";
// Was vom Dienst kam und bei GitHub noch fehlt. Bleibt auf dem Handy, sonst wären die Punkte beim Neuladen kurz weg.
let extra = [];
try { const x = JSON.parse(localStorage.getItem(MERK)); if (Array.isArray(x)) extra = x.filter((r) => r?.nr && (r.weg || r.zeit)); } catch {}
const merke = () => { if (!probe) try { localStorage.setItem(MERK, JSON.stringify(extra)); } catch {} };

// Runden auf anderen Karten zählen nicht. Was nach weniger als fünf Minuten vorbei ist, war ein Remake.
export const putze = (l) => l.filter((r) => !r.weg).map((r) => (r.dauer < 300 && !r.abgebrochen ? { ...r, abgebrochen: true } : r));
// Beide Quellen zusammen, neueste zuerst. Kennt GitHub eine Runde schon, gilt die von dort, die weiß mehr.
export function mische(von, dazu) {
  const da = new Set(von.map((r) => r.nr).filter(Boolean));
  return [...dazu.filter((r) => !da.has(r.nr)), ...von].sort((a, b) => (b.zeit || 0) - (a.zeit || 0));
}
// roh: Inhalt von runden.json. Gibt zurück, was die App anzeigt.
export function fertig(roh, woche, dazu = extra, jetzt = Date.now()) {
  if (!roh) return { runden: null, woche };
  const neue = dazu.filter((r) => !roh.runden.some((x) => x.nr === r.nr)), runden = putze(mische(roh.runden, neue));
  return { runden: { ...roh, runden }, woche: neue.some((r) => !r.weg) ? { ...woche, ...fasseZusammen(runden, jetzt) } : woche };
}

export const gemerkt = () => extra;
// hole: lädt eine Datei der App. lies: gibt { roh, woche } von jetzt. setze: bekommt den neuen Stand und wie viele Runden dazugekommen sind.
export function starteFrisch({ hole, lies, setze }) {
  let zuletzt = 0, dran = null, dienstAus = false, uhr = null;
  async function vomDienst(roh) {
    if (!AN || dienstAus || !hatCode() || probe) return null;
    let rang = null;
    for (let i = 0; i < 5; i++) {
      const alle = mische(roh.runden, extra), a = await rufe("neu", { headers: { "content-type": "application/json" }, body: JSON.stringify({ da: alle.slice(0, 40).map((r) => r.nr).filter(Boolean), seit: alle.find((r) => r.zeit)?.zeit || 0 }) });
      extra = [...extra, ...a.runden.filter((r) => !extra.some((x) => x.nr === r.nr))];
      rang = a.rang || rang;
      if (!a.mehr || !a.runden.length) break;
    }
    return rang;
  }
  async function schau() {
    const alt = lies(), [roh, woche] = await Promise.all(["runden.json", "woche.json"].map((f) => hole(f).catch(() => null)));
    // Beide Dateien gehören zusammen. Kommt nur eine an, bleibt der alte Stand.
    const neu = roh?.runden && woche ? { roh, woche } : alt;
    if (!neu.roh) return 0;
    let rang = null;
    try { rang = await vomDienst(neu.roh); } catch (f) { if (f?.code === "nicht_da") dienstAus = true; }
    extra = extra.filter((r) => !neu.roh.runden.some((x) => x.nr === r.nr));
    merke();
    return setze(neu.roh, rang ? { ...neu.woche, rang } : neu.woche);
  }
  // Fragt nie zweimal gleichzeitig. sofort: ohne Schonzeit, zum Beispiel wenn sie selbst auf Aktualisieren tippt.
  function frage(sofort = false) {
    if (dran) return dran;
    if (!navigator.onLine || (!sofort && (document.hidden || Date.now() - zuletzt < SCHONZEIT))) return Promise.resolve(0);
    zuletzt = Date.now();
    dran = schau().catch(() => 0).finally(() => { dran = null; });
    return dran;
  }
  const takt = () => { clearInterval(uhr); uhr = document.hidden ? null : setInterval(frage, PAUSE); };
  // Kommt sie nach dem Spiel zurück in die App, schaut die App sofort nach
  document.addEventListener("visibilitychange", () => { takt(); if (!document.hidden) frage(); });
  takt();
  return frage;
}
