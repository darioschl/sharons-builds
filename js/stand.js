// Ein Spielstand für alle: Karten, Tiere, Sticker, Sterne und alles andere, was Sharon sammelt, liegt beim eigenen Dienst.
// Nur Sharons Geräte schreiben hinein. Wer als Dario hineinschaut, sieht ihren Stand und ändert nichts daran.
// start.js holt den Stand, bevor die App startet, weil alle Module ihren Teil gleich beim Laden lesen.
import { AN, hatCode, rufe } from "./dienst.js";
import { probe } from "./vorschau.js";

const KENNT = ["karten", "tiere", "anziehen", "gesehen", "momente", "geschenke", "lernen", "quiz", "alltag"].map((x) => `sharon-${x}`);
const MERK = "sharon-stand", PAUSE = 15000;
const lies = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const schreib = (k, w) => { try { w === null ? localStorage.removeItem(k) : localStorage.setItem(k, w); } catch {} };
// wer: sharon, dario oder noch leer. z: wann sich ein Fach zuletzt geändert hat. h: woran man sieht, ob es sich geändert hat.
let m = { wer: "", z: {}, h: {}, sicher: 0, von: 0 };
try { const alt = JSON.parse(lies(MERK)); if (alt?.z && alt.h) m = { ...m, ...alt }; } catch {}
const merke = () => schreib(MERK, JSON.stringify(m));
const pruefsumme = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return `${t.length}.${(h >>> 0).toString(36)}`; };

export const wer = () => m.wer;
export const schautNur = () => !probe && m.wer === "dario";
export const kannTeilen = () => AN && !probe;
// Damit speichern alle anderen Module. In der Vorschau und beim Zuschauen bleibt alles, wie es war.
export const sichere = (k, w) => { if (!probe && !schautNur()) schreib(k, JSON.stringify(w)); };
// Wann der Stand zuletzt gesichert wurde, beim Zuschauen: von wann er ist
export const standZeit = () => (m.wer === "dario" ? m.von : m.sicher);

// Was Dario geschickt hat: { mehr, n, z }. mehr: fünf Karten im Pack. n: wie viele Umarmungen bisher.
export const vonDario = () => m.dario || {};
function hoere(r) {
  if (!r.dario || JSON.stringify(r.dario) === JSON.stringify(m.dario)) return;
  m.dario = r.dario; merke();
  if (laeuft) dispatchEvent(new Event("vondario"));
}
export async function schicke(x) { const r = await frage({ dario: x }); hoere(r); return r.dario; }

// ---------- Abgleich ----------
let offen = false, unterwegs = null, laeuft = false, zuletzt = 0;
function schauDurch() {
  let neu = false;
  for (const k of KENNT) { const w = lies(k); if (w === null) continue; const h = pruefsumme(w); if (m.h[k] !== h) { m.h[k] = h; m.z[k] = Date.now(); neu = true; } }
  if (neu) { offen = true; merke(); }
  return offen;
}
const frage = (inhalt) => {
  const body = JSON.stringify(inhalt);
  return rufe("/stand", { headers: { "content-type": "application/json" }, body, keepalive: body.length < 60000, signal: AbortSignal.timeout?.(12000) });
};
const meins = () => Object.fromEntries(KENNT.filter((k) => lies(k) !== null).map((k) => [k, { w: lies(k), z: m.z[k] || 1 }]));
// Übernimmt, was dort neuer ist. ganz: Der Stand von dort ersetzt alles hier.
function nimm(stand, ganz) {
  let anders = false;
  for (const k of KENNT) {
    const x = stand[k], hier = lies(k);
    if (!x) { if (ganz && hier !== null) { schreib(k, null); delete m.z[k]; delete m.h[k]; anders = true; } continue; }
    if (!ganz && x.z <= (m.z[k] || 0)) continue;
    if (x.w !== hier) { schreib(k, x.w); anders = true; }
    m.z[k] = x.z; m.h[k] = pruefsumme(x.w);
  }
  return anders;
}
async function gleicheAb() {
  if (unterwegs) return unterwegs;
  zuletzt = Date.now();
  return (unterwegs = (async () => {
    let anders;
    if (m.wer === "dario") { const r = await frage({}); anders = nimm(r.stand, true); m.von = r.zeit; hoere(r); }
    else { schauDurch(); offen = false; try { const r = await frage({ stand: meins() }); anders = nimm(r.stand); m.sicher = Date.now(); hoere(r); } catch (f) { offen = true; throw f; } }
    merke();
    if (anders && laeuft) ladeNeu();
    return anders;
  })().finally(() => { unterwegs = null; }));
}
// Der neue Stand gilt erst nach dem Neuladen, denn die Module haben ihren Teil schon gelesen. Ein offenes Fenster darf erst zu Ende sein.
// Dasselbe gilt für ein Foto, das gerade ausgesucht wird, und für eine halb getippte Frage.
let wartet = null, fotoSeit = 0;
globalThis.document?.addEventListener("click", (e) => { if (e.target?.type === "file") fotoSeit = Date.now(); }, true);
export function ladeNeu() {
  clearTimeout(wartet);
  if (document.querySelector("dialog[open]") || document.documentElement.dataset.bereich === "build" || Date.now() - fotoSeit < 120000 || document.getElementById("fragtext")?.value) return void (wartet = setTimeout(ladeNeu, 2500));
  location.reload();
}
const darf = () => AN && !probe && m.wer && hatCode() && navigator.onLine;

