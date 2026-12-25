// Das Spielfeld für die Missionen: Champions, Minions, Schüsse und Fähigkeiten in Echtzeit.
// Hier wird nur gerechnet. Gezeichnet wird in mission.js.
// Maßstab: 1 Punkt sind 5 Einheiten im Spiel. Reichweiten und Tempo passen dadurch zueinander wie in der echten Runde.
export const BREIT = 320, SICHT = 400;

const WERTE = {
  adc: { max: 100, reich: 106, hieb: 8, takt: 0.8, tempo: 66, r: 13, fern: true, ki: "fern" },
  magier: { max: 95, reich: 102, hieb: 5, takt: 1, tempo: 66, r: 13, fern: true, ki: "fern" },
  tank: { max: 200, reich: 32, hieb: 5, takt: 1, tempo: 67, r: 14, ki: "vorn" },
  kaempfer: { max: 150, reich: 32, hieb: 9, takt: 0.8, tempo: 70, r: 14, ki: "vorn" },
  killer: { max: 105, reich: 32, hieb: 13, takt: 0.65, tempo: 75, r: 13, ki: "jaeger" },
  n: { max: 34, reich: 26, hieb: 2, takt: 1, tempo: 44, r: 8, ki: "minion" }, f: { max: 22, reich: 92, hieb: 2.6, takt: 1.3, tempo: 44, r: 8, fern: true, ki: "minion" }, k: { max: 70, reich: 60, hieb: 4, takt: 1.5, tempo: 44, r: 10, fern: true, ki: "minion" },
  turm: { max: 1e6, reich: 150, hieb: 26, takt: 0.9, tempo: 0, r: 20, fern: true, ki: "turm" }, drache: { max: 1e6, reich: 0, hieb: 0, takt: 9, tempo: 0, r: 24, ki: "steht" }
};
// Was Gegner und Mitspieler können. vor: wie lange man es kommen sieht (mal Stufe)
const ZAUBER = {
  haken: { cd: 6, reich: 208, r: 14, tempo: 350, vor: 0.62, durch: 1 }, fessel: { cd: 9, reich: 215, r: 12, tempo: 235, vor: 1, durch: 2, fest: 1.5, schaden: 14 },
  schuss: { cd: 5, reich: 205, r: 11, tempo: 290, vor: 0.8, durch: 1, schaden: 13 }, flaeche: { cd: 7, reich: 190, r: 44, vor: 2.1, schaden: 20, langsam: 1.5 },
  sprung: { cd: 10, reich: 145, vor: 0.7, schaden: 16 }, rammt: { cd: 11, reich: 140, vor: 0.9, schaden: 9, stumm: 0.9 }
};
export const WER = {
  Blitzcrank: ["tank", "haken"], Thresh: ["tank", "haken"], Nautilus: ["tank", "haken"], Pyke: ["killer", "haken"], Leona: ["tank", "rammt"], Alistar: ["tank", "rammt"], Rell: ["tank", "rammt"], Malphite: ["tank", "rammt"], Rakan: ["magier", "rammt"], Braum: ["tank", "schuss"], Lulu: ["magier", "schuss"], Nami: ["magier", "flaeche"],
  Lux: ["magier", "fessel"], Ahri: ["magier", "schuss"], Syndra: ["magier", "flaeche"], Brand: ["magier", "flaeche"], Xerath: ["magier", "flaeche"], Veigar: ["magier", "flaeche"], Zyra: ["magier", "fessel"], Orianna: ["magier", "flaeche"], Ziggs: ["magier", "flaeche"],
  Zed: ["killer", "sprung"], Talon: ["killer", "sprung"], Katarina: ["killer", "sprung"], Akali: ["killer", "sprung"], "Kha'Zix": ["killer", "sprung"], Rengar: ["killer", "sprung"], "Master Yi": ["killer", "sprung"], Fizz: ["killer", "sprung"], Ekko: ["killer", "sprung"], Diana: ["killer", "sprung"],
  Warwick: ["kaempfer", "rammt"], Vi: ["kaempfer", "rammt"], "Jarvan IV": ["kaempfer", "rammt"], Hecarim: ["kaempfer", "rammt"], Nocturne: ["kaempfer", "sprung"], "Lee Sin": ["kaempfer", "sprung"], Darius: ["kaempfer"], Garen: ["kaempfer"], Sett: ["kaempfer"], Aatrox: ["kaempfer", "schuss"], Camille: ["kaempfer", "rammt"], Jax: ["kaempfer", "sprung"],
  Jinx: ["adc"], Draven: ["adc"], Caitlyn: ["adc", "schuss"], Ashe: ["adc", "schuss"], Jhin: ["adc", "schuss"], Ezreal: ["adc", "schuss"], "Miss Fortune": ["adc", "flaeche"], "Kai'Sa": ["adc", "schuss"], Lucian: ["adc", "schuss"], Tristana: ["adc"], Vayne: ["adc"],
  Neeko: ["magier"], Vex: ["magier"], Morgana: ["magier"], Amumu: ["tank"]
};
// Sharons Champions. art: linie (zielen), kreis (auf den Boden), selbst (sofort um dich herum), freund (auf einen aus deinem Team)
export const KIT = {
  Neeko: { reich: 110, max: 105, q: { art: "kreis", reich: 160, r: 44, vor: 0.35, schaden: 20, nach: 9, cd: 6 }, w: { art: "selbst", cd: 13 }, e: { art: "linie", reich: 205, r: 13, tempo: 265, durch: 9, fest: 1.3, schaden: 12, cd: 8 }, r: { art: "selbst", r: 118, vor: 0.95, stumm: 1.3, schaden: 36, cd: 70 } },
  Vex: { reich: 110, max: 105, q: { art: "linie", reich: 240, r: 13, tempo: 330, durch: 9, schaden: 20, cd: 5.5 }, w: { art: "selbst", r: 95, vor: 0, schaden: 14, schild: 26, cd: 12 }, e: { art: "kreis", reich: 160, r: 50, vor: 0.5, schaden: 12, langsam: 2, cd: 9 }, r: { art: "linie", reich: 420, r: 14, tempo: 420, durch: 1, nurChamps: true, schaden: 14, cd: 70 } },
  Amumu: { reich: 32, max: 190, q: { art: "linie", reich: 215, r: 13, tempo: 390, durch: 1, stumm: 1, schaden: 12, cd: 7, ladungen: 2 }, w: { art: "selbst", r: 62, cd: 1 }, e: { art: "selbst", r: 72, vor: 0, schaden: 18, cd: 5 }, r: { art: "selbst", r: 110, vor: 0.25, stumm: 1.5, schaden: 26, cd: 70 } },
  Morgana: { reich: 90, max: 105, q: { art: "linie", reich: 250, r: 13, tempo: 240, durch: 2, fest: 2, schaden: 18, cd: 8 }, w: { art: "kreis", reich: 180, r: 54, vor: 0.1, dauer: 4, cd: 9 }, e: { art: "freund", reich: 165, cd: 13 }, r: { art: "selbst", r: 125, ketten: 2.4, stumm: 1.4, schaden: 14, cd: 70 } }
};
const BLITZ = { art: "blitz", reich: 80, cd: 90 };
export const zauberVon = (w, t) => (t === "f" ? BLITZ : KIT[w.ich.name][t]);
// Je Stufe: Vorwarnung, Vorhalten, Tempo der Fähigkeiten, Schaden und wie gut Gegner ausweichen
const HART = [{ vor: 0.55, vorhalt: 0.25, cd: 1.1, schaden: 0.85, flink: 0.12 }, { vor: 0.42, vorhalt: 0.6, cd: 0.9, schaden: 1, flink: 0.38 }, { vor: 0.31, vorhalt: 0.9, cd: 0.72, schaden: 1.15, flink: 0.62 }];

