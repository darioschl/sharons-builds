// Herzen, Level, Wochenziele und Sticker. Alles wird aus runden.json ausgerechnet, gespeichert wird nichts.
import { EIGENE } from "./champions.js";
const TAG = 864e5, ZONE = "Europe/Berlin";
const datum = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const uhr = new Intl.DateTimeFormat("de-DE", { timeZone: ZONE, hour: "numeric", hourCycle: "h23" });
const zaehler = (f) => { const z = new Map(); return (ms) => { if (!z.has(ms)) z.set(ms, f(ms)); return z.get(ms); }; };
export const tag = zaehler((ms) => datum.format(ms)); // 2026-12-22
export const stunde = zaehler((ms) => parseInt(uhr.format(ms), 10));
// Nummer der Woche ab einem festen Montag. Eine Woche geht von Montag bis Sonntag.
export const wochennummer = zaehler((ms) => Math.floor((Date.parse(tag(ms)) - Date.UTC(2026, 0, 5)) / (7 * TAG)));

export const START = "2026-12-01"; // ab hier zählen die Herzen
export const PRO_LEVEL = 150;
const FUER = { runde: 5, assist: 1, sieg: 10, ziel: 25 };

const summe = (l, f) => l.reduce((s, r) => s + (f(r) || 0), 0);
const anzahl = (l, f) => l.filter(f).length;
const hoechstes = (l, f) => l.reduce((m, r) => Math.max(m, f(r) || 0), 0);
// Abgebrochene Runden zählen nirgends mit
export const echte = (runden) => runden.filter((r) => !r.abgebrochen);

// ---------- Wochenziele ----------
// Drei Ziele pro Woche, aus jeder Reihe eins. Nichts davon hängt vom Gewinnen ab.
const ZIELE = [
  [
    { id: "runden", text: "Spiel 10 Runden", ziel: 10, wert: (l) => l.length },
    { id: "tage", text: "Spiel an 4 verschiedenen Tagen", ziel: 4, wert: (l) => new Set(l.map((r) => tag(r.zeit))).size },
    { id: "wechsel", text: "Spiel 2 verschiedene Champions", ziel: 2, wert: (l) => new Set(l.map((r) => r.champion)).size }
  ],
  [
    { id: "assists", text: "Hilf deinem Team 120-mal", ziel: 120, wert: (l) => summe(l, (r) => r.a) },
    { id: "zehn", text: "Schaff in 5 Runden mindestens 10 Assists", ziel: 5, wert: (l) => anzahl(l, (r) => r.a >= 10) },
    { id: "dabei", text: "Sei in 4 Runden bei 40 % der Kills dabei", ziel: 4, wert: (l) => anzahl(l, (r) => r.beteiligung >= 0.4) }
  ],
  [
    { id: "augen", text: "Stell 120 Augen auf", ziel: 120, braucht: "wards", wert: (l) => summe(l, (r) => r.wards) },
    { id: "leben", text: "Stirb in 4 Runden höchstens 6-mal", ziel: 4, wert: (l) => anzahl(l, (r) => r.d <= 6) },
    { id: "kontroll", text: "Stell 3 Kontroll-Augen auf", ziel: 3, braucht: "kontroll", wert: (l) => summe(l, (r) => r.kontroll) },
    { id: "drachen", text: "Hol mit deinem Team 6 Drachen", ziel: 6, braucht: "drachen", wert: (l) => summe(l, (r) => r.drachen) }
  ]
];
export function wochenziele(runden, nummer) {
  const alle = echte(runden), l = alle.filter((r) => wochennummer(r.zeit) === nummer);
  return ZIELE.map((reihe) => {
    const geht = reihe.filter((z) => !z.braucht || alle.some((r) => typeof r[z.braucht] === "number"));
    const z = geht[((nummer % geht.length) + geht.length) % geht.length], wert = z.wert(l);
    return { id: z.id, text: z.text, ziel: z.ziel, wert: Math.min(z.ziel, wert), fertig: wert >= z.ziel };
  });
}

// ---------- Herzen und Level ----------
export function herzen(runden, extra = 0, jetzt = Date.now()) {
  const l = echte(runden).filter((r) => tag(r.zeit) >= START);
  let n = summe(l, (r) => FUER.runde + r.a * FUER.assist + (r.sieg ? FUER.sieg : 0));
  for (let w = wochennummer(Date.parse(START)); w <= wochennummer(jetzt); w++) n += anzahl(wochenziele(runden, w), (z) => z.fertig) * FUER.ziel;
  n += extra;
  return { herzen: n, level: 1 + Math.floor(n / PRO_LEVEL), rest: PRO_LEVEL - (n % PRO_LEVEL), anteil: (n % PRO_LEVEL) / PRO_LEVEL };
}
// Was eine einzelne Runde gebracht hat
export const herzenFuer = (r) => (!echte([r]).length || tag(r.zeit) < START ? 0 : FUER.runde + r.a + (r.sieg ? FUER.sieg : 0));