// Ohne Nachfrage: Ein Gerät mit Code, das niemand umgestellt hat, ist Sharons. Liegt dort schon ein anderer Stand,
// gilt der mit mehr geöffneten Packs. Der andere bleibt auf dem Gerät unter sharon-vorher liegen.
async function vonSelbst() {
  let r = await werde("sharon");
  if (r.konflikt) {
    const { hier, dort } = r.konflikt;
    r = await werde("sharon", hier.packs > dort.packs || (hier.packs === dort.packs && hier.karten > dort.karten) ? "hier" : "dort");
  }
  if (r.neu && laeuft) ladeNeu();
}

// Vor dem Start der App. Ist das Netz langsam, geht es nach kurzer Zeit mit dem gemerkten Stand los.
export async function bereit() {
  if (AN && !probe && !m.wer && hatCode() && navigator.onLine) await Promise.race([vonSelbst().catch(() => {}), new Promise((ok) => setTimeout(ok, 6000))]);
  if (darf()) await Promise.race([gleicheAb().catch(() => {}), new Promise((ok) => setTimeout(ok, m.wer === "dario" ? 5000 : 1800))]);
  laeuft = true;
  if (!AN || probe) return;
  setInterval(() => { if (m.wer === "sharon" && schauDurch() && Date.now() - zuletzt > PAUSE && darf() && !document.hidden) gleicheAb().catch(() => {}); }, 4000);
  document.addEventListener("visibilitychange", () => {
    if (!m.wer && hatCode() && !document.hidden && navigator.onLine) return void vonSelbst().catch(() => {}); // die App lag noch offen im Hintergrund
    if (!darf()) return;
    if (document.hidden ? m.wer === "sharon" && schauDurch() : Date.now() - zuletzt > 30000) gleicheAb().catch(() => {});
  });
}
export const schauStand = () => (darf() ? gleicheAb().catch(() => false) : Promise.resolve(false));

// ---------- Wer schaut hier rein? ----------
const karten = (w) => { try { const k = JSON.parse(w); return { karten: Object.keys(k.hab || {}).length, packs: k.auf || 0 }; } catch { return { karten: 0, packs: 0 }; } };
// wahl: „hier“ oder „dort“, falls es auf diesem Gerät und beim Dienst schon verschiedene Karten gibt.
// Gibt { konflikt } zurück, wenn erst gefragt werden muss, sonst { neu }: true heißt, die App muss neu laden.
export async function werde(name, wahl) {
  if (m.wer === name) return { neu: false };
  if (m.wer === "sharon") await gleicheAb(); // erst sichern, dann zuschauen
  const r = await frage({}), hier = karten(lies(KENNT[0])), dort = karten(r.stand[KENNT[0]]?.w), leer = !Object.keys(r.stand).length;
  const gleich = lies(KENNT[0]) === r.stand[KENNT[0]]?.w;
  if (name === "sharon" && m.wer !== "dario" && !leer && !gleich && hier.packs && dort.packs && !wahl) return { konflikt: { hier, dort: { ...dort, zeit: r.zeit } } };
  const behalte = name === "sharon" && m.wer !== "dario" && (leer || wahl === "hier" || (!dort.packs && hier.packs));
  // Was hier lag und nicht weitergeht, wird aufgehoben
  if (!m.wer && !behalte && Object.keys(meins()).length) schreib("sharon-vorher", JSON.stringify(meins()));
  let neu = false;
  if (behalte) { schauDurch(); nimm((await frage({ stand: meins(), ganz: true })).stand); m.sicher = Date.now(); offen = false; }
  else { neu = nimm(r.stand, true); m.von = r.zeit; m.sicher = Date.now(); }
  neu ||= m.wer === "dario" || name === "dario";
  m.wer = name; zuletzt = Date.now(); merke();
  return { neu };
}