export const ab = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const richtung = (a, b) => { const d = ab(a, b) || 1; return [(b.x - a.x) / d, (b.y - a.y) / d]; };
// Abstand von p zur Strecke a–b
export function neben(p, a, b) { const l = ab(a, b) ** 2 || 1, k = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l)); return Math.hypot(p.x - a.x - k * (b.x - a.x), p.y - a.y - k * (b.y - a.y)); }

export function neueWelt(o = {}) {
  return { t: 0, hoch: SICHT, stufe: 1, staerke: 1, zufall: Math.random, leute: [], schuesse: [], felder: [], ketten: [], mauern: [], rufe: [], ich: null, nr: 0, verlauf: [], treffer: { q: 0, w: 0, e: 0, r: 0, f: 0 }, los: [0, 0], fokus: [null, null],
    zahl: { gehakt: 0, gefangen: 0, ausgewichen: 0, aufEinmal: 0, gold: 0, verpasst: 0, kills: 0, tote: 0 }, ...o };
}
const von = (w, a, b) => a + w.zufall() * (b - a);
export function dazu(w, e) {
  const [rolle, zauber] = WER[e.name] || [];
  const v = WERTE[e.art && e.art !== "champ" ? e.art : e.rolle || rolle];
  const u = { art: "champ", ...v, zauber, zcd: von(w, 1.5, 4), hcd: von(w, 0.2, 0.9), s: {}, schild: 0, vx: 0, vy: 0, vx2: 0, id: ++w.nr, ...e };
  u.leben = u.max * (e.leben ?? 1); u.platz = { x: u.x, y: u.y };
  w.leute.push(u);
  return u;
}
// Sharons Champion
export function dazuIch(w, name, x, y, leben = 1) {
  const k = KIT[name];
  w.ich = dazu(w, { name, team: 0, x, y, leben, reich: k.reich, max: k.max, hieb: 7, takt: 0.8, tempo: 68, r: 13, fern: k.reich > 50, ki: "ich", zauber: undefined });
  Object.assign(w.ich, { cd: { q: 0, w: 0, e: 0, r: 0, f: 0 }, ladung: { q: k.q.ladungen || 1 }, unheil: name === "Vex", unheilZeit: 0, aura: false, ruhe: 0 });
  return w.ich;
}
const ruf = (w, z, text, art = "") => w.rufe.push({ x: z.x, y: z.y - 20, text, art });
const lebt = (x) => !x.tot, sichtbar = (x) => !x.tot && !(x.s.weg > 0);
export const champs = (w, team) => w.leute.filter((x) => x.art === "champ" && x.team === team && !x.tot && !x.klon);

