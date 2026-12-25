// Die Kombo-Ecke: Jede Kombo gibt es zum Anschauen, zum Mitmachen und ganz allein. Dazu Rettungen und echte Clips.
// Die Reihenfolgen stammen von Mobalytics (mobalytics.gg/lol/champions/…/combos), vereinfacht für den Anfang.
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";
import { EIGENE } from "./champions.js";
import { heft, zeichen } from "./zeichen.js";
import { ab, dazu, dazuIch, kannZaubern, neueWelt, zaubere } from "./kampf.js";
import { bildVon, spiele } from "./mission.js";
import { herzchen, merkeSterne, sterne, sternzeile, suche } from "./helfer.js";
import { clipFenster } from "./clips.js";
import { oeffne, neu } from "./blatt.js";

// ---------- Die Ausgangslage ----------
const DREI = [["Darius", "Lux", "Warwick"], ["Garen", "Ahri", "Vi"], ["Sett", "Syndra", "Jarvan IV"]], SCHUETZE = ["Draven", "Caitlyn", "Ashe", "Ezreal"], SPRINGER = ["Zed", "Katarina", "Master Yi", "Talon", "Akali"];
const wahl = (w, l) => l[Math.floor(w.zufall() * l.length)];
const LAGE = {
  // Drei kommen auf dich zu
  nah(w, c) { dazuIch(w, c, 160, 268); w.gegner = wahl(w, DREI).map((name, i) => dazu(w, { name, team: 1, x: [118, 164, 206][i], y: [120, 88, 122][i], ki: "vorn", will: w.ich, zauber: null, tempo: 46, reich: 34, fern: false, hieb: 3 })); },
  // Ein Schütze steht allein da
  einer(w, c) { dazuIch(w, c, 150, 282); w.gegner = [dazu(w, { name: wahl(w, SCHUETZE), team: 1, x: 168, y: 142, ki: "lane", wander: 0.8, zauber: null, hieb: 3 })]; },
  // Drei stehen zusammen, aber zu weit weg
  gruppe(w, c) { dazuIch(w, c, 160, 280); w.gegner = wahl(w, DREI).map((name, i) => dazu(w, { name, team: 1, x: [128, 160, 194][i], y: [130, 108, 132][i], ki: "steht", wecke: true, tempo: 50, zauber: null, hieb: 3 })); },
  // Einer ist weit entfernt
  weit(w, c) { dazuIch(w, c, 150, 350); w.gegner = [dazu(w, { name: wahl(w, SCHUETZE), team: 1, x: 172, y: 78, ki: "lane", wander: 0.9, zauber: null, hieb: 3 })]; },
  // Jemand will auf Jinx springen
  jinx(w, c) { dazuIch(w, c, 112, 290); w.jinx = dazu(w, { name: "Jinx", team: 0, x: 206, y: 296, hieb: 9, takt: 0.7 }); w.gegner = [dazu(w, { name: wahl(w, SPRINGER), team: 1, x: 250, y: 60, will: w.jinx, zcd: 0.4, hieb: 11 })]; },
  // Blitzcrank zielt auf dich
  haken(w, c) { dazuIch(w, c, 160, 296); w.gegner = [dazu(w, { name: "Blitzcrank", team: 1, x: 150, y: 126, will: w.ich, ki: "lane", wander: 0.6, zcd: 1.3 })]; },
  // Einer rennt hinter dir her
  jaeger(w, c) { dazuIch(w, c, 160, 210); w.gegner = [dazu(w, { name: wahl(w, ["Warwick", "Hecarim", "Vi", "Darius"]), team: 1, x: 170, y: 62, will: w.ich, zauber: null, hieb: 9, leben: 0.8 })]; }
};
const da = (w) => w.gegner.filter((g) => !g.tot), nahste = (w, zu = w.ich) => da(w).sort((a, b) => ab(zu, a) - ab(zu, b))[0], fest = (g) => g && (g.s.fest > 0 || g.s.stumm > 0 || g.s.furcht > 0), im = (w, r) => da(w).filter((g) => ab(g, w.ich) < r).length;
const mitte = (w) => { const l = da(w), n = l.length || 1; return [l.reduce((s, g) => s + g.x, 0) / n, l.reduce((s, g) => s + g.y, 0) / n]; };
const auf = (w) => { const g = da(w).find(fest) || nahste(w); return g ? [g.x, g.y] : [w.ich.x, w.ich.y - 60]; };
const voraus = (tempo) => (w) => { const g = nahste(w), v = g ? ab(g, w.ich) / tempo : 0; return g ? [g.x + g.vx * v, g.y + g.vy * v] : [160, 160]; };
const beiJinx = (w) => da(w).some((g) => ab(g, w.jinx) < 58 && !g.satz), aufIhn = (w) => { const g = nahste(w, w.jinx); return g ? [g.x, g.y] : [w.jinx.x, w.jinx.y]; };

