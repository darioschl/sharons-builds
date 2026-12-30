// Prüft daten.json und spieler.json, bevor neue Daten online gehen.
// Aufruf: node pruefe.mjs
import "./werkzeug/attrappe.mjs";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { erzeugeLogik, SCHUHE } from "./js/logik.js";
import { SYMBOLE, BAEUME } from "./js/symbole.js";
import { auftrag, rolle } from "./js/auftrag.js";
import { bilder, portraet } from "./js/bilder.js";
import { CHAMPIONS, EIGENE } from "./js/champions.js";
import { seiten, titel } from "./js/woche.js";
import { verlauf, rundenSeite } from "./js/runden.js";
import { rueckblick, jahresseiten } from "./js/jahr.js";
import { ARTEN, drachenbild } from "./js/drache.js";
import { vereine } from "./dienst/stand.mjs";
import { PUPPEN } from "./js/puppen.js";
import { eibild, JE, nest, nestkarte, nestszene, sitzt, tierbild, TIERE } from "./js/eier.js";
import * as Z from "./js/ziele.js";
import { SACHEN, FIGUREN, figur, zeichnung, PUPPENPLATZ } from "./js/figuren.js";
import { heft, planbild, sticker as zeichneSticker } from "./js/zeichen.js";
import { kaufe, nachKauf } from "./js/einkauf.js";
import { szene } from "./js/szenen.js";
import { schritt, amTurm } from "./js/welle.js";
import { AUFGABEN, neueAufgabe, stelleAuf } from "./js/wellenlabor.js";
import { KIT, WER, schritt as rechne } from "./js/kampf.js";
import { MISSIONEN, bauWelt } from "./js/missionen.js";
const { KOMBOS, bauKombo, pruefer, regie } = await import("./js/kombos.js"), { ART, REIHEN } = await import("./js/echt.js"), { DENKEN, reinRunde, sicherRunde } = await import("./js/denkspiele.js"), { clipFrage } = await import("./js/clips.js");

const lies = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const D = lies("daten.json"), P = lies("spieler.json"), L = erzeugeLogik(D);
const dienst = readFileSync(new URL("dienst/worker.js", import.meta.url), "utf8");
const g = (...n) => n.map((x) => ({ rolle: "", k: 0, d: 0, a: 0, ...(typeof x === "string" ? { champion: x } : x) }));
const teams = {
  physZaeh: g("Darius", "Lee Sin", "Zed", "Jinx", "Leona"),   // vier AD, drei davon zäh
  physSquishy: g("Quinn", "Kha'Zix", "Zed", "Draven", "Nami"), // vier AD, aber alle squishy
  normal: g("Jinx", "Garen", "Vi", "Ahri", "Lulu"),
  magZaeh: g("Mordekaiser", "Amumu", "Ahri", "Jinx", "Leona"),
  magSquishy: g("Ahri", "Lux", "Elise", "Ezreal", "Brand")
};
const VERBOTEN = /Zhonya/;

