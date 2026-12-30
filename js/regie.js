// Regie für die nachgespielten Runden: Szenen werden wie auf einer Probe geschrieben („geh dahin, sag das, fall um“),
// dieses Modul rechnet daraus die Zeiten aus, setzt Vorhang und Übergänge dazu und gibt ein Drehbuch für filmbau.js zurück.
import { GELENKE } from "./gelenke.js";
import { baueFilm, CHAMPS } from "./filmbau.js";
import { kostuem, mamakostuem, sache, farbeVon } from "./stueckbilder.js";
import { rolleVon } from "./stueckrollen.js";
import { NAMEN } from "./puppen.js";
import { champMass } from "./mythisch.js";
import { KLAENGE } from "./klangliste.js";
import { gibt } from "./klang.js";

const BODEN = 1500, GROSS = { berni: 400, twi: 390, polina: 360, pandoria: 420, teddy: 330, jamescharlie: 360, koalaberni: 330, brownie: 470 }, MASS = 1.16;
const r2 = (n) => Math.round(n * 100) / 100, grenz = (x, a, b) => Math.max(a, Math.min(b, x));
export const pau = (t) => { const n = grenz(Math.ceil(t.split(" ").length / 2.6), 1, 3), e = /[!?…]/.exec(t.slice(-1))?.[0] || "."; return ["Pau", "pau", "pau"].slice(0, n).join(", ") + e; };
const LAUTE = { brownie: ["Wuff!", "Wuff, wuff!", "Wuff?", "Wau!"], jamescharlie: ["Oink.", "Oink, oink!", "Oink?", "Oiiink!"], koalaberni: ["Äh …", "Hm?", "Chrrr …", "Hä?"] };

// Was man an Dingen hört, die man nicht am Bild erkennt: wenn sie auftauchen (da), sich in Bewegung setzen (los) oder zittern. Jedes Ding höchstens einmal, Schleifen so lange, wie es dauert.
const DINGTON = {
  da: { regenschirm: "schirm", schirm: "schirm", topfdeckel: "topf", wasser: "giessen", fernseher: "stromda", popcorn: "tuete", ticket: "papier", urkunde: "papier", zettel: "papier", karte: "karte", buch: "buch", laterne: "streichholz", kerze: "streichholz", strohhalm: "strohhalm", kasse: "kasse", tee: "teller", kakao: "teller", hantel: "metall", decke: "stoff", rose: "herz", strauss: "herz", medaille: "pling", spiegel: "glitzer" },
  los: { taxi: "fahren", wagen: "fahren", roller: "fahren", krankenwagen: "sirene", schubkarre: "schlitten", kiste: "schlitten", podest: "schlitten", bowlingkugel: "schlitten", staubsauger: "sauger", boot: "wellen", rakete: "wuschl", anker: "kette", fisch: "fisch", sofa: "sofa", kasse: "kasse", besen: "wisch", stempel: "brett", klappe: "brett", giesskanne: "giessen", tuer: "tuer_auf", angel: "seil", ballon: "ballon_quietsch", gong: "gong", pinata: "poltern", buch: "buch", decke: "flattern", fahne: "flattern", ball: "ballon_tipp", kochtopf: "topf", pfanne: "topf", trophaee: "metall", schere: "schere", mikrofon: "funk", regenwolke: "wind" },
  zittern: { kochtopf: "blubbern", mikrowelle: "luefter", bombe: "uhrs", dose: "eiswuerfel", megafon: "funk", taxi: "auto_innen", lagerfeuer: "feuer", flamme: "feuer", pfanne: "besteck", staubsauger: "sauger", foen: "luefter", wecker: "wecker" }
};
// Alles, was sich bewegt. Zeiten zählen ab Beginn der Szene, jede Methode gibt zurück, wann sie fertig ist.
class Stueck {
  constructor(s, o) { this.s = s; this.o = o; this.x = o.x; this.y = o.y; this.r = o.r || 0; this.gr = 1; this.tw = o.von || 0; o.weg = [[0, {}]]; o.gesten = []; }
  toent(wann, t, d) { const n = !this.lebt && !this.laut && gibt(DINGTON[wann][this.o.was] || ""); if (n) { this.laut = 1; this.s.klang(t, n, 0.5, KLAENGE[n]?.[2] ? d : 1); } }
  _(t, d, z, art) { t = r2(Math.max(t, this.tw)); if (Math.abs((z.x ?? this.x) - this.x) + Math.abs((z.y ?? this.y) - this.y) > 90) this.toent("los", t, d); this.o.weg.push([t, {}], [r2(t + d), z, art]); this.tw = r2(t + d); for (const f of ["x", "y", "r"]) if (f in z) this[f] = z[f]; if ("s" in z) this.gr = z.s; return this.s.bis(this.tw); }
  tut(von, bis, geste, k = 1) { if (/zitter|puls|wackel/.test(geste)) this.toent("zittern", von, bis - von); if (bis > von + 0.05) this.o.gesten.push([r2(von), r2(bis), geste, k]); return this.s.bis(bis); }
  zu(t, x, d = 0.6, { y = this.y, art = "s", gang = "lauf", h } = {}) { const a = Math.max(t, this.tw); if (gang && this.lebt) this.tut(a, a + d, gang); return this._(t, d, { x, y, ...(h ? { h } : {}) }, art); }
  spring(t, x = this.x, d = 0.5, h = 260, y = this.y) { return this._(t, d, { x, y, h }, "l"); }
  dreh(t, r, d = 0.3, art = "s") { return this._(t, d, { r }, art); }
  gross(t, s, d = 0.3, art = "b") { return this._(t, d, { s }, art); }
  licht(t, o, d = 0.25) { return this._(t, d, { o }, "s"); }
  huepf(t, h = 160) { return this.spring(t, this.x, 0.42, h); }
}
class Akteur extends Stueck {
  constructor(s, o) { super(s, o); this.lebt = true; this.wer = o.wer; this.h = o.hoehe; this.b = o.b; }
  ge(t, gesicht, blick) { const l = this.o.gesicht; l.push(blick ? [r2(t), gesicht, blick] : [r2(t), gesicht]); return t; }
  // fallen: liegt danach auf der Seite, r > 0 nach rechts
  fall(t, seite = 1, d = 0.35) {
    this.ge(t + d * 0.5, this.champ ? this.o.gesicht[0][1] : "zu|strich"); this.stand = this.x;
    let x = this.x - seite * this.h * 0.42; const kopf = x + seite * this.h * 0.96; if (kopf < 120) x += 120 - kopf; if (kopf > 1280) x -= kopf - 1280; // der Kopf bleibt auf der Bühne
    const e = this._(t, d, { r: 84 * seite, y: BODEN - this.b * 0.16, x }, "i"); this.s.knall("staub", e, x + seite * this.h * 0.42, BODEN, 9); return e;
  }
  steh(t, d = 0.32, gesicht = "gross|smile") { if (!this.champ) this.ge(t + d * 0.6, gesicht); return this._(t, d, { r: 0, y: BODEN, x: this.stand ?? this.x }, "b"); }
  raus(t, seite = this.x < 700 ? -1 : 1, d = 0.8, gang = "renn") { return this.zu(t, seite < 0 ? -420 : 1820, d, { gang, art: "i" }); }
  // Spricht jeder auf seine Art: Twi und Berni reden, Pandoria auf Englisch, Polina nur Pau, die anderen machen Geräusche
  sag(t, text, { en, laut, d, x, y, leise, roh } = {}) {
    let w = text; const n = this.s.zaehl++;
    if (!roh && !this.champ && !this.mensch) { if (this.wer === "pandoria") w = en || "Hm."; else if (this.wer === "polina") w = pau(text); else if (LAUTE[this.wer]) w = LAUTE[this.wer][/\?$/.test(text) ? 2 : (n + text.length) % (this.wer === "koalaberni" ? 4 : 2)]; else if (this.wer === "teddy") { this.tut(t, t + 1.4, n % 2 ? "wink" : "nick"); return this.s.bis(t + 1.4); } }
    if (laut && w.length > 40) laut = false;
    const dauer = d ? Math.max(d, 0.63 + w.length * 0.036) : Math.min(3.6, (laut ? 0.85 : 0.75) + w.length * 0.042), von = r2(Math.max(t, this.s.redet));
    this.s.sagt.push({ wer: this.o.name, text: w, von, bis: r2(von + dauer), ...(laut ? { laut: 1 } : {}), ...(leise ? { leise: 1 } : {}), ...(x === undefined ? {} : { x }), ...(y === undefined ? {} : { y }) });
    this.s.redet = r2(von + dauer + 0.04); return this.s.bis(von + dauer);
  }
  // Sagt, was zu ihrer Rolle gehört. Wer nicht reden kann, bekommt eine Zeile auf dem Bühnenrand dazu.
  ruf(t, opt = {}) {
    const R = this.rolle, n = this.s.c.wieoft(R.name), kann = this.wer === "twi" || this.wer === "berni" || this.wer === "pandoria";
    const e = this.sag(t, R.ruf[n % R.ruf.length], { en: R.en[n % R.en.length], laut: this.wer === "twi" && R.ruf[n % R.ruf.length].length < 36, ...opt });
    if (kann) return e; return this.s.tafel(t + 0.1, `${NAMEN[this.wer]} ${this.wer === "polina" ? R.kl.replace(/\bsein(e[nmrs]?)?\b/g, "ihr$1").replace(/\ber\b/g, "sie").replace(/\bihm\b/g, "ihr").replace(/\bihn\b/g, "sie") : R.kl}.`);
  }
}

