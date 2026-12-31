// Zustand, Bedienung und Ablauf.
import { erzeugeLogik, SCHUHE } from "./logik.js";
import { bilder } from "./bilder.js";
import { verkleinere, werteAus, FEHLER } from "./foto.js";
import { liesPortraits } from "./portraits.js";
import { starteLive } from "./live.js";
import { fertig, starteFrisch } from "./frisch.js";
import { starteWoche } from "./woche.js";
import { stand, rundenSeite } from "./runden.js";
import { waehleGraph, zeigeMonat } from "./graphen.js";
import { figur } from "./figuren.js";
import { oeffne } from "./blatt.js";
import { einkaufSeite } from "./einkauf.js";
import { alsNaechstes, laeuftSeit, lade, schlageAuf, stelleUhr, tafelSchule, tagestipp } from "./schule.js";
import { fliegt, merkeStufe, oeffneZuhause, sage, streichle, tafelZuhause } from "./zuhause.js";
import { nest } from "./eier.js";
import { starteKarten, zeigeWuensche } from "./karten.js";
import { AUF, ausgepackt, tippeAn } from "./geschenke.js";
import { ausgeleert, imBeutel } from "./alltag.js";
import { darioKlick, umarme } from "./umarmung.js";
import { nimmMit } from "./gluecksbringer.js";
import { starteLeben } from "./leben.js";
import { starteKurier } from "./kurier.js";
import { starteJahr } from "./jahr.js";
import { ladeNeu, schautNur, schauStand } from "./stand.js";
import { festHeute } from "./festtag.js";
import { vielleichtBesuch } from "./seitenbesuch.js";
import * as A from "./ansicht.js";