export function schade(w, z, n, wer) {
  if (z.tot || z.leben > 1e5) return;
  if (wer?.team === 1 && wer.art === "champ") n *= HART[w.stufe - 1].schaden * w.staerke;
  if (z.schild > 0) { const a = Math.min(z.schild, n); z.schild -= a; n -= a; if (z.schild <= 0) { z.schild = 0; z.s.schwarz = 0; } }
  z.leben -= n; z.rot = 0.14;
  if (wer?.art === "champ" && z.art === "champ") wer.schlaegt = 1.6;
  if (z.leben > 0) return;
  z.tot = true; z.leben = 0;
  if (z.art === "champ" && !z.klon) { w.zahl[z.team ? "kills" : "tote"]++; ruf(w, z, z === w.ich ? "" : z.team ? "Besiegt!" : "Oh nein", z.team ? "ok" : "ne"); }
  else if (z.team === 1 && z.art !== "champ") { if (wer === w.ich) { w.zahl.gold++; ruf(w, z, "+21", "ok"); } else if (w.farmen && ab(z, w.ich) < 190) w.zahl.verpasst++; }
}
export function banne(w, z, art, dauer, wer) {
  if (z.tot || z.art === "turm" || z.art === "drache") return false;
  if (z.s.schwarz > 0) { ruf(w, z, "Abgeblockt!", "ok"); return false; }
  if (z.s.weg > 0) return false;
  z.s[art] = Math.max(z.s[art] || 0, dauer);
  if (art !== "langsam" && art !== "fest") { z.vorlauf = null; z.satz = null; }
  if (art === "fest") z.satz = null;
  if (art !== "langsam" && z.art === "champ") {
    if (z.team) { z.gefangen = true; w.zahl.gefangen++; } else if (z === w.ich) w.zahl.erwischt = (w.zahl.erwischt || 0) + 1;
    if (wer) { w.los[wer.team] = Math.max(w.los[wer.team], 3.5); w.fokus[wer.team] = z; }
  }
  return true;
}
const aufEinmal = (w, n) => { if (n > w.zahl.aufEinmal) w.zahl.aufEinmal = n; };
const feld = (w, f) => { w.felder.push({ zeit: 0, vor: 0, ...f }); return f; };
const linie = (w, wer, z, x, y, wirkt, art) => { const [a, b] = richtung(wer, { x, y }); const s = { x: wer.x + a * 14, y: wer.y + b * 14, vx: a * z.tempo, vy: b * z.tempo, rest: z.reich, r: z.r, team: wer.team, wer, durch: z.durch, nurChamps: z.nurChamps, da: new Set(), alt: 0, wirkt, art }; w.schuesse.push(s); return s; };
function mauer(w, e) {
  for (const m of w.mauern) {
    const x = Math.max(m.x, Math.min(m.x + m.b, e.x)), y = Math.max(m.y, Math.min(m.y + m.h, e.y)), d = Math.hypot(e.x - x, e.y - y), r = e.r * 0.8;
    if (d >= r) continue;
    if (d > 0.01) { e.x = x + ((e.x - x) / d) * r; e.y = y + ((e.y - y) / d) * r; continue; }
    // Mitten in der Wand (nach einem Blitz): zur nächsten Seite, auf der noch Platz ist
    const seite = [[e.x - m.x, -1, 0, m.x - r > 10], [m.x + m.b - e.x, 1, 0, m.x + m.b + r < BREIT - 10], [e.y - m.y, 0, -1, m.y - r > 10], [m.y + m.h - e.y, 0, 1, m.y + m.h + r < w.hoch - 10]].filter((q) => q[3]).sort((p, q) => p[0] - q[0])[0];
    if (seite) { e.x += seite[1] * (seite[0] + r); e.y += seite[2] * (seite[0] + r); }
  }
}
const halte = (w, e) => { e.x = Math.max(e.draussen ? -40 : 14, Math.min(e.draussen ? BREIT + 40 : BREIT - 14, e.x)); e.y = Math.max(e.draussen ? -40 : 14, Math.min(w.hoch - 14, e.y)); if (e.draussen && e.x > 14 && e.x < BREIT - 14 && e.y > 14) e.draussen = false; };