export class Szene {
  constructor(c, kulisse) { this.c = c; this.k = Array.isArray(kulisse) ? kulisse : [[0, kulisse]]; this.figuren = []; this.dinge = []; this.effekte = []; this.sagt = []; this.toene = []; this.zeilen = []; this.beben = []; this.kamera = []; this.ende = 0; this.redet = 0; this.zeile = 0; this.zaehl = 0; }
  bis(t) { this.ende = Math.max(this.ende, t); return r2(t); }
  klang(t, name, laut = 0.6, tempo = 1) { const n = gibt(name); if (n) this.toene.push([r2(Math.max(0, t)), n, laut, r2(tempo)]); return t; } // ein Geräusch, das sich nicht von selbst ergibt. Bei Schleifen ist das Letzte die Dauer
  aus(t) { this.ende = r2(Math.max(t, this.redet - 0.04, this.zeile - 0.05)); return this; } // Schluss, auch wenn im Hintergrund noch etwas zappelt
  fig(wer, x, { ge = "gross|smile", y = BODEN, b = GROSS[wer], dazu = [], spiegel, r, von, bis, zi, hut, auf, blick, name } = {}) {
    b = Math.round(b * MASS); const o = { wer, name: name || `${wer}${this.figuren.length}`, x, y, b, r, spiegel, dazu, hut, gesicht: [blick ? [0, ge, blick] : [0, ge]], tief: zi ? 0 : 1, zi, auf, hoehe: (b * GELENKE[wer].h) / 1000, ...(von === undefined ? {} : { von }), ...(bis === undefined ? {} : { bis }) };
    this.figuren.push(o); return new Akteur(this, o);
  }
  mama(x = 430, opt = {}) { const a = this.fig("berni", x, { ge: "stern|lach", ...opt, dazu: mamakostuem(this.c.me, this.c.rolle, opt.schild ?? "MAMA") }); a.rolle = this.c.rolle; return a; }
  als(wer, champion, x, opt = {}) { const R = rolleVon(champion), a = this.fig(wer, x, { ge: "wut|schrei", ...opt, name: undefined, dazu: kostuem(wer, R, { schild: opt.schild, hand: opt.hand, name: opt.name }) }); a.rolle = R; return a; }
  gegner(x = 1010, opt = {}) { return this.als(this.c.gegenspieler, this.c.G, x, opt); }
  // Riots eigenes Modell als Gast, nie von mir gemalt
  champ(name, x, { bild, b = 300, arme, beine = "steht", ...opt } = {}) { b *= 1.12; const q = b / 2, g = `${name}-${bild || CHAMPS[name][0]}`, o = { wer: name, name: `${name}${this.figuren.length}`, x, y: opt.y || BODEN, b, arme, beine, gesicht: [[0, bild || CHAMPS[name][0]]], tief: 1, stumm: 1, hoehe: champMass(g, q, beine).h, ...(opt.von === undefined ? {} : { von: opt.von }) }; this.figuren.push(o); const a = new Akteur(this, o); a.champ = true; return a; }
  mensch(wer, x, { bild, b, y = BODEN + 20 } = {}) { const o = { wer, name: `${wer}${this.figuren.length}`, x, y, b, bild, hoehe: 700, tief: 1 }; this.figuren.push(o); const a = new Akteur(this, o); a.mensch = true; a.o.gesicht = []; a.ge = (t) => t; return a; }
  ding(was, x, y, b = 160, { von, bis, r, zi, spiegel, vorne } = {}) { const o = { was, bild: sache(was) || undefined, x, y, b, r, zi: zi || (vorne ? 3000 : undefined), spiegel, ...(von === undefined ? {} : { von: r2(von) }), ...(bis === undefined ? {} : { bis: r2(bis) }) }; this.dinge.push(o); if (bis) this.bis(bis); const neu = new Stueck(this, o); if (von > 0.05) neu.toent("da", von, 1); return neu; }
  bild(s, bb, x, y, { von, bis, r, zi, p = [0, 0], auf, fest } = {}) { const o = { was: "svg", s, bb, p, x, y, r, zi, auf, fest, ...(von === undefined ? {} : { von: r2(von) }), ...(bis === undefined ? {} : { bis: r2(bis) }) }; this.dinge.push(o); return new Stueck(this, o); }
  item(id, x, y, b, opt) { return this.bild(`<rect x="-52" y="-52" width="104" height="104" rx="14" fill="#1d1322"/><image href="bilder/items/${Number(id)}.png" x="-46" y="-46" width="92" height="92"/>`.replace(/^/, `<g transform="scale(${r2(b / 100)})">`) + "</g>", [-b * 0.56, -b * 0.56, b * 1.12, b * 1.12], x, y, opt); }
  text(t, d, wort, x = 700, y = 560, b = 130, farbe = "#ffd257", r = -4) { const o = { was: "text", text: String(wort), x, y: y > 440 && y < 850 ? Math.max(395, y - 170) : y, b: Math.min(b, 1900 / Math.max(5, String(wort).length)), farbe, r, zi: 3200, von: r2(t), bis: r2(t + d) }; this.dinge.push(o); this.bis(t + d); return new Stueck(this, o); }
  knall(form, t, x = 700, y = 1200, n = 14) { this.effekte.push({ art: form, bei: r2(t), x: r2(x), y: r2(y), n }); this.bis(t + 0.6); return t; }
  wetter(art, von, bis, opt = {}) { this.effekte.push({ art, von: r2(von), bis: r2(bis), ...opt }); return this.bis(bis); }
  rums(t, k = 1) { this.beben.push([r2(t), r2(t + 0.35), k]); return t; }
  nah(t, x, y, s = 1.3, d = 0.4) { this.kamera.push([r2(t), this.kamera.at(-1)?.[1] || { x: 700, y: 850, s: 1 }], [r2(t + d), { x, y, s }]); return t + d; }
  tafel(t, text, d) { const von = r2(Math.max(t, this.zeile)), l = d || Math.min(4, 0.9 + text.length * 0.04); this.zeilen.push({ text, von, bis: r2(von + l) }); this.zeile = r2(von + l + 0.05); return this.bis(von + l); }
}