// Ein Schritt: [Taste, wann, wohin, Erklärung, Hinweis davor]. Muss treffen, außer bei „frei“
const S = (t, wann, ziel, sagt, warte = "", frei = false) => ({ t, wann, ziel, sagt, warte, frei });
export const KOMBOS = {
  Morgana: [
    { id: "kette", titel: "Kette, dann zuschlagen", wann: "Mehrere Gegner stehen nah bei dir", lage: "nah", folge: [S("r", (w) => im(w, 112) >= 2, null, "Zwei sind nah genug: R!", "Warte, bis zwei in deiner Nähe sind."), S("q", (w) => da(w).some((g) => g.s.stumm > 0), auf, "Sie sind betäubt. Jetzt trifft Q sicher.", "Bleib nah dran! Gleich sind sie betäubt."), S("w", (w) => w.treffer.q > 0, auf, "W genau unter ihn, solange er festhängt.")] },
    { id: "kreis", titel: "Festhalten und Kreis", wann: "Ein Gegner steht allein", lage: "einer", folge: [S("q", (w) => w.t > 1 && ab(w.ich, nahste(w) || w.ich) < 215, voraus(240), "Q dahin, wo er gleich steht.", "Schau, wohin er läuft."), S("w", (w) => fest(nahste(w)), auf, "Er hängt fest. W unter ihn!")] },
    { id: "blitzult", titel: "Mit Blitz mitten rein", wann: "Drei stehen zusammen, aber zu weit weg", lage: "gruppe", folge: [S("e", (w) => w.t > 0.8, (w) => [w.ich.x, w.ich.y], "Erst E auf dich. Dann kann dich keiner festhalten."), S("f", (w) => w.verlauf.length > 0, mitte, "Blitz direkt in die Gruppe.", "", true), S("r", (w) => im(w, 118) >= 2, null, "Sofort R, alle hängen an deiner Kette."), S("w", (w) => da(w).some((g) => g.s.stumm > 0), auf, "Jetzt sind sie betäubt: W unter alle.", "Bleib in der Mitte!")] },
    { id: "jinx", titel: "Rette deinen Schützen", retten: true, wann: "Jemand springt auf Jinx", lage: "jinx", folge: [S("e", (w) => da(w).some((g) => g.vorlauf || g.satz || ab(g, w.jinx) < 120), (w) => [w.jinx.x, w.jinx.y], "Er springt! E auf Jinx.", "Bleib bei Jinx und warte."), S("q", beiJinx, aufIhn, "Er steht neben ihr. Q, und er hängt fest."), S("w", (w) => fest(nahste(w, w.jinx)), auf, "W unter ihn, Jinx macht den Rest.")] },
    { id: "selbst", titel: "Rette dich vorm Haken", retten: true, wann: "Blitzcrank zielt auf dich", lage: "haken", folge: [S("e", (w) => !!w.gegner[0].vorlauf || w.schuesse.some((s) => s.art === "haken"), (w) => [w.ich.x, w.ich.y], "Roter Strich? E auf dich, der Haken prallt ab.", "Warte auf den roten Strich …"), S("q", (w) => !w.gegner[0].vorlauf && !w.schuesse.some((s) => s.art === "haken"), voraus(240), "Sein Haken ist weg. Jetzt bist du dran: Q!")] }
  ],
  Neeko: [
    { id: "schnell", titel: "Schnell und sicher", wann: "Ein Gegner steht allein", lage: "einer", folge: [S("e", (w) => w.t > 1 && ab(w.ich, nahste(w) || w.ich) < 190, voraus(265), "E dahin, wo er gleich steht.", "Schau, wohin er läuft."), S("q", (w) => fest(nahste(w)), auf, "Er hängt fest. Q auf seine Füße!")] },
    { id: "versteck", titel: "Die versteckte Ult", wann: "Mehrere Gegner stehen nah bei dir", lage: "nah", folge: [S("w", (w) => im(w, 104) >= 2, (w) => [w.ich.x + 90, w.ich.y + 20], "W: Dein Ebenbild läuft weg, dich sieht keiner.", "Warte, bis zwei nah genug sind.", true), S("r", (w) => w.verlauf.length > 0, null, "Sofort R, solange du unsichtbar bist."), S("e", (w) => da(w).some((g) => g.s.stumm > 0), auf, "Alle betäubt! E hinterher.", "Gleich springst du hoch …"), S("q", (w) => w.treffer.e > 0, auf, "Und Q auf alle, die noch stehen.")] },
    { id: "blitzult", titel: "Ult mit Blitz", wann: "Drei stehen zusammen, aber zu weit weg", lage: "gruppe", folge: [S("r", (w) => w.t > 0.8, null, "R drücken, obwohl sie noch zu weit weg sind."), S("f", (w) => w.felder.some((f) => f.mit && f.vor > 0), mitte, "Schnell Blitz in die Mitte, bevor du landest!", "", true), S("q", (w) => w.treffer.r > 0, auf, "Getroffen! Q auf die Gruppe.", "Gleich landet deine Ult …"), S("e", (w) => w.verlauf.length > 2, auf, "E hält sie noch länger fest.")] },
    { id: "jinx", titel: "Rette deinen Schützen", retten: true, wann: "Jemand springt auf Jinx", lage: "jinx", folge: [S("e", beiJinx, aufIhn, "Er ist gelandet. E auf ihn!", "Bleib bei Jinx und heb E auf."), S("q", (w) => fest(nahste(w, w.jinx)), auf, "Er hängt fest. Q drauf.")] },
    { id: "selbst", titel: "Rette dich selbst", retten: true, wann: "Einer rennt hinter dir her", lage: "jaeger", folge: [S("w", (w) => ab(w.ich, nahste(w) || w.ich) < 88, (w) => [w.ich.x + 90, w.ich.y - 10], "W: Er läuft deinem Ebenbild nach.", "Lass ihn näher kommen …", true), S("e", (w) => w.verlauf.length > 0 && w.ich.s.weg <= 0, auf, "Jetzt E auf ihn, dann in Ruhe weggehen.")] }
  ],
  Vex: [
    { id: "schnell", titel: "Schatten, dann Schuss", wann: "Ein Gegner steht allein", lage: "einer", folge: [S("e", (w) => w.t > 1 && ab(w.ich, nahste(w) || w.ich) < 165, voraus(320), "E auf den Boden unter ihn.", "Geh nah genug ran."), S("q", (w) => w.treffer.e > 0, auf, "Er ist langsam. Q geht mitten durch.")] },
    { id: "angst", titel: "Allen Angst machen", wann: "Mehrere Gegner stehen nah bei dir", lage: "nah", folge: [S("w", (w) => im(w, 86) >= 2 && w.ich.unheil, null, "Dein Rand leuchtet: W, und alle rennen weg.", "Lass sie nah kommen …"), S("e", (w) => w.treffer.w > 0, auf, "E hinterher, das macht sie langsam."), S("q", (w) => w.treffer.e > 0, auf, "Und Q durch die ganze Reihe.")] },
    { id: "ult", titel: "Die Ult von ganz weit weg", wann: "Jemand läuft allein herum", lage: "weit", folge: [S("r", (w) => w.t > 1, voraus(420), "R fliegt richtig weit. Ziel ein Stück voraus.", "Schau, wohin er läuft."), S("r", (w) => !!w.ich.sprungZiel, null, "Getroffen! Nochmal R, und du springst hin."), S("w", (w) => !w.ich.satz && w.treffer.r > 1, null, "W, sobald du landest."), S("e", (w) => w.treffer.w > 0, auf, "E unter ihn."), S("q", (w) => w.treffer.e > 0, auf, "Und Q zum Schluss.")] },
    { id: "jinx", titel: "Rette deinen Schützen", retten: true, wann: "Jemand springt auf Jinx", lage: "jinx", folge: [S("e", beiJinx, aufIhn, "E genau auf ihn. Mit leuchtendem Rand bekommt er Angst.", "Geh zu Jinx und warte."), S("q", (w) => w.treffer.e > 0, auf, "Q hinterher, solange er wegläuft.")] },
    { id: "selbst", titel: "Rette dich selbst", retten: true, wann: "Einer rennt hinter dir her", lage: "jaeger", folge: [S("w", (w) => ab(w.ich, nahste(w) || w.ich) < 78, null, "W: Schild an, und er rennt vor dir weg.", "Lass ihn näher kommen …"), S("q", (w) => w.treffer.w > 0, auf, "Q in den Rücken, dann weiter Abstand halten.")] }
  ],
  Amumu: [
    { id: "schnell", titel: "Ranziehen und draufhauen", wann: "Ein Gegner steht allein", lage: "einer", folge: [S("q", (w) => w.t > 1 && ab(w.ich, nahste(w) || w.ich) < 190, voraus(390), "Q auf ihn, du ziehst dich hin.", "Schau, wohin er läuft."), S("w", (w) => !w.ich.satz && w.treffer.q > 0, null, "W an, deine Tränen tun weh.", "", true), S("e", (w) => im(w, 70) > 0, null, "E, so oft es geht.")] },
    { id: "ult", titel: "Rein und alle betäuben", wann: "Drei stehen zusammen", lage: "gruppe", folge: [S("q", (w) => w.t > 1, voraus(390), "Q auf den Vordersten, schon bist du drin.", ""), S("r", (w) => !w.ich.satz && im(w, 105) >= 2, null, "Sofort R! Alle drei sind betäubt."), S("w", (w) => w.treffer.r > 0, null, "W an.", "", true), S("e", (w) => im(w, 70) > 0, null, "Und E, bis sie umfallen.")] },
    { id: "blitzult", titel: "Mit Blitz mitten rein", wann: "Dein Q lädt noch", lage: "gruppe", ohneQ: true, folge: [S("f", (w) => w.t > 0.8, mitte, "Blitz in die Gruppe.", "", true), S("r", (w) => im(w, 105) >= 2, null, "Sofort R, damit keiner wegläuft."), S("w", (w) => w.treffer.r > 0, null, "W an.", "", true), S("e", (w) => im(w, 70) > 0, null, "Und E.")] },
    { id: "jinx", titel: "Rette deinen Schützen", retten: true, wann: "Jemand springt auf Jinx", lage: "jinx", folge: [S("q", beiJinx, aufIhn, "Q auf ihn: Du bist sofort da, und er ist betäubt.", "Heb Q auf, bis er landet."), S("e", (w) => !w.ich.satz && im(w, 72) > 0, null, "E, dann stell dich zwischen ihn und Jinx.")] },
    { id: "zweimal", titel: "Zwei Bandagen", wann: "Er will weglaufen", lage: "einer", folge: [S("q", (w) => w.t > 1 && ab(w.ich, nahste(w) || w.ich) < 190, voraus(390), "Die erste Bandage holt dich ran.", "Schau, wohin er läuft."), S("e", (w) => !w.ich.satz && im(w, 72) > 0, null, "E draufhauen."), S("q", (w) => w.treffer.e > 0 && nahste(w) && !fest(nahste(w)), voraus(390), "Er läuft weg? Du hast noch eine zweite!")] }
  ]
};

