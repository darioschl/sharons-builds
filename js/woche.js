// „Deine Woche“: ein Rückblick zum Durchtippen. Gezeigt wird nur, was gut gelaufen ist.
import { esc } from "./ansicht.js";
import { portraet } from "./bilder.js";
import { EIGENE } from "./champions.js";

const HERZ = "M12 20.500C5 15.500 2 11.800 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 3.800-3 7.500-10 12.500z";
const STERN = "M12 1.500l3.200 6.800 7.300.9-5.400 5.100 1.400 7.400L12 18.100l-6.500 3.600 1.400-7.400L1.500 9.200l7.300-.9z";
const AUGE = "M12 4.500C6 4.500 2.500 9 1 12c1.500 3 5 7.500 11 7.500S21.500 15 23 12c-1.500-3-5-7.500-11-7.500zm0 3.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8z";
const SCHILD = "M12 1.500l9 3c0 9-3.500 14.500-9 18-5.500-3.500-9-9-9-18z";
const mal = (n) => (n === 1 ? "einmal" : `${n}-mal`);
const runden = (n) => (n === 1 ? "Runde" : "Runden");

// Welcher Titel passt am besten? Der Wert, der am weitesten über seiner Marke liegt, gewinnt.
export function titel(w) {
  const proRunde = (x) => (x || 0) / w.spiele, a = Math.round(proRunde(w.a)), k = Math.round(proRunde(w.k));
  return [
    ["Herz des Teams", `Im Schnitt hilfst du ${mal(a)} pro Runde.`, proRunde(w.a) / 8],
    ["Auge des Teams", `Im Schnitt stellst du ${Math.round(proRunde(w.wards))} Augen pro Runde auf.`, proRunde(w.wards) / 24],
    ["Schutzengel", `Du hast ${mal(w.gerettet)} jemandem das Leben gerettet.`, proRunde(w.gerettet) / 1],
    ["Monsterjägerin", `Im Schnitt holst du ${k} Kills pro Runde.`, proRunde(w.k) / 7],
    ["Glücksbringerin", `Du hast ${w.siege} von ${w.spiele} Runden gewonnen.`, w.siege / w.spiele / 0.7]
  ].sort((x, y) => y[2] - x[2])[0];
}

export function seiten(w) {
  const proRunde = Math.round(w.a / w.spiele), b = w.beste, l = [];
  l.push({ farbe: "minze", art: "start", gross: "Deine Woche", text: w.siege ? `${w.siege} ${w.siege === 1 ? "Sieg" : "Siege"} in ${w.spiele} ${runden(w.spiele)}` : `${w.spiele} ${runden(w.spiele)} gespielt`, klein: `${w.von} bis ${w.bis}`, figuren: ["twi", "berni", "polina"] });
  if (w.a) l.push({ farbe: "rosa", zahl: w.a, text: w.a === 1 ? "Mal hast du jemandem geholfen." : "Mal hast du deinem Team geholfen.", klein: `Ein Herz für jeden Assist. In deiner stärksten Runde waren es ${w.meisteAssists}.`, form: HERZ, figuren: ["twi"] });
  if (w.k) l.push({ farbe: "violett", zahl: w.k, text: w.k === 1 ? "Kill geht auf dein Konto." : "Kills gehen auf dein Konto.", klein: w.mehrfach ? `${mal(w.mehrfach)[0].toUpperCase()}${mal(w.mehrfach).slice(1)} hast du gleich mehrere auf einmal erwischt.` : w.meisteKills > 1 ? `In einer Runde waren es sogar ${w.meisteKills}.` : "", form: STERN, figuren: ["berni"] });
  // Höchstens zwei Extras, damit es kurz bleibt. Diese Werte liefert nur Riot selbst.
  const extras = [];
  if (w.gerettet) extras.push({ farbe: "eis", zahl: w.gerettet, text: w.gerettet === 1 ? "Mal hast du ein Leben gerettet." : "Mal hast du jemanden gerettet.", klein: "Ohne dich wären sie nicht mehr aufgestanden.", form: SCHILD, figuren: ["polina"] });
  if (w.cc >= 60) extras.push({ farbe: "minze", zahl: Math.round(w.cc / 60), text: `${Math.round(w.cc / 60) === 1 ? "Minute" : "Minuten"} hast du Gegner festgehalten.`, klein: "Weglaufen konnten die vergessen.", form: "", figuren: ["berni"] });
  if (w.wards) extras.push({ farbe: "eis", zahl: w.wards, text: "Augen hast du aufgestellt.", klein: "Dein Team hat gesehen, was kommt.", form: AUGE, figuren: ["twi"] });
  l.push(...extras.slice(0, 2));
  if (b) l.push({ farbe: EIGENE.includes(b.champion) ? b.champion : "gelb", art: "beste", champion: b.champion, text: "Deine beste Runde", gross: `${b.k}/${b.d}/${b.a}`, klein: b.sieg ? (b.d ? "Gewonnen, und du warst mittendrin." : "Gewonnen, ohne ein einziges Mal zu sterben!") : "Verloren, aber nicht wegen dir.", figuren: ["polina"] });
  const [name, grund] = titel(w);
  l.push({ farbe: "minze", art: "ende", text: "Du bist das", gross: name, klein: grund, figuren: ["twi", "berni", "polina"] });
  return l;
}

