// Zustand, Bedienung und Ablauf.
import { erzeugeLogik, SCHUHE } from "./logik.js";
import { bilder } from "./bilder.js";
import { verkleinere, werteAus, FEHLER } from "./foto.js";
import { liesPortraits } from "./portraits.js";
import { starteLive } from "./live.js";
import { starteWoche } from "./woche.js";
import { stand } from "./runden.js";
import * as A from "./ansicht.js";

const $ = (id) => document.getElementById(id);
const hole = (pfad) => fetch(new URL(`../${pfad}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(pfad); return r.json(); });
const [daten, spieler] = await Promise.all([hole("daten.json"), hole("spieler.json")]).catch((f) => {
  $("text").innerHTML = "<p><b>Die Builds laden nicht</b>Prüf dein Internet und öffne die Seite neu.</p>";
  throw f;
});
// Fehlt eine davon, gibt es nur keinen Rückblick oder keine Match History
const [woche, runden] = await Promise.all(["woche.json", "runden.json"].map((f) => hole(f).catch(() => null)));
const logik = erzeugeLogik(daten);
const SETUPS = daten.setups, CHAMPIONS = [...new Set(Object.values(SETUPS).map((s) => s.champion))];
const ANSICHTEN = ["build", "runen", "stats"];
const ruhig = matchMedia("(prefers-reduced-motion: reduce)"), breit = matchMedia("(min-width: 900px)");

// ---------- Zustand, gemerkt auf diesem Gerät ----------
// phase: 0 = vor dem Spiel, 1 = Champ Select fotografiert, 2 = im Spiel
const neuerStand = (setup) => ({ setup, phase: 0, schuh: SETUPS[setup].schuhe, hat: [], foto: null, bekannt: { team: [], gegner: [] } });
let z = neuerStand("Neeko Support"), ansicht = "build", stopper = null, meldung = null;
// runde: Nummer der laufenden Runde. Bleibt, auch wenn Sharon zwischendurch woanders hinschaut.
let runde = null, live = {};
let nur = null; // Champion, nach dem die Match History gefiltert ist
try {
  const alt = JSON.parse(localStorage.getItem("sharon-builds"));
  if (alt && SETUPS[alt.setup]) {
    const neu = neuerStand(alt.setup), weg = logik.weg(SETUPS[alt.setup], alt.schuh);
    if (SCHUHE.includes(alt.schuh)) neu.schuh = alt.schuh;
    if ([1, 2].includes(alt.phase)) neu.phase = alt.phase;
    if (Array.isArray(alt.hat)) neu.hat = alt.hat.filter((n) => weg.includes(n));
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

// ---------- Was Berni und Twi sagen ----------
function hinweise() {
  if (meldung) return meldung;
  if (ansicht === "stats" && !breit.matches) return A.hinweisStats({ spieler, live, woche });
  const l = liste(), dran = logik.naechstes(setup(), l, z.hat);
  if (laeuft() && !dran) return [{ titel: "Dein Build ist fertig", text: "Jetzt nur noch gewinnen!" }];
  if (z.foto?.bild === "tab") return logik.hinweiseSpiel(setup(), z.foto.team, z.foto.gegner, dran === z.schuh, z.bekannt.gegner);
  if (laeuft()) return [{ titel: "Halte Tab und mach ein Foto", text: "Dann sag ich dir, wer gefährlich ist und wem du hilfst." }];
  if (z.foto) return logik.hinweiseAuswahl(setup(), z.foto.gegner);
  return [{ titel: "Das ist dein Build", text: "Mach ein Foto der Champ Select oder vom Ladebildschirm." }];
}

// ---------- Anzeige ----------
function male() {
  const s = setup(), fokus = document.activeElement?.dataset?.item;
  const p = { setup: s, liste: liste(), hat: z.hat, laeuft: laeuft(), logik, namen: daten.namen, spieler, daten, live, woche, runden, nur };
  document.documentElement.dataset.champion = s.champion;
  $("app").dataset.ansicht = ansicht;
  document.querySelectorAll("#champions button").forEach((b) => b.setAttribute("aria-pressed", b.textContent === s.champion));

  const rollen = Object.keys(SETUPS).filter((k) => SETUPS[k].champion === s.champion);
  $("rollen").style.cssText = `--n:${rollen.length};--i:${rollen.indexOf(z.setup)}`;
  $("rollen").innerHTML = rollen.map((k) => `<button type="button" data-setup="${A.esc(k)}" aria-pressed="${k === z.setup}">${A.esc(k.slice(s.champion.length + 1))}</button>`).join("");
  $("ansichten").style.setProperty("--i", ANSICHTEN.indexOf(ansicht));
  document.querySelectorAll("#ansichten button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.ansicht === ansicht));
  $("neu").hidden = !z.phase && !z.hat.length;
  $("patch").hidden = !$("neu").hidden;

  $("build").lastElementChild.innerHTML = A.tafelBuild(p);
  $("runen").lastElementChild.innerHTML = A.tafelRunen(p);
  $("stats").lastElementChild.innerHTML = A.tafelStats(p);

  // Twi hilft vor dem Spiel, Polina kennt die Zahlen, sonst ist Berni da
  const polina = meldung ? !!meldung[0].ergebnis : ansicht === "stats" && !breit.matches;
  const wer = polina ? "Polina" : !meldung && z.foto?.bild === "champselect" && !laeuft() ? "Twi" : "Berni";
  if ($("figur").alt !== wer) { $("figur").src = `bilder/${wer.toLowerCase()}.webp`; $("figur").alt = wer; }
  const text = A.blase(stopper ? [{ titel: "Ich schau mir dein Foto an", text: "Das kann einen Moment dauern." }] : hinweise());
  if ($("text").innerHTML !== text) $("text").innerHTML = text;
  $("wochenknopf").hidden = !woche?.spiele || !!stopper || !!meldung || (!breit.matches && ansicht !== "stats");
  $("erkanntknopf").textContent = z.foto?.live ? "Live aus deiner Runde" : "Was ich erkannt habe";
  $("erkanntknopf").hidden = !z.foto || !!stopper || !!meldung || (ansicht === "stats" && !breit.matches);
  $("fotoknopf").querySelector("input").setAttribute("aria-label", laeuft() || z.phase ? "Spielstand fotografieren" : "Champ Select oder Ladebildschirm fotografieren");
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
  if (!neu) return sage(`Du spielst ${e.ich.champion}?`, "Ich habe nur Builds für Neeko, Vex und Amumu.");
  if (!e.ich.champion && e.team.length === 5) return sage("Dein Champion ist nicht dabei", "Ich habe nur Builds für Neeko, Vex und Amumu.");
  const imSpiel = e.bild === "tab", voll = (l) => l.filter(Boolean).map((champion) => ({ champion }));
  const vorher = gesehen && voll(gesehen.gegner).length > 2 ? { team: voll(gesehen.team), gegner: voll(gesehen.gegner) } : z.bekannt;
  if (e.gegner.length < 3 && !(imSpiel && e.team.length > 2)) return e.art === "champselect"
    ? sage(e.gegner.length ? `Ich sehe erst ${e.gegner.length} Gegner` : "Ich sehe noch keine Gegner", "Mach das Foto nochmal, wenn alle gewählt haben, oder im Ladebildschirm.")
    : sage("Ich erkenne zu wenige Gegner", "Alle zehn Champions müssen mit aufs Foto.");
  if (neu !== z.setup) z = neuerStand(neu);
  const s = setup(), { gegner, alle } = imSpiel ? logik.ergaenze(e, vorher) : { gegner: e.gegner, alle: e.gegner };
  if (imSpiel) for (const x of e.items) {
    const n = [...s.weg.filter((w) => w !== "@"), ...SCHUHE].find((w) => logik.gleich(w, x));
    if (!n || z.hat.includes(n) || logik.istQuest(s, n)) continue;
    if (SCHUHE.includes(n)) z.hat = z.hat.filter((h) => !SCHUHE.includes(h));
    z.hat.push(n);
  }
  // Gekaufte Schuhe bleiben, sonst entscheidet das Gegnerteam
  z.schuh = z.hat.find((h) => SCHUHE.includes(h)) || logik.schuhe(s, alle).item;
  z.phase = imSpiel ? 2 : 1;
  z.foto = { bild: e.bild, team: e.team, gegner };
  z.bekannt = { team: e.team, gegner: alle };
}

async function foto(datei) {
  if (!datei || stopper) return;
  const mein = (stopper = new AbortController()), url = URL.createObjectURL(datei);
  meldung = null; ansicht = "build";
  $("scan").firstElementChild.src = url;
  $("scan").hidden = $("stopp").hidden = false; $("fotoknopf").hidden = true;
  $("app").classList.add("sucht");
  zeige();
  try {
    const { blob, leinwand } = await verkleinere(datei);
    const suche = (namen) => liesPortraits(leinwand, namen, mein.signal).catch(() => null), sehen = suche(CHAMPIONS);
    const antwort = await werteAus(blob, z.setup, setup(), mein.signal, z.bekannt);
    let gesehen = null;
    if (antwort?.bild === "tab") {
      gesehen = await hoechstens(sehen);
      // Ihr eigenes Porträt nicht gefunden? Dann von den Mitspielern aus suchen, die Claude gelesen hat
      if (!gesehen && Array.isArray(antwort.team)) gesehen = await hoechstens(suche(antwort.team.map((s) => String(s?.champion || "")).filter((n) => n && !CHAMPIONS.includes(n))));
    }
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
  if (!neu) { meldung = [{ wer: e.ich.champion, titel: `Du spielst ${e.ich.champion}?`, text: "Ich habe nur Builds für Neeko, Vex und Amumu." }]; return; }
  // In den ersten Minuten ist kein Item fertig, was noch abgehakt ist, stammt also aus der Runde davor
  const mitten = neu === z.setup && r.dauer >= 180;
  const bekannt = mitten && z.foto?.bild === "tab" && e.gegner.filter((g) => z.foto.gegner.some((x) => logik.gleich(x.champion, g.champion))).length >= 4;
  meldung = null;
  if (bekannt) return;
  const hat = mitten ? z.hat : [];
  z = neuerStand(neu);
  z.hat = hat; z.phase = 1; z.foto = { bild: "champselect", team: e.team, gegner: e.gegner, live: true }; z.bekannt = { team: e.team, gegner: e.gegner };
  z.schuh = hat.find((h) => SCHUHE.includes(h)) || logik.schuhe(setup(), e.gegner).item;
  if (ansicht === "stats") ansicht = "build";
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
    if (!laeuft() && !z.phase) meldung = [{ ergebnis: true, wer: l.champion, titel: l.abgebrochen ? "Abgebrochen" : l.sieg ? "Gewonnen!" : "Kopf hoch!", text: `Deine Runde: ${l.k}\u00a0Kills, ${l.d}\u00a0Tode, ${l.a}\u00a0Assists.` }];
  } else if (wartet && ++versuche > 8) { wartet = null; meldung = null; }
  merke(); zeige(); bleibWach();
  return !!wartet;
}

// ---------- Bedienung ----------
$("patch").textContent = `Patch ${daten.patch}`;
$("stand").textContent = runden?.stand ? `Stand ${stand(runden.stand)}` : "";
$("champions").innerHTML = CHAMPIONS.map((c) => `<button type="button">${A.esc(c)}</button>`).join("");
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
$("ansichten").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.ansicht !== ansicht) { ansicht = b.dataset.ansicht; meldung = null; nur = null; uebergang(() => { male(); scrollTo(0, 0); }); }
  else scrollTo({ top: 0, behavior: ruhig.matches ? "auto" : "smooth" });
};
// Tipp auf einen Champion filtert seine Runden, nochmal tippen zeigt wieder alle
$("stats").onclick = (e) => {
  const b = e.target.closest("[data-champ]");
  if (!b) return;
  const c = b.dataset.champ;
  nur = c && c !== nur ? c : null;
  male();
  document.querySelector(`#stats [data-champ="${CSS.escape(c || "Neeko")}"]`)?.focus({ preventScroll: true });
  if (nur) document.querySelector("#stats .verlauf")?.scrollIntoView({ block: "start", behavior: ruhig.matches ? "auto" : "smooth" });
};
$("neu").onclick = () => { stopper?.abort(); ansicht = "build"; aendere(() => { z = neuerStand(z.setup); }); };
$("stopp").onclick = () => stopper?.abort();
$("foto").onchange = (e) => { const d = e.target.files[0]; e.target.value = ""; foto(d); };
$("build").onclick = (e) => {
  const n = e.target.closest("[data-item]")?.dataset.item;
  if (!n || stopper) return;
  aendere(() => { z.hat = z.hat.includes(n) ? z.hat.filter((x) => x !== n) : [...z.hat, n]; });
  bleibWach();
};

// Wischen wechselt den Champion
let start = null;
$("buehne").addEventListener("touchstart", (e) => { start = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
$("buehne").addEventListener("touchend", (e) => {
  if (!start || breit.matches || stopper || ansicht === "stats") { start = null; return; }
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
$("erkanntknopf").onclick = () => { $("erkanntTitel").textContent = $("erkanntknopf").textContent; $("erkanntInhalt").innerHTML = A.erkannt({ foto: z.foto, setup: setup(), hat: z.hat, namen: daten.namen, logik }); $("erkannt").showModal(); };
document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right) d.close(); } }));

// Fehlt ein kleines Item-Bild in der Match History, bleibt der Platz leer. Fehlt ein Originalbild, kommt das gezeichnete Symbol zurück
document.addEventListener("error", (e) => { if (e.target?.dataset && "klein" in e.target.dataset) return e.target.remove(); const n = e.target?.dataset?.bild; if (n && bilder[n]) { delete bilder[n]; male(); } }, true);
breit.addEventListener("change", male);
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => male());

male();
bleibWach();
starteLive(liveDaten);
// Offline nutzbar, sobald die App auf einer eigenen Adresse liegt
if (!window.claude && "serviceWorker" in navigator) navigator.serviceWorker.register(new URL("../sw.js", import.meta.url)).catch(() => {});