// ---------- Stickeralbum ----------
const siegeAmStueck = (l) => { let n = 0, m = 0; for (const r of l) { n = r.sieg ? n + 1 : 0; m = Math.max(m, n); } return m; };
const jeTag = (l) => { const t = new Map(); for (const r of l) t.set(tag(r.zeit), [...(t.get(tag(r.zeit)) || []), r]); return [...t.values()]; };
const mit = (name) => (l) => anzahl(l, (r) => r.champion === name && r.sieg);
// id, Titel, was dafür nötig ist, Zielwert, Rechnung, Zeichen, Farbe
export const STICKER = [
  ["superhelferin", "Superhelferin", "25 Assists in einer Runde", 25, (l) => hoechstes(l, (r) => r.a), "herz", "rosa"],
  ["herzensgut", "Herzensgut", "35 Assists in einer Runde", 35, (l) => hoechstes(l, (r) => r.a), "herz", "beere"],
  ["dreitausend", "3000-mal geholfen", "3000 Assists insgesamt", 3000, (l) => summe(l, (r) => r.a), "@3000", "rosa"],
  ["schutzengel", "Schutzengel", "Rette 25-mal jemandem das Leben", 25, (l) => summe(l, (r) => r.gerettet), "fluegel", "eis"],
  ["katze", "Sieben Leben", "Eine Runde ohne einen Tod", 1, (l) => anzahl(l, (r) => !r.d && r.dauer > 900), "katze", "lila"],
  ["knapp", "Puh, knapp!", "Überleb mit weniger als 10 Leben", 1, (l) => summe(l, (r) => r.knapp), "pflaster", "pfirsich"],
  ["serie5", "Nicht zu stoppen", "5 Siege am Stück", 5, siegeAmStueck, "blitz", "butter"],
  ["serie8", "Siegeszug", "8 Siege am Stück", 8, siegeAmStueck, "blitz", "beere"],
  ["dreifach", "Drei auf einmal", "Ein Dreifachkill", 1, (l) => anzahl(l, (r) => r.mehr >= 3), "stern", "butter"],
  ["kaempferin", "Kleine Kämpferin", "10 Kills in einer Runde", 10, (l) => hoechstes(l, (r) => r.k), "krone", "butter"],
  ["tausend", "1000 Kills", "1000 Kills insgesamt", 1000, (l) => summe(l, (r) => r.k), "@1000", "lila"],
  ["augen", "Adlerauge", "30 Augen in einer Runde", 30, (l) => hoechstes(l, (r) => r.wards), "auge", "minze"],
  ["lichter", "Lichtermeer", "5000 Augen insgesamt", 5000, (l) => summe(l, (r) => r.wards), "auge", "eis"],
  ["rosa", "Rosa Brille", "10 Kontroll-Augen insgesamt", 10, (l) => summe(l, (r) => r.kontroll), "auge", "rosa"],
  ["flink", "Flinke Füße", "Weich in einer Runde 100 Fähigkeiten aus", 100, (l) => hoechstes(l, (r) => r.ausgewichen), "schuh", "minze"],
  ["drachen", "Drachenfreundin", "Hol 4 Drachen in einer Runde", 4, (l) => hoechstes(l, (r) => r.drachen), "drache", "pfirsich"],
  ["dabei", "Mittendrin", "Sei bei 7 von 10 Kills dabei", 70, (l) => Math.round(hoechstes(l, (r) => r.beteiligung) * 100), "blume", "lila", " %"],
  ["neeko", "Neekos Freundin", "100 Siege mit Neeko", 100, mit("Neeko"), "@Neeko", "minze"],
  ["vex", "Vex mag dich", "100 Siege mit Vex", 100, mit("Vex"), "@Vex", "lila"],
  ["amumu", "Amumu weint nicht mehr", "10 Siege mit Amumu", 10, mit("Amumu"), "@Amumu", "eis"],
  ["morgana", "Unter Morganas Flügeln", "10 Siege mit Morgana", 10, mit("Morgana"), "@Morgana", "lila"],
  ["trio", "Kleeblatt", "Drei deiner Champions an einem Tag", 3, (l) => hoechstes(jeTag(l), (t) => new Set(t.map((r) => r.champion).filter((c) => EIGENE.includes(c))).size), "blatt", "minze"],
  ["nacht", "Nachteule", "Spiel nach Mitternacht", 1, (l) => anzahl(l, (r) => stunde(r.zeit) < 4), "mond", "lila"],
  ["marathon", "Langer Atem", "Gewinn eine Runde über 45 Minuten", 1, (l) => anzahl(l, (r) => r.sieg && r.dauer >= 2700), "uhr", "eis"],
  ["stamm", "Stammgast", "500 Runden insgesamt", 500, (l) => l.length, "@500", "pfirsich"]
].map(([id, titel, was, ziel, wert, zeichen, farbe, einheit]) => ({ id, titel, was, ziel, wert, zeichen, farbe, einheit }));
// Wovon noch etwas fehlt: „Noch 37 Assists“
export const FEHLT = { dreitausend: "Assists", schutzengel: "Rettungen", tausend: "Kills", lichter: "Augen", rosa: "Kontroll-Augen", neeko: "Siege mit Neeko", vex: "Siege mit Vex", amumu: "Siege mit Amumu", morgana: "Siege mit Morgana", stamm: "Runden" };