// ---------- Angriffe: zwanzig Arten, jede kann treffen oder danebengehen ----------
const FARBE = { licht: "#fff3a8", blitz: "#ffe14d", stern: "#ffe9b0", ball: "#c9a6ff", feder: "#fff3c4", schatten: "#8f7be8", nagel: "#ffb84d" };
// Was man beim Angriff hört, dazu das, was von selbst entsteht
const ANGRIFFTON = { strahl: [0.4, "zapp"], haken: [0.35, "kette"], feuer: [0.3, "streichholz"], eis: [0.4, "klirr"], zauber: [0.35, "zauber"], weg: [0.2, "puff"], welle: [0.4, "platscher"], wolke: [0.35, "spruehen"], klon: [0.25, "puff"], schild: [0.65, "blech"], falle: [0.45, "schloss_auf"], hand: [0.8, "flutsch"] };
export function angriff(s, t, A, B, R, trifft) {
  const v = Math.sign(B.x - A.x) || -1, f = R.flug, ax = A.x + v * A.b * 0.42, ay = BODEN - A.h * 0.55, bx = B.x, by = BODEN - B.h * 0.5, hinter = grenz(B.x + v * 260, 130, 1270);
  const weh = (z, k = 1) => { s.knall("stern", z, bx, by, 14); s.rums(z, 0.7 * k); if (!B.champ) B.ge(z, "kneif|zaehne"); return B.fall(z + 0.05, v); };
  const aus = (z) => { if (!B.champ) { B.ge(z, "schock|o"); B.ge(z + 0.5, "froh|lach"); } return B.spring(z, B.x, 0.55, 330); };
  const fl = (z, x0, y0, x1, y1, d, b = 130, opt = {}) => { const o = s.ding(f, x0, y0, b, { von: z, bis: z + d + 0.12, vorne: 1, spiegel: v < 0 && ["pfeil", "speer", "stachel", "nagel", "fisch", "rakete", "kraehe"].includes(f) }); o._(z + 0.05, d, { x: x1, y: y1, ...(opt.h ? { h: opt.h } : {}), ...(opt.dreh ? { r: opt.dreh } : {}) }, opt.art || "l"); return z + d; };
  A.tut(t, t + 0.35, "schrei", 0.5); const ton = ANGRIFFTON[R.art]; if (ton) s.klang(t + ton[0], ton[1], 0.6);
  switch (R.art) {
    case "geschoss": { let z = t + 0.3; for (let i = 0; i < 3; i++) fl(z + i * 0.22, ax, ay, trifft ? bx : hinter + v * 700, trifft ? by - 40 + i * 40 : by - 160 + i * 60, trifft ? 0.38 : 0.6, 110); A.tut(z, z + 0.8, "boxen", 0.6); return trifft ? weh(z + 0.75) : aus(z + 0.1); }
    case "wurf": { const z = fl(t + 0.35, ax, ay - 60, trifft ? bx : hinter + v * 400, trifft ? by : BODEN - 40, 0.75, 190, { h: 330, dreh: v * 540 }); return trifft ? weh(z) : (B.ge(z - 0.5, "gross|o", [0, -1]), s.knall("staub", z, hinter, BODEN, 8), B.tut(z, z + 0.7, "nein"), z + 0.7); }
    case "strahl": { const z = t + 0.4, l = Math.abs((trifft ? bx : hinter + v * 700) - ax), c = FARBE[f] || "#fff3a8"; const o = s.bild(`<path d="M0 -26L${v * l} -92V92L0 26Z" fill="${c}" stroke="none" opacity=".85"/><path d="M0 -12L${v * l} -44V44L0 12Z" fill="#fff" stroke="none" opacity=".9"/>`, [v < 0 ? -l : 0, -100, l, 200], ax, trifft ? ay : ay - 190, { von: z, bis: z + 0.75, zi: 2900 }); o.tut(z, z + 0.75, "zitter", 0.6); s.rums(z, 1); return trifft ? weh(z + 0.3) : (B._(z - 0.15, 0.2, { s: 0.55 }, "b"), B.ge(z, "schock|o"), B._(z + 0.85, 0.3, { s: 1 }, "b")); }
    case "haken": { const z = t + 0.3, zx = trifft ? bx : hinter; const o = s.ding(f, ax, ay, 170, { von: z, bis: z + 1.25, vorne: 1, spiegel: v < 0 }); o._(z, 0.35, { x: zx, y: by }, "o");
      if (trifft) { const nah = A.x - v * -1 * -300; o._(z + 0.45, 0.6, { x: A.x + v * 330, y: by }, "i"); B.ge(z + 0.35, "schock|schrei"); B.zu(z + 0.45, A.x + v * 330, 0.6, { gang: "strampel", art: "i" }); return B.tut(z + 1.05, z + 1.5, "zitter", nah ? 1 : 1); }
      const was = s.c.wahl(["sofa", "kuehlschrank", "stiefel", "kissen", "torte", "busch", "bett"], "hakenfang"), g = s.ding(was, zx + v * 900, BODEN - 120, 260, { von: z + 0.3, vorne: 1 }); o._(z + 0.4, 0.55, { x: A.x + v * 300, y: by }, "i"); g._(z + 0.4, 0.55, { x: A.x + v * 300 }, "i"); s.knall("staub", z + 0.95, A.x + v * 280, BODEN, 10); if (!A.champ) A.ge(z + 1, "schiel|o"); B.spring(z + 0.1, B.x, 0.5, 300); return z + 1.5; }
    case "sprung": { const z = A.spring(t + 0.2, trifft ? bx - v * 90 : bx, 0.75, 560); s.knall("staub", z, bx, BODEN, 16); s.rums(z, 1.4); if (trifft) { B.tut(z - 0.05, z + 1, "platt"); if (!B.champ) B.ge(z, "wirr|welle"); A.spring(z + 0.3, A.x - v * 420, 0.5, 260); return z + 1.05; } B.spring(z - 0.45, grenz(bx + v * 240, 150, 1250), 0.42, 200); A.ge(z, A.champ ? A.o.gesicht[0][1] : "wirr|welle"); A.tut(z, z + 0.8, "platt", 0.8); return z + 0.9; }
    case "dreh": { const z = t + 0.2; A.tut(z, z + 1.05, "kreisel"); const e = A.zu(z, trifft ? bx - v * 200 : bx - v * 120, 0.9, { gang: "", art: "l" }); s.wetter("wind", z, e, { n: 8, r: [200, 900, 1000, 500], rueck: v < 0 }); if (trifft) return weh(e - 0.1); B.zu(e - 0.45, grenz(bx + v * 250, 150, 1250), 0.35, { gang: "renn" }); A.ge(e, A.champ ? A.o.gesicht[0][1] : "wirr|zunge"); return A.tut(e, e + 0.9, "wackel", 1.6); }
    case "feuer": { let z = t + 0.3; for (let i = 0; i < 4; i++) { const x = ax + v * i * (Math.abs(bx - ax) / 3.2) * (trifft ? 1 : 0.7); s.ding(f, x, BODEN - 90, 170 + i * 20, { von: z + i * 0.16, bis: z + 1.2 + i * 0.05, vorne: 1 }).tut(z + i * 0.16, z + 1.2, "puls"); } if (trifft) { if (!B.champ) B.ge(z + 0.55, "schock|schrei"); s.wetter("dampf", z + 0.5, z + 1.6, { n: 8, r: [bx - 130, by - 300, 260, 500], farben: ["#8d86a0"] }); B.tut(z + 0.5, z + 1.5, "strampel"); return B.spring(z + 0.5, B.x, 0.5, 300); } if (!A.champ) A.ge(z + 0.8, "schock|o"); A.tut(z + 0.8, z + 1.5, "strampel", 0.8); return z + 1.5; }
    case "eis": { const Z = trifft ? B : A, z = t + 0.4; fl(t + 0.1, ax, ay, trifft ? bx : ax - v * 60, trifft ? by : ay - 200, 0.3, 140); if (!Z.champ) Z.ge(z, "schock|zaehne"); const h = Z.h * 1.12, b = Z.b * 1.15; s.bild(`<rect x="${-b / 2}" y="${-h}" width="${b}" height="${h}" rx="40" fill="#bfeaff" fill-opacity=".6"/><path d="M${-b * 0.3} ${-h * 0.85}L${-b * 0.1} ${-h * 0.95}M${-b * 0.32} ${-h * 0.6}L${b * 0.02} ${-h * 0.88}" stroke="#fff" stroke-width="16" fill="none"/>`, [-b / 2 - 10, -h - 10, b + 20, h + 20], Z.x, BODEN + 8, { von: z, bis: z + 1.3, zi: 2800 }); s.knall("tropfen", z + 1.3, Z.x, BODEN - Z.h * 0.5, 18); return Z.tut(z + 1.3, z + 1.9, "zitter"); }
    case "zauber": { const Z = trifft ? B : A, z = t + 0.35; s.effekte.push({ art: "sterne", von: r2(z), bis: r2(z + 0.7), r: [Z.x - 220, BODEN - 620, 440, 600], n: 14, g: 16, farben: ["#ffd257", "#ff8fd0"] }); fl(z - 0.2, ax, ay, Z.x, BODEN - Z.h * 0.6, 0.4, 130, { h: 120 }); s.knall("stern", z + 0.3, Z.x, by, 16); if (!Z.champ) Z.ge(z + 0.3, "schock|o"); Z._(z + 0.3, 0.3, { s: 0.36 }, "b"); Z.tut(z + 0.7, z + 1.6, "huepf", 1.4); return Z._(z + 1.7, 0.3, { s: 1 }, "b"); }
    case "weg": { const z = t + 0.2; s.knall("staub", z, A.x, BODEN - 180, 18); A._(z, 0.12, { o: 0, s: 0.3 }, "s"); const zx = trifft ? grenz(bx + v * 250, 140, 1260) : A.x; A._(z + 0.6, 0.02, { x: zx, y: trifft ? BODEN : 420, r: trifft ? 0 : 180 }, "l"); s.knall("staub", z + 0.65, zx, (trifft ? BODEN - 180 : 500), 14); A._(z + 0.65, 0.15, { o: 1, s: 1 }, "b"); if (trifft) { B.ge(z + 0.6, B.champ ? B.o.gesicht[0][1] : "gross|o", [-v, 0]); A.tut(z + 0.9, z + 1.4, "stups", 1.3); B.ge(z + 1, B.champ ? B.o.gesicht[0][1] : "schock|schrei"); return B.spring(z + 1, grenz(B.x - v * 60, 140, 1260), 0.5, 380); } if (!A.champ) A.ge(z + 0.8, "schiel|o"); A.tut(z + 0.8, z + 1.4, "zitter"); const e = A._(z + 1.4, 0.4, { y: BODEN, r: 360 }, "i"); s.knall("staub", e, A.x, BODEN, 14); s.rums(e, 1); return A._(e, 0.02, { r: 0 }, "l"); }
    case "welle": { const z = t + 0.3, w = s.bild('<path d="M-420 260C-380 -40 -180 -300 90 -300C250 -290 310 -160 200 -110C170 -170 60 -170 40 -60C30 60 200 170 420 260Z" fill="#7fd0ff"/><path d="M-300 250C-260 60 -120 -120 40 -200M-160 250C-140 130 -70 20 0 -40" stroke="#fff" stroke-width="18" fill="none"/>', [-440, -320, 880, 600], ax - v * 200, BODEN - 200, { von: z, bis: z + 1.3, zi: 2700 }); if (v > 0) w.o.spiegel = 1; w._(z, 1.2, { x: v < 0 ? -500 : 1900 }, "l"); if (trifft) { B.ge(z + 0.35, B.champ ? B.o.gesicht[0][1] : "schock|schrei"); const e = B.zu(z + 0.4, grenz(bx + v * 280, 160, 1240), 0.6, { gang: "strampel" }); return B.tut(e, e + 0.6, "zitter"); } B.ge(z + 0.3, B.champ ? B.o.gesicht[0][1] : "stern|lach"); return B._(z + 0.35, 0.8, { y: BODEN - 1, h: 380 }, "l"); }
    case "wind": { const Z = trifft ? B : A, q = trifft ? v : -v, z = t + 0.3; s.wetter("wind", z, z + 1.2, { n: 18, r: [0, 800, 1400, 700], rueck: q < 0 }); if (!Z.champ) Z.ge(z + 0.2, "kneif|schrei"); Z.tut(z + 0.2, z + 1.1, "strampel", 0.8); return Z.zu(z + 0.15, grenz(Z.x + q * 260, 150, 1250), 0.9, { gang: "" }); }
    case "musik": { const z = t + 0.2; s.wetter("noten", z, z + 1.7, { n: 12, r: [Math.min(ax, bx), 700, Math.abs(bx - ax) + 100, 600] }); A.tut(z, z + 1.6, "dirigier"); if (!B.champ) B.ge(z + 0.4, trifft ? "kneif|zaehne" : "herz|lach"); return B.tut(z + 0.4, z + 1.7, trifft ? "zitter" : "tanz"); }
    case "wolke": { const Z = trifft ? B : A, z = t + 0.3; s.wetter("dampf", z, z + 1.8, { n: 18, g: 30, r: [Z.x - 260, BODEN - 700, 520, 700], farben: ["#b8e07a"] }); if (!Z.champ) { Z.ge(z + 0.3, "kneif|zunge"); Z.ge(z + 1.4, "wirr|welle"); } Z.tut(z + 0.3, z + 1.3, "schnauf", 1.6); return Z.tut(z + 1.3, z + 1.9, "wackel"); }
    case "schlaf": { const Z = trifft ? B : A, z = t + 0.4; fl(t + 0.1, ax, ay, trifft ? bx : ax - v * 40, trifft ? by - 100 : ay - 200, 0.35, 120); if (!Z.champ) Z.ge(z, "zu|o"); s.wetter("zzz", z, z + 1.7, { r: [Z.x - 40, BODEN - Z.h - 260, 200, 320] }); Z.tut(z, z + 1.7, "schlaf", 1.3); if (!Z.champ) Z.ge(z + 1.7, "schock|o"); return z + 1.8; }
    case "klon": { const z = t + 0.25; s.knall("staub", z, A.x + v * 200, BODEN - 150, 14); const K = s.als(A.wer, R.name, A.x + v * 230, { ge: "schiel|lach", von: z, bis: z + 1.9 }); if (!A.champ) A.ge(z, "schiel|lach"); K.tut(z + 0.3, z + 1.8, "tanz"); A.tut(z + 0.3, z + 1.8, "tanz"); if (!B.champ) { B.ge(z + 0.3, "gross|o", [1, 0]); B.ge(z + 0.8, "gross|o", [-1, 0]); B.ge(z + 1.3, trifft ? "wirr|welle" : "froh|lach"); } return z + 1.95; }
    case "schild": { const z = t + 0.2, o = s.ding(R.hand, A.x + v * 200, BODEN - 200, 420, { von: z, bis: z + 1.6, vorne: 1 }); if (!A.champ) A.ge(z, "froh|lach"); const e = B.zu(z + 0.3, A.x + v * 400, 0.45, { gang: "renn", art: "i" }); s.knall("stern", e, A.x + v * 330, by, 12); s.rums(e); o.tut(e, e + 0.5, "zitter"); if (!B.champ) B.ge(e, "wirr|welle"); return B.spring(e, grenz(bx, 150, 1250), 0.45, 200); }
    case "falle": { const Z = trifft ? B : A, z = t + 0.4; for (let i = 0; i < 5; i++) s.ding(f, Z.x - 240 + i * 120, BODEN - (i % 2 ? 40 : 90), 130, { von: z + i * 0.06, bis: z + 1.8, vorne: 1 }).tut(z, z + 1.8, "wackel"); if (!Z.champ) Z.ge(z + 0.2, "schock|o", [0, 0.8]); Z.tut(z + 0.4, z + 1.7, "strampel", 0.7); s.text(z + 0.5, 1.2, "FEST!", Z.x, BODEN - Z.h - 90, 90, "#8effc9"); return z + 1.8; }
    case "biss": { const z = A.zu(t + 0.15, bx - v * 230, 0.45, { gang: "renn", art: "i" }); s.text(z, 0.8, "HAPS!", bx - v * 60, by - 250, 120, "#ff8fb5"); A.tut(z, z + 0.9, "iss"); if (trifft) { if (!B.champ) B.ge(z, "schock|schrei"); return B.spring(z + 0.05, grenz(bx + v * 160, 150, 1250), 0.55, 380); } const o = s.ding("stiefel", bx - v * 80, by + 60, 170, { von: z - 0.1, bis: z + 1.1, vorne: 1 }); o.tut(z, z + 1, "zitter"); B.spring(z - 0.3, grenz(bx + v * 220, 150, 1250), 0.4, 250); if (!A.champ) A.ge(z + 0.3, "wirr|zunge"); return z + 1.1; }
    default: { // hand
      const z = A.zu(t + 0.15, bx - v * 260, 0.6, { gang: "stampf" }); if (trifft) { if (!B.champ) B.ge(z, "schock|o"); B._(z + 0.1, 0.3, { y: BODEN - 260 }, "o"); B.tut(z + 0.2, z + 0.9, "strampel"); A.tut(z + 0.1, z + 0.9, "halt"); const e = B._(z + 0.95, 0.4, { y: BODEN, x: grenz(bx + v * 160, 150, 1250) }, "i"); s.knall("staub", e, B.x, BODEN, 12); s.rums(e); return e + 0.2; }
      if (!A.champ) A.ge(z + 0.2, "herz|smile"); if (!B.champ) B.ge(z + 0.2, "froh|smile"); s.wetter("herzen", z + 0.2, z + 1.4, { n: 7, r: [bx - v * 130 - 150, by - 350, 300, 400] }); return A.tut(z + 0.2, z + 1.4, "umarm"); }
  }
}

