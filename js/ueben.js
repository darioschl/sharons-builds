// Der Übungsplatz: kleine Spiele, bei denen man Wellen, Zielen, Ausweichen und den Blick auf die Karte übt.
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";
import { portraet } from "./bilder.js";
import { heft, zeichen } from "./zeichen.js";
import { szene, minion, kopf, kartenGrund, auge } from "./szenen.js";
import { AUFGABEN, KNOEPFE, buehne, kommentar, laufe, neueAufgabe, stelleAuf } from "./wellenlabor.js";
import { sterne, sternzeile } from "./lernen.js";
import { ergebnis, misch, punkte, serie, suche, takt, vorher, zufall } from "./helfer.js";
import { missionsAufgabe, missionsListe, missionsSeite, missionsSterne } from "./mission.js";
import { echteAufgabe, echteListe, echteReihe, echteSterne } from "./echt.js";
import { DENKEN, denkAufgabe, denkReihe } from "./denkspiele.js";
import { clipAufgabe, clipReihe } from "./clips.js";
import { komboEcke, komboSterne } from "./kombos.js";
import { oeffne, neu, inhaltVon } from "./blatt.js";

// Welche Fähigkeit geübt wird. durch: fliegt durch Minions durch
const SCHUSS = { Neeko: ["e", true], Vex: ["q", true], Amumu: ["q", false], Morgana: ["q", false] };
// [id, Titel, Text, Farbe, Zeichen]. Mit Text gibt es ein großes Heft, ohne ein kleines
export const GRUPPEN = [
  ["Selbst spielen", [["kombos", "Kombo-Ecke", "Clip anschauen, mitmachen", "lila", "stern"], ["missionen", "Missionen", "Steuere deinen Champion", "beere", "krone"], ["wellen", "Wellen-Labor", "", "minze", "blatt"], ["zielen", "Zielen", "", "eis", "stern"], ["ausweichen", "Auswei\u00adchen", "", "pfirsich", "fluegel"], ["letzter", "Letzter Schlag", "", "butter", "blitz"]]],
  ["Echte Runden", [["echt", "Aus deinen Runden", "Das ist dir passiert", "eis", "uhr"], ["clips", "Clips", "Was passiert gleich?", "beere", "auge"]]],
  ["Karte und Kopf", [["augen", "Augen stellen", "", "lila", "auge"], ["sicher", "Wo ist es sicher?", "", "minze", "herz"], ["rein", "Rein oder raus?", "", "beere", "blitz"], ["blitz", "Blitz merken", "", "butter", "uhr"], ["karte", "Karten\u00adblick", "", "eis", "auge"], ["lagen", "Was machst du?", "", "pfirsich", "herz"], ["folge", "Was kommt zuerst?", "", "minze", "blatt"], ["fehler", "Finde die Fehler", "", "butter", "krone"]]]
];
export const UEBUNGEN = GRUPPEN.flatMap(([, l]) => l);
const wellen = () => Object.keys(AUFGABEN).filter((a) => a !== "frei").map((a) => `wellen:${a}`), MEHR = { wellen, missionen: missionsSterne, echt: echteSterne, kombos: () => [...komboSterne(), "kombo"] };
export const alleSterne = () => ["bunt", ...UEBUNGEN.flatMap(([id]) => MEHR[id]?.() || [id])];
export const sterneGesamt = () => alleSterne().reduce((n, id) => n + sterne(id), 0);
const fuer = (id) => { const l = MEHR[id]?.() || [id]; return Math.floor(l.reduce((n, x) => n + sterne(x), 0) / l.length); };