// ---------- Anschauen, Mitmachen, Allein, Ernstfall ----------
const STUFE = { film: { stufe: 1, staerke: 0.25 }, mit: { stufe: 1, staerke: 0.35, tempo: 0.62 }, allein: { stufe: 1, staerke: 0.7 }, ernst: { stufe: 3, staerke: 1 } };
export function bauKombo(c, k, art, zufall) {
  const { stufe, staerke } = STUFE[art], w = neueWelt({ stufe: k.lage === "weit" ? 1 : stufe, staerke, ...(zufall ? { zufall } : {}) });
  LAGE[k.lage](w, c);
  if (k.ohneQ) w.ich.ladung.q = 0, w.ich.cd.q = 9;
  if (art !== "ernst") w.gegner.forEach((g) => { g.gemerkt = { has: () => true, add() {} }; }); // Erst im Ernstfall weichen sie aus
  // Im Clip läuft der Schütze gemütlich in eine Richtung, damit man das Vorhalten sieht
  if (art === "film" && ["einer", "weit"].includes(k.lage)) { const g = w.gegner[0]; g.ki = "steht"; g.tempo = 34; g.nach = { x: g.x > 160 ? 60 : 260, y: g.y }; }
  return w;
}
// Prüft, ob die Tasten in der richtigen Reihenfolge kommen und auch treffen
export function pruefer(c, k) {
  let i = 0, gesehen = 0, offen = [], ruhe = 0;
  const name = (t) => (t === "f" ? "Blitz" : t.toUpperCase());
  return {
    get i() { return i; },
    laeuft(w, dt) {
      while (gesehen < w.verlauf.length) {
        const v = w.verlauf[gesehen++], s = k.folge[i]; if (!s) break;
        if (v.t !== s.t) return { gut: false, text: `Erst ${name(s.t)}, dann ${name(v.t)}. Die Reihenfolge ist ${k.folge.map((x) => name(x.t)).join(", ")}.` };
        if (v.t === "e" && w.jinx && c === "Morgana" && w.schuetzt !== w.jinx) return { gut: false, text: "Das Schild war auf dir. Tipp nach E auf Jinx." };
        if (!s.frei) offen.push({ t: v.t, vor: v.vor, zeit: 0 });
        i++;
      }
      // Trifft jede Fähigkeit auch?
      offen = offen.filter((o) => w.treffer[o.t] <= o.vor);
      for (const o of offen) if ((o.zeit += dt) > 1.9) return { gut: false, text: `${name(o.t)} ging daneben. Warte auf den richtigen Moment und ziel genau.` };
      if (i >= k.folge.length && !offen.length) { if ((ruhe += dt) > 0.7) return { gut: true, text: k.retten ? (w.jinx ? "Jinx lebt! Genau so rettest du sie auch in der echten Runde." : "Gerettet! Der kommt nicht nochmal so nah.") : "Die Kombo sitzt!" }; return null; }
      if (w.ich.tot) return { gut: false, text: "Sie haben dich erwischt. Fang ein bisschen früher an." };
      if (w.jinx?.tot) return { gut: false, text: "Jinx ist gefallen. Reagier, sobald er losspringt." };
      if (w.zahl.gehakt && k.lage === "haken") return { gut: false, text: "Der Haken war schneller. Drück E, sobald du den roten Strich siehst." };
      if (!da(w).length && i < k.folge.length) return i >= k.folge.length - 1 ? { gut: true, text: "Schon vorher besiegt. Das zählt!" } : { gut: false, text: "Er ist weg. Fang die Kombo früher an." };
      return w.t > 16 ? { gut: false, text: "Zu lange gewartet. Trau dich ruhig!" } : null;
    }
  };
}
const reihe = (c, k, i = -1) => `<div class="kombo-reihe" aria-label="${k.folge.map((s) => (s.t === "f" ? "Blitz" : s.t.toUpperCase())).join(", ")}">${k.folge.map((s, n) => `<span class="${n < i ? "fertig" : n === i ? "jetzt" : ""}">${bildVon(c, s.t)}<kbd>${s.t.toUpperCase()}</kbd></span>`).join("<i></i>")}</div>`;