const $ = (id) => document.getElementById(id);
const hole = (pfad) => fetch(new URL(`../${pfad}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(pfad); return r.json(); });
const [daten, spieler] = await Promise.all([hole("daten.json"), hole("spieler.json")]).catch((f) => {
  $("text").innerHTML = "<p><b>Die Builds laden nicht</b>Prüf dein Internet und öffne die Seite neu.</p>";
  throw f;
});
// Fehlt eine davon, gibt es nur keinen Rückblick oder keine Match History
const [wochenzahlen, alleRunden, laden, post] = await Promise.all(["woche.json", "runden.json", "laden.json", "post.json"].map((f) => hole(f).catch(() => null)));
// roh und rohWoche: so, wie sie von GitHub kamen. runden und woche: aufgeräumt und mit allem, was danach noch dazukam.
let roh = alleRunden, rohWoche = wochenzahlen, { runden, woche } = fertig(roh, rohWoche);
let S = null, L = null; // Inhalte der Schule, kommen gleich nach
lade("karten.json").then((x) => starteKarten(x).then(() => { if (ansicht === "zuhause") male(); setTimeout(schauWunsch, 1200); }), () => {});
const schauKurier = () => starteKurier().then((neu) => { if (neu && ansicht === "zuhause" && !document.querySelector("dialog[open]")) male(); });
schauKurier(); document.addEventListener("visibilitychange", () => { if (!document.hidden) schauKurier(); });
lade("schule.json").then((x) => { S = x; male(); }, () => {});
lade("lektionen.json").then((x) => { L = x; if (ansicht === "schule") schuleNeu(); }, () => {});
const logik = erzeugeLogik(daten);
const SETUPS = daten.setups, CHAMPIONS = [...new Set(Object.values(SETUPS).map((s) => s.champion))];
const NUR_FUER = `Ich habe nur Builds für ${CHAMPIONS.slice(0, -1).join(", ")} und ${CHAMPIONS.at(-1)}.`;
const TITEL = { schule: "Twis Schule", zuhause: schautNur() ? "Bei Sharon" : "Hallo Sharon!", stats: schautNur() ? "Sharons Stats" : "Deine Stats" };
const ruhig = matchMedia("(prefers-reduced-motion: reduce)"), breit = matchMedia("(min-width: 900px)");

// ---------- Zustand, gemerkt auf diesem Gerät ----------
// phase: 0 = vor dem Spiel, 1 = Champ Select fotografiert, 2 = im Spiel
const neuerStand = (setup) => ({ setup, phase: 0, schuh: SETUPS[setup].schuhe, hat: [], teile: [], gold: 1000, foto: null, bekannt: { team: [], gegner: [] } });
let z = neuerStand("Neeko Support"), ansicht = "zuhause", teil = "build", stopper = null, meldung = null;
// runde: Nummer der laufenden Runde. Bleibt, auch wenn Sharon zwischendurch woanders hinschaut.
let runde = null, live = {};
let nur = null; // Champion, nach dem die Match History gefiltert ist
let statsteil = "ueberblick"; // Reiter in den Stats: ueberblick, vergleich oder runden
try {
  const alt = JSON.parse(localStorage.getItem("sharon-builds"));
  if (alt && SETUPS[alt.setup]) {
    const neu = neuerStand(alt.setup), weg = logik.weg(SETUPS[alt.setup], alt.schuh);
    if (SCHUHE.includes(alt.schuh)) neu.schuh = alt.schuh;
    if ([1, 2].includes(alt.phase)) neu.phase = alt.phase;
    if (Array.isArray(alt.hat)) neu.hat = alt.hat.filter((n) => weg.includes(n));
    if (laden && Array.isArray(alt.teile)) neu.teile = alt.teile.filter((n) => laden.teile[n]);
    if (Number.isInteger(alt.gold)) neu.gold = Math.max(0, Math.min(4000, alt.gold));
    if (alt.foto) { const f = logik.pruefe({ ...alt.foto }); if (f.bild !== "anderes") neu.foto = { bild: f.bild, team: f.team, gegner: f.gegner, live: !!alt.foto.live }; }
    if (alt.bekannt) { const { team, gegner } = logik.pruefe({ ...alt.bekannt, bild: "laden" }); neu.bekannt = { team, gegner }; }
    z = neu;
    if (typeof alt.runde === "string") runde = alt.runde;
  }
} catch {}
const merke = () => { try { localStorage.setItem("sharon-builds", JSON.stringify({ ...z, runde })); } catch {} };

const setup = () => SETUPS[z.setup];
const liste = () => logik.weg(setup(), z.schuh);
const laeuft = () => z.phase === 2 || z.hat.length > 0;
// Läuft schon etwas, geht es gleich beim Build weiter. Sonst sagen die drei erst mal Hallo.
if (z.phase || z.hat.length) ansicht = "build";

// ---------- Was Berni und Twi sagen ----------
function hinweise() {
  if (meldung) return meldung;
  if (ansicht === "stats") return A.hinweisStats({ spieler, live, woche });
  if (ansicht === "schule") return S ? [{ titel: "Mein Tipp für heute", text: tagestipp(S) }] : [{ titel: "Hallo!", text: "Ich hole schnell meine Hefte." }];
  const l = liste(), dran = logik.naechstes(setup(), l, z.hat);
  if (laeuft() && !dran) return [{ titel: "Dein Build ist fertig", text: "Jetzt nur noch gewinnen!" }];
  if (z.foto?.bild === "tab") {
    const h = logik.hinweiseSpiel(setup(), z.foto.team, z.foto.gegner, dran === z.schuh, z.bekannt.gegner), gleich = alsNaechstes(S);
    return gleich && h.length < 3 ? [...h, gleich] : h;
  }
  if (laeuft()) return [{ titel: "Halte Tab und mach ein Foto", text: "Dann sag ich dir, wer gefährlich ist und wem du hilfst." }];
  if (z.foto) return logik.hinweiseAuswahl(setup(), z.foto.gegner);
  return [{ titel: `Dein Build für Patch ${daten.patch}`, text: "Mach ein Foto der Champ Select oder vom Ladebildschirm." }];
}

// ---------- Anzeige ----------
function male() {
  if (laeuft()) teil = "build";
  const s = setup(), fokus = document.activeElement?.dataset?.item;
  const p = { setup: s, liste: liste(), hat: z.hat, laeuft: laeuft(), logik, namen: daten.namen, spieler, daten, live, woche, runden, nur, statsteil };
  document.documentElement.dataset.champion = s.champion;
  document.documentElement.dataset.bereich = ansicht;
  $("app").dataset.ansicht = ansicht;
  $("app").dataset.teil = teil;
  const fest = laeuft() ? null : festHeute(); // Während einer Runde ist alles wie immer
  if (fest) document.documentElement.dataset.fest = fest.id; else delete document.documentElement.dataset.fest;
  $("titel").textContent = (ansicht === "zuhause" && fest?.kopf) || TITEL[ansicht] || "";
  document.querySelectorAll("#champions button").forEach((b) => b.setAttribute("aria-pressed", b.textContent === s.champion));

  const rollen = Object.keys(SETUPS).filter((k) => SETUPS[k].champion === s.champion);
  $("rollen").style.cssText = `--n:${rollen.length};--i:${rollen.indexOf(z.setup)}`;
  $("rollen").innerHTML = rollen.map((k) => `<button type="button" data-setup="${A.esc(k)}" aria-pressed="${k === z.setup}">${A.esc(k.slice(s.champion.length + 1))}</button>`).join("");
  $("teile").style.setProperty("--i", teil === "runen" ? 1 : 0);
  document.querySelectorAll("#teile button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.teil === teil));
  document.querySelectorAll("#ansichten button").forEach((b) => (b.dataset.ansicht === ansicht ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));

  // Gebaut wird nur, was gerade zu sehen ist
  const tafel = (id, html) => { $(id).lastElementChild.innerHTML = ansicht === id || (id === "runen" && ansicht === "build") ? html() : ""; };
  tafel("build", () => A.tafelBuild(p));
  tafel("runen", () => A.tafelRunen(p));
  if (ansicht !== "schule" || !$("fragtext")) tafel("schule", () => tafelSchule({ champions: CHAMPIONS, L, runden: runden?.runden }));
  tafel("zuhause", () => tafelZuhause({ runden, post, meldung: meldung?.[0] }));
  tafel("stats", () => A.tafelStats(p));

  // Twi hilft vor dem Spiel und in der Schule, Polina kennt die Zahlen, sonst ist Berni da
  const polina = meldung ? !!meldung[0].ergebnis : ansicht === "stats";
  const wer = polina ? "polina" : !meldung && (ansicht === "schule" || (z.foto?.bild === "champselect" && !laeuft())) ? "twi" : "berni";
  const bild = figur(wer, undefined, wer[0].toUpperCase() + wer.slice(1));
  if ($("figur").innerHTML !== bild) { $("figur").className = wer; $("figur").innerHTML = bild; }
  const pau = (l) => (polina && l[0] ? [{ ...l[0], titel: "Pau, pau, pau!", text: `Twi übersetzt: ${l[0].titel}${l[0].text ? ` ${l[0].text}` : ""}` }, ...l.slice(1)] : l); // Polina kann nur Pau
  const text = A.blase(stopper ? [{ titel: "Ich schau mir dein Foto an", text: "Das kann einen Moment dauern." }] : pau(hinweise()));
  if ($("text").innerHTML !== text) $("text").innerHTML = text;
  // Im Spiel braucht sie weder Rolle noch Runen, dafür Einkaufen, Teams und Neues Spiel
  const imBuild = ansicht === "build" && !stopper, spielt = ansicht === "build" && laeuft();
  $("imspiel").hidden = !spielt;
  $("rollen").hidden = $("teile").hidden = spielt;
  $("kaufknopf").hidden = !laden;
  document.querySelector("#imspiel [data-erkannt]").hidden = !z.foto;
  $("wochenknopf").hidden = !woche?.spiele || !!stopper || !!meldung || ansicht !== "stats";
  $("erkanntknopf").textContent = z.foto?.live ? "Live-Runde ansehen" : "Teams ansehen";
  $("erkanntknopf").hidden = !imBuild || spielt || !z.foto || !!meldung;
  $("fotoknopf").querySelector("input").setAttribute("aria-label", laeuft() || z.phase ? "Spielstand fotografieren" : "Champ Select oder Ladebildschirm fotografieren");
  // Der gewählte Glücksbringer bleibt in der Reihe sichtbar
  const mit = ansicht === "zuhause" && document.querySelector(".v-reihe [aria-pressed=true]"); if (mit) mit.parentElement.scrollLeft = mit.offsetLeft - mit.parentElement.offsetLeft - mit.parentElement.clientWidth / 2 + mit.offsetWidth / 2;
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(document.body).backgroundColor;
  if (fokus) document.querySelector(`[data-item="${CSS.escape(fokus)}"]`)?.focus({ preventScroll: true });
}
// Mit weichem Übergang, wo der Browser das kann: Items wandern und wachsen an ihren neuen Platz
function uebergang(fn) {
  if (!document.startViewTransition || ruhig.matches || document.hidden) return fn();
  const t = document.startViewTransition(fn);
  // Wer schnell tippt, bricht den vorigen Übergang ab. Das ist kein Fehler.
  t.ready.catch(() => {}); t.finished.catch(() => {});
}
const zeige = () => uebergang(male);
function aendere(fn) { meldung = null; fn(); merke(); zeige(); }

// ---------- Bildschirm im Spiel anlassen ----------
let wach = null;
async function bleibWach() {
  if (!laeuft() || document.hidden || wach) return;
  try { wach = await navigator.wakeLock?.request("screen"); wach?.addEventListener("release", () => { wach = null; }); } catch {}
}
document.addEventListener("visibilitychange", bleibWach);

// ---------- Foto ----------
// Die Champions im Tab erkennt die App selbst an den Porträts. Das läuft auf dem Gerät, während Claude die Zahlen
// liest, und bekommt danach höchstens acht Sekunden extra.
const hoechstens = (p) => Promise.race([p.catch(() => null), new Promise((ok) => setTimeout(ok, 8000, null))]);

function verarbeite(roh, gesehen) {
  const e = logik.spielerin(logik.pruefe(logik.verbinde(roh, gesehen)), setup().champion), sage = (titel, text) => { meldung = [{ titel, text }]; };
  if (e.bild === "anderes") return sage("Das konnte ich nicht lesen", "Ich brauche Champ Select, Ladebildschirm oder Tab, gerade und nah am Monitor.");
  const neu = e.ich.champion ? logik.setupFuer(e.ich, z.setup) : z.setup;
  if (!neu) return sage(`Du spielst ${e.ich.champion}?`, NUR_FUER);
  if (!e.ich.champion && e.team.length === 5) return sage("Dein Champion ist nicht dabei", NUR_FUER);
  const imSpiel = e.bild === "tab", voll = (l) => l.filter(Boolean).map((champion) => ({ champion }));
  const vorher = gesehen && voll(gesehen.gegner).length > 2 ? { team: voll(gesehen.team), gegner: voll(gesehen.gegner) } : z.bekannt;
  if (e.gegner.length < 3 && !(imSpiel && e.team.length > 2)) return e.art === "champselect"
    ? sage(e.gegner.length ? `Ich sehe erst ${e.gegner.length} Gegner` : "Ich sehe noch keine Gegner", "Mach das Foto nochmal, wenn alle gewählt haben, oder im Ladebildschirm.")
    : sage("Ich erkenne zu wenige Gegner", "Alle zehn Champions müssen mit aufs Foto.");
  if (neu !== z.setup) z = neuerStand(neu);
  const s = setup(), { gegner, alle } = imSpiel ? logik.ergaenze(e, vorher) : { gegner: e.gegner, alle: e.gegner };
  const vorherHat = z.hat.length;
  if (imSpiel) for (const x of e.items) {
    const n = [...s.weg.filter((w) => w !== "@"), ...SCHUHE].find((w) => logik.gleich(w, x));
    if (!n || z.hat.includes(n) || logik.istQuest(s, n)) continue;
    if (SCHUHE.includes(n)) z.hat = z.hat.filter((h) => !SCHUHE.includes(h));
    z.hat.push(n);
  }
  // Uhr und Gold aus dem Bild, wenn sie zu lesen waren
  if (imSpiel && e.uhr !== null) stelleUhr(e.uhr);
  if (imSpiel && e.gold) z.gold = Math.min(4000, Math.round(e.gold / 50) * 50);
  if (vorherHat !== z.hat.length) z.teile = [];
  // Gekaufte Schuhe bleiben, sonst entscheidet das Gegnerteam
  z.schuh = z.hat.find((h) => SCHUHE.includes(h)) || logik.schuhe(s, alle).item;
  z.phase = imSpiel ? 2 : 1;
  z.foto = { bild: e.bild, team: e.team, gegner };
  z.bekannt = { team: e.team, gegner: alle };
}

async function foto(datei) {
  if (!datei || stopper) return;
  const mein = (stopper = new AbortController()), url = URL.createObjectURL(datei);
  meldung = null; ansicht = teil = "build";
  scrollTo(0, 0);
  $("scan").firstElementChild.src = url;
  $("scan").hidden = $("stopp").hidden = false; $("fotoknopf").hidden = true;
  $("app").classList.add("sucht");
  zeige();
  try {
    const { blob, leinwand } = await verkleinere(datei);
    const sehen = liesPortraits(leinwand, mein.signal);
    sehen.catch(() => {});
    const antwort = await werteAus(blob, z.setup, setup(), mein.signal, z.bekannt);
    const gesehen = antwort?.bild === "tab" ? await hoechstens(sehen) : null;
    if (!mein.signal.aborted) { verarbeite(antwort, gesehen); merke(); }
  } catch (f) {
    if (!mein.signal.aborted && f?.code !== "cancelled") { const [titel, text] = FEHLER[f?.code] || FEHLER.sonst; meldung = [{ titel, text }]; }
  } finally {
    mein.abort(); // beendet auch die Suche nach den Porträts
    stopper = null;
    const fertig = () => {
      $("scan").hidden = $("stopp").hidden = true; $("fotoknopf").hidden = false;
      $("app").classList.remove("sucht");
      URL.revokeObjectURL(url);
      male();
    };
    uebergang(fertig);
    bleibWach();
  }
}

// ---------- Live: was Riot online über Sharons Runde verrät ----------
let wartet = null, versuche = 0;
function beginne(r) {
  const e = logik.pruefe({ bild: "champselect", ...r }), neu = logik.setupFuer(e.ich, z.setup);
  runde = r.id; wartet = null;
  if (!neu) { meldung = [{ wer: e.ich.champion, titel: `Du spielst ${e.ich.champion}?`, text: NUR_FUER }]; return; }
  // In den ersten Minuten ist kein Item fertig, was noch abgehakt ist, stammt also aus der Runde davor
  const mitten = neu === z.setup && r.dauer >= 180;
  const bekannt = mitten && z.foto?.bild === "tab" && e.gegner.filter((g) => z.foto.gegner.some((x) => logik.gleich(x.champion, g.champion))).length >= 4;
  meldung = null;
  if (bekannt) return;
  const hat = mitten ? z.hat : [];
  z = neuerStand(neu);
  if (r.dauer) stelleUhr(r.dauer);
  z.hat = hat; z.phase = 1; z.foto = { bild: "champselect", team: e.team, gegner: e.gegner, live: true }; z.bekannt = { team: e.team, gegner: e.gegner };
  z.schuh = hat.find((h) => SCHUHE.includes(h)) || logik.schuhe(setup(), e.gegner).item;
  ansicht = "build";
}
function liveDaten(a) {
  if (a.falscherCode) { const [titel, text] = FEHLER.falscher_code; meldung = [{ titel, text }]; zeige(); return true; }
  if (stopper) return true; // erst das Foto fertig auswerten
  live = { rang: a.rang || live.rang, letzte: a.letzte || live.letzte, gesperrt: !!a.gesperrt };
  if (a.runde && a.runde.id !== runde) beginne(a.runde);
  else if (!a.runde && !a.gesperrt && runde) {
    wartet = runde; versuche = 0; runde = null;
    z = neuerStand(z.setup);
    meldung = [{ titel: "Die Runde ist vorbei", text: "Ich hole gleich das Ergebnis." }];
  }
  if (wartet && live.letzte?.id === wartet) {
    const l = live.letzte;
    wartet = null;
    schauNach(true);
    if (!laeuft() && !z.phase) meldung = [{ ergebnis: true, wer: l.champion, titel: l.abgebrochen ? "Abgebrochen" : l.sieg ? "Gewonnen!" : "Kopf hoch!", text: `Deine Runde: ${l.k}\u00a0Kills, ${l.d}\u00a0Tode, ${l.a}\u00a0Assists.` }];
  } else if (wartet && ++versuche > 8) { wartet = null; meldung = null; }
  merke(); zeige(); bleibWach();
  return !!wartet;
}

// ---------- Bedienung ----------
const zeigeStand = (iso = runden?.stand) => { $("stand").textContent = iso ? `Stand ${stand(iso)}` : ""; };
zeigeStand();
$("champions").innerHTML = CHAMPIONS.map((c) => `<button type="button" data-c="${A.esc(c)}">${A.esc(c)}</button>`).join("");
function waehle(name) {
  if (name === z.setup || !SETUPS[name]) return;
  stopper?.abort();
  aendere(() => { z = neuerStand(name); });
}
// Rolle beibehalten, wenn es sie beim neuen Champion gibt
function waehleChampion(c) {
  const rolle = setup().rolle, namen = Object.keys(SETUPS).filter((k) => SETUPS[k].champion === c);
  if (c !== setup().champion) waehle(namen.find((k) => SETUPS[k].rolle === rolle) || namen[0]);
}
$("champions").onclick = (e) => { const b = e.target.closest("button"); if (b) waehleChampion(b.textContent); };
$("rollen").onclick = (e) => { const b = e.target.closest("[data-setup]"); if (b) waehle(b.dataset.setup); };
const gehZu = (neu) => { if (ansicht === "zuhause") merkeStufe(ausgeleert(runden?.runden || [])); ansicht = neu; meldung = null; nur = null; uebergang(() => { male(); scrollTo(0, 0); $("buehne").scrollTop = 0; }); if (neu === "schule" || neu === "stats") vielleichtBesuch({ ruhig, darf: () => ansicht === neu && !laeuft() && !stopper }); };
$("ansichten").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.ansicht !== ansicht) gehZu(b.dataset.ansicht);
  else scrollTo({ top: 0, behavior: ruhig.matches ? "auto" : "smooth" });
};
$("teile").onclick = (e) => { const b = e.target.closest("[data-teil]"); if (b && b.dataset.teil !== teil) { teil = b.dataset.teil; zeige(); } };

// ---------- Schule und Zuhause ----------
const fuerSchule = () => ({ S, setup: setup(), name: z.setup, daten, logik, foto: z.foto, rang: (live.rang || woche?.rang || spieler).rang, runden: runden?.runden, fertig: schuleNeu });
// Nach einer Lektion stehen Fortschritt und Herzen neu da. Eine angefangene Frage bleibt stehen.
function schuleNeu() { if (!$("fragtext")?.value) $("schule").lastElementChild.innerHTML = ""; male(); }
$("schule").onclick = (e) => { const b = e.target.closest("[data-seite]"); if (b) schlageAuf(b.dataset.seite, fuerSchule()); };
$("schule").onsubmit = (e) => { e.preventDefault(); const f = $("fragtext"), t = f.value.trim(); f.value = ""; f.blur(); schlageAuf("frage", fuerSchule(), t); };
$("zuhause").onclick = (e) => {
  const d = e.target.closest("[data-dario]"), mit = e.target.closest("[data-mit]");
  if (mit) { nimmMit(mit.dataset.mit); meldung = null; male(); document.querySelector(`[data-mit="${mit.dataset.mit}"]`)?.focus({ preventScroll: true }); return; }
  if (d) return darioKlick(d.dataset.dario, () => { if (ansicht === "zuhause") male(); });
  const f = e.target.closest("[data-figur],[data-haustier]"), b = e.target.closest("[data-seite]"), g = e.target.closest("[data-geschenk]"), l = ausgeleert(runden?.runden || []);
  if (g && schautNur()) return sage("Psst!", "Das darf nur Sharon aufmachen.");
  if (g) return tippeAn(g, { ruhig, sage, herzen: fliegt, danach: (id) => {
    if (id === "jahr" && zeigeJahr()) return;
    if (id === "ei") meldung = [{ titel: "Ein Ei!", text: "Halt es schön warm. Ich glaub, da drin schläft jemand." }];
    male();
  } });
  if (f?.dataset.haustier === "ei" && nest(l).bereit) return oeffneZuhause("geburt", { runden, fertig: male });
  if (f) { if (gehalten) { gehalten = false; return; } return streichle(f, ruhig, l, e); }
  if (b?.dataset.seite === "jahr") return zeigeJahr();
  const k = e.target.closest("[data-karte]"); // Dario tippt bei „Zuletzt gezogen“ auf eine Karte
  if (k) return oeffneZuhause(`karte:${k.dataset.karte}`, { runden, post, fertig: male });
  if (b) oeffneZuhause(b.dataset.seite, { runden, post, fertig: male, jahr: zeigeJahr });
};
// Wer den Finger liegen lässt, streichelt in den Schlaf
let gehalten = false, halt = 0;
$("zuhause").addEventListener("pointerdown", (e) => {
  clearTimeout(halt); gehalten = false; const f = e.target.closest("[data-figur],[data-haustier]"); if (!f || f.dataset.haustier === "ei" || e.button) return;
  halt = setTimeout(() => { gehalten = true; streichle(f, ruhig, ausgeleert(runden?.runden || []), null, true); }, 650);
});
for (const art of ["pointerup", "pointercancel", "pointerleave"]) $("zuhause").addEventListener(art, () => clearTimeout(halt));
$("zuhause").addEventListener("contextmenu", (e) => { if (e.target.closest(".kuschel,.haustier")) e.preventDefault(); });
// Die Fahne vom Jahresende bleibt, auch wenn der Rang im Januar neu anfängt
const zeigeJahr = () => starteJahr({ runden: runden?.runden, fahne: woche?.fahne || woche?.rang?.rang || spieler.rang, ruhig, fertig: male });
// Ist die App offen, wenn die Geschenke dran sind, merkt sie es selbst
if (AUF > Date.now() && AUF - Date.now() < 864e5 && !(ausgepackt("ei") && ausgepackt("jahr"))) setTimeout(() => { if (ansicht === "zuhause" && !document.querySelector("dialog[open]")) { meldung = null; male(); } }, AUF - Date.now() + 500);

// ---------- Einkaufshilfe ----------
$("kaufknopf").onclick = () => oeffne(einkaufSeite({
  figur: figur("berni"),
  lies: () => { const ziel = logik.naechstes(setup(), liste(), z.hat); return { laden, setup: setup(), ziel, zielName: ziel && daten.namen[ziel], gold: z.gold, hab: z.teile, anfang: !z.hat.length && (laeuftSeit() ?? 0) < 120 }; },
  aendere: ({ gold = z.gold, hab = z.teile, fertig = null }) => { z.gold = gold; z.teile = hab; if (fertig) { z.hat.push(fertig); z.phase ||= 2; } merke(); male(); }
}));

// Tipp auf einen Champion filtert seine Runden, nochmal tippen zeigt wieder alle
for (const art of ["pointerdown", "pointermove"]) $("stats").addEventListener(art, (e) => { if (art === "pointerdown" || e.pointerType === "mouse" || e.buttons) zeigeMonat(e); });
$("stats").onclick = (e) => {
  const reiter = e.target.closest("[data-reiter]"), wahl = e.target.closest("[data-g]");
  if (wahl) return waehleGraph(wahl, runden.runden);
  if (reiter) {
    if (reiter.dataset.reiter === statsteil) return;
    statsteil = reiter.dataset.reiter; nur = null;
    return uebergang(() => { male(); document.querySelector("#stats .reiter [aria-pressed=true]").focus({ preventScroll: true }); });
  }
  const einzeln = e.target.closest("[data-runde]");
  if (einzeln) { const r = runden.runden.find((x) => x.zeit === Number(einzeln.dataset.runde)); return r && oeffne(rundenSeite(r, runden.runden)); }
  const b = e.target.closest("[data-champ]");
  if (!b) return;
  const c = b.dataset.champ;
  nur = c && c !== nur ? c : null;
  statsteil = "runden";
  male();
  document.querySelector("#stats .reiter [aria-pressed=true]")?.focus({ preventScroll: true });
  if (nur) document.querySelector("#stats .reiter")?.scrollIntoView({ block: "start", behavior: ruhig.matches ? "auto" : "smooth" });
};
const neuesSpiel = () => { stopper?.abort(); stelleUhr(null); aendere(() => { z = neuerStand(z.setup); }); };
document.querySelector("[data-neu]").onclick = neuesSpiel;
$("stopp").onclick = () => stopper?.abort();
$("foto").onchange = (e) => { const d = e.target.files[0]; e.target.value = ""; foto(d); };
$("build").onclick = (e) => {
  const n = e.target.closest("[data-item]")?.dataset.item;
  if (!n || stopper) return;
  aendere(() => { z.hat = z.hat.includes(n) ? z.hat.filter((x) => x !== n) : [...z.hat, n]; z.teile = []; });
  bleibWach();
};

// Wischen wechselt den Champion
let start = null;
$("buehne").addEventListener("touchstart", (e) => { start = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
$("buehne").addEventListener("touchend", (e) => {
  if (!start || breit.matches || stopper || ansicht !== "build") { start = null; return; }
  const dx = e.changedTouches[0].clientX - start.clientX, dy = e.changedTouches[0].clientY - start.clientY;
  start = null;
  const i = CHAMPIONS.indexOf(setup().champion) + (dx < 0 ? 1 : -1);
  if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && CHAMPIONS[i]) waehleChampion(CHAMPIONS[i]);
});

// Screenshot am PC einfügen oder reinziehen
const bildAus = (dt) => [...(dt?.files || [])].find((f) => f.type.startsWith("image/"));
addEventListener("paste", (e) => { const b = bildAus(e.clipboardData); if (b) { e.preventDefault(); foto(b); } });
addEventListener("dragover", (e) => { if ([...e.dataTransfer.types].includes("Files")) { e.preventDefault(); document.body.classList.add("zieht"); } });
addEventListener("dragleave", (e) => { if (!e.relatedTarget) document.body.classList.remove("zieht"); });
addEventListener("drop", (e) => { e.preventDefault(); document.body.classList.remove("zieht"); foto(bildAus(e.dataTransfer)); });

$("wochenknopf").onclick = () => starteWoche(woche, ruhig);

// Blatt mit den erkannten Teams
$("erkannt").addEventListener("close", (e) => { if (e.target.returnValue === "neu") { e.target.returnValue = ""; neuesSpiel(); } });
document.querySelectorAll("[data-erkannt]").forEach((b) => { b.onclick = () => { $("erkanntTitel").textContent = z.foto?.live ? "Live aus deiner Runde" : "Was ich erkannt habe"; $("erkanntInhalt").innerHTML = A.erkannt({ foto: z.foto, setup: setup(), hat: z.hat, namen: daten.namen, logik }); $("erkannt").showModal(); }; });
document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) d.close(); } }));

// Fehlt ein kleines Item-Bild in der Match History, bleibt der Platz leer. Fehlt ein Originalbild, kommt das gezeichnete Symbol zurück
document.addEventListener("error", (e) => { if (e.target?.dataset && "klein" in e.target.dataset) return e.target.remove(); const n = e.target?.dataset?.bild; if (n && bilder[n]) { delete bilder[n]; male(); } }, true);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => male());

// ---------- Neue Runden, während die App offen ist ----------
let faellig = false; // Ein Fenster ist offen, gezeichnet wird, wenn es zugeht
function uebernimm(neuRoh, neuWoche) {
  const vorher = new Set((runden?.runden || []).map((r) => r.zeit)), alterStand = runden?.stand;
  roh = neuRoh; rohWoche = neuWoche;
  ({ runden, woche } = fertig(roh, rohWoche));
  const neue = runden.runden.filter((r) => !vorher.has(r.zeit)), r = neue[0];
  zeigeStand(neue.length ? new Date().toISOString() : undefined);
  if (!neue.length && alterStand === runden.stand) return 0;
  // Zuhause sagen die drei gleich, was es Neues gibt
  if (r && ansicht === "zuhause" && !r.abgebrochen) {
    const viele = (n, was) => `${n}\u00a0${n === 1 ? was : `${was}s`}`, beutel = !schautNur() && imBeutel(runden.runden).length;
    meldung = [{ titel: neue.length > 1 ? `${neue.length} neue Runden!` : r.sieg ? "Gewonnen!" : "Deine Runde ist da!", text: `${viele(r.k, "Kill")} und ${viele(r.a, "Assist")}${neue.length > 1 ? " in der letzten" : ""}.${beutel ? " Und da liegt ein Beutel für dich!" : ""}` }];
  }
  if (document.querySelector("dialog[open]")) faellig = true;
  else uebergang(() => { male(); if (r && ansicht === "zuhause" && !ruhig.matches) document.querySelectorAll("#zuhause .kuschel").forEach((b) => fliegt(b, 5)); });
  return neue.length;
}
document.addEventListener("close", () => { if (faellig && !document.querySelector("dialog[open]")) { faellig = false; male(); } }, true);
const schauNach = starteFrisch({ hole, lies: () => ({ roh, woche: rohWoche }), setze: uebernimm });
$("frisch").onclick = async (e) => {
  const b = e.currentTarget; if (b.getAttribute("aria-busy")) return;
  b.setAttribute("aria-busy", "true");
  const [n] = await Promise.all([schauNach(true), schauStand(), new Promise((ok) => setTimeout(ok, 600))]);
  b.removeAttribute("aria-busy");
  if (!n && ansicht === "zuhause" && !document.querySelector("dialog[open]")) sage("Alles aktuell.", "Eine neue Runde ist noch nicht dabei.");
};

male();
// Wartet eine Umarmung von Dario, geht sie vor. Mitten im Spiel nicht.
const schauUmarmung = () => { if (ansicht === "zuhause" && !document.hidden) umarme(ruhig, male); };
setTimeout(schauUmarmung, 900);
// Neujahrswünsche: gleich beim Öffnen, beim Zurückkommen und auch, wenn die App gerade offen ist
function schauWunsch(neuDa = false) { if (!document.querySelector("dialog[open]")) zeigeWuensche(runden?.runden || [], { ruhig, fertig: male }, neuDa === true); }
setInterval(schauWunsch, 10000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(() => schauWunsch(true), 700); });
addEventListener("vondario", () => { if (ansicht === "zuhause" && !document.querySelector("dialog[open]")) male(); schauUmarmung(); });
starteLeben(ruhig);
bleibWach();
starteLive(liveDaten);
setTimeout(schauNach, 1500);
// Offline nutzbar, sobald die App auf einer eigenen Adresse liegt
// Das Handy hält die App oft tagelang im Hintergrund offen. Darum fragt sie beim Zurückkommen nach einer neuen Fassung und lädt sie von selbst.
if (!window.claude && "serviceWorker" in navigator) {
  const dienst = navigator.serviceWorker, schonDa = !!dienst.controller;
  let zuletzt = Date.now();
  dienst.addEventListener("controllerchange", () => { if (schonDa) ladeNeu(); });
  dienst.register(new URL("../sw.js", import.meta.url)).then((r) => {
    const frage = () => { if (document.hidden || !navigator.onLine || Date.now() - zuletzt < 60000) return; zuletzt = Date.now(); r.update().catch(() => {}); };
    document.addEventListener("visibilitychange", frage);
    setInterval(frage, 900000);
  }).catch(() => {});
}