export function uebungsSeite(p) {
  const gibts = ([id]) => (id !== "echt" || p.M) && (id !== "clips" || p.C);
  return { titel: "Übungsplatz", farbe: "pfirsich", zu: () => p.fertig?.(),
    male: () => `<div class="merke">${figur("berni")}<p><b>Hier darfst du alles falsch machen</b>Für jeden neuen Stern gibt es fünf Herzen. Du hast schon ${sterneGesamt()} von ${alleSterne().length * 3}.</p></div>
      <button type="button" class="heft pfad bunt" data-seite="ueben:bunt" data-c="lila"><span class="h-bild">${["krone", "auge", "blitz", "uhr", "stern"].map((z) => zeichen(z)).join("")}</span><span class="h-schild"><b>Bunte Runde</b><small>Acht Aufgaben, jedes Mal andere</small>${sternzeile(sterne("bunt"))}</span></button>
      ${GRUPPEN.map(([g, l]) => `<h3>${g}</h3><div class="hefte uebungen">${l.filter(gibts).map(([id, titel, text, farbe, z]) => (text ? heft({ id: `ueben:${id}`, titel, text, farbe, bild: `${zeichen(z)}${sternzeile(fuer(id))}` }) : `<button type="button" class="heft klein" data-seite="ueben:${id}" data-c="${farbe}"><span class="h-bild">${zeichen(z)}</span><span class="h-schild"><b>${titel}</b>${sternzeile(fuer(id))}</span></button>`)).join("")}</div>`).join("")}`,
    klick: (b) => { if (b?.dataset.seite) starte(p, b.dataset.seite.slice(6)); } };
}
export function starte(p, id) {
  const zurueck = () => oeffne(uebungsSeite(p));
  if (id === "bunt") return oeffne(bunteRunde(p, zurueck));
  if (id === "kombos" || id.startsWith("kombos:")) return oeffne(komboEcke(p, id.slice(7), zurueck));
  if (id === "missionen") return oeffne(missionsListe(p, zurueck));
  if (id.startsWith("mission:")) return oeffne(missionsSeite(p, id.slice(8), zurueck));
  if (id === "echt" && p.M) return oeffne(echteListe(p, zurueck));
  if (id.startsWith("echt:") && p.M) return oeffne(echteReihe(p, id.slice(5), zurueck));
  if (id === "clips" && p.C) return oeffne(clipReihe(p, zurueck));
  if (DENKEN[id] && (p.A || !["folge", "fehler", "sicher"].includes(id))) return oeffne(denkReihe(p, id, zurueck));
  if (id === "wellen") return oeffne(laborListe(p));
  if (id.startsWith("wellen:")) return oeffne(labor(p, id.slice(7)));
  return oeffne(({ letzter, zielen: (q) => schussfeld(q, false), ausweichen: (q) => schussfeld(q, true), karte: kartenblick, lagen }[id] || uebungsSeite)(p));
}

// ---------- Bunte Runde: acht Aufgaben, bunt gemischt ----------
const KURZ = ["rette", "schnapp", "turm", "ult"]; // Missionen, die schnell vorbei sind
function bunteRunde(p, zurueck) {
  let plan = [];
  const neuerPlan = () => {
    const m = misch(KURZ).slice(0, 3).map((id) => () => missionsAufgabe(p, id, sterne(`mission:${id}`) ? 2 : 1)), k = misch(Object.keys(DENKEN).filter((id) => p.A || !["folge", "fehler", "sicher"].includes(id))).map((id) => () => denkAufgabe(p, id));
    const e = p.M ? misch(["jagd", "knall", "spur", "kampf", "tab"]).slice(0, 2).map((a) => () => echteAufgabe(p.M, [a])) : [], c = p.C ? [() => clipAufgabe(p)] : [];
    const rest = misch([...e, ...c, ...k.slice(0, 5 - e.length - c.length)]);
    // Nie zwei Missionen hintereinander
    return [rest[0], m[0], rest[1], rest[2], m[1], rest[3], rest[4], m[2]];
  };
  return serie({ id: "bunt", titel: "Bunte Runde", farbe: "lila", wer: "berni", start: ["Von allem etwas", "Acht Aufgaben, bunt gemischt: selbst spielen, Karte lesen, Szenen aus deinen Runden und ein Clip. Jedes Mal andere."], N: 8, marken: [7, 5, 3], lob: ["Unglaublich, du kannst einfach alles!", "Richtig stark, quer durch alles.", "Schön bunt gemischt! Weiter so.", "Such dir eine Übung davon aus, dann läuft es gleich besser."],
    zieh: (i) => { if (!i) plan = neuerPlan(); return plan[i](); }, zurueck, zu: () => p.fertig?.() });
}