// ---------- Was Sharon macht ----------
export function laufe(w, x, y) { const e = w.ich; if (e.tot) return; e.nach = { x: Math.max(14, Math.min(BREIT - 14, x)), y: Math.max(14, Math.min(w.hoch - 14, y)) }; e.greif = null; e.ruhe = 0; }
export function greife(w, z) { if (w.ich.tot) return; w.ich.greif = z; w.ich.nach = null; }
export const kannZaubern = (w, t) => !w.ich.tot && !(w.ich.s.stumm > 0 || w.ich.s.furcht > 0) && (t === "r" && w.ich.sprungZiel ? !w.ich.sprungZiel.tot : t === "q" && w.ich.ladung.q > 0 && zauberVon(w, "q").ladungen ? true : w.ich.cd[t] <= 0) && !w.ich.satz;
export function zaubere(w, t, x = w.ich.x, y = w.ich.y) {
  const e = w.ich, z = zauberVon(w, t), n = e.name, k = `${n}${t}`, vor = w.treffer[t];
  if (!kannZaubern(w, t)) return false;
  const nah = Math.min(1, z.reich / (Math.hypot(x - e.x, y - e.y) || 1)), px = e.x + (x - e.x) * nah, py = e.y + (y - e.y) * nah;
  // Vex: Unheil lässt den nächsten Treffer Furcht auslösen
  const grusel = n === "Vex" && e.unheil && t !== "r" && t !== "f", dunkel = grusel ? (f) => banne(w, f, "furcht", 1.1, e) : () => false;
  if (grusel) { e.unheil = false; e.unheilZeit = 9; }
  if (t === "f") { e.x = px; e.y = py; mauer(w, e); halte(w, e); e.nach = null; e.satz = null; w.felder.push({ art: "blitz", x: e.x, y: e.y, r: 22, zeit: 0, dauer: 0.35, vor: 0 }); }
  else if (k === "Vexr" && e.sprungZiel) { const ziel = e.sprungZiel; e.sprungZiel = null; e.satz = { ziel, tempo: 620, dann: () => { w.treffer.r++; schade(w, ziel, 34, e); w.felder.push({ art: "knall", x: ziel.x, y: ziel.y, r: 36, zeit: 0, dauer: 0.3, vor: 0 }); } }; w.verlauf.push({ t, zeit: w.t, vor }); return true; }
  else if (z.art === "linie") {
    const s = linie(w, e, z, x, y, (f, s) => {
      if (f.art === "champ") w.treffer[t]++;
      schade(w, f, z.schaden, e);
      let fest = false;
      if (z.fest) fest = banne(w, f, "fest", z.fest, e);
      if (z.stumm) fest = banne(w, f, "stumm", z.stumm, e);
      fest = dunkel(f) || fest;
      if (fest && f.art === "champ") aufEinmal(w, (s.viele = (s.viele || 0) + 1));
      if (k === "Amumuq") e.satz = { ziel: f, tempo: 560 };
      if (k === "Vexr") { e.sprungZiel = f; e.sprungZeit = 4; }
    }, k);
    s.meins = true; e.ruhe = 0; e.haelt = 0.2;
  } else if (z.art === "kreis") {
    feld(w, { art: k, x: px, y: py, r: z.r, vor: z.vor, dauer: z.dauer || 0.35, team: 0, meins: true, wer: e, wirkt: (l) => {
      let viele = 0; w.treffer[t] += l.filter((f) => f.art === "champ").length;
      for (const f of l) { if (z.schaden) schade(w, f, z.schaden, e); if (z.langsam) banne(w, f, "langsam", z.langsam, e); if (dunkel(f) && f.art === "champ") viele++; }
      aufEinmal(w, viele);
      if (z.nach) feld(w, { art: k, x: px, y: py, r: z.r, vor: 0.7, dauer: 0.3, team: 0, meins: true, wer: e, wirkt: (m) => m.forEach((f) => schade(w, f, z.nach, e)) });
    }, laufend: k === "Morganaw" ? (f, dt) => schade(w, f, (f.s.fest > 0 || f.s.stumm > 0 ? 13 : 8) * dt, e) : null });
    e.haelt = 0.15;
  } else if (z.art === "freund") {
    const wen = w.leute.filter((f) => f.team === 0 && f.art === "champ" && !f.tot && ab(e, f) <= z.reich + 20).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] || e;
    wen.schild = 34; wen.s.schwarz = 5; wen.schildEnde = 5; w.schuetzt = wen; w.treffer.e++; ruf(w, wen, "Schild!", "ok");
  } else if (k === "Neekow") {
    const [a, b] = Math.hypot(x - e.x, y - e.y) > 8 ? richtung(e, { x, y }) : e.nach ? richtung(e, e.nach) : [0, -1];
    const klon = dazu(w, { name: "Neeko", team: 0, x: e.x, y: e.y, rolle: "magier", max: 105, ki: "klon", klon: true, bis: w.t + 3 });
    klon.leben = e.leben; klon.nach = { x: e.x + a * 260, y: e.y + b * 260 }; e.s.weg = 0.7; e.s.schnell = 2;
  } else if (k === "Amumuw") e.aura = !e.aura;
  else if (k === "Morganar") {
    const l = w.leute.filter((f) => f.team === 1 && f.art === "champ" && sichtbar(f) && ab(e, f) <= z.r);
    if (!l.length) return false;
    l.forEach((f) => { schade(w, f, z.schaden, e); w.ketten.push({ a: e, b: f, zeit: z.ketten, reich: z.r + 25 }); }); aufEinmal(w, l.length); w.treffer.r += l.length; w.los[0] = 3.5; w.fokus[0] = l[0];
  } else if (z.art === "selbst") {
    if (z.schild) { e.schild = z.schild; e.schildEnde = 2.5; }
    if (k === "Neekor") { e.schild = 24; e.schildEnde = 2; e.nach && (e.s.schnell = 0.9); }
    feld(w, { art: k, x: e.x, y: e.y, r: z.r, vor: z.vor, dauer: 0.35, team: 0, meins: true, mit: e, wer: e, wirkt: (l) => {
      let viele = 0; w.treffer[t] += l.filter((f) => f.art === "champ").length;
      for (const f of l) { schade(w, f, z.schaden, e); if ((z.stumm && banne(w, f, "stumm", z.stumm, e)) | dunkel(f)) { if (f.art === "champ") viele++; } }
      aufEinmal(w, viele);
    } });
  }
  if (z.ladungen) { e.ladung.q--; if (e.cd.q <= 0) e.cd.q = z.cd; } else e.cd[t] = z.cd;
  w.verlauf.push({ t, zeit: w.t, vor });
  return true;
}

