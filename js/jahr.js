// „Dein Jahr 2026“: zehn Seiten zum Durchtippen, ausgerechnet aus runden.json. Gezeigt wird nur, was schön ist.
import { esc } from "./ansicht.js";
import { tonZu } from "./buehne.js";
import { portraet } from "./bilder.js";
import { EIGENE } from "./champions.js";
import { gemalt, HERZ } from "./zeichen.js";
import { echte, tag } from "./ziele.js";
import { titel, starteSeiten } from "./woche.js";

const summe = (l, f) => l.reduce((n, r) => n + (Number(f(r)) || 0), 0);
const amTag = (ms) => new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "numeric", month: "long" }).format(ms);
const zahl = (n) => n.toLocaleString("de-DE");
const komma = (n) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// Dieselbe Rechnung wie in wochenzahlen.js
const wert = (r) => (r.sieg ? 3 : 0) + (r.k + r.a) / Math.max(1, r.d);
const hoechste = (l, f) => l.reduce((b, r) => (!b || f(r) > f(b) ? r : b), null);

export function rueckblick(runden, jahr = 2026) {
  const l = echte(runden).filter((r) => tag(r.zeit).startsWith(`${jahr}-`)).sort((a, b) => a.zeit - b.zeit);
  if (l.length < 20) return null;
  const jeChampion = {};
  for (const r of l) (jeChampion[r.champion] ||= []).push(r);
  let lauf = [], serie = [];
  for (const r of l) { lauf = r.sieg ? [...lauf, r] : []; if (lauf.length > serie.length) serie = lauf; }
  // Support mit Support verglichen, sonst sähe der Unterschied größer aus, als er ist
  const sup = l.filter((r) => r.rolle === "support"), monat = (r) => Number(tag(r.zeit).slice(5, 7)), frueh = sup.filter((r) => monat(r) <= 3), spaet = sup.filter((r) => monat(r) === 12);
  const mittel = (x, f) => summe(x, f) / x.length, wachsen = frueh.length >= 10 && spaet.length >= 10 ? [["Assists pro Runde", "a"], ["Augen pro Runde", "wards"], ["Drachen pro Runde", "drachen"]].map(([name, f]) => [name, mittel(frueh, (r) => r[f]), mittel(spaet, (r) => r[f])]).filter(([, a, b]) => b > a * 1.1) : [];
  const rueck = hoechste(l.filter((r) => r.sieg && r.stand?.length === 2), (r) => r.stand[1] - r.stand[0]);
  const duo = l.filter((r) => r.duo);
  return {
    duo: duo.length >= 10 ? { spiele: duo.length, tage: new Set(duo.map((r) => tag(r.zeit))).size, beste: hoechste(duo.filter((r) => r.sieg), (r) => r.duo.k + r.a) } : null,
    jahr, spiele: l.length, siege: l.filter((r) => r.sieg).length, tage: new Set(l.map((r) => tag(r.zeit))).size,
    a: summe(l, (r) => r.a), k: summe(l, (r) => r.k), wards: summe(l, (r) => r.wards), gerettet: summe(l, (r) => r.gerettet), ausgewichen: summe(l, (r) => r.ausgewichen),
    champions: Object.entries(jeChampion).map(([name, r]) => ({ name, spiele: r.length, siege: r.filter((x) => x.sieg).length })).sort((a, b) => b.spiele - a.spiele),
    serie, beste: hoechste(l, wert), rueck: rueck && rueck.stand[1] - rueck.stand[0] >= 5 ? rueck : null, wachsen
  };
}

