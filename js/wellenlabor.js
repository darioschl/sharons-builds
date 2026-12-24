// Twis Wellen-Labor: die Lane zum Anfassen. Dieselbe Bühne zeigt auch die kleinen Filme in den Lektionen.
import { neueWelle, schritt, treffpunkt, mehr, amTurm, TURM } from "./welle.js";
import { laneGrund, minion, kopf, px } from "./szenen.js";

const NS = "http://www.w3.org/2000/svg", SCHNELL = 6;
const ruhig = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const g = (innen, klasse = "") => { const e = document.createElementNS(NS, "g"); if (klasse) e.setAttribute("class", klasse); e.innerHTML = innen; return e; };

// Startaufstellung für den Freeze: vier Fernkämpfer mehr beim Gegner
const FREEZE = [[0, "n", 24], [0, "n", 22.6], [0, "n", 21.2], [0, "f", 17], [0, "f", 16], [0, "f", 15], [1, "n", 30], [1, "n", 31.4], [1, "n", 33], [1, "f", 36], [1, "f", 37.2], [1, "f", 38.4], [1, "f", 39.5], [1, "f", 40.7], [1, "f", 41.9], [1, "f", 43.1]].map(([s, a, x]) => [s, a, x, 0.7]);
export function stelleAuf(art, saat = 7) {
  if (art === "freeze") { const w = neueWelle({ start: FREEZE, saat, kanone: 0 }); w.naechste = 4; return w; }
  const w = neueWelle({ saat });
  if (art === "zurueck") { w.modus[0] = "alles"; while (w.zeit < 52) schritt(w); w.modus[0] = "last"; w.geholt = [0, 0]; w.verpasst = [0, 0]; }
  else while (w.zeit < 10) schritt(w); // die Wellen sind schon fast in der Mitte
  return w;
}

// Bühne: zeichnet eine Welle in ein Element
export function buehne(feld, ich, zone) {
  feld.innerHTML = `<svg class="lbild lane-live" viewBox="0 0 320 150" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${laneGrund()}${zone ? `<rect class="zone" x="${px(zone[0])}" y="52" width="${(zone[1] - zone[0]) * 3}" height="64" rx="16"/>` : ""}<g class="truppe"></g><g class="helden"></g><g class="funken"></g></svg>`;
  const svg = feld.firstElementChild, [truppe, helden, funken] = svg.querySelectorAll(".truppe,.helden,.funken"), da = new Map();
  const du = g(kopf("du", 0, 0, 0, ich, 13)), er = g(kopf("Draven", 0, 0, 1, ich, 13));
  helden.append(er, du);
  let xd = 30, xe = 70;
  const funke = (innen, klasse, ms) => { if (ruhig?.matches && klasse !== "schuss") return; const e = g(innen, klasse); funken.append(e); setTimeout(() => e.remove(), ms); };
  return {
    zeichne(w, wegIst = false) {
      const lebt = new Set();
      for (const m of w.minions) {
        lebt.add(m.nr);
        let e = da.get(m.nr);
        if (!e) {
          e = g(`<g transform="scale(${m.seite ? -1 : 1} 1)"><g class="huepf" style="--v:${(m.nr % 5) * 0.13}s">${minion(m.art, m.seite)}</g></g><rect class="lb" x="-8" y="-24" width="16" height="3.400" rx="1.700"/><rect class="lv" x="-8" y="-24" width="16" height="3.400" rx="1.700"/>`, m.seite ? "rot" : "blau");
          e._y = 66 + ((m.nr * 7) % 5) * 10; e._b = e.lastElementChild;
          da.set(m.nr, e); truppe.append(e);
        }
        e.setAttribute("transform", `translate(${(px(m.x) + (m.seite ? 7 : -7)).toFixed(1)} ${e._y})`);
        e._b.setAttribute("width", (16 * Math.max(0, m.leben / m.voll)).toFixed(1));
      }
      for (const [nr, e] of da) if (!lebt.has(nr)) { e.remove(); da.delete(nr); }
      const p = treffpunkt(w);
      if (p !== null) { xd += (Math.max(4, p - 13) - xd) * 0.04; xe += (Math.min(96, p + 15) - xe) * 0.04; }
      if (wegIst) xd += (-12 - xd) * 0.05;
      du.setAttribute("transform", `translate(${px(xd).toFixed(1)} 115)`);
      er.setAttribute("transform", `translate(${px(xe).toFixed(1)} 115)`);
      for (const x of w.ereignisse) {
        const e = px(x.x);
        if (x.art === "turm") funke(`<path d="M${px(TURM[x.seite]) + (x.seite ? 8 : -8)} 24L${e} 80"/>`, `schuss ${x.seite ? "rot" : "blau"}`, 160);
        if (x.art === "gold" && !x.seite) funke(`<circle cx="${e}" cy="58" r="5"/>`, "gold", 650);
        if (x.art === "zauber" && !x.seite) funke(`<ellipse cx="${e + 14}" cy="88" rx="34" ry="30"/>`, "zauber", 420);
      }
    }
  };
}