// ---------- Was die anderen machen ----------
const frei = (w, e, z, r = 20) => !w.leute.some((m) => m.team !== e.team && m !== z && !m.tot && m.art !== "turm" && neben(m, e, z) < r + m.r * 0.3 && ab(e, m) < ab(e, z));
function schau(w, e, dt) { // Fähigkeit einsetzen, wenn es passt
  const z = ZAUBER[e.zauber], h = HART[w.stufe - 1];
  if (!z || e.zcd > 0 || e.vorlauf || e.satz || e.s.fest > 0 && (e.zauber === "sprung" || e.zauber === "rammt")) return;
  const l = w.leute.filter((x) => x.team !== e.team && x.art === "champ" && sichtbar(x) && ab(e, x) < z.reich - 8);
  const ziel = (e.will && l.includes(e.will) && e.will) || l.sort((a, b) => ab(e, a) - (a === w.ich ? 25 : 0) - ab(e, b) + (b === w.ich ? 25 : 0))[0];
  if (!ziel) return;
  // Steht jemand im Weg, wartet er kurz auf eine Lücke und wirft dann trotzdem
  if (z.durch === 1 && !frei(w, e, ziel) && (e.wartet = (e.wartet || 0) + dt) < 1.4) return;
  e.wartet = 0;
  const flug = z.tempo ? ab(e, ziel) / z.tempo : 0, vor = h.vor * z.vor, v = (e.team ? h.vorhalt : 0.7) * von(w, 0.6, 1.1) * (flug + vor);
  e.vorlauf = { zeit: vor, ganz: vor, art: e.zauber, z, ziel, x: ziel.x + ziel.vx * v, y: ziel.y + ziel.vy * v };
  e.zcd = z.cd * (e.team ? h.cd : 1) * von(w, 0.85, 1.2) * (e.oft || 1);
  if (e.zauber === "flaeche") { feld(w, { art: "gegner", x: e.vorlauf.x, y: e.vorlauf.y, r: z.r, vor, dauer: 0.3, team: e.team, wer: e, wirkt: (m) => m.forEach((f) => { schade(w, f, z.schaden, e); banne(w, f, "langsam", z.langsam, e); }) }); e.vorlauf.zeit = 0.3; }
}
function wirf(w, e) { // der Vorlauf ist um
  const { z, art, x, y, ziel } = e.vorlauf;
  e.vorlauf = null;
  if (art === "flaeche") return;
  if (art === "sprung" || art === "rammt") {
    if (ziel.tot || ab(e, ziel) > z.reich + 60) return;
    e.satz = { ziel, tempo: 520, dann: () => { if (ab(e, ziel) < 50 && sichtbar(ziel)) { schade(w, ziel, z.schaden, e); if (z.stumm) banne(w, ziel, "stumm", z.stumm, e); w.los[e.team] = 3; w.fokus[e.team] = ziel; } } };
    return;
  }
  const s = linie(w, e, z, x, y, (f) => {
    if (z.schaden) schade(w, f, z.schaden, e);
    if (z.fest) banne(w, f, "fest", z.fest, e);
    if (art === "haken" && f.art === "champ" && banne(w, f, "stumm", 0.75, e)) { const [a, b] = richtung(e, f); f.satz = { x: e.x + a * 26, y: e.y + b * 26, tempo: 430, gezogen: true }; f.nach = null; if (f === w.ich) { w.zahl.gehakt++; ruf(w, f, "Erwischt!", "ne"); } }
  }, art);
  s.aufIch = ziel === w.ich;
}
const weg = (e) => (e.team ? -1 : 1); // Richtung nach Hause
function denke(w, e, dt) {
  const gegner = w.leute.filter((x) => x.team !== e.team && sichtbar(x)), g = gegner.filter((x) => x.art === "champ"), naechster = (l) => l.reduce((m, x) => (!m || ab(e, x) < ab(e, m) ? x : m), null);
  // Ausweichen, wenn ein Schuss auf ihn zukommt
  if (e.team === 1 && e.art === "champ" && !e.vorlauf) {
    for (const s of w.schuesse) {
      if (!s.meins || s.alt < 0.16 || (e.gemerkt ||= new Set()).has(s)) continue;
      const ende = { x: s.x + s.vx, y: s.y + s.vy };
      if (neben(e, s, ende) > s.r + e.r + 4) continue;
      e.gemerkt.add(s);
      if (w.zufall() < HART[w.stufe - 1].flink) { const seite = Math.sign((e.x - s.x) * s.vy - (e.y - s.y) * s.vx) || 1; e.weicht = { zeit: 0.55, x: (s.vy / Math.hypot(s.vx, s.vy)) * seite, y: (-s.vx / Math.hypot(s.vx, s.vy)) * seite }; }
    }
    for (const f of w.felder) if (f.meins && f.mit && f.vor > 0.3 && ab(e, f) < f.r + 6 && !(e.gemerkt ||= new Set()).has(f)) { e.gemerkt.add(f); if (w.zufall() < HART[w.stufe - 1].flink * 0.7) { const [a, b] = richtung(f, e); e.weicht = { zeit: f.vor, x: a, y: b }; } }
    if (e.weicht) { e.nach = { x: e.x + e.weicht.x * 40, y: e.y + e.weicht.y * 40 }; e.greif = null; if ((e.weicht.zeit -= dt) <= 0) e.weicht = null; return; }
  }
  if (e.pfad?.length) { const [x, y] = e.pfad[0]; if (Math.hypot(e.x - x, e.y - y) < 14 || (e.pfadBis && g.some((x2) => ab(e, x2) < e.pfadBis))) e.pfad.shift(); else { e.nach = { x, y }; return; } }
  if (e.flieht || (e.angst && e.leben < e.max * e.angst && !(w.los[e.team] > 0 && e.team === 0))) { e.flieht = true; e.greif = null; e.nach = { x: e.x, y: e.team ? -60 : w.hoch - 30 }; if (e.team && e.y < 20) { e.tot = true; e.entkommen = true; } return; }
  schau(w, e, dt);
  if (e.vorlauf) { e.nach = null; e.greif = null; return; }
  const fokus = w.los[e.team] > 0 && w.fokus[e.team] && sichtbar(w.fokus[e.team]) ? w.fokus[e.team] : null;
  if (e.ki === "steht") { if (e.wecke && e.leben < e.max - 1) { e.ki = "vorn"; e.will = w.ich; e.nach = null; } return; }
  if (e.ki === "klon") { if (w.t > e.bis) { e.tot = true; } return; }
  if (e.ki === "minion") { const z = naechster(gegner.filter((x) => x.art !== "champ" && x.art !== "turm" && ab(e, x) < 120)); if (z) { e.greif = z; } else { e.greif = null; e.nach = { x: e.platz.x, y: e.y - weg(e) * 60 }; } return; }
  if (e.ki === "turm") { const nah = gegner.filter((x) => ab(e, x) < e.reich + x.r), z = nah.find((x) => x.art === "champ" && x.schlaegt > 0) || naechster(nah.filter((x) => x.art !== "champ")) || naechster(nah); if (z !== e.greif) e.steigt = 0; e.greif = z; return; }
  if (e.ki === "lane") { // hält seinen Platz, holt Minions und schlägt zu, wenn einer gefangen ist
    if (fokus && ab(e, fokus) < 210) { e.greif = fokus; return; }
    const z = naechster(g.filter((x) => ab(e, x) < e.reich)), m = gegner.filter((x) => x.art !== "champ" && x.art !== "turm" && ab(e, x) < e.reich).sort((a, b) => a.leben - b.leben)[0];
    if ((e.wander -= dt) > 0) { if (e.hcd <= 0 && !e.nach) e.greif = (e.frech && z) || m || null; return; }
    e.wander = e.zauber === "haken" && e.zcd < 2 ? 0.5 : von(w, 0.7, 1.6); e.greif = null;
    let x = e.platz.x + von(w, -46, 46), y = e.platz.y + von(w, -16, 16);
    // Wer haken will, sucht sich eine Lücke zwischen den Minions
    if (e.zauber === "haken" && e.zcd < 2) { const wen = e.will && sichtbar(e.will) ? e.will : naechster(g); if (wen) { const probe = [0, 34, -34, 68, -68, 100, -100].map((d) => ({ x: Math.max(30, Math.min(BREIT - 30, e.x + d)), y: Math.min(wen.y - 120, e.platz.y + 66) })).find((q) => ab(q, wen) < 200 && !w.leute.some((n) => n.team !== e.team && n !== wen && !n.tot && n.art !== "turm" && neben(n, q, wen) < 22)); x = probe?.x ?? wen.x + von(w, -50, 50); y = probe?.y ?? Math.min(wen.y - 150, e.platz.y + 60); } }
    e.nach = { x, y };
    return;
  }
  if (e.ki === "trupp") { const z = naechster(g.filter((x) => ab(e, x) < 100)); if (z || w.alarm || w.los[e.team] > 0) { e.ki = WERTE[WER[e.name][0]].ki; w.alarm = true; } return; }
  let z = (e.will && sichtbar(e.will) && e.will) || fokus;
  if (e.ki === "jaeger" && !z) z = [...g].sort((a, b) => a.leben + ab(e, a) * 0.4 - b.leben - ab(e, b) * 0.4)[0];
  z ||= naechster(g);
  if (!z) { e.greif = null; e.nach = e.team === 0 && e.heimat ? e.heimat : null; return; }
  if (e.ki === "fern") {
    const droht = naechster(g.filter((x) => !x.fern && !(x.s.stumm > 0 || x.s.fest > 0) && ab(e, x) < 74));
    if (ab(e, z) > e.reich) z = naechster(g);
    if (droht && e.hcd > 0.12) { const [a, b] = richtung(droht, e); e.greif = null; const seite = e.x < 60 ? 1 : e.x > BREIT - 60 ? -1 : 0; e.nach = { x: e.x + a * 50 + seite * 30, y: e.y + b * 50 + weg(e) * 16 }; return; }
  }
  e.greif = z;
}