// ---------- Wellen-Labor ----------
function laborListe(p) {
  return { titel: "Wellen-Labor", farbe: "minze", zu: () => p.fertig?.(),
    male: () => `<p class="aufgabe">Hier läuft eine echte Lane, nur schneller. Such dir eine Aufgabe aus.</p><ul class="aufgaben">${Object.entries(AUFGABEN).map(([id, a]) => `<li><button type="button" data-seite="${id}"><b>${esc(a.titel)}</b><span>${esc(a.ziel)}</span>${id === "frei" ? "" : sternzeile(sterne(`wellen:${id}`))}</button></li>`).join("")}</ul><button type="button" class="leise" data-u="liste">Andere Übung</button>`,
    klick: (b) => { if (b?.dataset.u === "liste") oeffne(uebungsSeite(p)); else if (b?.dataset.seite) oeffne(labor(p, b.dataset.seite)); } };
}
function labor(p, id) {
  const a = AUFGABEN[id];
  let w, auf, halt = null, fertig = null, lief = false;
  const HELFER = { freeze: "Du startest mit vier Fernkämpfern mehr beim Gegner. Genau richtig für einen Freeze.", slow: "Such den Knopf, der deine Welle wachsen lässt.", heim: "Geh, wenn eure Minions am Turm sind. Danach zähle ich, was du verpasst.", zurueck: "Du hast gerade alles nach vorne geschoben. Jetzt soll die Welle zurückkommen.", frei: "Drück die Knöpfe und schau, wohin die Welle wandert." };
  const los = () => {
    halt?.(); fertig = null; lief = true;
    w = stelleAuf(a.art, [7, 99, 1234, 5, 31][Math.floor(Math.random() * 5)]); auf = neueAufgabe(id, w); w.modus[0] = "last";
    neu(false);
    const b = buehne(suche("#labor"), p.setup.champion, a.zone);
    let t = 0;
    b.zeichne(w);
    halt = laufe(w, (x) => b.zeichne(x, auf.z.weg !== null), () => {
      fertig = id === "frei" ? null : auf.pruefe();
      if (fertig) { setTimeout(() => { if (halt) { halt = null; neu(false); } }, 700); return false; }
      if (++t % 5 === 0) {
        const s = kommentar(id, w, auf), o = suche("#sagt");
        if (o && o.textContent !== s) o.textContent = s;
        const l = suche("#fort"); if (l) l.style.width = `${auf.anteil() * 100}%`;
        const u = suche("#zeit"); if (u) u.textContent = a.dauer === Infinity ? `Minute ${Math.floor(w.zeit / 60)}` : `noch ${Math.max(0, Math.round(a.dauer - auf.zeit()))} Sek.`;
      }
    }, () => (auf.z.weg !== null ? 13 : id === "zurueck" || id === "frei" ? 9 : 6));
  };
  return { titel: a.titel, farbe: "minze", zu: () => { halt?.(); halt = null; p.fertig?.(); },
    male: () => {
      if (!lief) return vorher("twi", a.ziel, HELFER[id]);
      if (fertig) return ergebnis("twi", `wellen:${id}`, fertig.sterne, "", fertig.text);
      return `<p class="ziel-satz">${esc(a.ziel)}</p><div id="labor"></div>${id === "frei" ? "" : `<div class="fort"><span class="leiste"><i id="fort" style="width:0"></i></span><span id="zeit"></span></div>`}
        <div class="erklaer schmal">${figur("twi")}<div><p id="sagt" aria-live="off">Los geht’s!</p></div></div>
        <div class="tun" role="group" aria-label="Was machst du?">${KNOEPFE.map(([m, t, s]) => `<button type="button" data-tun="${m}" aria-pressed="${m === w.modus[0]}"><b>${t}</b><span>${s}</span></button>`).join("")}</div>
        ${id === "heim" ? '<div class="unten-fest"><button type="button" class="haupt" data-u="heim">Nach Hause</button></div>' : `<button type="button" class="leise" data-u="${id === "frei" ? "zurueck" : "los"}">${id === "frei" ? "Fertig" : "Von vorne"}</button>`}`;
    },
    klick: (b) => {
      const u = b?.dataset.u;
      if (u === "los") los();
      else if (u === "liste" || u === "zurueck") { halt?.(); halt = null; oeffne(laborListe(p)); }
      else if (u === "heim") { auf.heim(); b.disabled = true; b.textContent = "Unterwegs …"; inhaltVon().querySelectorAll("[data-tun]").forEach((x) => { x.disabled = true; x.setAttribute("aria-pressed", x.dataset.tun === "nichts"); }); }
      else if (b?.dataset.tun) { w.modus[0] = b.dataset.tun; w.zauber[0] = Math.min(w.zauber[0], 0.4); inhaltVon().querySelectorAll("[data-tun]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }
    } };
}

// ---------- Letzter Schlag ----------
function letzter(p) {
  const N = 20, HIEB = 0.17, PLATZ = [44, 121, 199, 276];
  let halt = null, stand = "vor", l = [], frueh = 0, plaetze = [], nr = 0;
  const neuer = (x, warte) => ({ x, art: nr % 7 === 6 ? "k" : nr % 2 ? "f" : "n", nr: nr++, leben: 1, warte, hieb: zufall(0.5, 1) });
  const bild = () => plaetze.map((m, i) => (m.warte > 0 ? "" : `<g class="ziel-mini${m.leben <= HIEB ? " reif" : ""}" data-platz="${i}"><rect class="fang" x="${m.x - 38}" y="20" width="76" height="140"/><g transform="translate(${m.x} 138) scale(-2.700 2.700)"><g class="huepf" style="--v:${i * 0.17}s">${minion(m.art, 1)}</g></g><rect class="lb" x="${m.x - 30}" y="48" width="60" height="11" rx="5.500"/><rect class="lv${m.leben <= HIEB ? " reif" : ""}" x="${m.x - 30}" y="48" width="${60 * Math.max(0, m.leben)}" height="11" rx="5.500"/><path class="marke" d="M${m.x - 30 + 60 * HIEB} 44v19"/></g>`)).join("");
  const zaehle = (gut, m) => { l.push(gut); suche("#l-stand").innerHTML = punkte(l, N); const i = plaetze.indexOf(m); if (nr < N) plaetze[i] = neuer(m.x, zufall(0.5, 1.1)); else plaetze.splice(i, 1); if (l.length >= N) { halt?.(); stand = "aus"; setTimeout(() => stand === "aus" && inhaltVon().querySelector("#l-feld") && neu(false), 500); } };
  const zeig = (t, x, k) => { const f = suche("#l-funken"); if (!f) return; f.insertAdjacentHTML("beforeend", `<text class="ruf ${k}" x="${x}" y="40">${t}</text>`); const e = f.lastElementChild; setTimeout(() => e.remove(), 700); };
  const los = () => {
    halt?.(); stand = "spiel"; l = []; frueh = nr = 0; plaetze = PLATZ.map((x, i) => neuer(x, i * 0.6)); neu(false);
    halt = takt((dt) => {
      const flott = 1 + l.length * 0.022;
      for (const m of [...plaetze]) {
        if (m.warte > 0) { m.warte -= dt; continue; }
        m.hieb -= dt * flott;
        if (m.hieb > 0) continue;
        m.leben -= zufall(0.06, 0.13); m.hieb = zufall(0.4, 0.85);
        if (m.leben <= 0) { zeig("weg", m.x, "ne"); zaehle(false, m); }
      }
      const f = suche("#l-truppe"); if (f) f.innerHTML = bild();
    });
  };
  return { titel: "Letzter Schlag", farbe: "butter", zu: () => { halt?.(); stand = "zu"; p.fertig?.(); },
    da: () => { inhaltVon().onpointerdown = (e) => {
      const g = e.target.closest?.("[data-platz]"); if (!g || stand !== "spiel") return;
      const m = plaetze[Number(g.dataset.platz)];
      if (!m) return;
      if (m.leben <= HIEB) { zeig("Gold!", m.x, "ok"); zaehle(true, m); } else { m.leben -= HIEB * 0.7; frueh++; zeig("zu früh", m.x, "ne"); if (m.leben <= 0) zaehle(false, m); }
    }; },
    male: () => {
      if (stand === "vor") return vorher("berni", "Hol dir das Gold", "Tipp auf einen Minion, wenn sein Balken bis zum Strich leer ist. Zu früh bringt nichts, und zu spät ist er weg.");
      if (stand === "aus") { const n = l.filter(Boolean).length; return ergebnis("berni", "letzter", n >= 17 ? 3 : n >= 13 ? 2 : n >= 9 ? 1 : 0, `${n} von ${N}`, n >= 17 ? "Damit wärst du stinkreich!" : frueh > 6 ? "Warte einen Moment länger. Erst unter dem Strich zuhauen." : n >= 9 ? "Das wird richtig gut. Schau immer auf den kleinsten Balken." : "Schau zuerst nur auf zwei Minions, dann wird es leichter."); }
      return `<div id="l-stand">${punkte(l, N)}</div><svg class="lbild spielfeld" id="l-feld" viewBox="0 0 320 180" stroke-linejoin="round" stroke-linecap="round" role="group" aria-label="Minions"><rect class="gras" width="320" height="180"/><path class="weg" d="M0 76h320v78H0z"/><g id="l-truppe">${bild()}</g><g id="l-funken"></g></svg><p class="mitte">Grün heißt: jetzt tippen!</p>`;
    },
    klick: (b) => { const u = b?.dataset.u; if (u === "los") los(); else if (u === "liste") oeffne(uebungsSeite(p)); } };
}

// ---------- Zielen und Ausweichen ----------
function schussfeld(p, weichAus) {
  const champ = p.setup.champion, [taste, durch] = SCHUSS[champ] || ["q", true], N = weichAus ? 15 : 10, B = 320, H = 350, R = weichAus ? 25 : 28;
  let halt = null, stand = "vor", l = [], ich, er, schuss, minis, pause, sagt = "";
  const sag = (t, k = "") => { sagt = t; const o = suche("#z-sagt"); if (o) { o.textContent = t; o.className = k; } };
  const zaehle = (gut, text) => { l.push(gut); suche("#z-stand").innerHTML = punkte(l, N); sag(text, gut ? "gut" : ""); schuss = null; pause = weichAus ? Math.max(0.35, 1 - l.length * 0.045) : 0.35; if (l.length >= N) { stand = "aus"; halt?.(); setTimeout(() => stand === "aus" && suche("#z-feld") && neu(false), 650); } };
  const richte = (von, x, y, tempo) => { const d = Math.hypot(x - von.x, y - von.y) || 1; return { x: von.x, y: von.y, vx: ((x - von.x) / d) * tempo, vy: ((y - von.y) / d) * tempo }; };
  const los = () => {
    halt?.(); stand = "spiel"; l = []; schuss = null; pause = 1.2;
    ich = { x: 160, y: weichAus ? 262 : 300, zx: 160, zy: weichAus ? 262 : 300 };
    er = { x: 160, y: 52, v: 80, wechsel: 1, steht: 0 };
    minis = weichAus ? [[92, 170], [160, 176], [228, 170]].map(([x, y]) => ({ x, y, v: 0, leben: 3 })) : durch ? [] : [[70, 178, 26], [170, 160, -22], [260, 186, 24]].map(([x, y, v]) => ({ x, y, v }));
    neu(false); sag(weichAus ? "Tipp dahin, wo du hinlaufen willst." : "Tipp dahin, wo er gleich sein wird.");
    halt = takt((dt) => {
      // Der Gegner läuft hin und her und bleibt ab und zu kurz stehen, wie bei einem letzten Schlag
      if (er.steht > 0) er.steht -= dt; else er.x += er.v * dt;
      er.wechsel -= dt;
      if (er.x < 34 || er.x > B - 34) { er.v = er.x < 34 ? Math.abs(er.v) : -Math.abs(er.v); er.x = Math.max(34, Math.min(B - 34, er.x)); }
      if (er.wechsel <= 0) { if (Math.random() < 0.35 && !weichAus) er.steht = 0.95; else er.v *= Math.random() < 0.6 ? -1 : 1; er.wechsel = zufall(0.8, 1.7); }
      for (const m of minis) { m.x += m.v * dt; if (m.x < 24 || m.x > B - 24) m.v *= -1; }
      if (weichAus) {
        const d = Math.hypot(ich.zx - ich.x, ich.zy - ich.y), s = 92 * dt;
        ich.vx = d > s ? ((ich.zx - ich.x) / d) * 92 : 0;
        if (d > s) { ich.x += ((ich.zx - ich.x) / d) * s; ich.y += ((ich.zy - ich.y) / d) * s; } else { ich.x = ich.zx; ich.y = ich.zy; }
        if (!schuss && (pause -= dt) <= 0) { const vor = Math.random() < 0.45 ? 0.55 : 0; schuss = { ...richte(er, ich.x + ich.vx * vor, ich.y, 285), zielt: 0.38 }; }
      } else pause -= dt;
      if (schuss) {
        if (schuss.zielt > 0) { schuss.zielt -= dt; }
        else {
          schuss.x += schuss.vx * dt; schuss.y += schuss.vy * dt;
          const ziel = weichAus ? ich : er, m = (weichAus || !durch) && minis.find((k) => Math.hypot(k.x - schuss.x, k.y - 8 - schuss.y) < 19);
          if (Math.hypot(ziel.x - schuss.x, ziel.y - schuss.y) < R) zaehle(!weichAus, weichAus ? "Aua! Lauf zur Seite, nicht nach hinten." : misch(["Getroffen!", "Erwischt!", "Mitten drauf!"])[0]);
          else if (m) { if (weichAus) { if (--m.leben <= 0) minis = minis.filter((k) => k !== m); zaehle(true, "Der Minion hat ihn abgefangen. Schlau!"); } else zaehle(false, "Ein Minion stand im Weg. Such dir eine Lücke."); }
          else if (schuss.x < -20 || schuss.x > B + 20 || schuss.y < -20 || schuss.y > H + 20) zaehle(weichAus, weichAus ? misch(["Vorbei!", "Super ausgewichen!", "Daneben!"])[0] : schuss.lage === undefined ? "Weiter nach oben zielen." : schuss.lage * schuss.lief < 0 ? "Er war schon weiter. Ziel ein Stück voraus." : schuss.lief ? "Knapp. Diesmal war es ein bisschen zu weit voraus." : "Er hat sich umgedreht. Warte, bis er stehen bleibt.");
          else if (!weichAus && schuss.lage === undefined && schuss.y < er.y) schuss.lage = schuss.x - er.x;
        }
      }
      male();
    });
  };
  const setze = (s, x, y, da = true) => { const e = suche(s); if (e) { e.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); e.style.display = da ? "" : "none"; } };
  const male = () => {
    setze("#z-er", er.x, er.y); setze("#z-ich", ich.x, ich.y); setze("#z-schuss", schuss?.x || 0, schuss?.y || 0, !!schuss && !(schuss.zielt > 0));
    setze("#z-ziel", ich.zx, ich.zy, weichAus && Math.hypot(ich.zx - ich.x, ich.zy - ich.y) > 4);
    suche("#z-er")?.classList.toggle("steht", er.steht > 0 || schuss?.zielt > 0);
    const w = suche("#z-warnt"); if (w) w.setAttribute("d", weichAus && schuss?.zielt > 0 ? `M${er.x} ${er.y}L${er.x + schuss.vx * 2} ${er.y + schuss.vy * 2}` : "");
    const g = suche("#z-minis"); if (g) g.innerHTML = minis.map((m) => `<g transform="translate(${m.x.toFixed(1)} ${m.y}) scale(1.500)">${minion("n", weichAus ? 0 : 1)}</g>`).join("");
  };
  return { titel: weichAus ? "Ausweichen" : "Zielen", farbe: weichAus ? "pfirsich" : "beere", zu: () => { halt?.(); stand = "zu"; p.fertig?.(); },
    da: () => { inhaltVon().onpointerdown = (e) => {
      const f = e.target.closest?.("#z-feld"); if (!f || stand !== "spiel") return;
      const r = f.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * B, y = ((e.clientY - r.top) / r.height) * H;
      if (weichAus) { ich.zx = Math.max(24, Math.min(B - 24, x)); ich.zy = Math.max(200, Math.min(H - 28, y)); }
      else if (!schuss && pause <= 0 && y < ich.y - 20) { schuss = { ...richte(ich, x, y, 310), lief: er.steht > 0 ? 0 : Math.sign(er.v) }; }
    }; },
    male: () => {
      if (stand === "vor") return weichAus ? vorher("polina", "Lass sie danebenschießen", "Tipp dahin, wo du hinlaufen willst. Ein roter Strich zeigt dir, dass gleich ein Schuss kommt. Hinter deinen Minions bist du sicher.")
        : vorher("twi", `Übe ${champ}s ${taste.toUpperCase()}`, `Du hast zehn Schüsse. Tipp dahin, wo der Gegner gleich sein wird. ${durch ? "Minions stören dich nicht." : "Pass auf, Minions fangen deinen Schuss ab."}`);
      if (stand === "aus") {
        const n = l.filter(Boolean).length;
        return weichAus ? ergebnis("polina", "ausweichen", n >= 14 ? 3 : n >= 11 ? 2 : n >= 8 ? 1 : 0, `${n} von ${N}`, n >= 14 ? "Du bist wie Luft. Niemand erwischt dich!" : n >= 8 ? "Schön geschlängelt. Bleib immer in Bewegung." : "Ein kleiner Schritt zur Seite reicht oft. Lauf los, sobald du den Strich siehst.")
          : ergebnis("twi", "zielen", n >= 8 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0, `${n} von ${N}`, n >= 8 ? "So triffst du auch in der Runde jeden." : n >= 4 ? "Gut! Am leichtesten triffst du, wenn er kurz stehen bleibt." : "Ziel ruhig weiter voraus und warte, bis er stehen bleibt.");
      }
      return `<div id="z-stand">${punkte(l, N)}</div><svg class="lbild spielfeld hoch" id="z-feld" viewBox="0 0 ${B} ${H}" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="Spielfeld"><rect class="gras" width="${B}" height="${H}"/><path class="weg weich" d="M40-10C90 90 20 220 70 360H260C300 240 230 110 290-10z"/><path id="z-warnt" class="warnt"/><g id="z-minis"></g><g id="z-ziel"><circle class="hierhin" r="9"/></g><g id="z-er">${kopf(weichAus ? "Lux" : "Draven", 0, 0, 1, champ, 18)}<g class="still"><circle class="kreis rot" r="27"/></g></g><g id="z-ich">${kopf("du", 0, 0, 0, champ, 18)}</g><g id="z-schuss" class="${weichAus ? "rot" : "eigen"}" style="display:none"><circle class="schweif" r="15"/><circle r="9"/></g></svg>
        <div class="erklaer schmal">${weichAus ? "" : `<img class="koennen-bild" src="bilder/faehigkeiten/${champ.toLowerCase()}-${taste}.webp" alt="" width="52" height="52">`}<div><p id="z-sagt">${esc(sagt)}</p></div></div>`;
    },
    klick: (b) => { const u = b?.dataset.u; if (u === "los") los(); else if (u === "liste") oeffne(uebungsSeite(p)); } };
}

// ---------- Kartenblick ----------
const ORTE = { Oben: [[26, 92], [30, 50], [56, 26]], "In der Mitte": [[104, 136], [121, 119], [137, 103]], Unten: [[184, 216], [212, 200], [218, 152]], "Im Wald": [[66, 116], [96, 52], [140, 186], [184, 118]] };
const TEAMS = [["Darius", "Garen", "Malphite", "Teemo", "Sett"], ["Warwick", "Lee Sin", "Master Yi", "Vi", "Jarvan IV"], ["Ahri", "Lux", "Yasuo", "Zed", "Katarina"], ["Jinx", "Draven", "Caitlyn", "Ashe", "Kai'Sa"], ["Leona", "Thresh", "Blitzcrank", "Nami", "Lulu"]];
export function kartenrunde(nr) {
  const team = TEAMS.map((l) => l[Math.floor(Math.random() * l.length)]), frei = Object.entries(ORTE).flatMap(([o, l]) => l.map((x) => [o, x])), art = ["fehlt", "wo", "fehlt", "unten", "wo", "fehlt"][nr % 6];
  const weg = art === "fehlt" ? team[Math.floor(Math.random() * 5)] : null, stellen = misch(frei), steht = team.filter((n) => n !== weg).map((n, i) => ({ n, ort: stellen[i][0], x: stellen[i][1][0], y: stellen[i][1][1] }));
  if (art === "fehlt") return { team, steht, frage: "Wer war nicht zu sehen?", wahl: misch([weg, ...misch(team.filter((n) => n !== weg)).slice(0, 3)]), richtig: weg, bilder: true, danach: `${weg} hat gefehlt. In der Runde heißt das: Vorsicht!` };
  if (art === "wo") { const s = misch(steht)[0]; return { team, steht, frage: `Wo war ${s.n}?`, wahl: Object.keys(ORTE), richtig: s.ort, danach: `${s.n} war ${{ Oben: "oben", "In der Mitte": "in der Mitte", Unten: "unten", "Im Wald": "im Wald" }[s.ort]}.` }; }
  const n = steht.filter((s) => s.ort === "Unten").length;
  return { team, steht, frage: "Wie viele Gegner waren unten?", wahl: ["0", "1", "2", "3"], richtig: String(n), danach: n ? "Zählen lohnt sich, bevor ihr unten kämpft." : "Keiner! Dann wäre unten gerade alles frei." };
}
function kartenblick(p) {
  const N = 6, DAUER = [4.5, 4.5, 4, 3.5, 3, 3];
  let stand = "vor", l = [], r = null, zeigt = false, gewaehlt = null, uhr = null;
  const naechste = () => { r = kartenrunde(l.length); zeigt = true; gewaehlt = null; stand = "spiel"; neu(false); clearTimeout(uhr); uhr = setTimeout(() => { zeigt = false; neu(false); }, DAUER[l.length] * 1000); };
  return { titel: "Kartenblick", farbe: "lila", zu: () => { clearTimeout(uhr); p.fertig?.(); },
    male: () => {
      if (stand === "vor") return vorher("polina", "Ein schneller Blick", "Du siehst die Karte nur ein paar Sekunden. Merk dir, wer wo steht. Danach frage ich dich etwas.");
      if (stand === "aus") { const n = l.filter(Boolean).length; return ergebnis("polina", "karte", n === N ? 3 : n >= 5 ? 2 : n >= 3 ? 1 : 0, `${n} von ${N}`, n === N ? "Du hast alles gesehen. Dir entgeht niemand!" : "Zähl beim nächsten Mal zuerst, wie viele Bilder du siehst."); }
      const offen = zeigt || gewaehlt !== null;
      return `${punkte(gewaehlt === null ? l : l.slice(0, -1), N)}<div class="kartenblick${zeigt ? " laeuft" : ""}" style="--d:${DAUER[Math.min(N - 1, gewaehlt === null ? l.length : l.length - 1)]}s"><svg class="lbild karte" viewBox="0 0 240 240" role="img" aria-label="Karte">${kartenGrund()}${offen ? r.steht.map((s) => kopf(s.n, s.x, s.y, 1, "", 11)).join("") : `<rect class="nebel ganz" width="240" height="240"/>${auge(120, 116)}`}</svg>${zeigt ? '<span class="leiste"><i></i></span>' : ""}</div>
        ${zeigt ? `<ul class="gegnerteam">${r.team.map((n) => `<li>${portraet(n)}<span>${esc(n)}</span></li>`).join("")}</ul>` : `<h3 class="q-frage">${esc(r.frage)}</h3><div class="q-wahl zwei">${r.wahl.map((w) => `<button type="button" data-w="${esc(w)}"${gewaehlt === null ? "" : ` disabled class="${w === r.richtig ? "ok" : w === gewaehlt ? "ne" : ""}"`}>${r.bilder ? portraet(w) : ""}${esc(w)}</button>`).join("")}</div>
        ${gewaehlt === null ? "" : `<div class="q-danach" role="status"><p><b>${gewaehlt === r.richtig ? "Richtig!" : "Knapp daneben."}</b> ${esc(r.danach)}</p><button type="button" class="haupt" data-u="weiter">${l.length >= N ? "Ergebnis" : "Weiter"}</button></div>`}`}`;
    },
    klick: (b) => {
      const u = b?.dataset.u;
      if (u === "los") { l = []; naechste(); }
      else if (u === "liste") oeffne(uebungsSeite(p));
      else if (u === "weiter") { if (l.length >= N) { stand = "aus"; neu(false); } else naechste(); }
      else if (b?.dataset.w && gewaehlt === null && !zeigt) { gewaehlt = b.dataset.w; l.push(gewaehlt === r.richtig); neu(); suche("[data-u=weiter]")?.focus({ preventScroll: true }); suche(".q-danach")?.scrollIntoView({ block: "nearest" }); }
    } };
}

// ---------- Was machst du? ----------
let zuletzt = []; // damit nicht gleich wieder dieselben kommen
function lagen(p) {
  const N = 5;
  let stand = "vor", l = [], karten = [], gewaehlt = null;
  const zieh = () => { const frei = p.L.lagen.map((_, i) => i).filter((i) => !zuletzt.includes(i)), nimm = misch(frei).slice(0, N); zuletzt = [...zuletzt, ...nimm].slice(-(p.L.lagen.length - N)); karten = nimm.map((i) => ({ ...p.L.lagen[i], wahl: misch(p.L.lagen[i].wahl) })); };
  return { titel: "Was machst du?", farbe: "eis", zu: () => p.fertig?.(),
    male: () => {
      if (stand === "vor") return vorher("berni", "Fünf Situationen", "So etwas passiert in jeder Runde. Such dir aus, was du machen würdest. Berni feuert dich an, und Twi sagt dir, ob das klug war.");
      if (stand === "aus") { const n = l.filter(Boolean).length; return ergebnis("berni", "lagen", n === N ? 3 : n === N - 1 ? 2 : n >= 3 ? 1 : 0, `${n} von ${N}`, n === N ? "Du denkst schon wie ein Profi!" : n >= 3 ? "Richtig gute Entscheidungen dabei." : "Halb so wild, jetzt weißt du es für die nächste Runde."); }
      const k = karten[gewaehlt === null ? l.length : l.length - 1], g = gewaehlt === null ? null : k.wahl.find((w) => w[0] === gewaehlt);
      return `${punkte(gewaehlt === null ? l : l.slice(0, -1), N)}${szene(k.bild, p.setup.champion)}<h3 class="q-frage links">${esc(k.frage)}</h3><div class="q-wahl">${k.wahl.map(([t, gut]) => `<button type="button" data-w="${esc(t)}"${g ? ` disabled class="${gut ? "ok" : t === gewaehlt ? "ne" : ""}"` : ""}>${esc(t)}</button>`).join("")}</div>
        ${g ? `<div class="q-danach" role="status"><div class="erklaer schmal">${figur("berni")}<div><p>${esc(g[2])}</p></div></div><button type="button" class="haupt" data-u="weiter">${l.length >= N ? "Ergebnis" : "Weiter"}</button></div>` : ""}`;
    },
    klick: (b) => {
      const u = b?.dataset.u;
      if (u === "los") { l = []; gewaehlt = null; zieh(); stand = "spiel"; neu(false); }
      else if (u === "liste") oeffne(uebungsSeite(p));
      else if (u === "weiter") { gewaehlt = null; if (l.length >= N) stand = "aus"; neu(false); }
      else if (b?.dataset.w && gewaehlt === null) { gewaehlt = b.dataset.w; l.push(!!karten[l.length].wahl.find((w) => w[0] === gewaehlt)[1]); neu(); suche("[data-u=weiter]")?.focus({ preventScroll: true }); suche(".q-danach")?.scrollIntoView({ block: "nearest" }); }
    } };
}