// Lässt die Zeit laufen, bis halt() gerufen wird. jedes(w) darf false zurückgeben, dann ist Schluss.
export function laufe(w, zeichne, jedes, schnell = SCHNELL) {
  let an = true, zuletzt = null, rest = 0;
  const bild = (t) => {
    if (!an) return;
    rest += Math.min(0.1, zuletzt === null ? 0 : (t - zuletzt) / 1000) * (typeof schnell === "function" ? schnell() : schnell);
    zuletzt = t;
    const alle = [];
    while (rest >= 0.1) { schritt(w); alle.push(...w.ereignisse); rest -= 0.1; if (jedes?.(w) === false) { an = false; break; } }
    w.ereignisse = alle; zeichne(w);
    if (an) requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
  return () => { an = false; };
}

// Kleine Filme in den Lektionen. Jeder fängt von vorne an, wenn er fertig ist.
const FILME = { freeze: ["freeze", "last", 80, [20, 42]], slow: ["neu", "fern", 116], alles: ["neu", "alles", 38], zurueck: ["zurueck", "last", 150] };
export function filme(wurzel, ich) {
  const halt = [...wurzel.querySelectorAll("[data-film]")].map((feld) => {
    const [art, modus, bis, zone] = FILME[feld.dataset.film];
    let stopp, an = true, pause;
    const los = () => {
      const w = stelleAuf(art), b = buehne(feld, ich, zone), anfang = w.zeit;
      w.modus[0] = modus;
      stopp = laufe(w, b.zeichne, () => { if (w.zeit - anfang < bis) return true; pause = setTimeout(() => an && los(), 900); return false; }, art === "zurueck" ? 11 : SCHNELL);
    };
    los();
    return () => { an = false; stopp(); clearTimeout(pause); };
  });
  return () => halt.forEach((f) => f());
}

// ---------- Aufgaben ----------
export const AUFGABEN = {
  freeze: { titel: "Freeze", ziel: "Halt die Welle 90 Sekunden im hellen Feld fest.", art: "freeze", zone: [16, 44], dauer: 90 },
  slow: { titel: "Slow Push", ziel: "Bring mindestens acht Minions auf einmal zum gegnerischen Turm.", art: "neu", dauer: 170 },
  heim: { titel: "Rechtzeitig heim", ziel: "Schieb die Welle zum Turm und geh im richtigen Moment nach Hause.", art: "neu", dauer: 150 },
  zurueck: { titel: "Komm zurück!", ziel: "Hol die Welle auf deine Seite, ohne Gold zu verschenken.", art: "zurueck", dauer: 230 },
  frei: { titel: "Einfach ausprobieren", ziel: "Kein Ziel, keine Zeit. Schau, was passiert.", art: "neu", dauer: Infinity }
};
export const KNOEPFE = [["last", "Letzter Schlag", "Nur das Gold holen"], ["fern", "Fernkämpfer weg", "Hinten aufräumen"], ["alles", "Alles wegzaubern", "Schnell nach vorne"], ["nichts", "Nichts machen", "Nur zuschauen"]];

// Spielstand einer Aufgabe. pruefe(w) nach jedem Schritt, gibt { sterne, text } zurück, sobald sie vorbei ist
export function neueAufgabe(id, w) {
  const a = AUFGABEN[id], anfang = w.zeit, z = { drin: 0, meiste: 0, weg: null, zuletzt: null };
  const fertig = (sterne, text) => ({ sterne, text });
  return {
    z, zeit: () => w.zeit - anfang,
    anteil: () => (id === "freeze" ? Math.min(1, z.drin / 85) : id === "slow" ? Math.min(1, z.meiste / 8) : id === "zurueck" ? (z.zuletzt === null ? 0 : Math.max(0, Math.min(1, (90 - z.zuletzt) / 54))) : z.weg ? 1 : 0),
    heim() { if (z.weg === null) { z.weg = w.zeit; w.modus[0] = "nichts"; z.vorher = w.verpasst[0]; } },
    pruefe() {
      const t = w.zeit - anfang, p = treffpunkt(w), beiMir = amTurm(w, 0).length, dort = amTurm(w, 1).length;
      if (p !== null) z.zuletzt = p;
      if (id === "freeze") {
        if (beiMir < 2 && z.zuletzt !== null && z.zuletzt >= a.zone[0] && z.zuletzt <= a.zone[1]) z.drin += 0.1;
        if (z.zuletzt > 58) return fertig(0, "Du hast die Welle weggeschoben. Beim Freeze machst du nur den letzten Schlag.");
        if (beiMir >= 5) return fertig(z.drin > 55 ? 1 : 0, "Jetzt hat dein Turm mitgeholfen. Mach den letzten Schlag, dann werden es nicht zu viele.");
        if (t >= 90) return z.drin > 82 ? fertig(3, "Perfekt festgehalten! Drei Wellen lang ist sie bei dir geblieben.") : z.drin > 60 ? fertig(2, "Schon richtig gut. Sie ist nur kurz weggerutscht.") : fertig(1, "Fast! Mach die ganze Zeit nur den letzten Schlag.");
      }
      if (id === "slow") {
        z.meiste = Math.max(z.meiste, dort);
        if (z.meiste >= 8 && dort < z.meiste - 2) return z.meiste >= 9 ? fertig(3, `${z.meiste} Minions auf einmal! Der Turm hatte keine Chance.`) : fertig(2, "Acht auf einmal, das ist eine richtig große Welle.");
        if (t >= a.dauer) return z.meiste >= 6 ? fertig(1, `Es waren höchstens ${z.meiste}. Hau nur die Fernkämpfer weg, dann wächst sie besser.`) : fertig(0, "Die Welle blieb klein. Hau nur die Fernkämpfer weg und lass den Rest leben.");
      }
      if (id === "heim") {
        if (z.weg !== null && w.zeit - z.weg >= 26) {
          const n = w.verpasst[0] - z.vorher;
          return n <= 2 ? fertig(3, `Du hast nur ${n === 1 ? "einen Minion" : `${n || "keine"} Minions`} verpasst. Genau der richtige Moment!`) : n <= 4 ? fertig(2, `Du hast ${n} Minions verpasst. Das ist gut.`) : n <= 6 ? fertig(1, `Du hast ${n} Minions verpasst. Geh, sobald eure Welle am Turm ist.`) : fertig(0, `Du hast ${n} Minions verpasst. Schieb erst alles bis zum Turm.`);
        }
        if (z.weg === null && t >= a.dauer) return fertig(0, "Du bist gar nicht heimgegangen. Drück auf „Nach Hause“, wenn eure Welle am Turm ist.");
      }
      if (id === "zurueck") {
        if (p !== null && p <= 38) return w.geholt[0] >= 12 ? fertig(3, `Sie ist wieder bei dir, und du hast ${w.geholt[0]} Minions geholt.`) : fertig(2, "Sie ist wieder bei dir. Mach unterwegs den letzten Schlag, dann verschenkst du kein Gold.");
        if (t >= a.dauer) return fertig(0, "Sie kam nicht zurück. Schieb nicht mit, mach nur den letzten Schlag.");
      }
      return null;
    }
  };
}
// Was Twi dazu sagt
export function kommentar(id, w, auf) {
  const p = treffpunkt(w), n = mehr(w), beiMir = amTurm(w, 0).length, dort = amTurm(w, 1).length, m = w.modus[0];
  if (auf?.z.weg !== null && auf?.z.weg !== undefined) return "Du bist unterwegs. Mal sehen, was du verpasst.";
  if (beiMir >= 2) return id === "freeze" ? "Vorsicht, dein Turm schießt schon mit!" : "Dein Turm schießt sie weg. Dieses Gold ist futsch.";
  if (dort >= 6) return id === "heim" ? "Eure Welle ist am Turm. Jetzt!" : "Wow, was für eine Welle!";
  if (dort >= 3) return id === "heim" ? "Eure Welle ist am Turm. Jetzt wäre ein guter Moment." : "Eure Minions sind am gegnerischen Turm.";
  if (p === null) return "Gleich treffen sie sich wieder.";
  if (m === "alles") return "Du schiebst mit aller Kraft nach vorne.";
  if (n >= 3) return `Der Gegner hat ${n} mehr. Die Welle kommt zu dir.`;
  if (n <= -3) return `Ihr habt ${-n} mehr. Die Welle läuft von dir weg.`;
  return "Beide sind fast gleich stark. Sie bleibt erst mal hier.";
}
