// Eine Lane zum Ausprobieren: Zwei Seiten schicken Wellen, dazu Türme und beide Spielerinnen.
// Reine Rechnung ohne Oberfläche. x läuft von 0 (deine Basis) bis 100 (Basis der Gegner).
// Seite 0 bist du, Seite 1 ist der Gegner. Zeiten in Spielsekunden.
const ART = {
  n: { leben: 480, schaden: 15, weite: 2.2 },  // Nahkämpfer
  f: { leben: 296, schaden: 16, weite: 8 },    // Fernkämpfer
  k: { leben: 1000, schaden: 34, weite: 6 }    // Kanone
};
export const TURM = [12, 88], TURMWEITE = 10, ALLE = 30;
const TEMPO = 4.4, SCHLAG = 62;

export function neueWelle({ start = [], zeit = 0, saat = 7, kanone = 3 } = {}) {
  const w = { zeit, naechste: zeit + 2, nummer: 0, minions: [], nr: 0, kanone, saat, modus: ["last", "last"], pause: [0, 0], zauber: [0, 0], geholt: [0, 0], verpasst: [0, 0], turm: [0, 0], schuss: [0, 0], ereignisse: [] };
  for (const [seite, art, x, anteil = 1] of start) dazu(w, seite, art, x, anteil);
  return w;
}
function zufall(w) { w.saat = (w.saat * 16807) % 2147483647; return w.saat / 2147483647; }
function dazu(w, seite, art, x, anteil = 1) {
  const l = ART[art].leben;
  w.minions.push({ nr: ++w.nr, seite, art, x, y: 0, leben: l * anteil, voll: l });
}
function spawn(w) {
  const mitKanone = w.kanone && w.nummer % w.kanone === w.kanone - 1;
  for (const s of [0, 1]) {
    const rand = s ? 100 : 0, vor = s ? 1 : -1;
    for (let i = 0; i < 3; i++) dazu(w, s, "n", rand + vor * i * 1.6);
    if (mitKanone) dazu(w, s, "k", rand + vor * 5.4);
    for (let i = 0; i < 3; i++) dazu(w, s, "f", rand + vor * (7 + i * 1.6));
  }
  w.nummer++;
}
const vorn = (l, s) => l.reduce((m, x) => (s ? Math.min(m, x.x) : Math.max(m, x.x)), s ? 100 : 0);

// Wo die beiden Seiten gerade aufeinandertreffen, sonst null
export function treffpunkt(w) {
  const a = w.minions.filter((m) => m.seite === 0), b = w.minions.filter((m) => m.seite === 1);
  if (!a.length || !b.length) return null;
  const x = vorn(a, 0), y = vorn(b, 1);
  return y - x > 12 ? null : (x + y) / 2;
}
// Minions, die schon mitkämpfen (nicht die, die erst noch angelaufen kommen)
export function vorne(w, seite) {
  const t = treffpunkt(w), l = w.minions.filter((m) => m.seite === seite);
  if (t === null) return l;
  return l.filter((m) => Math.abs(m.x - t) < 14);
}
// Wie viele Minions mehr hat der Gegner?
export const mehr = (w) => vorne(w, 1).length - vorne(w, 0).length;

function treffe(w, ziel, schaden, seite, wer) {
  if (ziel.leben <= 0) return;
  ziel.leben -= schaden;
  if (ziel.leben > 0) return;
  if (wer === "spieler") { w.geholt[seite]++; w.ereignisse.push({ art: "gold", seite, x: ziel.x, y: ziel.y }); }
  else w.verpasst[seite === undefined ? 1 - ziel.seite : seite]++;
}

export function schritt(w, dt = 0.1) {
  w.zeit += dt;
  w.ereignisse = [];
  if (w.zeit >= w.naechste) { spawn(w); w.naechste += ALLE; }
  // Minions laufen und hauen das Nächste, was in Reichweite ist
  for (const m of w.minions) {
    const vor = m.seite ? -1 : 1, a = ART[m.art];
    let ziel = null, d = 1e9;
    for (const g of w.minions) if (g.seite !== m.seite && g.leben > 0) { const e = Math.abs(g.x - m.x) + (g.leben / g.voll) * 0.3; if (e < d) { d = e; ziel = g; } }
    const turm = Math.abs(TURM[1 - m.seite] - m.x);
    if (ziel && d <= a.weite) treffe(w, ziel, a.schaden * dt * (0.9 + 0.2 * zufall(w)), m.seite, "minion");
    else if (turm <= a.weite) w.turm[1 - m.seite] += a.schaden * dt;
    else m.x += vor * TEMPO * dt;
  }
  // Türme schießen auf den vordersten Minion in Reichweite
  for (const s of [0, 1]) {
    w.schuss[s] -= dt;
    if (w.schuss[s] > 0) continue;
    const l = w.minions.filter((m) => m.seite !== s && m.leben > 0 && Math.abs(m.x - TURM[s]) <= TURMWEITE);
    if (!l.length) continue;
    const ziel = l.reduce((a, b) => ((b.art === "k") - (a.art === "k") || (s ? a.x < b.x : a.x > b.x) ? b : a));
    treffe(w, ziel, ziel.voll * (ziel.art === "n" ? 0.45 : ziel.art === "f" ? 0.7 : 0.16), s, "turm");
    w.ereignisse.push({ art: "turm", seite: s, x: ziel.x, y: ziel.y });
    w.schuss[s] = 1.2;
  }
  // Die Spielerinnen: last = nur der letzte Schlag, fern = Fernkämpfer weg, alles = alles wegzaubern, nichts
  for (const s of [0, 1]) {
    const modus = w.modus[s], da = vorne(w, 1 - s).filter((m) => m.leben > 0);
    w.pause[s] -= dt; w.zauber[s] -= dt;
    if (modus === "nichts" || !da.length || treffpunkt(w) === null) continue;
    if (modus === "alles" && w.zauber[s] <= 0) { for (const m of da) treffe(w, m, 150, s, "spieler"); w.zauber[s] = 5; w.ereignisse.push({ art: "zauber", seite: s, x: vorn(da, 1 - s) }); }
    if (modus === "fern" && w.zauber[s] <= 0) { const l = da.filter((m) => m.art === "f"); if (l.length) { for (const m of l) treffe(w, m, 110, s, "spieler"); w.zauber[s] = 5; w.ereignisse.push({ art: "zauber", seite: s, x: l[0].x }); } }
    if (w.pause[s] > 0) continue;
    const reif = da.filter((m) => m.leben <= SCHLAG).sort((a, b) => a.leben - b.leben)[0];
    const ziel = reif || (modus === "alles" ? da.sort((a, b) => a.leben - b.leben)[0] : modus === "fern" ? da.filter((m) => m.art === "f").sort((a, b) => a.leben - b.leben)[0] : null);
    if (ziel) { treffe(w, ziel, SCHLAG, s, "spieler"); w.pause[s] = 1.3; }
  }
  w.minions = w.minions.filter((m) => m.leben > 0 && m.x > -20 && m.x < 120);
  return w;
}
export const amTurm = (w, seite) => w.minions.filter((m) => m.seite !== seite && Math.abs(m.x - TURM[seite]) <= TURMWEITE);
