// Macht aus einem einfachen Drehbuch einen Film für mythisch.js. Benutzt für die Tageszeitung, beschrieben in werkzeug/zeitung/ANLEITUNG.md.
// Raster 1400 x 1700, in der Zeitung zu sehen ist y von 330 bis 1530. Wer steht, steht meist auf y = 1420 bis 1480.
import { ARM, BEIN, champMass, GESTEN, lies, spur } from "./mythisch.js";
import { GELENKE } from "./gelenke.js";
import { hut, HUETE, PUPPEN } from "./puppen.js";
import { BILDER } from "./stickerbilder.js";
import { DINGE, dingsvg } from "./requisiten.js";
import { KLAENGE } from "./klangliste.js";

export const KULISSEN = ["zimmer", "nacht", "wiese", "wald", "strand", "stadt", "stadtnacht", "weltall", "buehne", "gericht", "klasse", "unterwasser", "wueste", "winter", "vulkan", "museum", "bad", "laden", "lane", "disco", "labor", "halle", "jahrmarkt", "drachengrube", "dschungel", "nachtwald", "basis", "brunnen", "fluss", "kueche", "manege", "boxring", "redaktion", "abend", "regen", "kino", "strasse", "burg", "restaurant", "garderobe", "flugzeug", "schiff", "zug", "friseur", "turnhalle", "praxis", "wolken", "garten", "dachboden", "spielplatz", "hoehle", "aufzug", "camping", "buero", "baeckerei", "bibliothek"];
export const CHAMPS = { neeko: "froh lacht wow wut spaeht traum backt normal", vex: "nerv muede kapuze clown torte party krikel", amumu: "wein traurig gross medaille geschenk feuer kanne", morgana: "streng chibi klein zwinkert blick hexe" };
for (const n in CHAMPS) CHAMPS[n] = CHAMPS[n].split(" ");
// Menschen und Kater gibt es nur auf Geräten mit Zugangscode, ihre Bilder liegen verschlüsselt bei den Karten
export const LEUTE = { sharon: [584, 1011], dario: [584, 1250] }, KATER = ["fred", "duff"];
// Mehrere Bilder derselben Person. Steht im Drehbuch keins dabei, wechseln sich einige davon ab, immer gleich hoch.
export const BILD_SHARON = { stand: LEUTE.sharon, ganz: [444, 881], sitzt: [584, 784], boden: [664, 633], park: [524, 550], treppe: [724, 650], schal: [584, 721], pelz: [544, 696], kappe: [624, 731], blick: [584, 601], hand: [624, 824], handr: [624, 824], zunge: [564, 665], peace: [504, 719], haengt: [624, 834], lehnt: [564, 757], schnute: [584, 621], bowling: [504, 817], huefte: [539, 1200], wiese: [539, 1093], stufen: [592, 1049], greif: [757, 935], ausschau: [635, 1118], seite: [556, 1423], fenster: [574, 1619], bruecke: [444, 1137], zopf: [482, 907], zeigt: [602, 769], prost: [711, 868], tisch: [598, 747], doppel: [757, 673], cola: [574, 808], sofa: [574, 595], schlaf: [482, 793], kuschel: [556, 803], zwei: [574, 776], praxis: [924, 680], umarm: [684, 551], kapuze: [624, 461], locken: [556, 600], frech: [574, 465], denk: [447, 440], stuhl: [447, 469], herz: [444, 670], boese: [444, 631], halte: [444, 520], musik: [444, 789], trikot: [444, 503] };
export const BILD_DARIO = { stand: LEUTE.dario, jacke: [424, 836], hocke: [484, 886], bus: [564, 882], weste: [444, 561], nah: [444, 683], grins: [444, 597], dose: [444, 567], bruecke: [592, 1155] };
export const POSEN = { sharon: BILD_SHARON, dario: BILD_DARIO };
const DATEI = { sharon: { stand: "m-sharon", schal: "m-szug", kappe: "m-scap" }, dario: { stand: "m-dario", jacke: "m-dsteht" } }, WECHSEL = { sharon: ["stand", "ganz", "huefte", "wiese", "stufen", "ausschau"], dario: ["stand", "jacke", "hocke"] };
const datei = (w, n) => DATEI[w][n] || `m-${w[0]}${n}`;
// Ohne „posen“ im Drehbuch wechselt das Bild von selbst, immer unter ähnlichen Bildern und mit gleich großem Kopf. „"posen": []“ schaltet das ab.
const KOPF = { sharon: { stand: 0.24, ganz: 0.235, haengt: 0.23, boden: 0.26, sitzt: 0.31, park: 0.26, lehnt: 0.27, peace: 0.23, schal: 0.47, blick: 0.48, zunge: 0.5, schnute: 0.48, huefte: 0.32, wiese: 0.32, stufen: 0.29, greif: 0.225, ausschau: 0.27, seite: 0.31, zeigt: 0.285, prost: 0.24, tisch: 0.287, cola: 0.3, frech: 0.3, denk: 0.39, stuhl: 0.39, herz: 0.4, boese: 0.48, halte: 0.47, trikot: 0.45 }, dario: { stand: 0.2, jacke: 0.22, hocke: 0.36, weste: 0.5, nah: 0.7, grins: 0.74, dose: 0.56 } };
const REIHEN = { sharon: [["stand", "huefte", "greif", "ganz", "wiese", "stufen", "ausschau", "seite", "boden"], ["lehnt", "zeigt", "peace", "prost", "sitzt", "tisch", "cola", "park"], ["zunge", "denk", "schnute", "herz", "blick", "stuhl", "boese", "halte", "trikot", "schal", "frech"]], dario: [["stand", "jacke", "hocke"], ["weste", "grins", "nah", "dose"]] };
export function vonSelbst(w, n, b, von, bis) {
  const r = REIHEN[w].find((x) => x.includes(n)), aus = []; if (!r || bis - von < 4) return aus;
  const zeit = (t) => Math.round(t * 10) / 10, neu = (t, m) => aus.push([zeit(t), m, Math.round((b * KOPF[w][n]) / KOPF[w][m])]);
  let t = von + 1.7, i = r.indexOf(n) + 1; for (; t < bis - 2; t += 1.9) { if (r[i % r.length] === n) i++; neu(t, r[i++ % r.length]); }
  neu(Math.min(t, bis - 0.6), n); return aus;
}
const streu = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
const KURZ = { koala: "koalaberni", charlie: "jamescharlie", james: "jamescharlie", "duffduff": "duff" };
export const AUGEN = ["gross", "wut", "halb", "traurig", "traene", "schock", "schiel", "herz", "stern", "froh", "zu", "kneif", "wirr"];
export const MUENDER = ["lach", "schrei", "o", "strich", "schief", "welle", "sad", "smile", "zunge", "zaehne"];
export const EFFEKTE = ["konfetti", "herzen", "schnee", "regen", "noten", "blasen", "sterne", "zzz", "dampf", "wind", "blatt"], KNALLE = ["staub", "stern", "herz", "fetzen", "tropfen"];
export const WERFORM = (w) => KURZ[w] || w;