// ---------- Vorhang, Bühne, Übergänge ----------
const heller = (f, q) => "#" + [1, 3, 5].map((i) => Math.round(grenz(parseInt(f.slice(i, i + 2), 16) * (q < 0 ? 1 + q : 1 - q) + (q > 0 ? 255 * q : 0), 0, 255)).toString(16).padStart(2, "0")).join("");
export const MUSTER = ["samt", "streifen", "punkte", "sterne", "karo", "herzen", "wolken"];
function stoff(f, m) {
  const dunkel = heller(f, -0.32), hell = heller(f, 0.22), zwei = heller(f, 0.62);
  let s = `<rect x="-20" y="-20" width="760" height="1760" fill="${f}"/>`;
  const raster = (n, g) => { let a = ""; for (let y = 0; y < 13; y++) for (let x = 0; x < 6; x++) a += `<g transform="translate(${50 + x * 125 + (y % 2 ? 62 : 0)} ${80 + y * 130})">${g}</g>`; return a; };
  if (m === "streifen") for (let i = 0; i < 6; i++) s += `<rect x="${i * 120}" y="-20" width="60" height="1760" fill="${zwei}" stroke="none"/>`;
  if (m === "karo") { for (let i = 0; i < 6; i++) s += `<rect x="${i * 120}" y="-20" width="60" height="1760" fill="${zwei}" fill-opacity=".45" stroke="none"/>`; for (let i = 0; i < 15; i++) s += `<rect x="-20" y="${i * 120}" width="760" height="60" fill="${zwei}" fill-opacity=".45" stroke="none"/>`; }
  if (m === "punkte") s += raster(1, `<circle r="24" fill="${zwei}" stroke="none"/>`);
  if (m === "sterne") s += raster(1, `<path d="M0 -34L10 -11L34 -10L15 7L21 32L0 18L-21 32L-15 7L-34 -10L-10 -11Z" fill="${zwei}" stroke="none"/>`);
  if (m === "herzen") s += raster(1, `<path transform="scale(.75)" d="M0 32C-52 0 -46 -42 -22 -42C-8 -42 0 -30 0 -24C0 -30 8 -42 22 -42C46 -42 52 0 0 32Z" fill="${zwei}" stroke="none"/>`);
  if (m === "wolken") s += raster(1, `<path d="M-42 18C-60 16 -58 -10 -38 -10C-36 -34 0 -38 8 -18C30 -28 52 -8 38 18Z" fill="${zwei}" stroke="none"/>`);
  for (let i = 0; i < 5; i++) s += `<path d="M${70 + i * 145} -20C${90 + i * 145} 500 ${50 + i * 145} 1000 ${74 + i * 145} 1740" stroke="${dunkel}" stroke-width="16" fill="none" opacity=".55"/><path d="M${110 + i * 145} -20C${130 + i * 145} 500 ${96 + i * 145} 1000 ${112 + i * 145} 1740" stroke="${hell}" stroke-width="9" fill="none" opacity=".6"/>`;
  return `${s}<path d="M716 -20V1740" stroke-width="10"/>`;
}
const gold = "#ffcf4d";
function borte(f, art) {
  const d = heller(f, -0.2);
  let s = "";
  if (art % 3 === 0) for (let i = 0; i < 8; i++) s += `<path d="M${i * 175 - 4} -20V70Q${i * 175 + 87} 190 ${i * 175 + 179} 70V-20Z" fill="${i % 2 ? f : d}"/><path d="M${i * 175 - 4} 70Q${i * 175 + 87} 190 ${i * 175 + 179} 70" fill="none" stroke="${gold}" stroke-width="10"/>`;
  else if (art % 3 === 1) for (let i = 0; i < 10; i++) s += `<path d="M${i * 140 - 2} -20V60L${i * 140 + 70} 150L${i * 140 + 142} 60V-20Z" fill="${[f, "#fff6ee", d][i % 3]}"/><circle cx="${i * 140 + 70}" cy="152" r="14" fill="${gold}"/>`;
  else { s += `<path d="M-20 -20H1420V52Q1340 110 1260 60Q1140 130 1020 64Q900 134 780 66Q700 100 620 66Q500 134 380 64Q260 130 140 60Q60 110 -20 52Z" fill="${d}"/>`; for (let i = 0; i < 12; i++) s += `<circle cx="${50 + i * 118}" cy="${96 + (i % 2 ? 22 : 0)}" r="17" fill="${["#ffd257", "#ff8fb5", "#7fd6ff", "#8ee07a"][i % 4]}"/>`; s += `<path d="M-10 70${Array.from({ length: 12 }, (_, i) => `Q${i * 118 - 5} ${110 + (i % 2 ? 26 : 0)} ${50 + i * 118} ${84 + (i % 2 ? 22 : 0)}`).join("")}" fill="none" stroke-width="5"/>`; }
  return s;
}
const lippe = (f, art) => `<rect x="-20" y="1556" width="1440" height="170" fill="${["#8a5230", "#6b4a8f", "#4a3f5c", "#a5653a"][art % 4]}"/><path d="M-20 1574H1420" stroke="${gold}" stroke-width="12"/>` + Array.from({ length: 9 }, (_, i) => `<path d="M${60 + i * 160 - 34} 1560a34 34 0 0 1 68 0Z" fill="${gold}"/>`).join("");