// ---------- Bilder zu den Seiten ----------
const kopf = (name) => `<span class="rundbild">${portraet(name)}</span>`;
// Ein Herz für jeden Assist. Bei fast 3000 Stück malt das eine Leinwand, kein SVG.
function herzregen(el, n, ruhig) {
  const c = document.createElement("canvas"), b = el.clientWidth, h = el.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
  if (!b || !h) return;
  let spalten = Math.max(1, Math.floor(Math.sqrt((n * b) / h)));
  while (Math.ceil(n / spalten) * (b / spalten) > h) spalten++;
  const s = b / spalten;
  c.width = b * dpr; c.height = h * dpr; c.className = "herzregen"; c.setAttribute("aria-hidden", "true");
  el.replaceChildren(c);
  const eins = document.createElement("canvas"), g = Math.max(2, Math.ceil(s * dpr));
  eins.width = eins.height = g;
  const m = eins.getContext("2d"), farbe = getComputedStyle(c).getPropertyValue("--z").trim() || "#ea3f7c";
  m.scale((g * 0.86) / 24, (g * 0.86) / 24); m.translate(1.7, 1.7); m.fillStyle = farbe; m.fill(new Path2D(HERZ));
  const x = c.getContext("2d"), los = performance.now();
  let da = 0;
  const schritt = (t) => {
    if (!c.isConnected) return;
    const bis = ruhig.matches ? n : Math.min(n, Math.ceil(n * Math.min(1, Math.max(0, t - los) / 2400) ** 1.6));
    for (; da < bis; da++) x.drawImage(eins, (da % spalten) * s * dpr, Math.floor(da / spalten) * s * dpr);
    if (da < n) requestAnimationFrame(schritt);
  };
  requestAnimationFrame(schritt);
}
const kette = (serie) => `<ol class="kette">${serie.map((r, i) => `<li style="--v:${i * 130}ms">${kopf(r.champion)}</li>`).join("")}</ol>`;
const teams = (r) => `<div class="jahr-runde"><div class="jahr-items">${(r.items || []).map((i) => `<img data-klein src="bilder/items/${i}.png" alt="">`).join("")}</div>${r.team?.length === 5 && r.gegner?.length === 5 ? `<div class="jahr-team"><span>Ihr</span>${r.team.map(kopf).join("")}</div><div class="jahr-team"><span>Gegner</span>${r.gegner.map(kopf).join("")}</div>` : ""}</div>`;
const paar = (r) => `<div class="paar"><div>${kopf(r.champion)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HERZ}"/></svg>${kopf(r.duo.champion)}</div><p><b>Eure wildeste Runde</b>${amTag(r.zeit)}, ${Math.round(r.dauer / 60)} Minuten: Du hast ${r.a}-mal geholfen, Dario hat ${r.duo.k} Kills geholt. Gewonnen!</p></div>`;
const waage = ([wir, die]) => { const m = Math.max(wir, die); return `<div class="waage"><h3>Kills</h3><div style="--p:${wir / m}"><span>Ihr</span><b>${wir}</b></div><div class="die" style="--p:${die / m}"><span>Gegner</span><b>${die}</b></div></div>`; };
const flug = () => `<svg class="flug" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${[[18, 0], [52, 0.5], [88, 0.15], [124, 0.75], [158, 0.35], [186, 0.6]].map(([y, v]) => `<g style="--v:${v}s"><path d="M120 ${y}H34"/><circle cx="128" cy="${y}" r="9"/></g>`).join("")}</svg>`;
const wuchs = (l) => `<div class="wuchs">${l.slice(0, 2).map(([name, a, b]) => `<div><h3>${name}</h3>${[["Januar bis März", a], ["Dezember", b]].map(([t, w], i) => `<p${i ? ' class="neu"' : ""} style="--p:${(w / b).toFixed(3)}"><span>${t}</span><i></i><b>${komma(w)}</b></p>`).join("")}</div>`).join("")}</div>`;
export const berg = (rang) => `<svg class="gipfel" viewBox="0 0 390 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="#c5b9fb" d="M-40 300L62 150L128 214L250 60L330 176L372 140L450 300Z"/><path fill="#8d7bea" d="M-60 300L92 176L196 34L300 170L460 300Z"/><path fill="#fff" d="M196 34L152 94L174 86L192 108L212 84L242 94Z"/><path fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 12" stroke-linecap="round" d="M60 290C150 270 236 258 226 222S150 196 168 158"/><g transform="translate(168 152)" stroke="#2a1712" stroke-width="3.600" stroke-linejoin="round" stroke-linecap="round"><path fill="none" d="M0 4V-62"/><g class="fahne"><path fill="#ff79a5" d="M2 -62H${16 + rang.length * 11.5}L${6 + rang.length * 11.5} -45L${16 + rang.length * 11.5} -28H2Z"/><text x="12" y="-38.500" font-size="20" font-weight="800" fill="#2a1712" stroke="none">${esc(rang)}</text></g></g></svg>`;