assert.deepEqual(Object.keys(D.setups), ["Neeko Support", "Neeko Mid", "Vex Mid", "Vex Support", "Amumu Support", "Morgana Support", "Morgana Mid"]);
assert.deepEqual([...new Set(Object.values(D.setups).map((s) => s.champion))], EIGENE);
for (const [k, s] of Object.entries(D.setups)) {
  assert.equal(s.weg.length, 6, k);
  assert.equal(s.weg.filter((n) => n === "@").length, 1, k);
  assert.equal(s.runen.length, 6, k);
  assert(SCHUHE.includes(s.schuhe), k);
  for (const n of [...s.weg.filter((x) => x !== "@"), ...s.runen, ...SCHUHE]) { assert(SYMBOLE[n], `Symbol fehlt: ${n}`); assert(D.namen[n], `Name fehlt: ${n}`); assert(!VERBOTEN.test(n), n); }
  for (const r of s.runen) assert(BAEUME.some((b) => b.runen.includes(r)), `Baum fehlt: ${r}`);
  for (const [w, n] of Object.values(s.duelle)) assert(w > 20 && w < 80 && n > 0, k);
  // Fällt auf, wenn versehentlich die Winrate des Gegners eingetragen wurde
  for (const l of [s.duelle, s.gegenprobe || {}]) {
    const v = Object.values(l), n = v.reduce((a, x) => a + x[1], 0);
    if (n > 5000) assert(Math.abs(v.reduce((a, x) => a + x[0] * x[1], 0) / n - s.schnitt) < 1.5, `${k}: Matchups passen nicht zum Schnitt`);
  }
  if (s.champion === "Neeko") assert(s.weg.includes("Hextech Rocketbelt"), "Neeko ohne Raketengürtel");
  const schuh = (t) => L.schuhe(s, teams[t]).item;
  assert.equal(schuh("physZaeh"), "Plated Steelcaps", k);
  assert.equal(schuh("magZaeh"), "Mercury's Treads", k);
  assert.equal(schuh("normal"), s.schuhe, k);
  if (!s.tank) for (const t of ["physSquishy", "magSquishy"]) assert.equal(schuh(t), s.schuhe, `${k} ${t}`);
  for (const i of s.weg.slice(s.rolle === "support" ? 1 : 0)) if (i !== "@") assert(dienst.includes(i), `Dienst kennt ${i} nicht`);
  assert(L.hinweiseAuswahl(s, teams.physZaeh).length, k);
}
const N = D.setups["Neeko Support"], draven = g({ champion: "Draven", k: 17, d: 3, a: 4 }, "Ahri", "Lulu", "Malphite", "Elise");
assert.equal(L.schuhe(N, draven).item, N.schuhe); // ein starker Gegner allein reicht nicht
assert.equal(L.gefahr(draven).champion, "Draven");
assert.equal(L.helfen(g({ champion: "Jinx", k: 9, d: 2, a: 6 }, { champion: "Neeko", k: 12 }, "Ornn"), "Neeko").champion, "Jinx");
const w = L.weg(N, "Plated Steelcaps");
assert.equal(L.naechstes(N, w, []), "Hextech Rocketbelt");
assert.equal(L.naechstes(N, w, ["Hextech Rocketbelt", "Plated Steelcaps"]), "Stormsurge");
assert.equal(L.naechstes(N, w, w), null);
assert.equal(L.setupFuer({ champion: "Vex", rolle: "support" }, "Neeko Mid"), "Vex Support");
assert.equal(L.setupFuer({ champion: "Lux" }, "Neeko Mid"), null);
assert.equal(L.setupFuer({ champion: "Morgana", rolle: "mid" }, "Neeko Support"), "Morgana Mid");
assert.equal(L.pruefe({ bild: "laden" }).bild, "champselect");
for (const x of [null, {}, [1], { gegner: "x", team: [null, { champion: "<img src=x onerror=1>", k: "zz" }] }]) L.pruefe(x);
assert(!L.pruefe({ gegner: [{ champion: "<b>Zed" }] }).gegner[0].champion.includes("<"));
// Bilder und Champion-Namen: alles vorhanden, überall gleich geschrieben
const da = (f) => existsSync(new URL(f, import.meta.url)), sw = readFileSync(new URL("sw.js", import.meta.url), "utf8");
for (const [n, f] of Object.entries(bilder)) assert(da(f), `Bild fehlt: ${n}`);
for (const f of [...readdirSync(new URL("js", import.meta.url)).map((x) => `js/${x}`), ...readdirSync(new URL("bilder/riot", import.meta.url)).map((x) => `bilder/riot/${x}`)]) assert(sw.includes(`"${f}"`), `sw.js kennt ${f} nicht`);
for (const f of ["berni", "twi", "polina"]) assert(da(`bilder/${f}.webp`) && sw.includes(`bilder/${f}.webp`), f);
for (const s of Object.values(D.setups)) for (const n of [s.champion, ...Object.keys(s.duelle)]) assert(portraet(n), `Porträt fehlt: ${n}`);
assert.equal(new Set(CHAMPIONS).size, CHAMPIONS.length);
for (const n of CHAMPIONS) assert(dienst.includes(`:"${n}"`), `Dienst kennt ${n} nicht`);
assert.equal(L.hinweiseAuswahl(N, [{ champion: "Lux", rolle: "jungle" }, ...g("Nami", "Jinx", "Garen", "Zed")])[0].wer, "Nami");
// „Deine Woche“: Zahlen passen zusammen, und jede Seite hat Text
const W = lies("woche.json");
if (W.spiele) {
  assert(W.siege <= W.spiele && W.meisteKills <= W.k && W.meisteAssists <= W.a, "woche.json passt nicht zusammen");
  assert(portraet(W.beste.champion), `Porträt fehlt: ${W.beste.champion}`);
}
// Match History: jede Runde vollständig, Champion mit Porträt, neueste zuerst
const V = lies("runden.json");
V.runden = V.runden.filter((r) => !r.weg);
V.runden.forEach((r, i) => {
  assert(portraet(r.champion) && r.modus && r.dauer > 0 && [r.k, r.d, r.a].every(Number.isInteger), `Runde ${i} unvollständig`);
  assert(!i || r.zeit <= V.runden[i - 1].zeit, "Runden falsch sortiert");
});
const ohne = new Set(V.runden.flatMap((r) => r.items || []).filter((id) => !da(`bilder/items/${id}.png`)));
if (ohne.size) console.log(`Hinweis: Diese Item-Bilder fehlen, die App lässt sie weg: ${[...ohne].join(", ")}`);
for (const n of [null, ...Object.keys(P.champions)]) assert(!/undefined|NaN/.test(verlauf(V, n)), String(n));
const voll = { spiele: 1, siege: 0, k: 1, a: 1, meisteKills: 1, meisteAssists: 1, cc: 60, wards: 3, gerettet: 1, mehrfach: 1, von: "1. Mai", bis: "7. Mai", beste: { champion: "Lux", sieg: false, k: 1, d: 0, a: 1 } };
for (const w of [voll, { ...voll, k: 0, a: 0, cc: null, wards: null, gerettet: null, mehrfach: null }]) for (const s of seiten(w)) assert(s.text && !/undefined|NaN|null/.test(JSON.stringify(s)), JSON.stringify(s));
assert.equal(titel({ ...voll, spiele: 17, siege: 9, a: 192, k: 42, wards: null, gerettet: null })[0], "Herz des Teams");
// „Dein Jahr 2026“: jede Seite mit Text, und die Zahlen passen zusammen
const J = rueckblick(V.runden);
if (J) {
  assert(J.siege <= J.spiele && J.serie.length <= J.siege && J.beste && J.champions[0].spiele <= J.spiele, "Jahresrückblick passt nicht zusammen");
  for (const s of jahresseiten(J, { fahne: W.fahne || "" })) assert(s.text && !/undefined|NaN|null|Infinity/.test(JSON.stringify(s)), JSON.stringify(s).slice(0, 300));
  if (J.duo) assert(J.duo.spiele <= J.spiele && portraet(J.duo.beste.duo.champion));
}
assert.equal(rueckblick([]), null);
// Das Ei zählt erst ab Heiligabend, und Runden ohne Drachenart stören nicht
const mitDrachen = (n, arten) => ({ ...V.runden[0], abgebrochen: false, zeit: Date.UTC(2026, 11, 25, 12), drachen: n, arten });
assert.equal(nest([{ ...mitDrachen(3), zeit: Date.UTC(2026, 11, 23, 20) }]).zahl, 0);
assert.equal(nest([mitDrachen(3)]).zahl, 3);
assert.deepEqual(nest([mitDrachen(3, { berg: 2, ahnen: 1 }), mitDrachen(1, { hoelle: 1 })]).arten, { berg: 2, ahnen: 1, hoelle: 1 });
// Im Zimmer wechseln sich alle ab: Keiner verschwindet, wenn neue schlüpfen, und Teddy fehlt nie länger als zwei Wechsel
for (let k = 1; k <= TIERE.length; k++) {
  const n = { tiere: TIERE.slice(0, k), ei: TIERE[k] || null }, plaetze = Math.min(k, n.ei ? 3 : 4), da = {}; let weg = 0, laengste = 0;
  for (let i = 0; i < 240; i++) { const l = sitzt(n, Date.UTC(2026, 11, 30) + i * 216e5).map((t) => t.id); assert.equal(new Set(l).size, plaetze, `${k} Tiere`); for (const x of l) da[x] = (da[x] || 0) + 1; weg = l.includes("teddy") ? 0 : weg + 1; laengste = Math.max(laengste, weg); }
  assert.equal(Object.keys(da).length, k, `Bei ${k} Tieren kommt nicht jeder dran`); if (k > 1) assert(laengste <= (k > 5 ? 3 : 2), `Teddy fehlt ${laengste} Wechsel bei ${k} Tieren`);
  if (k > 5) assert(sitzt(n, Date.UTC(2026, 11, 30), TIERE[k - 1].id).some((t) => t === TIERE[k - 1]), "Wer frisch geschlüpft ist, sitzt im Zimmer");
  if (process.argv.includes("--zimmer")) console.log(k, laengste, Object.entries(da).map(([a, b]) => `${a} ${Math.round(b / 2.4)}%`).join(" "));
}
for (let da = 0; da <= TIERE.length; da++) for (const n of [0, 1, 4, 8, JE, JE * da, JE * da + 5, 400]) {
  const x = nest(n ? [mitDrachen(n, { wolke: n })] : [], TIERE.slice(0, da).map((t) => t.id));
  assert(!/undefined|NaN/.test(nestkarte(x) + nestszene(x)), `${da} ${n}`); assert.equal(x.bereit, da < TIERE.length && (!da || n >= JE * da), `${da} ${n}`);
}
assert.equal(new Set(TIERE.map((t) => t.id)).size, TIERE.length);
// Kleiderschrank: Jedes Tier aus den Eiern kann alles anziehen, auch wenn es im Zimmer herumläuft
for (const t of TIERE) for (const x of SACHEN) { const b = tierbild(t, [x.id]); assert(b.includes('class="kleidung"') && !/undefined|NaN/.test(b), `${t.id} ${x.id}`); }
for (const w of PUPPEN) assert(PUPPENPLATZ[w]?.kopf && PUPPENPLATZ[w].hals && PUPPENPLATZ[w].augen, w);
assert(!tierbild(TIERE[0]).includes("kleidung") && TIERE.map(tierbild).every((b) => !b.includes("kleidung")));
assert(tierbild(TIERE.find((t) => t.id === "blinzel"), ["krone"]).length < tierbild(TIERE.find((t) => t.id === "blinzel"), ["schal", "krone"]).length);
assert.equal(nest([], ["teddy"]).ei.id, "pandoria");
// Töne: Alles, was die App spielen will, liegt da, und keine Datei bleibt ungenutzt
{ const { KLAENGE, VARIANTEN } = await import("./js/klangliste.js"), K = await import("./js/klang.js"), T = await import("./js/toene.js"), { baueFilm, KULISSEN, pruefeDrehbuch } = await import("./js/filmbau.js");
  assert.deepEqual(readdirSync(new URL("toene", import.meta.url)).sort(), Object.keys(KLAENGE).map((n) => `${n}.mp3`).sort(), "toene/ und js/klangliste.js passen nicht zusammen");
  for (const [n, z] of Object.entries(VARIANTEN)) for (let i = 1; i <= z; i++) assert(KLAENGE[i > 1 ? `${n}_${i}` : n], `${n}: Aufnahme ${i} fehlt`);
  for (const f of readdirSync(new URL("js", import.meta.url))) for (const [, w, n] of readFileSync(new URL(`js/${f}`, import.meta.url), "utf8").matchAll(/\b(klinge|schleife|lade|klang)\((?:[^"()]*, )?"(\w+)"/g)) assert(KLAENGE[n] && !/_\d$/.test(n), `${f}: ${w}("${n}") gibt es nicht`);
  for (const [f, r] of [["klang", /"([a-z0-9_]+(?: [a-z0-9_]+)+)"|\/, "([a-z0-9_]+)"/g], ["regie", /(?:DINGTON|ANGRIFFTON|AUFTAKT|SCHLUSS) = [^;]*/g], ["stueckhilfe", /TITELTON = [^;]*/g]]) for (const m of readFileSync(new URL(`js/${f}.js`, import.meta.url), "utf8").matchAll(r)) for (const [, w] of (m[1] || m[2] ? [["", m[1] || m[2]]] : m[0].matchAll(/"(\w+)"/g))) for (const n of w.split(" ")) assert(KLAENGE[n] || n === "grillen1", `js/${f}.js kennt „${n}“, das gibt es nicht`);
  // Ein kleiner Film auf der Wiese: Sprung, Schritte, Sprechblase mit Krach, Regen
  const film = (mehr = {}) => ({ d: 8, g: "kulissen/wiese", e: [{ k: "tier", w: "berni", x: 700, y: 1400, b: 400, f: [[1, {}], [2, { h: 300 }, "l"], [8, {}]], a: [[3, 4, "lauf"]] }, { k: "svg", s: '<text fill="#e0304f">HATSCHI!!!</text>', bb: [0, 0, 10, 10], p: [0, 0], zi: 5000, von: 5, bis: 6 }, { k: "teilchen", art: "regen", n: 20, von: 6, bis: 8 }], ton: [[7, "tada"]], ...mehr });
  const s = K.tonspur(film()), n = (s, t, w) => s.stellen.some((x) => Math.abs(x[0] - t) < 0.11 && w.split(" ").includes(K.grundname(x[1])));
  assert(n(s, 1, "boing schwupp huschs") && n(s, 2, "rums dumpf plumps") && n(s, 3.05, "schritt_gras tapp") && n(s, 5.07, "hatschi hatschi2") && n(s, 7, "tada"), JSON.stringify(s)); assert.deepEqual(s.schleifen.map((x) => x[2]).sort(), ["regen", "voegel"]);
  assert(s.stellen.every((x) => KLAENGE[x[1]] && Object.values(x).every((y) => y === y)) && s.schleifen.every((x) => KLAENGE[x[2]][2])); assert.deepEqual(K.tonspur(film()), s, "jedes Mal gleich");
  // Boden: Was im Film steht, gilt. Bei gebauten Filmen wird nicht am Namen geraten, und im Stillen ist es still
  { assert(n(K.tonspur(film({ boden: [[0, "gras"], [2.5, "holz"]] })), 3.05, "schritt_holz")); assert(n(K.tonspur(film({ g: "film-regenwald" })), 3.05, "tapp")); }
  assert.deepEqual(K.tonspur(film({ g: "film-regenwald", e: [] })).schleifen, []); assert.deepEqual(K.tonspur(film({ still: ["alles"], ton: [[7, "tada"]] })).stellen.map((x) => K.grundname(x[1])), ["tada"]); assert(!K.tonspur(film({ still: ["voegel", "regen"] })).schleifen.length);
  // Musik: nur eine zur Zeit, von Hand Gesetztes geht vor, nacheinander darf alles bleiben
  assert.deepEqual(K.tonspur(film({ e: [], g: "film-x", amb: [[0, "disko"]], ton: [[2, "musik", 0.5, 2], [6, "musik", 0.5, 1.5]] })).schleifen.map((x) => [x[2], x[0], x[1]]).sort((a, b) => a[1] - b[1]), [["disko", 0, 2], ["musik", 2, 4], ["disko", 4, 6], ["musik", 6, 7.5]]);
  assert.equal(K.tonspur(film({ ton: [], e: [1, 2, 3].map((v) => ({ k: "teilchen", art: "regen", von: v, bis: 6 })) })).schleifen.filter((x) => x[2] === "regen").length, 1, "dreimal Regen ist einmal Regen");
  // Keine Lücken und kein Krach: Von Hand Gesetztes bleibt immer, sonst höchstens fünf in einer Sekunde
  const voll = K.tonspur(film({ e: film().e.concat(Array.from({ length: 30 }, (_, i) => ({ k: "svg", s: "<path/>", bb: [0, 0, 100, 100], p: [0, 0], von: 1 + i * 0.12, bis: 8 }))), ton: [[2, "tada"], [2.1, "tada"], [2.3, "ping"], [2.4, "holz"]] })), dicht = voll.stellen.map((x) => voll.stellen.filter((y) => y[0] >= x[0] && y[0] < x[0] + 1).length);
  assert(Math.max(...dicht) <= 5, dicht.join()); for (const [t, w] of [[2, "tada"], [2.1, "tada"], [2.3, "ping"], [2.4, "holz"]]) assert(n(voll, t, w), `${w} fehlt`);
  // Aufnahmen: nie dieselbe zweimal hintereinander, Tempo höchstens 6 % daneben
  for (const [g, z] of Object.entries(VARIANTEN)) { let vor = ""; for (let i = 0; i < 12; i++) { const a = K.aufnahme(g, (i * 0.37) % 1, vor); assert(a !== vor && KLAENGE[a] && K.grundname(a) === g, `${g} ${a} ${z}`); vor = a; } }
  const lauf = K.tonspur(film({ e: [{ ...film().e[0], f: [], a: [[0, 8, "lauf"]] }], ton: [] })).stellen; assert(lauf.length > 15 && lauf.every((x, i) => Math.abs(x[3] - 1) < 0.11 && (!i || x[1] !== lauf[i - 1][1] || !VARIANTEN[K.grundname(x[1])])), JSON.stringify(lauf));
  assert.equal(K.faellig([[4, "plopp"]], 3.98, 4, 8).length, 1); assert.equal(K.faellig([[4, "plopp"]], 4, 4.1, 8).length, 0); assert.equal(K.faellig([[0, "plopp"]], 7.99, 0.01, 8).length, 1);
  // Den Lautsprecher gibt es überall, an ist er erst nach dem Antippen. Ohne Ton tut nichts etwas, und nichts wirft
  assert(T.tonknopf("film").includes('aria-pressed="false"') && !T.tonAn()); assert.equal(typeof T.schleife("regen", 3), "function"); T.schleife("gibtesnicht", 3)(); T.lade("tada", "gibtesnicht"); assert.equal(await T.klinge("tada"), "");
  // Zeitung: eigene Geräusche kommen im Film an und werden geprüft
  const D = { dauer: 8, kulisse: "wiese", figuren: [{ wer: "berni" }], ton: [[2, "tada", 0.5]] }; assert.deepEqual(baueFilm(D).ton, D.ton); assert.deepEqual(pruefeDrehbuch(D), []); assert.equal(pruefeDrehbuch({ ...D, ton: [[9, "tada"], [1, "gibtesnicht"], [1, "tada", 3], [1, "tada", 1, 9]] }).length, 4);
  for (const k of KULISSEN) K.tonspur({ d: 6, g: `kulissen/${k}`, e: [] }).schleifen.forEach((x) => assert(KLAENGE[x[2]], k)); }
for (const t of TIERE.filter((t) => t.foto)) assert(existsSync(new URL(`bilder/${t.id}.webp`, import.meta.url)), t.id);
for (const t of TIERE) { assert(!/undefined|NaN/.test(tierbild(t) + eibild(0, t) + eibild(1, t) + eibild(2, t)), t.id); assert(t.ruft.length > 2 && t.was, t.id); }
for (const a of Object.keys(ARTEN)) if (a !== "ahnen") for (const st of [3, 4]) assert(!/undefined|NaN/.test(drachenbild(a, st)), a);

// Foto: Wer ist sie, und welches Team ist ihres?
const fotoTeam = (l) => l.split(" ").map((champion) => ({ champion }));
const wer = (bild, ich, links, rechts, champion = "Neeko") => { const e = L.spielerin(L.pruefe({ bild, ich: { champion: ich }, team: fotoTeam(links), gegner: fotoTeam(rechts) }), champion); return [e.ich.champion, e.gegner[0].champion]; };
const A5 = "Ahri Garen Jinx Lulu Elise", B5 = "Neeko Draven Zed Ornn Sejuani";
assert.deepEqual(wer("laden", "", B5, A5), ["Neeko", "Ahri"]);
assert.deepEqual(wer("laden", "", A5, B5), ["Neeko", "Ahri"], "Teams müssen getauscht werden");
assert.deepEqual(wer("laden", "Neeko", A5, "Teemo Draven Zed Ornn Sejuani"), ["", "Teemo"], "nur vermutet, nicht im Bild");
assert.deepEqual(wer("laden", "", "Vex Garen Jinx Lulu Elise", "Teemo Draven Zed Ornn Sejuani"), ["Vex", "Teemo"]);
assert.deepEqual(wer("tab", "Ahri", A5, B5), ["Ahri", "Neeko"], "die hervorgehobene Zeile zählt");
assert.deepEqual(wer("champselect", "", A5, B5), ["", "Neeko"], "in der Champ Select ist ihr Team links");
assert.deepEqual(wer("tab", "Neeko", "Jinx", "Draven Ahri Lulu"), ["Neeko", "Draven"], "unvollständig gelesen");

// Tab: Über Gegnern, die nicht zu sehen sind, liegt ein Fragezeichen
const reihe = (namen) => ["top", "jungle", "mid", "adc", "support"].map((rolle, i) => ({ champion: namen[i] || "", rolle, k: i, d: 0, a: 0 }));
const tab = (gegner, team = B5) => L.pruefe({ bild: "tab", team: fotoTeam(team), gegner });
const vorher = { team: fotoTeam(B5), gegner: fotoTeam(A5) }, leer = { team: [], gegner: [] };
const namen = (l) => l.map((s) => s.champion).join(" ").trim();
assert.equal(tab(reihe([])).gegner.length, 5, "Zeilen ohne Namen bleiben im Tab");
assert.equal(L.pruefe({ bild: "laden", gegner: reihe([]) }).gegner.length, 0);
let erg = L.ergaenze(tab(reihe([])), vorher);
assert.equal(namen(erg.gegner), ""); assert.equal(namen(erg.alle), A5);
erg = L.ergaenze(tab(reihe(["Garen", "Elise", "Ahri", "", "Lulu"])), vorher);
assert.equal(erg.gegner[3].champion, "Jinx", "der letzte freie Name gehört zur letzten freien Zeile");
assert.equal(namen(L.ergaenze(tab(reihe(["Teemo"])), vorher).alle), "Teemo", "andere Gegner, also neue Runde");
assert.equal(namen(L.ergaenze(tab(reihe([]), "Neeko Teemo Lux Vi Jhin"), vorher).alle), "", "anderes Team, also neue Runde");
assert.equal(namen(L.ergaenze(tab(reihe(["Garen"])), leer).alle), "Garen");
const [achtung] = L.hinweiseSpiel(D.setups["Neeko Support"], fotoTeam(B5), tab(reihe([]).map((s) => ({ ...s, k: s.rolle === "adc" ? 7 : 1 }))).gegner, false);
assert.equal(achtung.titel, "Achtung, der ADC"); assert.equal(achtung.wert, "7/0/0");
// Was die App selbst an den Porträts erkennt, kommt in die Zeilen
const gesehen = { team: B5.split(" "), gegner: ["Ahri", null, "Jinx", "Lulu", "Elise"] };
const roh = { bild: "tab", team: fotoTeam("Neeko Draven Zed Darius Sejuani"), gegner: reihe([]) };
let vb = L.verbinde(roh, gesehen);
assert.equal(namen(vb.team), B5, "falsch gelesene Namen werden berichtigt");
assert.equal(vb.gegner.map((s) => s.champion || "?").join(" "), "Ahri ? Jinx Lulu Elise");
assert.equal(vb.gegner[2].k, 2, "die Zahlen bleiben in ihrer Zeile");
vb = L.verbinde({ bild: "tab", team: reihe([]), gegner: fotoTeam(B5) }, gesehen);
assert.equal(namen(vb.team), B5, "Seiten verwechselt");
assert.equal(namen(L.verbinde({ bild: "tab", team: fotoTeam("Draven Neeko Zed Ornn Sejuani"), gegner: [] }, gesehen).team), "Draven Neeko Zed Ornn Sejuani", "andere Reihenfolge, dann nichts eintragen");
assert.equal(L.verbinde({ bild: "laden" }, gesehen).team, undefined);
assert(!auftrag("Neeko", ["X"]).includes("schon bekannt") && auftrag("Neeko", ["X"], { team: ["Neeko"], gegner: ["Ahri", "Garen", "Jinx"] }).includes("Die Gegner sind Ahri, Garen, Jinx."));

assert(dienst.includes(auftrag.toString()), "Auftrag im Dienst weicht ab");
assert(dienst.includes(rolle.toString()), "Twis Rolle im Dienst weicht ab");
// Uhr und Gold aus dem Foto
assert.equal(L.pruefe({ bild: "tab", uhr: "14:32", gold: "1250" }).uhr, 872);
assert.equal(L.pruefe({ bild: "tab", gold: "1250" }).gold, 1250);
for (const u of ["", "abc", "1:75", null, 14]) assert.equal(L.pruefe({ bild: "tab", uhr: u, gold: u }).uhr, null);

// ---------- Schule ----------
const S = lies("schule.json"), K = lies("champions.json"), X = lies("laden.json"), sw2 = readFileSync(new URL("sw.js", import.meta.url), "utf8");
for (const f of ["bereiche.css", "schule.json", "champions.json", "laden.json", "post.json"]) assert(da(f) && sw2.includes(`"${f}"`), f);
for (const [k, s] of Object.entries(D.setups)) {
  const g = S.guides[k];
  assert(g && g.aufgabe && g.trick && g.lane.length && g.kampf.length, `Heft fehlt: ${k}`);
  assert.equal([...g.start].sort().join(""), "EQW", k); assert.equal([...g.voll].sort().join(""), "EQW", k);
  for (const [z] of g.kombos) assert(/^[QWER]( [QWER])+$/.test(z), `${k}: ${z}`);
  assert.equal(S.champions[s.champion].map((x) => x[0]).join(""), "PQWER");
  S.champions[s.champion].forEach(([t, n], i) => { assert(da(`bilder/faehigkeiten/${s.champion.toLowerCase()}-${t.toLowerCase()}.webp`), `${s.champion} ${t}`); assert.equal(n, K[s.champion][1][i][0], `${s.champion} ${t} heißt anders`); });
}
const sek = (t) => t.split(":").reduce((m, x) => m * 60 + Number(x), 0);
S.plan.forEach(([t, n, , z], i) => { assert(!i || sek(t) > sek(S.plan[i - 1][0]), n); assert(!planbild(z).includes("undefined"), n); });
for (const [f, a] of S.fragen) assert(a.length === 3 && new Set(a).size === 3, f);
assert.equal(new Set(S.woerter.map((x) => x[0])).size, S.woerter.length);
for (const n of CHAMPIONS) {
  assert(K[n]?.[1].length === 5, `Fähigkeiten fehlen: ${n}`); assert(D.tipps[n], `Tipp fehlt: ${n}`);
  assert(da(`bilder/champions/${n.toLowerCase().replace(/[^a-z]/g, "")}.webp`), `Großes Porträt fehlt: ${n}`);
}
assert(!/Zhonya/i.test(JSON.stringify([S, X])));

// ---------- Lernpfad und Übungen ----------
const U = lies("lektionen.json"), heil = (x, wo) => assert(!/undefined|NaN|\[object/.test(x), wo);
assert(sw2.includes('"lektionen.json"') && sw2.includes('"lernen.css"'));
assert.equal(new Set(U.lektionen.map((l) => l.id)).size, U.lektionen.length);
for (const l of U.lektionen) {
  assert(U.kapitel.some((k) => k.id === l.kapitel) && l.titel && l.merk && l.worte.length, l.id);
  assert(l.karten.length >= 3 && l.karten.length <= 4, `${l.id}: ${l.karten.length} Karten`);
  assert(!l.ueben || ["letzter", "zielen", "ausweichen", "karte", "kombos"].includes(l.ueben) || AUFGABEN[l.ueben.replace("wellen:", "")] || DENKEN[l.ueben] || MISSIONEN[l.ueben.replace("mission:", "")] || REIHEN[l.ueben.replace("echt:", "")], `${l.id}: Übung ${l.ueben}`);
  for (const [t, x, b] of l.karten) { const bild = szene(b, "Morgana"); assert(t && x && bild, `${l.id}: ${t}`); heil(bild, `${l.id}: ${t}`); }
  const [f, a, d] = l.frage; assert(f && d && a.length === 3 && new Set(a).size === 3, l.id);
}
for (const x of U.lagen) { heil(szene(x.bild, "Vex"), x.frage); assert(x.wahl.length === 3 && x.wahl.filter((w) => w[1]).length === 1 && x.wahl.every((w) => w[2]), x.frage); }
// Alle Porträts in den Zeichnungen gibt es
for (const [, n] of [...U.lektionen.flatMap((l) => l.karten.map((k) => szene(k[2], "Neeko"))), ...U.lagen.map((x) => szene(x.bild, "Neeko"))].join("").matchAll(/bilder\/champions\/(\w+)\.webp/g)) assert(da(`bilder/champions/${n}.webp`), n);
assert(!/Zhonya/i.test(JSON.stringify(U)));
// Im Wellen-Labor klappt genau das, was die Lektion erklärt
const spiele = (id, saat, tun) => { const w = stelleAuf(AUFGABEN[id].art, saat), a = neueAufgabe(id, w); for (let i = 0; i < 4000; i++) { if (a.z.weg === null) w.modus[0] = tun; if (id === "heim" && a.z.weg === null && amTurm(w, 1).length >= 3) a.heim(); schritt(w); const e = a.pruefe(); if (e) return e.sterne; } return -1; };
for (const saat of [7, 99, 1234, 5, 31]) {
  assert.deepEqual(["last", "fern", "alles", "nichts"].map((t) => spiele("freeze", saat, t)), [3, 0, 0, 0], `Freeze ${saat}`);
  assert(spiele("slow", saat, "fern") === 3 && ["last", "alles", "nichts"].every((t) => spiele("slow", saat, t) < 2), `Slow Push ${saat}`);
  assert(spiele("heim", saat, "alles") >= 2 && spiele("zurueck", saat, "last") === 3 && spiele("zurueck", saat, "alles") === 0, `Heim und zurück ${saat}`);
}

// ---------- Missionen, Kombos, eigene Runden, Clips ----------
const T2 = lies("aufgaben.json"), MO = lies("momente.json"), CL = lies("clips.json"), wuerfel = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
for (const f of ["aufgaben.json", "momente.json", "clips.json", "ueben.css"]) assert(da(f) && sw2.includes(`"${f}"`), f);
for (const f of readdirSync(new URL("js", import.meta.url))) assert(sw2.includes(`"js/${f}"`), `js/${f} fehlt in sw.js`);
for (const c of Object.keys(KIT)) assert(KOMBOS[c]?.length === 5 && KOMBOS[c].filter((k) => k.retten).length >= 1, `Kombos: ${c}`);
for (const n of Object.keys(WER)) assert(CHAMPIONS.includes(n) && da(`bilder/champions/${n.toLowerCase().replace(/[^a-z]/g, "")}.webp`), n);
for (const [id, m] of Object.entries(MISSIONEN)) for (const stufe of [1, 2, 3]) {
  assert(m.titel && m.ziel && m.tipp.alle && m.noetig <= m.runden, id);
  let geschafft = 0;
  for (let n = 1; n <= 6; n++) { const w = bauWelt(id, ["Neeko", "Vex", "Amumu", "Morgana"][n % 4], stufe, wuerfel(n * 977 + stufe)); let e = null; while (!e && w.t < 80) { rechne(w, 1 / 30); e = m.laeuft(w, 1 / 30); m.zeig(w); } assert(e?.text, `${id} ${stufe} hört nicht auf`); assert(w.leute.every((x) => Number.isFinite(x.x + x.y + x.leben)), id); geschafft += e.gut; }
  if (stufe > 1) assert(geschafft < 6, `${id} ${stufe}: geht auch ohne etwas zu tun`);
}
// Jeder Kombo-Clip zeigt die ganze Kombo, und jede Fähigkeit trifft
for (const [c, l] of Object.entries(KOMBOS)) for (const k of l) for (const n of [3, 71, 4021]) {
  const w = bauKombo(c, k, "film", wuerfel(n)), r = regie(k), p2 = pruefer(c, k); let e = null;
  for (let i = 0; i < 60 * 40 && !e; i++) { const d = r(w, 1 / 60, () => {}); if (d) rechne(w, d / 60); e = p2.laeuft(w, d / 60); }
  assert(e?.gut, `Kombo ${c} ${k.id}: ${e?.text || "läuft nicht durch"}`);
}
assert(MO.momente.length >= 60 && !/puuid|summoner|riotId|#/i.test(JSON.stringify(MO)));
for (const m of MO.momente) { assert(["jagd", "knall", "kampf", "ziel", "spur", "fang", "tab"].includes(m.a) && /^\d{4}-\d\d-\d\d$/.test(m.tag) && CHAMPIONS.includes(m.c), JSON.stringify(m).slice(0, 80)); const bild = ART[m.a](m).html(); heil(bild, `${m.a} ${m.t}`); for (const x of [...(m.w || []), ...(m.g || [])]) assert(CHAMPIONS.includes(x[0]), x[0]); }
for (const [f, l, d] of T2.folge) assert(f && d && l.length === 4 && new Set(l).size === 4, f);
for (const [f, b, l, d] of T2.fehler) { heil(szene(b, "Vex"), f); assert(l.length && d && l.every((x) => x.length === 4), f); }
for (const v of CL) { assert(/^[\w-]{11}$/.test(v.id) && [...v.blau, ...v.rot].every((n) => CHAMPIONS.includes(n)), v.id); for (const s of v.szenen) for (const i of [0, 1, 2]) { const q = clipFrage(v, s, i); assert(q.wahl.filter((x) => x[1]).length === 1 && new Set(q.wahl.map((x) => x[0])).size === q.wahl.length && q.wahl.length > 1 && !/undefined/.test(JSON.stringify(q)), `${v.id} ${s}`); } }
for (const [c, l] of Object.entries(T2.videos)) { assert(KIT[c], c); for (const v of l) assert(/^[\w-]{11}$/.test(v.id) && v.bis > v.von && v.titel && v.kanal, c); }
for (let i = 0; i < 60; i++) { const a = sicherRunde(), b = reinRunde(); assert(a && a.orte.some((o) => o.sicher) && a.orte.some((o) => !o.sicher)); assert(b.warum && b.sie.length); }
assert(!/Zhonya/i.test(JSON.stringify([T2, CL])));

// ---------- Einkaufen ----------
for (const [n, id] of Object.entries(X.builds)) {
  assert(D.namen[n], n);
  if (D.setups["Neeko Support"].weg[0] === n || D.setups["Amumu Support"].weg[0] === n) continue;
  assert.equal(X.teile[id][0].toLowerCase(), D.namen[n].toLowerCase(), `${n} heißt im Laden anders`);
  for (let gold = 0; gold <= 4000; gold += 50) {
    const e = kaufe(X, n, gold), preis = e.kauf.reduce((s, x) => s + X.teile[x][1], 0);
    assert(preis + e.uebrig === gold && e.uebrig >= 0 && e.fertig === (gold >= X.teile[id][1]), `${n} für ${gold}`);
    // Wer immer alles kauft, was geht, bezahlt am Ende genau den Preis
    if (gold && !e.fertig && e.kauf.length) assert.equal(kaufe(X, n, 0, nachKauf(X, e, [])).rest, X.teile[id][1] - preis, `${n} nach ${gold}`);
  }
}
for (const id of Object.keys(X.teile)) assert(da(`bilder/teile/${id}.webp`) && sw2.includes(`bilder/teile/${id}.webp`), `Bild fehlt: Teil ${id}`);

// ---------- Zuhause ----------
const R = V.runden, echt = Z.echte(R), h = Z.herzen(R);
assert(h.level >= 1 && h.rest > 0 && h.rest <= Z.PRO_LEVEL && Number.isInteger(h.herzen));
for (let n = 40; n < 80; n++) { const z = Z.wochenziele(R, n); assert(z.length === 3 && z.every((x) => x.text && x.wert <= x.ziel && x.fertig === (x.wert === x.ziel)), `Woche ${n}`); }
for (const s of [...Z.sticker(R), ...Z.sticker([])]) { assert(s.wert <= s.ziel && !/undefined|NaN/.test(zeichneSticker(s)), s.id); assert(Number.isFinite(s.wert), s.id); }
for (const id of Object.keys(Z.FEHLT)) assert(Z.STICKER.some((s) => s.id === id), id);
for (const x of SACHEN) for (const f of Object.keys(FIGUREN)) assert(!/undefined|NaN/.test(figur(f, [x.id]) + zeichnung(x.id)), x.id);
assert(!/undefined/.test(heft({ id: "x", titel: "x", farbe: "rosa" })));
for (const r of echt.slice(0, 120)) { const m = Z.schnitt(R, r); for (const t of [Z.lob(r, m), Z.tipp(r, m)]) assert(t && !/undefined|NaN|null/.test(t), t); assert(!/undefined|NaN/.test(rundenSeite(r, R).male())); }
rundenSeite({ zeit: 1, champion: "Lux", modus: "Normal", dauer: 1500, k: 1, d: 2, a: 3, sieg: true }, []).male();
Z.fortschritt(R); Z.fortschritt([]);
for (const [n, c] of Object.entries(P.champions)) assert(c.siege <= c.spiele && c.schnitt.length === 3, n);
assert(P.lp >= 0 && P.zuletzt.siege <= P.zuletzt.spiele);
// Kuschelkarten: Die Regeln stimmen, und auf der Seite liegt nichts unverschlüsselt
{
  const S = lies("karten.json"), { kartenstand } = await import("./js/karten.js"), { MUSTER, pruefeKarten } = await import("./werkzeug/karten-pruefen.mjs"), ordner = readdirSync(new URL("bilder/karten", import.meta.url));
  assert.equal(kartenstand([]), null);
  pruefeKarten({ ...MUSTER, an: S.an });
  assert(!S.an || (Date.parse(S.ab) && S.schluessel && S.inhalt), "karten.json: Zum Anschalten fehlt etwas");
  assert(!S.inhalt || ordner.includes(S.inhalt), "Karteninhalt fehlt");
  for (const f of ordner) assert(/^[0-9a-f]{12}\.bin$/.test(f) && !["RIFF", "\x89PNG", "{\""].some((a) => readFileSync(new URL(`bilder/karten/${f}`, import.meta.url)).subarray(0, 4).toString("latin1").startsWith(a)), `${f} ist nicht verschlüsselt`);
  assert.deepEqual(Object.keys(S), ["hinweis", "an", "ab", "schluessel", "inhalt"]);
}
// Graphen in den Stats: Jeder Vergleich lässt sich mit den echten Runden zeichnen, auch mit wenigen
{
  const G = await import("./js/graphen.js"), { echte } = await import("./js/ziele.js"), alle = lies("runden.json").runden.filter((r) => !r.weg).map((r) => ({ ...r, abgebrochen: r.abgebrochen || r.dauer < 300 }));
  for (const l of [alle, alle.slice(0, 60), alle.slice(0, 21), alle.slice(0, 3), []]) {
    const h = G.vergleich(l) + G.form(echte(l)) + G.monate(echte(l));
    assert(!/undefined|NaN|Infinity|\[object/.test(h), `Graph mit ${l.length} Runden`);
  }
  assert.equal((G.vergleich(alle).match(/<section/g) || []).length, 6, "Es fehlt ein Vergleich");
  assert.equal(G.rangweg([]), ""); const v = [[1, "Silber 3", 90], [2, "Silber 2", 5], [3, "Gold 4", 0], [4, "Gold 4", 20]].map(([t, ...x]) => [Date.UTC(2027, 0, t), ...x]);
  // Neue Season: Riot setzt alle auf Eisen IV. Der Weg beginnt neu, die alte Season bleibt als „Letzte Season“ stehen, und nichts sieht nach Absturz aus
  const neuerWeg = [...v, [Date.UTC(2027, 0, 8), "Eisen 4", 0], [Date.UTC(2027, 0, 9), "Eisen 3", 20], [Date.UTC(2027, 0, 10), "Eisen 1", 60], [Date.UTC(2027, 0, 11), "Bronze 4", 10]];
  assert.equal(G.neustart(v), 0); assert.equal(G.davor(v), null); assert.equal(G.neustart(neuerWeg), 4); assert.equal(G.davor(neuerWeg)[1], "Gold 4"); assert(!/Meister/.test(G.rangweg(neuerWeg)), "Unter Eisen 4 gibt es nichts"); assert((G.rangweg([...neuerWeg, [Date.UTC(2027, 0, 20), "Gold 4", 0]]).match(/>(Eisen|Bronze|Silber|Gold) \d</g) || []).length <= 9, "Zu viele Ränge an der Achse"); assert(/410 LP geschafft/.test(G.rangweg(neuerWeg)) && !/Gold/.test(G.rangweg(neuerWeg)), "Der neue Weg beginnt bei Eisen");
  { const { tafelStats } = await import("./js/ansicht.js"), sp = JSON.parse(readFileSync(new URL("./spieler.json", import.meta.url), "utf8")), da = JSON.parse(readFileSync(new URL("./daten.json", import.meta.url), "utf8")), st = (woche) => tafelStats({ spieler: sp, daten: da, live: {}, woche, runden: { runden: [] }, statsteil: "rang" });
    const a = st({ fahne: "Silber 3", rangverlauf: neuerWeg.slice(0, 4) }), b = st({ fahne: "Silber 3", rang: { rang: "Eisen 1", lp: 60, siege: 9 }, rangverlauf: neuerWeg.slice(0, 7) }), c = st({ fahne: "Silber 3", rang: { rang: "Gold 4", lp: 20, siege: 50 }, rangverlauf: v });
    assert(/Neue Season/.test(a) && /Letzte Season: Silber 3/.test(a) && !/ LP</.test(a) && !/Silber 3, 40/.test(a), "Vor der ersten Runde der Season"); assert(/Eisen 1/.test(b) && /Letzte Season: Gold 4/.test(b) && /9 Siege/.test(b), "Nach dem Neustart"); assert(!/Letzte Season/.test(c), "Ohne Neustart keine letzte Season"); }
  assert(/330 LP|230 LP/.test(G.rangweg(v)) && !/NaN|undefined/.test(G.rangweg(v)));
}
// Gemeinsamer Spielstand: je Fach gilt der neuere, geöffnete Packs gehen nie verloren
{ const K = (auf, z) => ({ w: JSON.stringify({ auf }), z }), f = "sharon-karten", auf = (x) => JSON.parse(x[f].w).auf;
  assert.deepEqual([auf(vereine({ [f]: K(5, 10) }, { [f]: K(3, 20) })), auf(vereine({ [f]: K(5, 10) }, { [f]: K(6, 20) })), auf(vereine({ [f]: K(5, 30) }, { [f]: K(6, 20) })), auf(vereine({ [f]: K(5, 30) }, { [f]: K(2, 20) }, true))], [5, 6, 5, 2]); }
// Beutel: Was hineinpasst, fällt vollständig heraus, und danach ist er leer
{
  const { packeBeutel } = await import("./js/beutel.js"), { FUNDE } = await import("./js/funde.js"), { PUPPEN, puppe } = await import("./js/puppen.js"), { LOS, imBeutel, ausgeleert, derReiheNach } = await import("./js/alltag.js");
  for (const [ding, wer, , augen, mund] of FUNDE) assert(PUPPEN.includes(wer) && !/undefined|NaN/.test(puppe(wer, { augen, mund })), `Fund „${ding}“`);
  assert.equal(new Set(FUNDE.map((f) => f[0])).size, FUNDE.length, "Ein Fund steht doppelt da");
  assert.equal(new Set(FUNDE.map((_, i) => derReiheNach(FUNDE, "fund", i))).size, FUNDE.length);
  const alt = lies("runden.json").runden.filter((r) => !r.weg && r.zeit && r.dauer >= 300 && !r.abgebrochen);
  for (const n of [1, 2, 7]) {
    const l = alt.map((r, i) => ({ ...r, zeit: i < n ? LOS + (n - i) * 36e5 : LOS - i * 36e5 })), b = packeBeutel(l, LOS + 9 * 36e5);
    assert.equal(imBeutel(l).length, l.slice(0, n).filter((r) => !r.abgebrochen).length); assert.equal(ausgeleert(l).length + n, l.length);
    assert(b.aus.length >= 2 && !/undefined|NaN|\[object/.test(b.titel + b.aus.join("")), `Beutel aus ${n} Runden`);
  }
}
// Was Dario schickt: Umarmungen zählen hoch, aber nicht im Sekundentakt, und der Schalter kennt nur an und aus
{
  const { vonDario } = await import("./dienst/stand.mjs"), a = vonDario(null, { umarmung: true }, 10000), b = vonDario(a, { umarmung: true }, 11000), c = vonDario(b, { umarmung: true, mehr: true }, 20000);
  assert.deepEqual([a.n, b.n, c.n, c.mehr, vonDario(c, { mehr: "ja" }, 1).mehr, vonDario(c, { mehr: false }, 1).mehr], [1, 1, 2, true, true, false]);
  // Geschenkte Packs: eins pro Tipp, höchstens zehn ungeöffnete, zurücknehmen geht nur, solange sie es noch nicht geöffnet hat
  let d = null; for (let i = 1; i <= 14; i++) d = vonDario(d, { pack: true }, i * 5000);
  assert.deepEqual([d.p, vonDario(d, { pack: true }, 70001).p, vonDario(d, { pack: true }, 99999, 3).p, vonDario(d, { pack: false }, 99999, 3).p, vonDario(d, { pack: false }, 99999, 10).p, d.n], [10, 10, 11, 9, 10, 0]);
}
// Ein Pack zeigt höchstens einen Film, das Pack des Tages und ein geschenktes haben sicher eine mythische Karte, die noch fehlt
{
  const { ziehe, wuerfel } = await import("./js/karten.js"), { MUSTER } = await import("./werkzeug/karten-pruefen.mjs");
  const st = [36, 29, 18, 10, 7, 0].map((chance, i) => ({ id: `s${i}`, chance, kekse: 1, preis: 1 })), karten = st.flatMap((_, s) => Array.from({ length: s === 5 ? 1 : 12 }, (_, i) => ({ id: `${s}-${i}`, stufe: s }))), D = { ...MUSTER, stufen: st, karten, pack: { karten: 3, sicher: 6 } }, w = wuerfel(5);
  const z = { auf: 0, hab: {}, kekse: 0, ohne: 0, stern: {}, neu: [] }, zahl = (l) => l.filter((x) => x.id[0] === "4").length;
  for (let i = 0; i < 12; i++) { const l = ziehe(z, D, w, i % 2 ? 5 : 3, true); assert(zahl(l) === 1 && l.find((x) => x.id[0] === "4").neu && l.length === (i % 2 ? 5 : 3) && new Set(l.map((x) => x.id)).size === l.length, "Pack des Tages"); }
  let mit = 0; for (let i = 0; i < 4000; i++) { const l = ziehe(z, D, w, 5); assert(zahl(l) < 2 && l.every((x) => x.id[0] < 5), "Zwei Filme in einem Pack"); mit += zahl(l); }
  assert(mit > 900 && mit < 2000, `Mythische in 4000 Packs: ${mit}`); assert.equal(zahl(ziehe(z, D, w, 3, true)), 1);
}
// Bernis Tagebuch: über ein Jahr hinweg passt jeder Text, alle Zahlen sind da, und solange es geht, wiederholt sich nichts
{
  const { TEXTE } = await import("./js/tagebuchtexte.js"), { KRITZEL } = await import("./js/kritzel.js"), { abende, blattSeite, waehleText } = await import("./js/tagebuch.js"), { LOS } = await import("./js/alltag.js"), { aufgeloest, orakel } = await import("./js/orakel.js");
  const texte = Object.values(TEXTE).flat(); assert.equal(new Set(texte).size, texte.length, "Ein Text steht doppelt im Tagebuch");
  for (const t of texte) { const [text, bild] = t.split(" #"); assert(KRITZEL.includes(bild) && text.length < 190, t); }
  const alt = lies("runden.json").runden.filter((r) => !r.weg && r.zeit && r.dauer >= 300 && !r.abgebrochen), schieb = LOS + 864e5 - alt.at(-1).zeit, l = alt.map((r) => ({ ...r, zeit: r.zeit + schieb })), tage = abende(l).reverse(), schon = [];
  for (const x of tage) { const k = waehleText(x, schon), [id, i] = k.split("."), [text, bild] = TEXTE[id][i].split(" #"); schon.push(k); const s = blattSeite({ ...x, text: text.replace(/\{(\w+)\}/g, (_, f) => { assert(x[f] !== undefined && x[f] !== "" && !Number.isNaN(x[f]), `${k}: ${f}`); return x[f]; }), bild, ps: "" }); assert(!/undefined|NaN|\{/.test(s), k); }
  assert(tage.length > 60 && new Set(schon).size === schon.length, `Tagebuch wiederholt sich: ${tage.length} Abende, ${new Set(schon).size} Texte`);
  for (const r of l.slice(0, 200)) { const o = aufgeloest(l, r); assert(!o || !/undefined|NaN|\{n/.test(o.text + o.fazit)); } assert(orakel(l).text);
}
// Kuschelgericht und Koalabernis Zeugnis: jeder Text kommt ohne Lücken heraus, und keine Sitzung gleicht der anderen
{
  const { fall } = await import("./js/gericht.js"), { stand, dazugelernt } = await import("./js/koala.js"), { GELERNT, FAECHER } = await import("./js/koalatexte.js"), { LOS } = await import("./js/alltag.js"), { szene, GRUND } = await import("./js/buehne.js");
  const alt = lies("runden.json").runden.filter((r) => !r.weg && r.zeit && r.dauer >= 300 && !r.abgebrochen), schuld = new Set();
  for (const [i, r] of alt.filter((r) => !r.sieg).slice(0, 80).entries()) { const f = fall(r, i); assert(!/undefined|NaN|\{\w+\}/.test(JSON.stringify(f)), JSON.stringify(f)); assert(f.verdacht.length === 3 && new Set(f.verdacht.map((x) => x[0])).size === 3); if (i < 40) schuld.add(f.schuld[0]); }
  assert.equal(schuld.size, 40, "Es war zu oft derselbe");
  for (const [f, t] of GELERNT) assert(FAECHER[f] && t.length < 110, t);
  const l = alt.slice(0, GELERNT.length + 5).map((r, i) => ({ ...r, zeit: LOS + (9999 - i) * 1000 })), s = stand(l), v = stand(l.slice(0, GELERNT.length - 1));
  assert(s.jahr === 1 && s.im === 5 && new Set(v.gelernt.map((x) => x[1])).size === GELERNT.length - 1 && dazugelernt(l.slice(0, GELERNT.length), 1)[0] === GELERNT.at(-1)[1]);
  for (const g of Object.keys(GRUND)) assert(!/undefined|NaN/.test(szene({ grund: g, figuren: [{ wer: "twi", x: 50, b: 30, hut: "helm" }] })), g);
}
// Comics: vier Bilder je Folge, jede Figur, jeder Hut und jeder Ort ist bekannt
{
  const { FOLGEN } = await import("./js/serientexte.js"), { lies: liesBild, folge, erschienen } = await import("./js/serie.js"), { GRUND } = await import("./js/buehne.js"), { HUETE, PUPPEN } = await import("./js/puppen.js"), { KRITZEL } = await import("./js/kritzel.js"), { DINGE } = await import("./js/requisiten.js"), { LOS } = await import("./js/alltag.js");
  for (const [i, [titel, ...bilder]] of FOLGEN.entries()) {
    assert.equal(bilder.length, 4, titel); assert(!/undefined|NaN/.test(folge(i)), titel);
    for (const b of bilder) { const s = liesBild(b); assert(GRUND[s.grund] && s.figuren.every((f) => (PUPPEN.includes(f.wer) || ["dario", "sharon", "fred", "duff"].includes(f.wer)) && f.x > 0 && (!f.hut || HUETE.includes(f.hut))) && s.dinge.every((d) => (DINGE.includes(d.was) || KRITZEL.includes(d.was)) && d.b > 0) && s.blasen.every((x) => (x.f || x.art === "text") && x.t.length < 90), `${titel}: ${b}`); }
  }
  const l = Array.from({ length: 9 }, (_, i) => ({ zeit: LOS + (9 - i) * 1000 })); assert.deepEqual([0, 1, 4, 5, 9].map((n) => erschienen(l.slice(0, n))), [0, 1, 1, 2, 3]);
}
// Tageszeitung: Fehlt die geschriebene Ausgabe, baut die App selbst eine. Jede davon muss genauso stimmen, auch an Tagen ohne Runde
{
  const { pruefeAusgabe } = await import("./werkzeug/zeitung/pruefen.mjs"), { selbstGemacht, gestern } = await import("./js/kurier.js"), { FILME } = await import("./js/kuriertexte.js"), { runden } = lies("runden.json"), titel = new Set(), g = { n: 4, s: 3, a: 41, k: 9, d: 22, dr: 7, a1: 24, d1: "14-mal", b: "twi", c: "polina", champ: "vex" };
  for (let i = 0; i < 400; i++) { const tag = new Date(Date.parse("2026-01-10") + i * 864e5).toISOString().slice(0, 10), a = selbstGemacht(runden, tag); titel.add(a.titel); assert.deepEqual(pruefeAusgabe(a), [], tag); assert(!/undefined|NaN|\{\w+\}/.test(JSON.stringify(a)), tag); }
  assert(titel.size > 20 && gestern([], "2026-12-28").n === 0); for (const [k, l] of Object.entries(FILME)) for (const f of l) assert(f(g).sagt.length, k);
}
// Quatsch-Feiertage und Besuche: Jeder Tag hat alles, was er braucht, die Termine liegen vernünftig, und jede Stelle zum Streicheln hat ihre Reaktion
{
  const { FESTE, festAm, festGruss, festSagt, festTrio, festTier, pauen, rosenmontag } = await import("./js/festtag.js"), { MAMA, besuchAm } = await import("./js/mama.js"), { AUFTRITTE, waehle } = await import("./js/leben.js"), { SACHEN } = await import("./js/figuren.js"), { PUPPEN } = await import("./js/puppen.js"), { TIERE, tierbild } = await import("./js/eier.js"), { POSEN } = await import("./js/posen.js"), { kann } = await import("./js/streicheln.js"), GANZ = [...PUPPEN, "bande"];
  for (const [id, f] of Object.entries(FESTE)) {
    assert(f.name && f.gruss.length && Object.keys(f.auftritte).length, id); for (const [t, x] of f.gruss) assert(t.length < 32 && x.length < 62, `${id}: Begrüßung zu lang: ${t} ${x}`);
    for (const w of GANZ) assert(f.sagt[w]?.length || (id === "doppel" && w === "berni"), `${id}: ${w} sagt nichts`); for (const [w, l] of Object.entries(f.sagt)) for (const t of l) assert(GANZ.includes(w) && t.length < 96, `${id}: ${t}`);
    for (const w of PUPPEN) for (const x of f.zieht?.(w, "2027-05-06") || []) assert(SACHEN.some((s) => s.id === x), `${id}: Kleidung ${x} fehlt`);
    for (const k of Object.keys(f.auftritte)) assert(AUFTRITTE[k] === f.auftritte[k], `${id}: Auftritt ${k} gibt es doppelt`);
    const g = { ...f, id, d: "2027-05-06" }, bild = ["twi", "berni", "polina"].map((w) => festTrio(g, w)).join("") + TIERE.map((t) => festTier(g, t, tierbild)).join("") + (f.deko?.() || ""); assert(!/undefined|NaN|\[object/.test(bild), `${id}: Bild kaputt`); assert(festGruss(g).titel && festSagt(g, "twi", "Twi").text);
  }
  assert(/^Pau, pau, pau\.$/.test(pauen("berni", "Ich mag dich sehr.")) && /POW/.test(pauen("pandoria", "THIS IS LOUD!")) && rosenmontag(2027) === "02-08" && rosenmontag(2028) === "02-28");
  const da = new Set(); let letzter = -99, besuche = 0; for (let t = Date.UTC(2026, 11, 29), n = 0; n < 1100; n++, t += 864e5) { const d = new Date(t).toISOString().slice(0, 10), f = festAm(d); if (f) { assert(n - letzter > 2 || FESTE[f].am || f === "fasching", `Zwei Feiertage dicht hintereinander: ${d}`); letzter = n; da.add(f); assert(!besuchAm(d)); } else if (besuchAm(d)) besuche++; }
  assert.equal(da.size, Object.values(FESTE).filter((f) => !f.privat).length); assert(besuche > 100 && besuche < 115, `${besuche} Besuche`);
  // Teddy sagt nichts, also muss man ihn oft sehen: An einem normalen Tag spielt er in mindestens jedem sechsten Auftritt mit, ob er gerade im Zimmer sitzt oder nicht
  const quelle = readFileSync(new URL("./js/leben.js", import.meta.url), "utf8"), spielt = Object.fromEntries(Object.entries(AUFTRITTE).map(([k, f]) => [k, [...f.toString().matchAll(/a\.hol\("(\w+)"/g)].map((m) => m[1])]));
  let normal = Date.UTC(2027, 0, 5, 9); while (festAm(new Date(normal).toISOString().slice(0, 10))) normal += 864e5;
  for (const [zeit, stunden] of [["morgens", 0], ["mittags", 4], ["abends", 10], ["nachts", 14]]) { let n = 0, weg = 0, max = 0; for (let i = 0; i < 6000; i++) { const k = waehle(normal + stunden * 36e5, null); if (spielt[k].includes("teddy")) { n++; weg = 0; } else max = Math.max(max, ++weg); } assert(n > 1000, `Teddy kommt ${zeit} zu selten: ${n} von 6000`); if (process.argv.includes("--zimmer")) console.log(zeit, `Teddy in ${(n / 60).toFixed(0)} % der Auftritte, längste Pause ${max}`); }
  for (const k of ["raten", "seil", "gemaltes", "knuddel", "unsichtbar", "tablett", "zudecken", "walzer", "vorlesen", "pantomime"]) assert(!/a\.sag\(t, "(?!\()/.test(AUFTRITTE[k].toString()), `Teddy redet in ${k}`); assert(/"duttberni", "knuddel"/.test(quelle) && AUFTRITTE.duttberni);
  const text = readFileSync(new URL("./js/mama.js", import.meta.url), "utf8"); for (const [, w, p] of text.matchAll(/mensch\("(\w+)", "(\w+)"/g)) assert(POSEN[w][p], p); for (const [, p] of text.matchAll(/pose\(m, "(\w+)"/g)) assert(POSEN.sharon[p], p); assert(Object.keys(MAMA).length > 9);
  for (const w of PUPPEN) assert(kann(w, "nase") && kann(w, "lang") && !kann(w, ""), w);
}
// Jedes Modul steht in index.html zum Vorladen. Sonst holt der Browser sie Stufe für Stufe, und der Start dauert
{
  const html = readFileSync(new URL("./index.html", import.meta.url), "utf8"), alle = new Set(), offen = ["app.js", "stand.js"];
  while (offen.length) { const f = offen.pop(); if (alle.has(f)) continue; alle.add(f); offen.push(...[...readFileSync(new URL(`./js/${f}`, import.meta.url), "utf8").matchAll(/^(?:import|export)[^"]*?(?:from )?"\.\/([\w-]+\.js)"/gm)].map((m) => m[1])); }
  assert.deepEqual([...html.matchAll(/modulepreload" href="js\/([\w-]+\.js)"/g)].map((m) => m[1]).sort(), [...alle].sort(), "Vorladen in index.html passt nicht zu den Modulen");
}
// Nachgespielt: Jede echte Runde ergibt ein eigenes Stück, dazu ein paar erfundene mit allem, was selten vorkommt
{
  const { stueck, programm, NEU } = await import("./js/nachgespielt.js"), { pruefeDrehbuch } = await import("./js/filmbau.js"), { ROLLEN } = await import("./js/stueckrollen.js"), { ANFANG, LANE } = await import("./js/stueckanfang.js"), { MOMENTE } = await import("./js/stueckmomente.js"), S = await import("./js/stueckende.js"), S2 = await import("./js/stueckende2.js"), { ANFANG2 } = await import("./js/stueckanfang2.js"), { LANE2 } = await import("./js/stuecklane2.js"), { MOMENTE2 } = await import("./js/stueckmomente2.js"), { MOMENTE3 } = await import("./js/stueckmomente3.js"), { sache, KOEPFE } = await import("./js/stueckbilder.js"), { HUETE } = await import("./js/puppen.js");
  for (const R of Object.values(ROLLEN)) { assert.ok(KOEPFE.includes(R.kopf) || HUETE.includes(R.kopf), `Rolle ${R.name}: Kopf „${R.kopf}“ gibt es nicht`); assert.ok(sache(R.hand) && sache(R.flug), `Rolle ${R.name}: ${R.hand} oder ${R.flug} ist nicht gemalt`); assert.ok(R.ruf.length && R.en.length && R.kl, `Rolle ${R.name}: Text fehlt`); }
  const echt = lies("runden.json").runden.filter((r) => r.zeit), Z0 = 1798000000000, G = Object.keys(ROLLEN), dazu = Array.from({ length: 560 }, (_, i) => { const w = (n) => ((i * 7919 + n * 104729) % 1009) / 1009, l = (n) => Array.from({ length: 5 }, (_, j) => G[(i * 31 + n * 57 + j * 13) % G.length]), team = l(1), c = ["Morgana", "Amumu", "Neeko", "Vex", "Lux"][i % 5]; team[4] = c; return { nr: `probe${i}`, zeit: (i < 160 ? Z0 : NEU - 158 * 4e6) + i * 4e6 + (i % 7) * 36e5, modus: "Normal", champion: c, rolle: ["support", "mid"][i % 2], sieg: i % 3 > 0, abgebrochen: i % 23 === 5, dauer: 700 + Math.round(w(1) * 2400), k: Math.floor(w(2) ** 2 * 14), d: Math.floor(w(3) ** 1.6 * 16), a: i > 200 && i % 9 === 0 ? 60 + i : Math.floor(w(4) ** 1.5 * 30), mehr: [0, 1, 1, 2, 3, 5][i % 6], items: [], stand: [Math.floor(w(5) * 60), Math.floor(w(6) * 60)], team, gegner: l(2), cs: Math.floor(w(7) * 220), wards: Math.floor(w(8) * 40), wardsWeg: Math.floor(w(9) * 5), schaden: w(10) * 0.4, cc: Math.floor(w(11) * 90), schutz: Math.floor(w(12) * 1500), gerettet: i % 11 ? 0 : 1, ausgewichen: Math.floor(w(13) * 150), getroffen: Math.floor(w(14) * 120), drachen: i % 6, tuerme: i % 5, lebt: Math.floor(w(15) * 1500), knapp: i % 13 ? 0 : 1, beteiligung: w(16), ...(i % 2 ? { duo: { champion: G[(i * 17) % G.length], rolle: "mid", k: i % 9, d: i % 12, a: i % 14 } } : {}) }; });
  // Die echten Runden noch einmal, um zwei Jahre verschoben: So laufen auch alle später geschriebenen Szenen mit echten Zahlen
  const spaeter = echt.map((r) => ({ ...r, nr: `s${r.nr}`, zeit: r.zeit + 728 * 864e5 })), runden = [...dazu].reverse().concat(echt, spaeter), da = new Set(), einmalig = new Set(), kaputt = [];
  let vor = null, doppelt = 0, alle = 0;
  for (const r of [...runden].sort((a, b) => a.zeit - b.zeit)) {
    const s = stueck(r, runden), wer = `Stück ${r.nr || r.zeit} (${s?.namen})`; assert.ok(s, `${wer} fehlt`);
    const j = JSON.stringify(s.D); for (const w of ["undefined", "NaN", "[object"]) if (j.includes(w)) kaputt.push(`${wer}: enthält ${w}: ${j.slice(Math.max(0, j.indexOf(w) - 80), j.indexOf(w) + 30)}`);
    for (const f of pruefeDrehbuch(s.D)) if (!/^dauer muss/.test(f)) kaputt.push(`${wer}: ${f}`);
    if (!(s.ende > 9 && s.ende < 82)) kaputt.push(`${wer}: dauert ${s.ende} Sekunden`);
    if (s.titel.length > 40 || /[{}]/.test(s.titel)) kaputt.push(`${wer}: Titel „${s.titel}“`);
    einmalig.add(j); for (const n of s.namen) { da.add(n); alle++; if (vor?.includes(n)) doppelt++; } vor = s.namen;
  }
  assert.ok(!kaputt.length, `Nachgespielt: ${kaputt.length} Fehler\n${[...new Set(kaputt)].slice(0, 30).join("\n")}`);
  assert.equal(einmalig.size, runden.length, "Nachgespielt: Zwei Runden ergeben dasselbe Stück");
  assert.ok(doppelt < alle * 0.02, `Nachgespielt: ${doppelt} Bausteine kommen gleich in der nächsten Runde wieder`);
  const teile = [[ANFANG, ANFANG2], [LANE, LANE2], [MOMENTE, MOMENTE2, MOMENTE3], [S.SIEG, S2.SIEG2], [S.NIEDERLAGE, S2.NIEDERLAGE2], [S.ABBRUCH, S2.ABBRUCH2], [S.APPLAUS, S2.APPLAUS2]].map((l) => l.flat().map((b) => b[0]));
  for (const l of teile) assert.equal(new Set(l).size, l.length, `Nachgespielt: Name doppelt: ${l.filter((n, i) => l.indexOf(n) !== i)}`);
  const nie = teile.flat().filter((n) => !da.has(n) && !["katze", "katerpause", "produzentin", "beleuchter"].includes(n)); // Kater und Menschen kommen nur auf freigeschalteten Geräten
  assert.ok(!nie.length, `Nachgespielt: kommt nie dran: ${nie}`);
  assert.deepEqual(programm(echt[3], echt), programm(echt[3], echt.slice(3)), "Nachgespielt: Neue Runden verändern alte Stücke");
}
console.log("Alles in Ordnung.");