// Der Film: hält vor jeder Taste kurz an und sagt, warum sie jetzt kommt
export function regie(k, melde = () => {}) {
  let i = 0, halt = 0, dran = null, nach = 0;
  return (w, dt, zeige) => {
    if (dran) { if ((halt -= dt) > 0) return 0; const z = dran.ziel?.(w); zaubere(w, dran.t, ...(z || [])); dran = null; i++; melde(i); return 1; }
    const s = k.folge[i];
    if (!s) { if ((nach += dt) > 1.2) zeige(null, ""); return 1; }
    if (kannZaubern(w, s.t) && s.wann(w)) { dran = s; halt = 1.35; zeige(s.t, s.sagt); return 0; }
    if (s.warte && !w.verlauf.length) zeige(null, s.warte); else if (s.warte && i) zeige(null, s.warte);
    return 0.8;
  };
}

function kombo(p, c, k, zurueck) {
  const key = `kombo:${c}:${k.id}`, RUNDEN = { mit: 1, allein: 2, ernst: 2 }, STERN = { mit: 1, allein: 2, ernst: 3 }, NAME = { mit: "Mitmachen", allein: "Allein", ernst: "Ernstfall" };
  let art = "film", halt = null, geschafft = 0, meldung = null, plus = 0;
  const male = (i) => { const o = suche("#kombo-reihe"); if (o) o.innerHTML = reihe(c, k, i); };
  const start = () => {
    halt?.(); neu(false);
    const w = bauKombo(c, k, art), film = art === "film", pr = pruefer(c, k); let alt = -1, seit = 0;
    const m = { id: "kombo", ziel: `${k.wann}.`, laeuft: film ? () => (pr2.fertig ? { gut: true, text: "" } : null) : (x, dt) => pr.laeuft(x, dt),
      zeig: () => { if (film) return { text: "Clip", anteil: pr2.i / k.folge.length }; if (pr.i !== alt) { male((alt = pr.i)); seit = w.t; } const s = k.folge[pr.i], jetzt = s && s.wann(w), hilft = art === "mit"; return { text: `${NAME[art]}${RUNDEN[art] > 1 ? ` ${geschafft + 1}/${RUNDEN[art]}` : ""}`, anteil: pr.i / k.folge.length, dran: hilft && jetzt ? s.t : null, dort: hilft && jetzt && s.ziel ? s.ziel(w) : null, sagt: hilft && s && !jetzt ? (w.t - seit > 2.2 && !["jinx", "haken", "jaeger"].includes(k.lage) ? "Geh ein Stück näher ran." : s.warte) : "" }; } };
    const pr2 = { i: 0, fertig: false, zeit: 0 }, r = regie(k, (i) => { pr2.i = i; male(i); });
    halt = spiele(suche("#m-feld"), m, w, (gut, text) => {
      if (film) { meldung = { film: true }; return zeigeUnten(); }
      if (gut) geschafft++; else geschafft = 0;
      const voll = geschafft >= RUNDEN[art]; plus = voll ? merkeSterne(key, STERN[art]) : 0; meldung = { gut, voll, text }; zeigeUnten();
    }, { sofort: film, tempo: STUFE[art].tempo || 1, ...(film ? { film: (x, dt, zeige) => { const f = r(x, dt, zeige); if (pr2.i >= k.folge.length && (pr2.zeit += dt) > 2.4) pr2.fertig = true; return f; } } : {}) });
  };
  const zeigeUnten = () => {
    const o = suche("#kombo-unten"), naechste = { film: "mit", mit: "allein", allein: "ernst" }[art]; if (!o) return;
    if (meldung.film) o.innerHTML = `<button type="button" class="haupt" data-art="mit">Jetzt du: Mitmachen</button><button type="button" class="leise" data-art="film">Nochmal anschauen</button>`;
    else o.innerHTML = `<div class="q-danach" role="status"><div class="erklaer schmal">${figur(meldung.gut ? "berni" : "twi")}<div><p><b>${meldung.gut ? (meldung.voll ? "Geschafft!" : "Noch einmal so!") : "Fast!"}</b> ${esc(meldung.text)}</p></div></div>${meldung.voll ? `${herzchen(plus)}${naechste ? `<button type="button" class="haupt" data-art="${naechste}">${{ allein: "Jetzt allein", ernst: "Jetzt der Ernstfall" }[naechste]}</button>` : `<button type="button" class="haupt" data-u="liste">Nächste Kombo aussuchen</button>`}<button type="button" class="leise" data-art="${art}">Nochmal</button>` : `<button type="button" class="haupt" data-u="weiter">${meldung.gut ? "Weiter" : "Nochmal"}</button><button type="button" class="leise" data-art="film">Clip nochmal anschauen</button>`}</div>`;
    o.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  return { titel: k.titel, farbe: c, da: start, zu: () => { halt?.(); p.fertig?.(); },
    male: () => `<div id="kombo-reihe">${reihe(c, k, 0)}</div><div id="m-feld" class="kombofeld ist-${art}"></div><div id="kombo-unten"></div>
      <div class="schalter" style="--n:4;--i:${["film", "mit", "allein", "ernst"].indexOf(art)}" role="group" aria-label="Art">${[["film", "Clip"], ["mit", "Mitmachen"], ["allein", "Allein"], ["ernst", "Ernstfall"]].map(([a, t]) => `<button type="button" data-art="${a}" aria-pressed="${a === art}">${t}</button>`).join("")}</div>
      <h3>So geht es</h3><ol class="kombo-schritte">${k.folge.map((s) => `<li><span>${bildVon(c, s.t)}<kbd>${s.t.toUpperCase()}</kbd></span><p>${esc(s.sagt)}</p></li>`).join("")}</ol><button type="button" class="leise" data-u="liste">Alle Kombos</button>`,
    klick: (b) => { const u = b?.dataset.u; if (b?.dataset.art) { art = b.dataset.art; geschafft = 0; start(); } else if (u === "weiter") start(); else if (u === "liste") { halt?.(); oeffne(komboEcke(p, c, zurueck)); } } };
}

// ---------- Die Ecke ----------
export const komboSterne = () => EIGENE.flatMap((c) => KOMBOS[c].map((k) => `kombo:${c}:${k.id}`));
export function komboEcke(p, start, zurueck) {
  let c = start || p.setup.champion;
  const zeile = (k) => `<li><button type="button" data-kombo="${k.id}"><b>${esc(k.titel)}</b><span>${esc(k.wann)}</span>${reihe(c, k)}${sternzeile(sterne(`kombo:${c}:${k.id}`))}</button></li>`;
  const videos = () => (p.C ? [...(p.A?.videos?.[c] || []), ...p.C.filter((v) => v.champion === c).flatMap((v) => v.szenen.filter((s) => s[1] === "k" && s[2] === c).map((s) => ({ id: v.id, von: s[0] - 9, bis: s[0] + 9, titel: `${c} holt sich ${s[3]}`, kanal: v.kanal })))].slice(0, 6) : []);
  return { titel: "Kombo-Ecke", farbe: c, zu: () => p.fertig?.(),
    male: () => `<div class="m-champs" role="group" aria-label="Champion">${EIGENE.map((x) => `<button type="button" data-champ="${x}" data-fokus="${x}" aria-pressed="${x === c}" aria-label="${x}"><img src="bilder/riot/gross-${x.toLowerCase()}.webp" alt=""></button>`).join("")}</div>
      <div class="merke">${figur("berni")}<p><b>Erst schauen, dann selbst</b>Jede Kombo startet mit einem kleinen Clip. Danach machst du mit, und am Ende kannst du es allein.</p></div>
      <h3>Angreifen mit ${c}</h3><ul class="aufgaben kombos">${KOMBOS[c].filter((k) => !k.retten).map(zeile).join("")}</ul>
      <h3>Retten</h3><ul class="aufgaben kombos">${KOMBOS[c].filter((k) => k.retten).map(zeile).join("")}</ul>
      ${videos().length ? `<h3>So sieht es in echt aus</h3><div class="hefte videos">${videos().map((v, i) => `<button type="button" class="video" data-video="${i}"><span class="v-bild">${zeichen("abspielen")}<img src="bilder/riot/gross-${c.toLowerCase()}.webp" alt=""></span><b>${esc(v.titel)}</b><small>${esc(v.kanal)}, ${v.bis - v.von} Sek.</small></button>`).join("")}</div><p class="quelle">Diese Clips laufen über YouTube. Der Player lädt erst, wenn du einen antippst.</p>` : ""}
      <div class="hefte">${heft({ id: "klavier", titel: "Kombo-Klavier", text: "Q, W, E, R aus dem Kopf", farbe: "butter", bild: zeichen("stern"), breit: true })}</div>${zurueck ? '<button type="button" class="leise" data-u="liste">Übungsplatz</button>' : ""}`,
    klick: (b) => {
      const d = b?.dataset || {};
      if (d.champ) { c = d.champ; document.getElementById("seite").dataset.c = c; neu(false); } else if (d.kombo) oeffne(kombo(p, c, KOMBOS[c].find((k) => k.id === d.kombo), zurueck));
      else if (d.video) oeffne(videoSeite(p, videos()[Number(d.video)], c, zurueck)); else if (d.seite === "klavier") p.ueben("kombo"); else if (d.u === "liste") zurueck();
    } };
}
function videoSeite(p, v, c, zurueck) {
  let f = null;
  return { titel: v.titel, farbe: c, da: () => { f = clipFenster(suche("#v-feld"), v); }, zu: () => { f?.zu(); p.fertig?.(); },
    male: () => `<div id="v-feld"></div><p>${esc(v.text || `Achte darauf, welche Fähigkeit ${c} zuerst benutzt. In der Zeitlupe siehst du es am besten.`)}</p><p class="quelle">Clip von <a href="https://www.youtube.com/watch?v=${v.id}&t=${v.von}s" target="_blank" rel="noopener">${esc(v.kanal)}</a> auf YouTube</p><button type="button" class="leise" data-u="liste">Zur Kombo-Ecke</button>`,
    klick: (b) => { if (b?.dataset.u === "liste") oeffne(komboEcke(p, c, zurueck)); else f?.klick(b); } };
}