// ---------- Ein Bild weiter ----------
export function schritt(w, dt) {
  w.t += dt; w.los[0] -= dt; w.los[1] -= dt;
  for (const e of w.leute) {
    if (e.tot) continue;
    for (const k in e.s) if (e.s[k] > 0) e.s[k] -= dt;
    e.hcd -= dt; e.zcd -= dt; e.rot -= dt; e.schlaegt -= dt; if (e.schildEnde > 0 && (e.schildEnde -= dt) <= 0) { e.schild = 0; e.s.schwarz = 0; }
    const alt = { x: e.x, y: e.y };
    if (e === w.ich) {
      const kit = KIT[e.name];
      for (const k in e.cd) if (e.cd[k] > 0 && (e.cd[k] -= dt) <= 0 && k === "q" && kit.q.ladungen && ++e.ladung.q < kit.q.ladungen) e.cd.q = kit.q.cd;
      if (e.name === "Vex" && !e.unheil && (e.unheilZeit -= dt) <= 0) e.unheil = true;
      if (e.sprungZiel && ((e.sprungZeit -= dt) <= 0 || e.sprungZiel.tot)) e.sprungZiel = null;
      if (e.aura) for (const f of w.leute) if (f.team === 1 && lebt(f) && ab(e, f) < 62) schade(w, f, 6 * dt, e);
      e.haelt -= dt;
    }
    if (e.satz) { // Sprung oder Zug
      const z = e.satz.ziel || e.satz, d = ab(e, z), s = e.satz.tempo * dt, halt = e.satz.ziel ? e.r + 13 : 2;
      if (d <= s + halt || (e.satz.lang = (e.satz.lang || 0) + dt) > 0.9) { const f = e.satz.dann; e.satz = null; f?.(); } else { const [a, b] = richtung(e, z); e.x += a * s; e.y += b * s; }
    } else if (e.s.stumm > 0) e.nach = e === w.ich ? null : e.nach;
    else if (e.s.furcht > 0) { const [a, b] = richtung(w.ich, e); e.x += a * e.tempo * 0.55 * dt; e.y += b * e.tempo * 0.55 * dt; }
    else {
      if (e.vorlauf && (e.vorlauf.zeit -= dt) <= 0) wirf(w, e);
      if (e !== w.ich) denke(w, e, dt);
      else if (!e.greif && !e.nach && !w.farmen && (e.ruhe += dt) > 0.35) { const z = w.leute.filter((x) => x.team === 1 && x.art === "champ" && sichtbar(x) && ab(e, x) < e.reich).sort((a, b) => ab(e, a) - ab(e, b))[0]; if (z && e.hcd <= 0) schlag(w, e, z); }
      if (e.greif) {
        if (!sichtbar(e.greif)) e.greif = null;
        else if (ab(e, e.greif) <= e.reich + e.greif.r * 0.6) { if (e.hcd <= 0 && !(e.haelt > 0)) schlag(w, e, e.greif); }
        else if (e.tempo) geh(w, e, e.greif, dt);
      } else if (e.nach && !(e.haelt > 0)) { if (geh(w, e, e.nach, dt)) e.nach = null; }
    }
    mauer(w, e); halte(w, e);
    e.vx = (e.x - alt.x) / (dt || 1); e.vy = (e.y - alt.y) / (dt || 1); if (Math.abs(e.vx) > 160 || Math.abs(e.vy) > 160) e.vx = e.vy = 0;
  }
  // Niemand steht ineinander
  const l = w.leute.filter(lebt);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i], b = l[j], d = ab(a, b), soll = (a.r + b.r) * (a.art === "champ" && b.art === "champ" ? 0.92 : 0.7);
    if (d >= soll || a.klon || b.klon) continue;
    const [x, y] = d > 0.1 ? richtung(a, b) : [1, 0], s = (soll - d) / 2, fa = a.tempo ? (b.tempo ? 1 : 2) : 0, fb = b.tempo ? (a.tempo ? 1 : 2) : 0;
    a.x -= x * s * fa * 0.5; a.y -= y * s * fa * 0.5; b.x += x * s * fb * 0.5; b.y += y * s * fb * 0.5;
  }
  // Schüsse
  w.schuesse = w.schuesse.filter((s) => {
    s.alt += dt;
    if (s.ziel) { const d = ab(s, s.ziel), g = s.tempo * dt; if (d <= g + 6) { if (!s.ziel.tot) schade(w, s.ziel, s.schaden, s.wer); return false; } const [a, b] = richtung(s, s.ziel); s.x += a * g; s.y += b * g; return s.alt < 3; }
    const g = Math.hypot(s.vx, s.vy) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rest -= g;
    for (const f of w.leute) {
      if (f.team === s.team || !sichtbar(f) || s.da.has(f) || f.art === "turm" || f.art === "drache" || (s.nurChamps && f.art !== "champ") || ab(s, f) > s.r + f.r * 0.85) continue;
      s.da.add(f); s.wirkt(f, s);
      if (s.da.size >= s.durch) { if (s.aufIch && !s.da.has(w.ich)) { w.zahl.ausgewichen++; ruf(w, f, "Abgefangen!", "ok"); } return false; }
    }
    if (s.rest > 0) return true;
    if (s.aufIch && !s.da.has(w.ich) && !w.ich.tot) { w.zahl.ausgewichen++; ruf(w, w.ich, "Ausgewichen!", "ok"); }
    return false;
  });
  // Flächen
  w.felder = w.felder.filter((f) => {
    if (f.mit) { f.x = f.mit.x; f.y = f.mit.y; if (f.vor > 0 && (f.mit.tot || (f.mit.s.stumm > 0 && f.art !== "Neekor"))) return false; }
    const drin = () => w.leute.filter((x) => x.team !== f.team && sichtbar(x) && x.art !== "turm" && x.art !== "drache" && ab(f, x) <= f.r + x.r * 0.5);
    if (f.vor > 0) { if ((f.vor -= dt) > 0) return true; f.wirkt?.(drin()); f.zeit = 0; f.los = true; return true; }
    if (!f.los && f.wirkt) { f.wirkt(drin()); f.los = true; }
    f.laufend && drin().forEach((x) => f.laufend(x, dt));
    return (f.zeit += dt) < (f.dauer || 0.3);
  });
  // Morganas Ketten
  w.ketten = w.ketten.filter((k) => {
    if (k.a.tot || k.b.tot) return false;
    if (ab(k.a, k.b) > k.reich) { ruf(w, k.b, "Losgerissen", "ne"); return false; }
    banne(w, k.b, "langsam", 0.2, k.a);
    if ((k.zeit -= dt) > 0) return true;
    schade(w, k.b, 22, k.a); banne(w, k.b, "stumm", 1.4, k.a);
    return false;
  });
  w.leute = w.leute.filter((e) => !e.tot || e === w.ich || e.merken);
}
function schlag(w, e, z) {
  e.hcd = e.takt;
  let n = e.hieb;
  if (e.art === "turm" && z.art === "champ") { e.steigt = (e.steigt || 0) + 1; n *= 1 + Math.min(4, e.steigt - 1) * 0.35; }
  if (e.fern) w.schuesse.push({ x: e.x, y: e.y - (e.art === "turm" ? 26 : 0), ziel: z, tempo: e.art === "turm" ? 260 : e.art === "champ" ? 340 : 200, schaden: n, wer: e, team: e.team, alt: 0, r: e.art === "turm" ? 7 : e.art === "champ" ? 4.5 : 3 });
  else schade(w, z, n, e);
}
function geh(w, e, z, dt) {
  if (e.s.fest > 0) return false;
  const d = ab(e, z), s = e.tempo * (e.s.langsam > 0 ? 0.55 : 1) * (e.s.schnell > 0 ? 1.4 : 1) * dt;
  if (d <= s) { e.x = z.x; e.y = z.y; return true; }
  const [a, b] = richtung(e, z); e.x += a * s; e.y += b * s;
  return false;
}