export function sticker(runden) {
  const l = echte(runden);
  return STICKER.map(({ wert, ...s }) => { const w = wert(l); return { ...s, wert: Math.min(s.ziel, w), da: w >= s.ziel }; });
}

// ---------- Lob und ein Tipp zu einer Runde ----------
// Verglichen wird nur mit Sharons eigenem Schnitt, nie mit anderen.
export function schnitt(runden, r) {
  const l = echte(runden).filter((x) => x !== r), gleich = l.filter((x) => x.champion === r.champion && x.rolle === r.rolle);
  const basis = (gleich.length >= 8 ? gleich : l).slice(0, 60), m = (feld, je) => {
    const w = basis.filter((x) => typeof x[feld] === "number").map((x) => (je ? x[feld] / (x.dauer / 1800) : x[feld]));
    return w.length >= 5 ? w.reduce((a, b) => a + b, 0) / w.length : null;
  };
  return { a: m("a", 1), d: m("d", 1), k: m("k", 1), wards: m("wards", 1), kontroll: m("kontroll", 1), beteiligung: m("beteiligung"), cc: m("cc", 1), ausgewichen: m("ausgewichen", 1), getroffen: m("getroffen", 1), schaden: m("schaden") };
}
const mal = (n) => (n === 1 ? "einmal" : `${n}-mal`);
export function lob(r, m) {
  const zeit = r.dauer / 1800, ueber = (feld, je = 1) => (typeof r[feld] === "number" && m[feld] ? r[feld] / (je ? zeit : 1) / m[feld] : 0);
  const l = [];
  if (!r.d && r.dauer > 900) l.push([9, "Du bist kein einziges Mal gestorben!"]);
  if (r.mehr >= 3) l.push([8, `Du hast ${r.mehr} Gegner auf einmal erwischt!`]);
  if (r.gerettet) l.push([6, `Du hast ${mal(r.gerettet)} jemandem das Leben gerettet.`]);
  if (r.a >= 8 && ueber("a") > 1.1) l.push([3 * ueber("a"), `${r.a} Assists, das ist mehr als sonst bei dir.`]);
  if (r.beteiligung >= 0.55 && ueber("beteiligung", 0) > 1.05) l.push([3 * ueber("beteiligung", 0), `Du warst bei ${Math.round(r.beteiligung * 100)} Prozent aller Kills dabei.`]);
  if (r.d && m.d && r.d / zeit < m.d * 0.75) l.push([4, `Nur ${mal(r.d)} gestorben, das ist weniger als sonst.`]);
  if (r.wards >= 10 && ueber("wards") > 1.15) l.push([2.5 * ueber("wards"), `Du hast ${r.wards} Augen aufgestellt, richtig stark.`]);
  if (r.kontroll >= 3 && ueber("kontroll") > 1.2) l.push([2.4 * ueber("kontroll"), `${r.kontroll} Kontroll-Augen! Dein Team hat viel mehr gesehen.`]);
  if (r.ausgewichen >= 20 && ueber("ausgewichen") > 1.2) l.push([2.4 * ueber("ausgewichen"), `Du bist ${r.ausgewichen} Fähigkeiten ausgewichen.`]);
  if (r.cc >= 25 && ueber("cc") > 1.2) l.push([2.5 * ueber("cc"), `Du hast Gegner ${r.cc} Sekunden lang aufgehalten.`]);
  if (r.k >= 5 && ueber("k") > 1.3) l.push([2.4 * ueber("k"), `${r.k} Kills, so viele hast du selten.`]);
  if (r.drachen >= 3) l.push([3, `Du warst bei ${r.drachen} Drachen dabei.`]);
  l.sort((x, y) => y[0] - x[0]);
  return l.length ? l[0][1] : r.sieg ? "Gewonnen, und du hast deinen Teil dazu beigetragen." : r.a >= 5 ? `${r.a}-mal hast du deinem Team geholfen.` : "Du hast bis zum Ende durchgehalten.";
}
export function tipp(r, m) {
  const zeit = r.dauer / 1800, l = [], lang = r.dauer > 1200, los = parseInt(String(r.nr || "0").slice(0, 6), 16) % 3;
  const weit = (feld, anteil) => typeof r[feld] === "number" && m[feld] && r[feld] / zeit < m[feld] * anteil;
  if (r.d >= 7 && m.d && r.d / zeit > m.d * 1.15) l.push([1.4 * r.d / zeit / m.d, "Sind deine Fähigkeiten weg, geh einen Schritt zurück. Dann stirbst du seltener."]);
  if (typeof r.beteiligung === "number" && m.beteiligung && r.beteiligung < m.beteiligung * 0.75) l.push([Math.min(2, m.beteiligung / Math.max(0.1, r.beteiligung)), "Schau öfter auf die kleine Karte und lauf mit, wenn dein Team kämpft."]);
  if (lang && weit("getroffen", 0.75)) l.push([1.5, "Ziel ruhig ein bisschen länger. Gegner bleiben kurz stehen, wenn sie einen Minion hauen."]);
  if (lang && weit("ausgewichen", 0.6)) l.push([1.4, "Bleib immer in Bewegung, auch beim Warten. Dann treffen dich weniger Fähigkeiten."]);
  if (lang && r.rolle === "support" && weit("wards", 0.7)) l.push([1.6, "Stell ein paar Augen mehr auf, am besten ins Gras am Fluss."]);
  // Kontroll-Augen vergisst sie fast immer. Daran erinnert die App nur in jeder dritten Runde.
  if (lang && r.kontroll === 0 && !los) l.push([1.7, "Kauf beim nächsten Mal ein Kontroll-Auge für 75 Gold. Es findet versteckte Augen der Gegner."]);
  l.sort((x, y) => y[0] - x[0]);
  if (l.length) return l[0][1];
  if (r.d > 8) return "Bleib nah bei deinem Team, dann erwischen sie dich seltener.";
  if (lang && r.drachen === 0 && los === 1) return "Lauf beim nächsten Drachen mit. Auch danebenstehen hilft schon.";
  return "Nichts. Genau so weitermachen!";
}