const r1 = (n) => Math.round(n * 10) / 10, esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const weg = (l) => (l || []).map(([t, z = {}, art = "s"]) => [t, z, art]);
const FARBE = { konfetti: ["#ff5d8f", "#7fd6ff", "#ffd257", "#8ee07a"], herzen: ["#ff5d8f", "#ff9ccb"], noten: ["#fff", "#ffd257"], sterne: ["#fff3c4"], dampf: ["#fff"], blasen: ["#dff6ff"], blatt: ["#e08a3c", "#c9563a", "#e8b84a"], regen: ["#9fd6f5"], schnee: ["#fff"], wind: ["#fff"], zzz: ["#fff"] };

// ---------- Sprechblasen ----------
const breite = (t, g, laut) => [...t].reduce((n, c) => n + (/[A-ZÄÖÜMW]/.test(c) ? 0.68 : /[il.,!'’ ]/.test(c) ? 0.3 : 0.54), 0) * g * (laut ? 1.02 : 1);
// Bricht von selbst um, möglichst in gleich lange Zeilen. „|“ erzwingt einen Umbruch.
function zeilen(t, g, laut) {
  if (t.includes("|")) return t.split("|").map((x) => x.trim());
  const w = t.split(" "), ganz = breite(t, g, laut), n = Math.max(1, Math.ceil(ganz / (laut ? 640 : 700))), aus = [];
  let z = "", rest = ganz;
  for (const x of w) { const neu = z ? `${z} ${x}` : x; if (z && breite(neu, g, laut) > rest / Math.max(1, n - aus.length) * 1.12) { aus.push(z); rest -= breite(z, g, laut); z = x; } else z = neu; }
  return [...aus, z];
}
// Mitte x/y, Spitze zeigt auf zx/zy
function blase({ text, laut, leise }, x, y, zx, zy, oben = 345, seite = 0) {
  let g = laut ? 84 : 62, l = zeilen(laut ? text.toUpperCase() : text, g, laut); if (l.length > 3) { g *= 0.84; l = zeilen(laut ? text.toUpperCase() : text, g, laut); }
  let b = Math.max(...l.map((z) => breite(z, g, laut))) + g * (laut ? 1.7 : 1.2), h = l.length * g * 1.14 + g * (laut ? 1.3 : 0.8);
  const rand = seite + (laut ? 90 : 24); if (b > 1400 - 2 * rand) { const k = (1400 - 2 * rand) / b; g *= k; b *= k; h *= k; }
  x = Math.max(b / 2 + rand, Math.min(1400 - b / 2 - rand, x)); y = Math.max(oben + h / 2 + (laut ? 40 : 0), y);
  const tx = Math.max(x - b / 2 + 70, Math.min(x + b / 2 - 70, zx)), unten = y + h / 2, lang = Math.max(50, Math.min(260, zy - unten)), ex = tx + (zx - tx) * 0.5;
  let form;
  if (laut) {
    // Die unterste Zacke neben dem Sprecher wird zur Spitze der Blase
    const n = 22, p = Array.from({ length: n * 2 }, (_, i) => { const w = (Math.PI * i) / n, q = i % 2 ? 1 : 1.2 + 0.1 * Math.sin(i * 2.7); return [x + Math.cos(w) * (b / 2 + 14) * q, y + Math.sin(w) * (h / 2 + 20) * q]; });
    let k = 10; for (let i = 4; i <= 18; i += 2) if (Math.abs(p[i][0] - tx) < Math.abs(p[k][0] - tx)) k = i; p[k] = [ex, unten + lang];
    form = `<path d="M${p.map((q) => `${r1(q[0])} ${r1(q[1])}`).join("L")}Z" fill="#fff"/>`;
  } else {
    const f = leise ? "#fff3a8" : "#fff", q = 26, o = y - h / 2, li = x - b / 2, re = x + b / 2;
    form = `<path fill="${f}" d="M${r1(li + q)} ${r1(o)}H${r1(re - q)}Q${r1(re)} ${r1(o)} ${r1(re)} ${r1(o + q)}V${r1(unten - q)}Q${r1(re)} ${r1(unten)} ${r1(re - q)} ${r1(unten)}H${r1(tx + 26)}L${r1(ex)} ${r1(unten + lang)}L${r1(tx - 26)} ${r1(unten)}H${r1(li + q)}Q${r1(li)} ${r1(unten)} ${r1(li)} ${r1(unten - q)}V${r1(o + q)}Q${r1(li)} ${r1(o)} ${r1(li + q)} ${r1(o)}Z"/>`;
  }
  const s = form + l.map((z, i) => `<text x="${r1(x)}" y="${r1(y - (l.length * g * 1.14) / 2 + g * (0.86 + i * 1.14))}" font-family="Gabarito" font-weight="800" font-size="${r1(g)}" text-anchor="middle" fill="${laut ? "#e0304f" : "#1d1322"}" stroke="none">${esc(z)}</text>`).join("");
  const m = laut ? 60 + b * 0.16 : 20;
  return { s, bb: [r1(x - b / 2 - m), r1(y - h / 2 - m), r1(b + 2 * m), r1(h + lang + 2 * m)], p: [r1(x), r1(y)] };
}

// ---------- Drehbuch → Film ----------
// extra: Verzeichnis der verschlüsselten Bilder (Menschen, Kater). Fehlt es, bleiben die einfach weg.
export function baueFilm(D, extra = null) {
  const d = D.dauer || 9, e = [], figuren = [];
  const nimm = (x) => { if (x.spiegel) x.fl = -1; delete x.spiegel; e.push(x); return x; };
  const zeit = (x) => (x.von === undefined && x.bis === undefined ? {} : { von: x.von ?? 0, bis: x.bis ?? d + 0.01, auf: x.von ? undefined : 0 });
  for (const f of [...(D.figuren || [])].sort((a, b) => (a.vorne ? 1 : 0) - (b.vorne ? 1 : 0))) {
    const w = WERFORM(f.wer), grund = { x: f.x ?? 700, y: f.y ?? 1440, f: weg(f.weg), a: f.gesten || [], sch: f.schweb ? undefined : 1, r: f.r, spiegel: f.spiegel, ...zeit(f), ...(f.tief ? { tief: 1 } : {}), ...(f.auf === 0 ? { auf: 0 } : {}), ...(f.zi ? { zi: f.zi } : {}) };
    let x, h;
    if (CHAMPS[w]) {
      const q = (f.b || 330) / 2, c = (f.gesicht || [[0, CHAMPS[w][0]]]).map(([t, n]) => [t, `${w}-${n}`]), beine = f.beine || "steht", { h: hoehe, fuss } = champMass(c[0][1], q, beine);
      x = nimm({ k: "champ", c, q, arme: f.arme || "runter", beine, sp: [], ...(f.stumm ? { stumm: 1 } : {}), ...grund, y: grund.y - fuss, f: weg(f.weg).map(([t, z, a]) => [t, "y" in z ? { ...z, y: z.y - fuss } : z, a]) });
      h = hoehe;
    } else if (LEUTE[w]) {
      const P = POSEN[w], selbst = P[f.bild] ? f.bild : WECHSEL[w][streu(JSON.stringify(D.sagt || [])) % WECHSEL[w].length], da = extra?.[datei(w, selbst)], bild = da || extra?.[`m-${w}`];
      if (!bild) continue;
      const v = da ? P[selbst] : LEUTE[w], g = f.b || 440, br = da && !f.bild ? Math.min(640, (g * LEUTE[w][1] * v[0]) / LEUTE[w][0] / v[1]) : g;
      // posen: [[3, "zunge", 480], …] wechselt das Bild mitten im Film
      const po = (f.posen || vonSelbst(w, selbst, Math.round(br), f.von ?? 0, f.bis ?? d)).filter(([, n]) => P[n] && extra?.[datei(w, n)]).map(([t, n, b, dx = 0, dy = 0]) => [t, extra[datei(w, n)], P[n], b || Math.round(br), dx, dy]);
      x = nimm({ k: "bild", n: bild, v, b: Math.round(br), ...(po.length ? { po: [[0, bild, v, Math.round(br)], ...po] } : {}), ...grund, sch: undefined }); h = (br * v[1]) / v[0];
    } else if (KATER.includes(w)) {
      if (!extra?.[`m-${w}-kopf`]) continue;
      x = nimm({ k: "tier", w, teile: Object.fromEntries(GELENKE[w].t.map((t) => [t.n, extra[`m-${w}-${t.n}`]])), b: f.b || 380, ge: [[0, "", ""]], ...grund }); h = ((f.b || 380) * GELENKE[w].h) / 1000;
    } else {
      const ge = (f.gesicht || [[0, "gross|smile"]]).map(([t, s, blick]) => { const [a, m = ""] = s.split("|"); return blick ? [t, a, m, blick] : [t, a, m]; });
      x = nimm({ k: "tier", w, b: f.b || 360, ge, sp: [], ...grund, ...(f.hut || f.dazu ? { dazu: [...(f.hut ? [{ s: hut(w, f.hut) }] : []), ...(f.dazu || [])] } : {}) }); h = ((f.b || 360) * GELENKE[w].h) / 1000;
    }
    figuren.push({ name: f.name || f.wer, w, x, h });
  }
  for (const o of D.dinge || []) {
    const b = o.b || 150, text = o.was === "text";
    const roh = o.was === "svg", g = roh ? o.s : text ? `<text font-family="Gabarito" font-weight="800" font-size="${b}" text-anchor="middle" y="${r1(b * 0.35)}" fill="${o.farbe || "#ffd257"}" stroke="#1d1322" stroke-width="${r1(b * 0.14)}" paint-order="stroke">${esc(o.text)}</text>` : `<g transform="translate(${-b / 2} ${-b / 2}) scale(${b / 100})" stroke-width="${r1(500 / b)}">${(o.bild || BILDER[o.was] || dingsvg(o.was)).replaceAll("var(--c)", "#ffd3e2")}</g>`;
    const br = text ? breite(o.text, b, 1) * 1.15 + b * 0.4 : b * 1.36, ho = text ? b * 1.5 : b * 1.36;
    const x = nimm({ k: "svg", s: g, p: o.p || [0, 0], bb: roh ? o.bb : [r1(-br / 2), r1(-ho / 2), r1(br), r1(ho)], x: o.x ?? 700, y: o.y ?? 1000, r: o.r, f: weg(o.weg), a: o.gesten || [], spiegel: o.spiegel, ...zeit(o) });
    if (o.vorne) x.zi = 40; if (o.zi) x.zi = o.zi; if (o.auf === 0) x.auf = 0; if (o.fest) x.fest = 1;
  }
  for (const p of D.effekte || []) {
    if (KNALLE.includes(p.art)) e.push({ k: "teilchen", art: "knall", form: p.art, n: p.n || 16, von: p.bei, bis: r1((p.bei + (p.lang || 0.9)) * 10) / 10, px0: p.x ?? 700, py0: p.y ?? 1440, g: p.g || (p.art === "stern" || p.art === "herz" ? 27 : 18), v: p.v || 700, fall: 900, farben: p.farben || (p.art === "staub" ? ["#fff3e0", "#f0e2cc"] : p.art === "tropfen" ? ["#d6f6ff", "#8fd9ee"] : ["#ffd257", "#ff8fb8", "#7fd6ff"]), zi: 60 });
    else e.push({ k: "teilchen", art: p.art, n: p.n || { zzz: 3, konfetti: 34, regen: 40, schnee: 30 }[p.art] || 14, g: p.g || { zzz: 36, sterne: 7, schnee: 9, konfetti: 12 }[p.art] || 16, v: p.v || { regen: 1.5, wind: 2, zzz: 0.4 }[p.art] || 0.4, farben: p.farben || FARBE[p.art], ...(p.r ? { r: p.r } : {}), ...(p.von === undefined ? {} : { von: p.von, bis: p.bis ?? d }) });
  }
  // Wer spricht, bewegt den Mund. Die Blase steht über dem Kopf, wenn nichts anderes dasteht.
  for (const s of D.sagt || []) {
    const f = figuren.find((x) => x.name === s.wer) || figuren.find((x) => x.w === WERFORM(s.wer)), bis = s.bis ?? s.von + 2;
    let zx = s.zu?.[0] ?? s.x ?? 700, zy = s.zu?.[1] ?? (s.y ?? 520) + 260;
    if (f) { const p = lies(spur(f.x.f, { x: f.x.x, y: f.x.y, r: f.x.r ?? 0 }), s.von + 0.2), mitte = f.x.k === "champ"; const liegt = !mitte && Math.abs(p.r) > 45 && Math.abs(p.r) < 135; zx = p.x + (liegt ? Math.sign(p.r) * f.h * p.s * 0.72 : 0); zy = mitte ? p.y + f.x.q * 1.78 - f.h * p.s : p.y - (liegt ? (f.x.b || 300) * 0.5 : f.h * 0.98) * p.s; f.x.sp?.push([s.von + 0.05, Math.min(bis - 0.1, s.von + Math.min(2, 0.4 + s.text.length * 0.05)), ...(s.laut ? ["schrei", "o"] : ["o", "lach"])]); }
    const probe = blase(s, 700, 700, 700, 900), h = probe.bb[3] * 0.62;
    e.push({ k: "svg", ...blase(s, s.x ?? zx + (700 - zx) * 0.35, s.y ?? zy - h / 2 - 90, zx, zy, D.oben, D.seite), von: s.von, bis, zi: 5000 });
  }
  const g = Array.isArray(D.kulisse) ? D.kulisse.map(([t, n]) => [t, `kulissen/${n}`]) : `kulissen/${D.kulisse || "wiese"}`;
  // Am Anfang und Ende schließt sich immer der schwarze Kreis, darum muss niemand an seinen Platz zurück
  const bl = D.bl || [[0, 700, 930], ...(D.blenden || []).map((b) => (Array.isArray(b) ? b : [b, 700, 930]))];
  return JSON.parse(JSON.stringify({ d, g, e, p: D.standbild ?? d * 0.6, bl, ...(D.beben ? { beben: D.beben } : {}), ...(D.kamera ? { kam: D.kamera } : {}), ...(D.ton ? { ton: D.ton } : {}), ...(D.still ? { still: D.still } : {}) }));
}

// ---------- Prüfen ----------
// Gibt alles zurück, was an einem Drehbuch nicht stimmt. Leer heißt: läuft.
export function pruefeDrehbuch(D) {
  const f = [], sag = (t) => f.push(t), d = D?.dauer, ok = (t) => typeof t === "number" && t >= 0 && t <= d + 0.02;
  if (!D || typeof D !== "object") return ["Kein Drehbuch"];
  if (!(d >= 6 && d <= 16)) sag(`dauer muss zwischen 6 und 16 liegen, ist ${d}`);
  for (const [t, n] of Array.isArray(D.kulisse) ? D.kulisse : [[0, D.kulisse]]) { if (!KULISSEN.includes(n)) sag(`Kulisse „${n}“ gibt es nicht`); if (!ok(t)) sag(`Kulisse „${n}“: Zeit ${t}`); }
  if (!D.figuren?.length) sag("Es kommt niemand vor");
  const wege = (wo, l) => { let vor = -1; for (const [t, z, art] of l || []) { if (!ok(t) || t < vor) sag(`${wo}: Zeit ${t} im weg passt nicht`); vor = t; if (z && typeof z !== "object") sag(`${wo}: weg bei ${t} braucht { }`); for (const [k, v] of Object.entries(z || {})) if (!"xysrowh".includes(k) || typeof v !== "number") sag(`${wo}: weg bei ${t} kennt „${k}“ nicht`); if (art && !"sloi-baep".includes(art)) sag(`${wo}: Bewegungsart „${art}“ gibt es nicht`); } };
  const gesten = (wo, l) => { for (const [von, bis, art] of l || []) { if (art !== "dreh" && !GESTEN[art]) sag(`${wo}: Geste „${art}“ gibt es nicht`); if (!ok(von) || !ok(bis) || bis <= von) sag(`${wo}: Geste ${art} von ${von} bis ${bis}`); } };
  for (const x of D.figuren || []) {
    const w = WERFORM(x.wer), wo = x.name || x.wer;
    if (!PUPPEN.includes(w) && !CHAMPS[w] && !LEUTE[w] && !KATER.includes(w)) { sag(`Figur „${x.wer}“ gibt es nicht`); continue; }
    for (const [t, s] of x.gesicht || []) {
      if (!ok(t)) sag(`${wo}: Gesicht bei ${t}`);
      if (CHAMPS[w]) { if (!CHAMPS[w].includes(s)) sag(`${wo}: Bild „${s}“ gibt es nicht`); } else if (PUPPEN.includes(w)) { const [a, m = ""] = String(s).split("|"); if (!AUGEN.includes(a) || (m && !MUENDER.includes(m))) sag(`${wo}: Gesicht „${s}“ gibt es nicht`); } else sag(`${wo} behält immer das echte Gesicht`);
    }
    if (x.bild && !POSEN[w]?.[x.bild]) sag(`${wo}: Bild „${x.bild}“ gibt es nicht`);
    (x.posen || []).forEach(([t, n, b], i, l) => { if (!POSEN[w]?.[n]) sag(`${wo}: Pose „${n}“ gibt es nicht`); if (!ok(t) || !(t > (i ? l[i - 1][0] : 0)) || (b !== undefined && !(b > 60 && b < 1000))) sag(`${wo}: Pose „${n}“ hat eine falsche Zeit oder Breite`); });
    if (x.hut && (!HUETE.includes(x.hut) || !PUPPEN.includes(w))) sag(`${wo}: Hut „${x.hut}“ geht nicht`);
    for (const a of [x.arme].flat()) if (a && !(a in ARM)) sag(`${wo}: Arme „${a}“ gibt es nicht`);
    if (x.beine && !(x.beine in BEIN)) sag(`${wo}: Beine „${x.beine}“ gibt es nicht`);
    wege(wo, x.weg); gesten(wo, x.gesten);
  }
  for (const o of D.dinge || []) { if (o.was !== "text" && !o.bild && !o.s && !BILDER[o.was] && !DINGE.includes(o.was)) sag(`Ding „${o.was}“ gibt es nicht`); if (o.was === "text" && !o.text) sag("Ein Text ohne Text"); wege(o.was, o.weg); gesten(o.was, o.gesten); }
  for (const p of D.effekte || []) { if (KNALLE.includes(p.art) ? !ok(p.bei) : !EFFEKTE.includes(p.art)) sag(`Effekt „${p.art}“ passt nicht (${KNALLE.join(", ")} brauchen „bei“)`); }
  for (const x of D.ton || []) { const [t, n, laut = 1, tempo = 1] = Array.isArray(x) ? x : []; if (!ok(t)) sag(`Geräusch „${n}“: Zeit ${t}`); if (!KLAENGE[n] || /_\d+$/.test(n)) sag(`Geräusch „${n}“ gibt es nicht`); if (!(laut > 0 && laut <= 1)) sag(`Geräusch „${n}“: Lautstärke ${laut}`); if (!KLAENGE[n]?.[2] && !(tempo >= 0.5 && tempo <= 2)) sag(`Geräusch „${n}“: Tempo ${tempo}`); }
  const s = [...(D.sagt || [])].sort((a, b) => a.von - b.von);
  for (const x of s) { if (!ok(x.von) || !(x.bis > x.von) || !ok(x.bis)) sag(`Sprechblase „${x.text}“: Zeiten`); if (!x.text || x.text.length > (x.laut ? 44 : 64)) sag(`Sprechblase zu lang (${x.text?.length}): „${x.text}“`); if (x.text && x.bis - x.von < 0.6 + x.text.length * 0.035) sag(`Sprechblase „${x.text}“ steht zu kurz da`); }
  for (let i = 1; i < s.length; i++) if (s[i].von < s[i - 1].bis - 0.05 && s[i].y === undefined && s[i - 1].y === undefined) sag(`Zwei Sprechblasen gleichzeitig: „${s[i - 1].text}“ und „${s[i].text}“`);
  return f;
}
