// Clips aus Runden der besten Spieler. Sie laufen im Player von YouTube, halten kurz vor dem entscheidenden Moment an und gehen nach Sharons Tipp weiter.
import { esc } from "./ansicht.js";
import { portraet } from "./bilder.js";
import { zeichen } from "./zeichen.js";
import { eins, misch, serie, suche } from "./helfer.js";

const VOR = 11, HALT = 1, NACH = 13; // Sekunden um die Zeitmarke. Das Ereignis kommt ungefähr fünf Sekunden nach der Marke
const FARBE = { b: "Blau", r: "Rot" };
let api = null;
function lade() { // Der Player kommt erst, wenn sie einen Clip startet
  api ||= new Promise((ok, nein) => {
    if (window.YT?.Player) return ok(window.YT);
    const s = document.createElement("script"), zeit = setTimeout(() => nein(new Error("zeit")), 9000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(zeit); ok(window.YT); };
    s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => { clearTimeout(zeit); nein(new Error("netz")); };
    document.head.append(s);
  }).catch((f) => { api = null; throw f; });
  return api;
}
const was = ([, art, a, b]) => ({ k: `${b} fällt`, m: `${a} erwischt zwei auf einmal`, d: `Der Drache geht an ${FARBE[a]}`, n: `Der Baron geht an ${FARBE[a]}`, e: `Der Herold geht an ${FARBE[a]}`, h: `Team ${FARBE[a]} macht einen Hemmer kaputt` })[art];
// Frage zu einer Szene: { frage, wahl: [[text, gut]], gesicht, danach }
export function clipFrage(v, s, i = Math.floor(Math.random() * 3)) {
  const [, art, a, b] = s, alle = [...v.blau, ...v.rot], eigene = v.blau.includes(a) ? v.blau : v.rot, danach = art === "k" ? `${a} holt sich ${b}.` : `${was(s)}.`;
  if (i === 0) { // offen: Was passiert gleich?
    const andere = misch([...new Set([...v.szenen.filter((x) => x !== s && !(x[1] === "k" && x[3] === b)).map(was), "Der Baron geht an Blau", "Der Drache geht an Rot"])]).filter((x) => x !== was(s) && (art !== "d" || !x.startsWith("Der Drache")) && (art !== "n" || !x.startsWith("Der Baron")) && (art !== "h" || !x.includes("Hemmer"))).slice(0, 3);
    return { frage: "Was passiert gleich?", wahl: misch([[was(s), true], ...andere.map((x) => [x, false])]), danach };
  }
  if (art === "k") return i === 1 || eigene.length < 3 ? { frage: "Gleich fällt jemand. Wer?", gesicht: true, wahl: misch(alle).map((n) => [n, n === b]), danach } : { frage: `Gleich fällt ${b}. Wer holt den Kill?`, gesicht: true, wahl: misch(eigene).map((n) => [n, n === a]), danach };
  if (art === "m") return { frage: "Gleich gibt es einen Doppelkill. Für wen?", gesicht: true, wahl: misch(alle).map((n) => [n, n === a]), danach };
  return { frage: { d: "Wer bekommt gleich den Drachen?", n: "Wer bekommt gleich den Baron?", e: "Wer bekommt gleich den Herold?", h: "Welches Team macht gleich einen Hemmer kaputt?" }[art], wahl: [["Team Blau", a === "b"], ["Team Rot", a === "r"]], danach };
}
const uhr = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
let gesehen = [];
function ziehe(C, lieber) {
  const l = C.flatMap((v) => v.szenen.map((s) => ({ v, s, k: `${v.id}${s[0]}` }))), neu = l.filter((x) => !gesehen.includes(x.k)), eigen = neu.filter((x) => x.v.champion === lieber), kaempfe = (m) => { const k = m.filter((x) => "km".includes(x.s[1])); return k.length && Math.random() < 0.6 ? k : m; };
  const x = eins(kaempfe(eigen.length && Math.random() < 0.55 ? eigen : neu.length ? neu : l)); gesehen = [...gesehen, x.k].slice(-60); return x;
}
export function clipAufgabe(p) {
  const { v, s } = ziehe(p.C, p.setup.champion), f = clipFrage(v, s), t = s[0], blau = v.blau.includes(v.champion);
  let spieler = null, uhrwerk = null, phase = "vor", gewaehlt = null, fertig = null, stumm = true, bewegt = 0, zuletzt = -1, zu = false;
  const link = `https://www.youtube.com/watch?v=${v.id}&t=${Math.max(0, t - VOR)}s`;
  const zeige = (h) => { const o = suche("#c-unten"); if (o) o.innerHTML = h; };
  const frage = () => zeige(`<h3 class="q-frage links">${esc(f.frage)}</h3><div class="q-wahl ${f.gesicht ? "gesichter" : f.wahl.length === 2 ? "zwei" : ""}">${f.wahl.map(([w], i) => `<button type="button" data-c="${i}">${f.gesicht ? `${portraet(w)}<span class="${v.blau.includes(w) ? "tblau" : "trot"}">${esc(w)}</span>` : esc(w)}</button>`).join("")}</div>`);
  const aufloesen = () => { if (phase === "aus") return; phase = "aus"; clearInterval(uhrwerk); try { spieler?.pauseVideo(); } catch {} suche("#c-weiter")?.remove(); suche("#c-unten")?.querySelectorAll("[data-c]").forEach((x) => { const g = f.wahl[Number(x.dataset.c)][1]; x.className = g ? "ok" : Number(x.dataset.c) === gewaehlt ? "ne" : ""; }); fertig(f.wahl[gewaehlt][1], `${f.danach} ${v.champion === s[2] && s[1] === "k" ? "Schau dir gern nochmal an, wie sie sich herangetraut hat." : ""}`); };
  const kaputt = (text) => { clearInterval(uhrwerk); phase = "aus"; const o = suche("#c-bild"); if (!o) return; o.innerHTML = `<div class="c-fehlt"><p>${esc(text)}</p><a class="haupt" href="${link}" target="_blank" rel="noopener">Bei YouTube ansehen</a></div>`; zeige(""); fertig(true, "Der Punkt gehört trotzdem dir.", "Kein Bild."); };
  const schau = () => { // fünfmal je Sekunde: Wo ist der Clip gerade?
    let z = 0; try { z = spieler.getCurrentTime?.() || 0; } catch { return; }
    if (z !== zuletzt) { zuletzt = z; bewegt = Date.now(); suche("#c-hilf")?.remove(); } else if (phase === "vor" && Date.now() - bewegt > 6000 && !suche("#c-hilf")) zeige(`<p class="mitte" id="c-hilf">Es ruckelt? Tipp einmal auf das Video. Sonst <a href="${link}" target="_blank" rel="noopener">hier bei YouTube</a>.</p>`);
    if (phase === "vor" && z >= t + HALT && z < t + 60) { phase = "frage"; spieler.pauseVideo(); frage(); suche("#c-unten")?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    else if (phase === "frage" && spieler.getPlayerState?.() === 1) spieler.pauseVideo();
    else if (phase === "nach" && z >= t + NACH) aufloesen();
  };
  const los = async () => {
    suche("#c-bild").innerHTML = '<div id="c-spieler"></div><p class="c-laedt">Clip lädt …</p>'; zeige(`<p class="mitte">Schau auf ${esc(v.champion)} im ${blau ? "blauen" : "roten"} Team. Gleich hält der Clip an.</p>`);
    let YT; try { YT = await lade(); } catch { return kaputt("YouTube ist gerade nicht erreichbar."); }
    if (zu || !suche("#c-spieler")) return;
    bewegt = Date.now() + 4000;
    spieler = new YT.Player("c-spieler", { host: "https://www.youtube-nocookie.com", videoId: v.id, width: "100%", height: "100%", playerVars: { start: t - VOR, autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, fs: 0, disablekb: 1, iv_load_policy: 3, origin: location.origin },
      events: { onReady: (e) => { suche(".c-laedt")?.remove(); e.target.mute(); e.target.playVideo(); }, onError: (e) => kaputt(`Dieser Clip lässt sich hier nicht abspielen (${e.data}).`) } });
    uhrwerk = setInterval(schau, 200);
  };
  return { wer: "polina", html: () => `<div class="clip" id="c-bild"><button type="button" class="c-start" data-c="start"><img src="bilder/riot/gross-${v.champion.toLowerCase()}.webp" alt=""><b>Clip starten</b><span>${esc(v.titel)}, ab ${uhr(t - VOR)}</span></button></div><div class="c-leiste"><button type="button" data-c="ton">Ton an</button><button type="button" data-c="nochmal">Nochmal ansehen</button></div><div id="c-unten" class="s-aufgabe"><p class="mitte">Schau genau hin. Der Clip hält gleich an, und du sagst, was passiert.</p></div><p class="quelle">Clip von <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">${esc(v.kanal)}</a> auf YouTube</p>`,
    da: (_, f2) => { fertig = f2; }, zu: () => { zu = true; clearInterval(uhrwerk); try { spieler?.destroy(); } catch {} },
    auch: (b) => ["nochmal", "ton"].includes(b.dataset.c),
    klick: (b) => {
      const c = b.dataset.c;
      if (c === "start") los();
      else if (c === "ton" && spieler?.unMute) { stumm = !stumm; stumm ? spieler.mute() : spieler.unMute(); b.textContent = stumm ? "Ton an" : "Ton aus"; }
      else if (c === "nochmal" && spieler?.seekTo && (phase === "vor" || phase === "frage")) { phase = "vor"; zeige('<p class="mitte">Noch einmal von vorne.</p>'); spieler.seekTo(t - VOR, true); spieler.playVideo(); }
      else if (c === "nochmal" && spieler?.seekTo && phase === "aus") { clearInterval(uhrwerk); spieler.seekTo(t - VOR, true); spieler.playVideo(); suche("#c-bild").scrollIntoView({ block: "nearest", behavior: "smooth" }); uhrwerk = setInterval(() => { const z = spieler.getCurrentTime?.() || 0; if (z >= t + NACH) { spieler.pauseVideo(); clearInterval(uhrwerk); } }, 300); }
      else if (/^\d+$/.test(c || "") && phase === "frage") { gewaehlt = Number(c); phase = "nach"; suche("#c-unten").querySelectorAll("[data-c]").forEach((x) => { x.disabled = true; if (x === b) x.setAttribute("aria-pressed", "true"); }); suche("#c-unten").insertAdjacentHTML("beforeend", '<button type="button" class="leise" id="c-weiter" data-c="weiter">Auflösung zeigen</button>'); spieler.playVideo(); suche("#c-bild").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
      else if (c === "weiter") aufloesen();
    } };
}
export function clipReihe(p, zurueck) {
  return serie({ id: "clips", titel: "Clips", farbe: "beere", wer: "polina", start: ["Was passiert gleich?", "Echte Runden von richtig guten Spielern, mit deinen Champions. Der Clip hält im spannendsten Moment an."], vorab: '<p class="quelle mitte">Die Clips laufen über YouTube. Erst wenn du einen startest, lädt die App den Player von dort.</p>', N: 5, marken: [4, 3, 2], lob: ["Du siehst alles kommen!", "Ein richtig gutes Auge.", "Gut geschaut! Achte darauf, wer allein steht.", "Das ging schnell, oder? Schau zuerst, wer wenig Leben hat."], zieh: () => clipAufgabe(p), zurueck, zu: () => p.fertig?.() });
}

// Ein Ausschnitt zum Anschauen, mit Zeitlupe. v: { id, von, bis, titel }
export function clipFenster(feld, v) {
  let sp = null, uhrwerk = null, lahm = false, stumm = true, weg = false;
  feld.innerHTML = `<div class="clip"><button type="button" class="c-start" data-v="start">${zeichen("abspielen")}<b>Clip starten</b><span>${v.bis - v.von} Sekunden</span></button></div><div class="c-leiste"><button type="button" data-v="nochmal">Von vorne</button><button type="button" data-v="lupe" aria-pressed="false">Zeitlupe</button><button type="button" data-v="ton">Ton an</button></div>`;
  const kasten = feld.querySelector(".clip"), kaputt = () => { clearInterval(uhrwerk); kasten.innerHTML = `<div class="c-fehlt"><p>Dieser Clip lässt sich hier gerade nicht abspielen.</p><a class="haupt" href="https://www.youtube.com/watch?v=${v.id}&t=${v.von}s" target="_blank" rel="noopener">Bei YouTube ansehen</a></div>`; };
  const los = async () => {
    kasten.innerHTML = '<div id="c-spieler"></div><p class="c-laedt">Clip lädt …</p>';
    let YT; try { YT = await lade(); } catch { return kaputt(); }
    if (weg) return;
    sp = new YT.Player("c-spieler", { host: "https://www.youtube-nocookie.com", videoId: v.id, width: "100%", height: "100%", playerVars: { start: v.von, autoplay: 1, mute: 1, playsinline: 1, controls: 0, rel: 0, fs: 0, disablekb: 1, iv_load_policy: 3, origin: location.origin }, events: { onReady: (e) => { kasten.querySelector(".c-laedt")?.remove(); e.target.mute(); e.target.playVideo(); }, onError: kaputt } });
    uhrwerk = setInterval(() => { let z = 0; try { z = sp.getCurrentTime?.() || 0; } catch {} if (z >= v.bis && sp.getPlayerState?.() === 1) sp.pauseVideo(); }, 200);
  };
  return { zu: () => { weg = true; clearInterval(uhrwerk); try { sp?.destroy(); } catch {} },
    klick: (b) => {
      const c = b?.dataset.v; if (!c) return;
      if (c === "start" || !sp?.seekTo) return los();
      if (c === "nochmal") { sp.seekTo(v.von, true); sp.playVideo(); } else if (c === "lupe") { lahm = !lahm; sp.setPlaybackRate?.(lahm ? 0.5 : 1); b.setAttribute("aria-pressed", lahm); } else if (c === "ton") { stumm = !stumm; stumm ? sp.mute() : sp.unMute(); b.textContent = stumm ? "Ton an" : "Ton aus"; }
    } };
}
