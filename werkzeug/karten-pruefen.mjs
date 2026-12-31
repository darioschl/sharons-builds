// Prüft, ob die Kuschelkarten vollständig, fair und ohne Lücken sind. karten-packen.mjs prüft damit die echten Karten,
// pruefe.mjs das Muster unten, denn die echten liegen verschlüsselt auf der Seite.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { geheime, grenze, karte, nimm, setzeKarten, wuerfel, ziehe } from "../js/karten.js";
import { GELENKE } from "../js/gelenke.js";
import { ARM, BEIN, GESTEN, haltung, lies, spur } from "../js/mythisch.js";
import { gesicht } from "../js/puppen.js";
import { DINGE } from "../js/requisiten.js";

export function pruefeKarten(D) {
  setzeKarten(D);
  const g = geheime(D), l = D.karten, wuensche = l.filter((k) => k.wunsch), sammelbar = l.filter((k) => k.stufe < g && !k.wunsch);
  assert.equal(new Set(l.map((k) => k.id)).size, l.length, "Nummer doppelt vergeben");
  assert(new Set(wuensche.map((k) => k.wunsch)).size === wuensche.length && wuensche.every((k) => k.film && k.stufe === g - 1 && Date.parse(k.ab) > 0), "Neujahrswünsche brauchen Nummer, Film und Uhrzeit");
  assert.equal(l.length - sammelbar.length - wuensche.length, 1, "genau eine geheime Karte");
  for (let s = 0; s < g; s++) assert(sammelbar.filter((k) => k.stufe === s).length >= D.pack.karten, `zu wenige Karten: ${D.stufen[s].name}`);
  for (const f of Object.keys(D.figuren)) assert(l.some((k) => k.figur === f), `${f} hat keine Karte`);
  for (const k of l) {
    assert(D.figuren[k.figur] || k.figur === "alle", k.id);
    assert(k.titel && k.titel.length < 30 && k.faehigkeit && k.text && k.faehigkeit.length + k.text.length < 76, `Text zu lang: ${k.id}`);
    assert.deepEqual(Object.keys(k.werte), Object.keys(D.werte), k.id);
    for (const w of Object.values(k.werte)) assert(Number.isInteger(w) && w > 0 && w < 6, k.id);
    assert(!k.ding || DINGE.includes(k.ding), k.id);
    for (const c of k.champs || []) { assert(existsSync(new URL(`../bilder/champs/${c.b}.webp`, import.meta.url)), `Bild fehlt: ${c.b}`); for (const a of ["k", "m", "g"]) assert(c[a].length === 3 && c[a].every(Number.isFinite), k.id); }
    for (const n of [1, 2, 3]) assert(!/undefined|NaN|\[object/.test(karte(k, n)), k.id);
  }
  assert.equal(D.stufen.slice(0, g).reduce((s, x) => s + x.chance, 0), 100);
  const frei = D.pack.frei || 1; assert.equal(grenze(frei - 1), 0); for (let n = frei; n < 80; n++) { const d = grenze(n) - grenze(n - 1); assert(d >= D.pack.von && d <= D.pack.bis, String(n)); }
  const z = { auf: 0, hab: {}, kekse: 0, ohne: 0, stern: {}, neu: [] }; let laenge = 0, laengste = 0;
  const zwei = [0, 1].map(() => { const x = structuredClone(z); return JSON.stringify(Array.from({ length: 6 }, () => ziehe(x, D).map((k) => k.id))); });
  assert.notEqual(zwei[0], zwei[1], "Packs müssen jedes Mal anders sein");
  const w = wuerfel(7); // hier fest, damit die Prüfung immer gleich ausfällt
  for (let i = 0; i < 9000; i++) {
    const zug = ziehe(z, D, w), a = zug.map((x) => l.find((k) => k.id === x.id));
    assert(zug.length === D.pack.karten && new Set(zug.map((x) => x.id)).size === zug.length && a.some((k) => k.stufe > 0) && a.every((k) => k.stufe < g && !k.wunsch), String(i));
    laenge = a.some((k) => k.stufe >= 3) ? 0 : laenge + 1; laengste = Math.max(laengste, laenge);
  }
  assert(laengste < D.pack.sicher && Object.keys(z.hab).length === sammelbar.length && z.kekse > 0, "nicht jede Karte kommt vor");
  const e = { hab: {}, kekse: 0, neu: [] }, k0 = l.find((k) => k.stufe === 0);
  assert.deepEqual([1, 2, 3, 4].map(() => { const r = nimm(e, k0, D.stufen); return [r.level, !!r.auf, r.kekse]; }), [[1, false, 0], [2, true, 1], [3, true, 1], [3, false, 1]]);
}

// Ein Film läuft in der Schleife: Alles, was am Ende noch zu sehen ist, muss dort stehen, wo es anfängt
export function pruefeFilm(f, name, laengste = 16) {
  const da = (p) => assert(existsSync(new URL(`../bilder/${p}.webp`, import.meta.url)), `${name}: Bild fehlt: ${p}`);
  assert(f.d >= 6 && f.d <= laengste && f.p >= 0 && f.p < f.d && f.g && f.e.length, name);
  if (Array.isArray(f.g)) assert(f.g[0][0] === 0 && f.g.every(([t, n], i) => n && t < f.d && (!i || t > f.g[i - 1][0])), `${name}: Kulissen durcheinander`);
  for (const [t] of f.bl || []) assert(t >= 0 && t < f.d, `${name}: Blende bei ${t}`);
  f.e.forEach((e, i) => {
    const wo = `${name}, Teil ${i} (${e.w || e.n || e.k})`;
    for (const [von, bis, art] of e.a || []) assert((art === "dreh" || GESTEN[art]) && bis > von, `${wo}: Geste ${art}`);
    if (e.k === "tier" && e.teile) for (const t of GELENKE[e.w].t) assert(e.teile[t.n], `${wo}: Teil ${t.n} fehlt`);
    else if (e.k === "tier") { for (const t of GELENKE[e.w].t) da(`puppen/teile/${e.w}-${t.n}`); for (const [, a, m, b] of e.ge) { const x = a.includes("+") ? a.split("+") : a; assert(!/NaN|undefined/.test(gesicht(e.w, x, m, b)) && gesicht(e.w, x, "").length > 50 && gesicht(e.w, "", m).length > 50, `${wo}: Gesicht ${a} ${m}`); } }
    if (e.k === "champ") { for (const [, n] of e.c) da(`champs/${n}`); for (const a of [e.arme].flat()) assert(!a || a in ARM, `${wo}: Arm ${a}`); assert(!e.beine || e.beine in BEIN, `${wo}: Beine ${e.beine}`); }
    if (e.po) assert(e.po[0][0] === 0 && e.po.every(([t, n, v, b], j) => n && v.every((x) => x > 0) && b > 0 && t < f.d && (!j || t > e.po[j - 1][0])), `${wo}: Posen durcheinander`);
    if (e.k === "svg") assert(e.bb.every(Number.isFinite) && e.p.every(Number.isFinite), wo);
    if (e.k === "teilchen") return;
    const l = spur(e.f, { x: e.x ?? e.p?.[0], y: e.y ?? e.p?.[1], r: e.r ?? 0, w: e.fl ?? 1 });
    for (let j = 1; j < l.length; j++) assert(l[j].t >= l[j - 1].t, `${wo}: Zeiten durcheinander`);
    for (let t = 0; t < f.d; t += 0.25) { const p = lies(l, t), h = haltung(e, t, f.d, true); assert([p.x, p.y, p.s, p.r, p.o, p.w, h.x, h.y, h.kopf].every(Number.isFinite), `${wo} bei ${t}`); }
    if ((e.von !== undefined && !(e.von <= 0 && e.bis >= f.d)) || f.bl?.some(([t]) => t === 0)) return;
    const a = lies(l, 0), z = lies(l, f.d), weg = (p) => p.o < 0.02 || p.x < -200 || p.x > 1600 || p.y < -200 || p.y > 2100;
    if (weg(a) && weg(z)) return;
    assert(Math.abs(a.x - z.x) % 1400 < 3 || Math.abs(a.x - z.x) % 560 < 3 || Math.abs(a.x - z.x) % 300 < 3 || Math.abs(a.x - z.x) % 350 < 3, `${wo}: springt am Ende von ${z.x} nach ${a.x}`);
    if (e.po) assert(e.po[0][1] === e.po.at(-1)[1] && e.po[0][3] === e.po.at(-1)[3], `${wo}: endet in einer anderen Pose, als es anfängt`);
    assert(Math.abs(a.y - z.y) < 3 && Math.abs(a.s - z.s) < 0.02 && Math.abs(a.r - z.r) % 360 < 1 && a.w === z.w && Math.abs(a.o - z.o) < 0.02, `${wo}: Schleife schließt nicht`);
  });
}

const werte = { suess: "Süßnis", witz: "Witzigkeit", klug: "Intelligenz", charme: "Charme", mut: "Mut" }, drei = { suess: 3, witz: 3, klug: 3, charme: 3, mut: 3 };
export const MUSTER = {
  werte, pack: { karten: 3, von: 20, bis: 50, sicher: 10 },
  stufen: [["gewoehnlich", 60, 1, 6], ["selten", 28, 2, 14], ["episch", 9.5, 5, 30], ["legendaer", 2.5, 12, 70], ["geheim", 0, 0, 0]].map(([id, chance, kekse, preis]) => ({ id, name: id, chance, kekse, preis })),
  figuren: Object.fromEntries(["berni", "twi", "polina", "pandoria"].map((f) => [f, { name: f, art: f }])),
  karten: [...["berni", "twi", "polina", "pandoria"].flatMap((figur) => [0, 1, 2, 3].map((stufe) => ({ id: `${figur}-${stufe}`, figur, stufe, titel: figur, faehigkeit: "Muster", text: "Nur zum Prüfen.", werte: drei, ding: "", an: [], bild: stufe ? "" : "x", klein: "x" }))),
    { id: "alle", figur: "alle", stufe: 4, titel: "Alle", faehigkeit: "Muster", text: "Nur zum Prüfen.", werte: drei, ding: "", an: [], bild: "" }]
};