const maske = (t) => t.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
function umbruch(t, n = 47) { if (t.length <= n) return [t]; const w = t.split(" "), h = t.length / 2; let a = ""; while (w.length && (a.length + w[0].length / 2 < h)) a += (a ? " " : "") + w.shift(); return [a, w.join(" ")]; }

// Alle Szenen hintereinander, dazwischen Vorhang, Blende oder ein schneller Schnitt
export function auffuehrung(szenen, { farbe, muster, art, nachspiel = 14, wechsel = [] }) {
  const D = { figuren: [], dinge: [], effekte: [], sagt: [], ton: [], beben: [], kamera: [], kulisse: [], oben: 215, seite: 84, bl: [[-9, 700, 900]] }, marken = [], zu = [];
  let t = 0;
  szenen.forEach((s, i) => {
    const art_ = i ? wechsel[i - 1] || "vorhang" : "auf", vor = i === 0 ? 0.55 : art_ === "vorhang" ? 0.95 : 0.42, auf = i === 0 ? 0.15 : art_ === "vorhang" ? 0.55 : 0; // auf: ab hier geht der Vorhang auf
    const letzte = i === szenen.length - 1, anfang = r2(t + vor), schnitt = r2(t + (art_ === "vorhang" ? 0.5 : art_ === "auf" ? 0 : 0.42)), laenge = s.ende + (letzte ? 0.2 : 0.25), ende = r2(anfang + laenge), bis = letzte ? ende + nachspiel : ende + (wechsel[i] === "blende" ? 0.42 : 0.5);
    if (art_ === "vorhang") zu.push([r2(t), r2(t + auf)]); else if (art_ === "blende") D.bl.push([r2(t + 0.42), 700, 1000]);
    marken.push(i ? schnitt : 0);
    const m = (x) => r2(anfang + x), zeit = (o) => ({ von: o.von === undefined ? schnitt : m(o.von), bis: o.bis === undefined || (letzte && o.bis >= s.ende - 0.02) ? r2(bis) : m(o.bis), auf: o.von === undefined ? 0 : o.auf });
    const wege = (l) => l.map(([x, z, a], n) => [n ? m(x) : schnitt, z, a]);
    for (const [x, k] of s.k) D.kulisse.push([x ? m(x) : schnitt, k]);
    for (const f of s.figuren) D.figuren.push({ ...f, name: `${i}.${f.name}`, ...zeit(f), weg: wege(f.weg), gesten: f.gesten.map(([a, b, g, k]) => [m(a), letzte && b >= s.ende - 0.35 ? r2(bis) : m(b), g, k]), gesicht: f.gesicht?.length ? f.gesicht.map(([x, g, bl], n) => (bl ? [n ? m(x) : 0, g, bl] : [n ? m(x) : 0, g])).sort((a, b) => a[0] - b[0]) : undefined });
    for (const o of s.dinge) D.dinge.push({ ...o, ...zeit(o), weg: wege(o.weg || [[0, {}]]), gesten: (o.gesten || []).map(([a, b, g, k]) => [m(a), letzte && b >= s.ende - 0.35 ? r2(bis) : m(b), g, k]) });
    for (const e of s.effekte) D.effekte.push(e.bei === undefined ? { ...e, von: m(e.von), bis: letzte && e.bis >= s.ende - 0.35 ? r2(bis) : m(e.bis) } : { ...e, bei: m(e.bei) });
    for (const x of s.sagt) D.sagt.push({ ...x, wer: `${i}.${x.wer}`, von: m(x.von), bis: m(x.bis) });
    for (const [x, ...rest] of s.toene) D.ton.push([m(x), ...rest]);
    for (const [a, b, k] of s.beben) D.beben.push([m(a), m(b), k]);
    if (s.kamera.length) { D.kamera.push([schnitt, 700, 850, 1, "-"]); for (const [x, z] of s.kamera) D.kamera.push([m(x), z.x, z.y, z.s]); D.kamera.push([r2(bis - 0.02), 700, 850, 1, "-"]); }
    for (const z of s.zeilen) { const l = umbruch(z.text), g = Math.min(58, 1290 / Math.max(...l.map((x) => x.length)) / 0.5); D.dinge.push({ was: "svg", s: l.map((x, n) => `<text x="700" y="${r2(l.length > 1 ? 1624 + n * 56 : 1654)}" font-family="Gabarito" font-weight="800" font-size="${r2(Math.min(g, l.length > 1 ? 50 : 58))}" text-anchor="middle" fill="#fff6e4" stroke="none">${maske(x)}</text>`).join(""), bb: [0, 1580, 1400, 118], p: [700, 1640], fest: 1, x: 700, y: 1640, von: m(z.von), bis: m(z.bis), auf: 0 }); }
    t = ende;
  });
  const ende = t, d = r2(ende + nachspiel);
  D.dauer = d; D.kulisse = D.kulisse.sort((a, b) => a[0] - b[0]); D.sagt.sort((a, b) => a.von - b.von);
  // Der Vorhang besteht aus zwei Hälften, die sich am Rand zusammenschieben. Zusammengeschoben sind sie der Rand der Bühne.
  const offen = 0.115, keys = (r) => { const l = [[0, { w: 1 * r }], [0.15, { w: 1 * r }], [0.75, { w: offen * r }, "o"]]; for (const [a, b] of zu) l.push([a, { w: offen * r }], [a + 0.42, { w: 1 * r }, "s"], [b, { w: 1 * r }], [b + 0.5, { w: offen * r }, "s"]); return l; };
  const tuch = stoff(farbe, muster);
  for (const r of [1, -1]) D.dinge.push({ was: "svg", s: tuch, bb: [-20, -20, 760, 1760], p: [0, 850], x: r > 0 ? 0 : 1400, y: 850, fest: 1, zi: 20, weg: keys(r) });
  D.dinge.push({ was: "svg", s: borte(farbe, art) + lippe(farbe, art), bb: [-20, -20, 1440, 1760], p: [700, 850], x: 700, y: 850, fest: 1, zi: 30, weg: [[0, {}]] });
  for (const o of D.dinge) if (o.fest && !o.zi) o.zi = 40;
  D.ton.sort((a, b) => a[0] - b[0]); return { D, marken, ende: r2(ende), dauer: d, sieg: szenen.length > 2 ? szenen[0].c?.sieg : undefined };
}
// Vor jeder Vorstellung klingt es anders, vor dem Applaus nach Sieg oder nach Schade
const AUFTAKT = ["tusch", "jingle_froh", "gong", "trommel", "jingle_spannend", "glocke"], SCHLUSS = { true: ["jingle_sieg", "tada", "troete"], false: ["jingle_ohje", "traurig", "ohno"] };
export const filmAus = (stueck, extra) => {
  const f = baueFilm(stueck.D, extra), nr = stueck.nummer || 0, m = stueck.marken || [], s = SCHLUSS[stueck.sieg];
  return { ...f, p: 3, ton: [...(f.ton || []), [0.15, AUFTAKT[nr % AUFTAKT.length], 0.5], ...(s && m.length > 2 ? [[m.at(-2) + 0.7, s[nr % s.length], 0.6]] : []), [(m.at(-1) ?? 0) + 0.8, "applaus", 0.8]] };
};
export { farbeVon };
