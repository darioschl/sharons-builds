// Macht aus einzelnen Runden die Zahlen für „Deine Woche“ (woche.json).
// runde: { zeit (ms), champion, sieg, abgebrochen, k, d, a, beteiligung (0 bis 1), cc (Sekunden), wards, gerettet, mehrfach }
const TAG = 864e5;
const summe = (l, f) => l.reduce((n, r) => n + (Number(f(r)) || 0), 0);
// Beginn des Tages in Deutschland
function tagesbeginn(ms) {
  const t = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(ms).map((x) => [x.type, Number(x.value)]));
  return Math.floor(ms / 1000) * 1000 - (t.hour * 3600 + t.minute * 60 + t.second) * 1000;
}
export const datum = (ms) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "numeric", month: "long" }).format(ms);

export function fasseZusammen(runden, jetzt = Date.now()) {
  // Heute und die sechs Tage davor. Mittags gerechnet, damit die Zeitumstellung nichts verschiebt.
  const von = tagesbeginn(tagesbeginn(jetzt) + TAG / 2 - 6 * TAG);
  const l = runden.filter((r) => !r.abgebrochen && r.zeit >= von && r.zeit <= jetzt);
  if (!l.length) return { von: datum(von), bis: datum(jetzt), spiele: 0 };
  // Fehlt ein Wert in der Quelle, bleibt er leer, und die App lässt die Seite dazu weg
  const falls = (f) => (l.every((r) => f(r) === undefined) ? null : Math.round(summe(l, f)));
  const wert = (r) => (r.sieg ? 3 : 0) + (r.k + r.a) / Math.max(1, r.d);
  const b = [...l].sort((x, y) => wert(y) - wert(x))[0];
  const mit = l.filter((r) => r.beteiligung !== undefined);
  return {
    von: datum(von), bis: datum(jetzt), spiele: l.length, siege: l.filter((r) => r.sieg).length,
    k: summe(l, (r) => r.k), a: summe(l, (r) => r.a), meisteKills: Math.max(...l.map((r) => r.k)), meisteAssists: Math.max(...l.map((r) => r.a)),
    beteiligung: mit.length ? Math.round((summe(mit, (r) => r.beteiligung) / mit.length) * 100) : null,
    cc: falls((r) => r.cc), wards: falls((r) => r.wards), gerettet: falls((r) => r.gerettet), mehrfach: falls((r) => r.mehrfach),
    beste: { champion: b.champion, sieg: b.sieg, k: b.k, d: b.d, a: b.a }
  };
}