// Ein Zeichen pro Assist oder Kill, so groß, wie es ins Feld passt
function feld(form, n, breite, hoehe) {
  if (!form || !n) return "";
  const menge = Math.min(n, 500);
  let spalten = 1;
  while (Math.ceil(menge / spalten) * Math.min(breite / spalten, 46) > hoehe) spalten++;
  const s = Math.min(breite / spalten, 46), zeilen = Math.ceil(menge / spalten);
  const zeichen = Array.from({ length: menge }, (_, i) => `<path d="${form}" style="--x:${((i % spalten) * s).toFixed(1)}px;--y:${(Math.floor(i / spalten) * s).toFixed(1)}px;--g:${((s * 0.78) / 24).toFixed(3)};--v:${Math.round((i / menge) * 900)}ms"/>`).join("");
  return `<svg class="feld" width="${(Math.min(menge, spalten) * s).toFixed(1)}" height="${(zeilen * s).toFixed(1)}" aria-hidden="true">${zeichen}</svg>`;
}

export const starteWoche = (w, ruhig) => starteSeiten(seiten(w), ruhig, { name: "Deine Woche" });

// Seiten zum Durchtippen, auch für „Dein Jahr“. Eine Seite kann statt der Zeichen ein eigenes Bild haben
// (bild: HTML, male: Funktion) und einen Knopf.
export function starteSeiten(l, ruhig, { name, knopf, zu } = {}) {
  const d = document.getElementById("woche"), blatt = d.querySelector(".blattinhalt"), balken = d.querySelector(".balken");
  let i = 0, lauf = 0;
  d.setAttribute("aria-label", name);
  const zahl = (n) => n.toLocaleString("de-DE");
  function zaehle(el, ziel) {
    const mein = ++lauf, los = performance.now(), dauer = ziel > 999 ? 2200 : 900;
    if (ruhig.matches) return;
    const schritt = (t) => {
      if (mein !== lauf || !el.isConnected) return;
      const p = Math.min(1, (t - los) / dauer);
      el.textContent = zahl(Math.round(ziel * (1 - (1 - p) ** 3)));
      if (p < 1) requestAnimationFrame(schritt);
    };
    requestAnimationFrame(schritt);
  }
  function zeige(n) {
    if (n < 0) return;
    if (n >= l.length) return d.close();
    i = n;
    const s = l[i], gross = EIGENE.includes(s.champion);
    d.dataset.farbe = s.farbe;
    balken.innerHTML = l.map((_, k) => `<i${k <= i ? ' class="voll"' : ""}></i>`).join("");
    balken.setAttribute("aria-label", `Seite ${i + 1} von ${l.length}`);
    const bild = s.champion ? (gross ? `<img class="held-bild" src="bilder/riot/gross-${s.champion.toLowerCase()}.webp" alt="${esc(s.champion)}">` : `<span class="held-bild">${portraet(s.champion)}</span>`) : "";
    const kopf = s.zahl ? `<b class="riesig" style="--n:${zahl(s.zahl).length}" aria-label="${s.zahl}">${zahl(s.zahl)}</b><strong>${esc(s.text)}</strong>`
      : s.art === "start" ? `<b class="wort">${esc(s.gross)}</b><strong>${esc(s.text)}</strong>`
      : `${bild}<strong class="vor">${esc(s.text)}</strong><b class="${s.art === "beste" && !s.wort ? "kda" : "wort"}">${esc(s.gross)}</b>${s.nach ? `<strong>${esc(s.nach)}</strong>` : ""}`;
    const eigen = s.bild || s.male;
    blatt.className = `blattinhalt${s.art === "wort" || s.bild ? " mitbild" : ""}${s.voll ? " voll" : ""}`;
    blatt.innerHTML = `<div class="kopf">${kopf}${s.klein ? `<p>${esc(s.klein)}</p>` : ""}${s.knopf ? `<button type="button" class="teilen">${esc(s.knopf)}</button>` : ""}</div><div class="unten"><div class="platzhalter">${s.bild || ""}</div>${s.figuren.length ? `<div class="figuren">${s.figuren.map((f) => `<img class="${f}" src="bilder/${f}.webp" alt="">`).join("")}</div>` : ""}</div>`;
    const p = blatt.querySelector(".platzhalter");
    if (s.form && !eigen) p.innerHTML = feld(s.form, s.zahl, p.clientWidth, p.clientHeight);
    s.male?.(p, ruhig);
    if (s.zahl) zaehle(blatt.querySelector(".riesig"), s.zahl);
    if (s.knopf) blatt.querySelector(".teilen").onclick = (e) => knopf(e.currentTarget);
    d.querySelector(".weiter").setAttribute("aria-label", i === l.length - 1 ? "Fertig" : "Weiter");
  }
  let start = null;
  d.querySelector(".zurueck").onclick = () => zeige(i - 1);
  d.querySelector(".weiter").onclick = () => zeige(i + 1);
  d.querySelector(".zu").onclick = () => d.close();
  d.onclose = () => { d.onclose = null; blatt.innerHTML = ""; zu?.(); };
  d.onkeydown = (e) => { if (e.key === "ArrowRight") zeige(i + 1); if (e.key === "ArrowLeft") zeige(i - 1); };
  d.ontouchstart = (e) => { start = e.touches[0].clientX; };
  d.ontouchend = (e) => { const dx = e.changedTouches[0].clientX - (start ?? e.changedTouches[0].clientX); start = null; if (Math.abs(dx) > 60) { e.preventDefault(); zeige(i + (dx < 0 ? 1 : -1)); } };
  d.showModal();
  zeige(0);
  d.querySelector(".weiter").focus({ preventScroll: true });
}