const erster = (l) => l[0], endeSerie = (s) => amTag(s.at(-1).zeit);
export function jahresseiten(j, { fahne = "" } = {}) {
  const l = [], fav = erster(j.champions), zweite = j.champions[1], b = j.beste, r = j.rueck, eigen = (c, sonst) => (EIGENE.includes(c) ? c : sonst);
  l.push({ farbe: "gelb", art: "start", gross: `Dein Jahr ${j.jahr}`, text: `${zahl(j.spiele)} Runden an ${j.tage} Tagen`, klein: "Schau mal, was du alles geschafft hast!", figuren: ["twi", "berni", "polina"] });
  l.push({ farbe: "rosa", zahl: j.a, text: "Mal hast du deinem Team geholfen.", klein: "Zähl ruhig nach: Jeder Assist ist ein Herz.", male: (el, ruhig) => herzregen(el, j.a, ruhig), figuren: [] });
  l.push({ farbe: eigen(fav.name, "minze"), art: "beste", champion: fav.name, text: "Dein Lieblingschampion", gross: fav.name, klein: `${fav.spiele} Runden, ${fav.siege} davon gewonnen.${zweite ? ` Gleich dahinter: ${zweite.name} mit ${zweite.spiele}.` : ""}`, wort: true, figuren: ["berni"] });
  if (j.serie.length >= 3) l.push({ farbe: "minze", zahl: j.serie.length, text: "Siege am Stück!", klein: `Am ${endeSerie(j.serie)} konnte dich niemand aufhalten.`, bild: kette(j.serie), figuren: ["twi"] });
  l.push({ farbe: eigen(b.champion, "violett"), art: "beste", champion: b.champion, text: "Deine Runde des Jahres", gross: `${b.k}/${b.d}/${b.a}`, klein: `${b.champion}, ${amTag(b.zeit)}. ${b.k + b.a} Kills und Assists, ${b.d ? `nur ${b.d === 1 ? "einmal" : `${b.d}-mal`} gestorben.` : "kein einziges Mal gestorben."}`, bild: teams(b), figuren: ["polina"] });
  if (j.duo) {
    const { spiele, tage, beste: z } = j.duo, anteil = spiele / j.spiele;
    l.push({ farbe: "rosa", zahl: spiele, text: "Runden mit Dario an deiner Seite.", klein: `${anteil > 0.42 && anteil < 0.5 ? "Das ist fast jede zweite" : anteil >= 0.5 ? "Das ist mehr als jede zweite" : `Das ist jede ${Math.round(1 / anteil)}.`}${anteil > 0.42 ? "." : ""} An ${tage} Tagen wart ihr zusammen in der Kluft.`, bild: z ? paar(z) : "", figuren: ["berni"] });
  }
  if (r) l.push({ farbe: "gelb", art: "wort", text: "Weit hinten und trotzdem", gross: "gewonnen!", klein: `Am ${amTag(r.zeit)} mit ${r.champion}: ${Math.round(r.dauer / 60)} Minuten gekämpft und nie aufgegeben.${r.wards >= 20 ? ` Du hast ${r.wards} Augen aufgestellt.` : ""}`, bild: waage(r.stand), figuren: ["polina"] });
  if (j.ausgewichen) l.push({ farbe: "eis", zahl: j.ausgewichen, text: "Fähigkeiten bist du ausgewichen.", klein: "Zack, zack, daneben!", bild: flug(), figuren: ["twi"] });
  if (j.wachsen.length) l.push({ farbe: "Amumu", art: "wort", text: "Schau, wie du", gross: "gewachsen", klein: "Deine Runden als Support, Anfang des Jahres und jetzt.", nach: "bist!", bild: wuchs(j.wachsen), figuren: ["berni"] });
  if (fahne) l.push({ farbe: "violett", art: "wort", text: "Deine Fahne steckt bei", gross: fahne, klein: "Die bleibt da stehen, egal was im neuen Jahr passiert.", bild: berg(fahne), voll: true, figuren: ["twi", "berni", "polina"] });
  const [name] = titel(j);
  l.push({ farbe: "rosa", art: "ende", text: `Das bist du ${j.jahr}`, gross: name, klein: "Und unser Lieblingsmensch sowieso.", knopf: "Als Bild verschicken", figuren: ["twi", "berni", "polina"] });
  return l;
}