// ---------- Wird sie besser? ----------
// Letzte zehn Runden gegen die zehn davor. Gezeigt wird nur, was besser geworden ist.
export function fortschritt(runden) {
  const l = echte(runden), neu = l.slice(0, 10), alt = l.slice(10, 20);
  if (alt.length < 10) return null;
  const m = (x, f) => { const w = x.map(f).filter((v) => typeof v === "number"); return w.length >= 8 ? w.reduce((a, b) => a + b, 0) / w.length : null; };
  const zahl = (x) => x.toFixed(1).replace(".", ","), prozent = (x) => `${Math.round(x * 100)} %`;
  const werte = [
    ["Du stirbst seltener", (r) => r.d, -1, zahl, "Tode pro Runde"],
    ["Du hilfst mehr", (r) => r.a, 1, zahl, "Assists pro Runde"],
    ["Du bist öfter dabei", (r) => r.beteiligung, 1, prozent, "der Kills mit dir"],
    ["Du stellst mehr Augen auf", (r) => r.wards, 1, zahl, "Augen pro Runde"],
    ["Du weichst besser aus", (r) => (typeof r.ausgewichen === "number" ? r.ausgewichen / (r.dauer / 1800) : undefined), 1, zahl, "Mal ausgewichen pro halbe Stunde"]
  ].map(([titel, f, richtung, form, was]) => { const a = m(alt, f), n = m(neu, f); return a && n ? { titel, vorher: form(a), jetzt: form(n), was, plus: (richtung * (n - a)) / a } : null; }).filter((x) => x && x.plus >= 0.08);
  return werte.sort((x, y) => y.plus - x.plus)[0] || null;
}