// ---------- Bild zum Verschicken ----------
const laden = (src) => new Promise((ok, nein) => { const b = new Image(); b.onload = () => ok(b); b.onerror = nein; b.src = src; });
export async function jahresbild(j, name) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), B = 1080, H = 1440, tinte = "#4a0a26";
  c.width = B; c.height = H;
  const [bilder] = await Promise.all([Promise.all(["twi", "polina", "berni"].map((f) => laden(`bilder/${f}.webp`))), ...["900 100px", "800 50px", "600 40px"].map((s) => document.fonts.load(`${s} Gabarito`))]);
  x.fillStyle = "#ffb3cb"; x.fillRect(0, 0, B, H);
  x.fillStyle = "#ffc6d8";
  const herz = new Path2D(HERZ);
  for (let i = 0; i < 40; i++) { x.save(); x.translate((i % 5) * 230 + (Math.floor(i / 5) % 2 ? 115 : 0) - 20, Math.floor(i / 5) * 190 + 20); x.scale(2.6, 2.6); x.fill(herz); x.restore(); }
  x.fillStyle = tinte; x.textBaseline = "alphabetic";
  const schrift = (g, px) => { x.font = `${g} ${px}px Gabarito, sans-serif`; };
  schrift(800, 54); x.fillText(`Sharon ${j.jahr}`, 80, 140);
  // Der Titel darf umbrechen und wird so groß, wie er passt
  const worte = name.split(" "), zeilen = worte.length > 2 ? [worte.slice(0, -1).join(" "), worte.at(-1)] : worte;
  let px = 190; do { px -= 4; schrift(900, px); } while (Math.max(...zeilen.map((z) => x.measureText(z).width)) > B - 160);
  zeilen.forEach((z, i) => x.fillText(z, 76, 150 + px * 0.92 * (i + 1)));
  const y = 150 + px * 0.92 * zeilen.length + 60;
  [[j.a, "Assists"], [j.siege, "Siege"], [j.spiele, "Runden"]].forEach(([n, t], i) => {
    const l = 80 + i * 314;
    x.fillStyle = "#fff5f8"; x.beginPath(); x.roundRect(l, y, 292, 200, 44); x.fill();
    x.fillStyle = tinte; schrift(900, 92); x.textAlign = "center"; x.fillText(zahl(n), l + 146, y + 108); schrift(700, 40); x.fillText(t, l + 146, y + 160); x.textAlign = "left";
  });
  const [twi, polina, berni] = bilder, stelle = (b, hoehe, links, unten) => x.drawImage(b, links, H - unten - hoehe, (hoehe * b.naturalWidth) / b.naturalHeight, hoehe);
  stelle(twi, 380, 30, 40); stelle(polina, 380, 720, 40); stelle(berni, 540, 262, -10);
  return new Promise((ok, nein) => c.toBlob((b) => (b ? ok(b) : nein(new Error("Bild"))), "image/png"));
}
async function verschicke(j, knopf) {
  const vorher = knopf.textContent;
  try {
    knopf.disabled = true;
    const datei = new File([await jahresbild(j, titel(j)[0])], `Sharon ${j.jahr}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [datei] })) await navigator.share({ files: [datei] });
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(datei); a.download = datei.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
  } catch (f) { if (f?.name !== "AbortError") { knopf.textContent = "Hat nicht geklappt, nochmal?"; setTimeout(() => { knopf.textContent = vorher; }, 2500); } } finally { knopf.disabled = false; }
}

// Zu jeder Seite ein kleines Geräusch: erst wird umgeblättert, dann kommt, was auf ihr passiert
function klingt(el, s, i) {
  const hat = (x) => s.bild?.includes(`class="${x}"`), hoer = tonZu(el), l = s.art === "start" ? [[150, "jingle_froh", 0.5]] : s.art === "ende" ? [[250, "jingle_sieg", 0.5], [1000, "konfetti", 0.45]]
    : s.male ? [[250, "hochzaehlen", 0.45], [700, "rieseln", 0.35], [2350, "herz", 0.75]] : hat("kette") ? [[300, "stufe", 0.4], [650, "stufe", 0.45, 1.1], [1000, "stufe", 0.5, 1.2]] : hat("paar") ? [[250, "hochzaehlen", 0.35, 1.3], [1050, "herz", 0.75]]
    : hat("waage") ? [[300, "pfeife_runter", 0.35], [1300, "pfeife_hoch", 0.45]] : hat("flug") ? [[250, "schwupp", 0.45], [650, "schwupp", 0.45, 1.1], [1050, "zack", 0.4]] : hat("wuchs") ? [[250, "waechst", 0.4], [850, "waechst", 0.5, 1.15]]
    : hat("gipfel") ? [[300, "flattern", 0.45], [1000, "tusch", 0.45]] : s.wort ? [[300, "tada", 0.5]] : [[300, "glitzer2", 0.5]];
  hoer.folge([...(i ? [[0, "blatt", 0.4]] : []), ...l]); if (s.art === "ende") hoer.schleife("applaus", 2.8, 0.25);
}
export function starteJahr({ runden, fahne, ruhig, fertig }) {
  const j = rueckblick(runden || []);
  if (!j) return false;
  starteSeiten(jahresseiten(j, { fahne }).map((s, i) => ({ ...s, male: (el, r) => { s.male?.(el, r); klingt(el, s, i); } })), ruhig, { name: `Dein Jahr ${j.jahr}`, knopf: (b) => verschicke(j, b), zu: fertig });
  return true;
}
export const paketJahr = () => gemalt("-6 -8 92 84", `<rect x="4" y="6" width="72" height="66" rx="14" fill="#ffd25e"/><text x="40" y="48" text-anchor="middle" font-size="27" font-weight="900" stroke="none" fill="#3d2600">2026</text>`);
