// Graphen in den Stats. Alles wird aus runden.json ausgerechnet. Welcher Vergleich gerade offen ist, steht in WAHL.
import { portraet } from "./bilder.js";
import { EIGENE } from "./champions.js";
import { esc } from "./ansicht.js";
import { zeichen } from "./zeichen.js";
import { echte, stunde, tag } from "./ziele.js";

export const REITER = { ueberblick: "Überblick", vergleich: "Vergleich", runden: "Runden" };
const WAHL = { champ: "assists", duell: 0, weg: "assists" };
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
// Was sich vergleichen lässt. weniger: Der kleinere Wert ist der bessere.
const WERTE = {
  siege: { name: "Siege", f: (r) => (r.sieg ? 100 : 0), pro: true },
  assists: { name: "Assists", f: (r) => r.a },
  kills: { name: "Kills", f: (r) => r.k },
  tode: { name: "Tode", f: (r) => r.d, weniger: true },
  dabei: { name: "Bei Kills dabei", f: (r) => (typeof r.beteiligung === "number" ? r.beteiligung * 100 : undefined), pro: true },
  augen: { name: "Augen", f: (r) => r.wards }
};
const schnitt = (l, f) => { const w = l.map(f).filter((x) => typeof x === "number"); return w.length ? w.reduce((s, x) => s + x, 0) / w.length : undefined; };
const quote = (l) => schnitt(l, WERTE.siege.f);
const zeige = (x, pro) => (x === undefined ? "–" : pro ? `${Math.round(x)} %` : x.toFixed(1).replace(".", ",").replace(",0", ""));
const chips = (art, liste, an) => `<div class="g-chips" role="group">${liste.map(([id, n]) => `<button type="button" data-g="${art}" data-w="${id}" aria-pressed="${String(id) === String(an)}">${esc(n)}</button>`).join("")}</div>`;
const farbe = (c) => `var(--g-${c.toLowerCase()})`;
// Nach Mitternacht zählt noch der Abend davor
const wochentag = (r) => (new Date(`${tag(r.zeit - 5 * 36e5)}T12:00Z`).getUTCDay() + 6) % 7;
const monat = (r) => tag(r.zeit).slice(0, 7);
const monatsname = (m) => MONATE[Number(m.slice(5, 7)) - 1];
const bestes = (l, f) => l.reduce((b, x) => (b === undefined || f(x) > f(b) ? x : b), undefined);
const karte = (id, titel, innen) => (innen ? `<section class="g-karte" id="g-${id}"><h3>${titel}</h3>${innen}</section>` : "");

// ---------- Champion gegen Champion ----------
function champs(l) {
  const w = WERTE[WAHL.champ], reihen = EIGENE.map((c) => ({ c, l: l.filter((r) => r.champion === c) })).filter((x) => x.l.length >= 5).map((x) => ({ ...x, w: schnitt(x.l, w.f) })).sort((x, y) => (w.weniger ? x.w - y.w : y.w - x.w));
  if (reihen.length < 2) return "";
  const hoch = w.pro ? 100 : Math.max(...reihen.map((x) => x.w)) * 1.08, b = reihen[0].c;
  const satz = { siege: `Mit ${b} gewinnst du am öftesten.`, assists: `Mit ${b} hilfst du deinem Team am meisten.`, kills: `Mit ${b} holst du die meisten Kills.`, tode: `Mit ${b} überlebst du am besten.`, dabei: `Mit ${b} bist du am häufigsten dabei, wenn es knallt.`, augen: `Mit ${b} stellst du die meisten Augen auf.` }[WAHL.champ];
  return `<p class="g-satz">${satz}</p>${chips("champ", Object.entries(WERTE).map(([id, x]) => [id, x.name]), WAHL.champ)}
    <ul class="g-balken">${reihen.map((x) => `<li>${portraet(x.c)}<span><b>${x.c}</b><small>${x.l.length} Runden</small></span><strong>${zeige(x.w, w.pro)}</strong><i class="g-bahn"><i style="width:${((x.w / hoch) * 100).toFixed(1)}%;--f:${farbe(x.c)}"></i></i></li>`).join("")}</ul>${w.weniger ? '<p class="g-klein">Je kürzer der Balken, desto besser.</p>' : ""}`;
}

// ---------- Duell: zwei Seiten, gleiche Zeilen ----------
function duelle(l) {
  const monate = [...new Set(l.map(monat))].sort().filter((m) => l.filter((r) => monat(r) === m).length >= 5).slice(-2), alle = Object.keys(WERTE);
  const ihr = l.filter((r) => r.duo), nach = (c) => l.filter((r) => r.champion === c), meist = EIGENE.map((c) => [c, nach(c).length]).filter(([, n]) => n >= 5).sort((x, y) => y[1] - x[1]).slice(0, 2).map(([c]) => c).sort((x, y) => EIGENE.indexOf(x) - EIGENE.indexOf(y));
  return [
    meist.length === 2 && { chip: meist.join(" und "), a: [meist[0], nach(meist[0]), farbe(meist[0]), meist[0]], b: [meist[1], nach(meist[1]), farbe(meist[1]), meist[1]], zeilen: alle },
    { chip: "Support und Mitte", a: ["Support", l.filter((r) => r.rolle === "support")], b: ["Mitte", l.filter((r) => r.rolle === "mid")], zeilen: alle },
    monate.length === 2 && { chip: `${monatsname(monate[1])} und ${monatsname(monate[0])}`, a: [monatsname(monate[1]), l.filter((r) => monat(r) === monate[1])], b: [monatsname(monate[0]), l.filter((r) => monat(r) === monate[0])], zeilen: alle, frueher: true },
    { chip: "Mit und ohne Dario", a: ["Mit Dario", ihr], b: ["Ohne Dario", l.filter((r) => !r.duo)], zeilen: alle, paar: true },
    { chip: "Du und Dario", a: ["Du", ihr], b: ["Dario", ihr.map((r) => r.duo)], zeilen: ["assists", "kills", "tode"], gemeinsam: true }
  ].filter((d) => d && d.a[1].length >= 5 && d.b[1].length >= 5);
}
function duell(l) {
  const D = duelle(l); if (!D.length) return "";
  const d = D[Math.min(WAHL.duell, D.length - 1)], fa = d.a[2] || "var(--g1)", fb = d.b[2] || "var(--g2)";
  const z = d.zeilen.map((id) => { const w = WERTE[id], a = schnitt(d.a[1], w.f), b = schnitt(d.b[1], w.f), h = Math.max(a, b) || 1, vorn = zeige(a, w.pro) === zeige(b, w.pro) ? "" : (w.weniger ? a < b : a > b) ? "a" : "b"; return { id, w, a, b, h, vorn }; });
  const na = z.filter((x) => x.vorn === "a"), punkt = (x) => ({ siege: "bei den Siegen", assists: "bei den Assists", kills: "bei den Kills", tode: "beim Überleben", dabei: "beim Mitkämpfen", augen: "bei den Augen" })[x.id];
  const satz = d.paar ? (na.length >= 3 ? "Mit Dario läuft es richtig gut!" : "Allein holst du mehr raus. Zu zweit ist es trotzdem schöner.") : d.gemeinsam ? (na.length ? `Du bist ${punkt(na[0])} vorn!` : "Zusammen seid ihr stark.") : d.frueher ? (na.length ? `Im ${d.a[0]} bist du ${na.slice(0, 2).map(punkt).join(" und ")} besser geworden.` : `Der ${d.b[0]} war stark. Den holst du wieder ein.`) : `${d.a[0]} liegt ${na.length}-mal vorn, ${d.b[0]} ${z.filter((x) => x.vorn === "b").length}-mal.`;
  const kopf = ([n, r, , c], f) => `<span style="--f:${f}"><i class="g-farbe"></i>${c ? portraet(c) : ""}<b>${esc(n)}</b><small>${r.length} Runden</small></span>`;
  return `<p class="g-satz">${satz}</p>${chips("duell", D.map((x, i) => [i, x.chip]), D.indexOf(d))}
    <div class="g-duell"><p class="g-kopf">${kopf(d.a, fa)}${kopf(d.b, fb)}</p><ul>${z.map(({ w, a, b, h, vorn }) => `<li><em>${w.name}${w.weniger ? " (weniger ist besser)" : ""}</em>
      <strong class="${vorn === "a" ? "vorn" : ""}">${vorn === "a" ? zeichen("herz") : ""}${zeige(a, w.pro)}</strong><i class="g-bahn links"><i style="width:${((a / h) * 100).toFixed(1)}%;--f:${fa}"></i></i><i class="g-bahn"><i style="width:${((b / h) * 100).toFixed(1)}%;--f:${fb}"></i></i><strong class="${vorn === "b" ? "vorn" : ""}">${zeige(b, w.pro)}${vorn === "b" ? zeichen("herz") : ""}</strong></li>`).join("")}</ul></div>
    <p class="g-klein">Das Herz zeigt, wer vorn liegt.</p>`;
}

// ---------- Dein Weg: Schnitt je Monat ----------
const letzteMonate = (l, n = 12) => { const [j, m] = monat(l.reduce((x, r) => (r.zeit > x.zeit ? r : x))).split("-").map(Number); return Array.from({ length: n }, (_, i) => { const x = j * 12 + m - n + i; return `${Math.floor(x / 12)}-${String((x % 12) + 1).padStart(2, "0")}`; }); };
const rund = (x) => { const s = 10 ** Math.floor(Math.log10(x)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((f) => f * s).find((y) => y >= x); };
const B = 340, H = 222, L = 32, R = 334, O = 14, U = 190;
let wegdaten = null;
function weg(l) {
  if (!l.length) return "";
  const w = WERTE[WAHL.weg], ms = letzteMonate(l), linien = EIGENE.map((c) => ({ c, p: ms.map((m) => { const x = l.filter((r) => r.champion === c && monat(r) === m); return x.length >= 5 ? { w: schnitt(x, w.f), n: x.length } : null; }) })).filter((x) => x.p.filter(Boolean).length >= 1);
  if (!linien.some((x) => x.p.filter(Boolean).length >= 3)) return "";
  const hoch = w.pro ? (WAHL.weg === "siege" ? 100 : rund(Math.max(...linien.flatMap((x) => x.p.map((q) => q?.w || 0))))) : rund(Math.max(...linien.flatMap((x) => x.p.map((q) => q?.w || 0)))), x = (i) => L + 10 + (i * (R - L - 20)) / (ms.length - 1), y = (v) => U - (v / hoch) * (U - O);
  wegdaten = { ms, linien, w, x, y };
  const teile = (p) => { const q = p.map((v, i) => (v ? [i, v] : null)).filter(Boolean); let ganz = "", luecke = ""; for (let i = 1; i < q.length; i++) { const s = `M${x(q[i - 1][0]).toFixed(1)} ${y(q[i - 1][1].w).toFixed(1)}L${x(q[i][0]).toFixed(1)} ${y(q[i][1].w).toFixed(1)}`; if (q[i][0] - q[i - 1][0] === 1) ganz += s; else luecke += s; } return { ganz, luecke, q }; };
  const e = linien.map(({ c, p }) => { const q = p.filter(Boolean); return q.length > 1 ? { c, von: q[0].w, bis: q.at(-1).w, d: (w.weniger ? -1 : 1) * (q.at(-1).w - q[0].w) / (q[0].w || 1) } : null; }).filter(Boolean), b = bestes(e, (z) => z.d);
  const satz = b && b.d > 0.04 ? `${b.c}: von ${zeige(b.von, w.pro)} auf ${zeige(b.bis, w.pro)}. Stark!` : "So hat sich dein Schnitt entwickelt.";
  return `<p class="g-satz">${satz}</p>${chips("weg", Object.entries(WERTE).map(([id, v]) => [id, v.name]), WAHL.weg)}
    <p class="g-legende">${linien.map(({ c }) => `<span style="--f:${farbe(c)}"><i></i>${c}</span>`).join("")}</p>
    <div class="g-weg"><svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${w.name} im Schnitt je Monat">
      ${[0, 0.5, 1].map((t) => `<path class="g-netz" d="M${L} ${y(hoch * t)}H${R}"/><text class="g-achse" x="${L - 6}" y="${y(hoch * t) + 4}" text-anchor="end">${zeige(hoch * t, w.pro).replace(" ", "")}</text>`).join("")}
      ${ms.map((m, i) => `<text class="g-achse" x="${x(i)}" y="${H - 12}" text-anchor="middle">${monatsname(m)[0]}</text>`).join("")}
      <path class="g-lot" d=""/>${linien.map(({ c, p }) => { const t = teile(p); return `<g style="--f:${farbe(c)}"><path class="g-luecke" d="${t.luecke}"/><path class="g-linie" d="${t.ganz}"/>${t.q.map(([i, v]) => `<circle cx="${x(i).toFixed(1)}" cy="${y(v.w).toFixed(1)}" r="4.500"/>`).join("")}</g>`; }).join("")}</svg><div class="g-tipp" hidden></div></div>
    <table class="nurleser"><caption>${w.name} im Schnitt je Monat</caption><tr><th>Monat</th>${linien.map(({ c }) => `<th>${c}</th>`).join("")}</tr>${ms.map((m, i) => `<tr><th>${monatsname(m)}</th>${linien.map(({ p }) => `<td>${zeige(p[i]?.w, w.pro)}</td>`).join("")}</tr>`).join("")}</table>
    <p class="g-klein">Tipp in den Graphen für die genauen Zahlen. Gestrichelt heißt: Dazwischen war Pause.${w.weniger ? " Hier ist weniger besser." : ""}</p>`;
}
// Tippen oder Drüberfahren zeigt den Monat, der am nächsten liegt
export function zeigeMonat(e) {
  const s = e.target.closest?.(".g-weg svg"); if (!s || !wegdaten) return;
  const { ms, linien, w, x, y } = wegdaten, k = s.getBoundingClientRect(), px = ((e.clientX - k.left) / k.width) * B, da = ms.map((_, i) => i).filter((i) => linien.some(({ p }) => p[i]));
  const i = bestes(da, (j) => -Math.abs(x(j) - px)), t = s.nextElementSibling, l = linien.filter(({ p }) => p[i]);
  s.querySelector(".g-lot").setAttribute("d", `M${x(i)} ${O}V${U}`);
  t.innerHTML = `<b>${monatsname(ms[i])}</b>${l.map(({ c, p }) => `<span style="--f:${farbe(c)}"><i></i>${c}<strong>${zeige(p[i].w, w.pro)}</strong><small>${p[i].n} Runden</small></span>`).join("")}`;
  t.hidden = false; t.style.left = `${Math.min(Math.max((x(i) / B) * k.width, t.offsetWidth / 2), k.width - t.offsetWidth / 2)}px`;
  t.style.top = `${Math.max(0, (Math.min(...l.map(({ p }) => y(p[i].w))) / H) * k.height - t.offsetHeight - 14)}px`;
}

// ---------- Wann läuft es am besten? ----------
const ZEITEN = [["Tagsüber", "tagsüber", (h) => h >= 5 && h < 17], ["17 bis 20", "zwischen 17 und 20 Uhr", (h) => h >= 17 && h < 20], ["20 bis 22", "zwischen 20 und 22 Uhr", (h) => h >= 20 && h < 22], ["Ab 22 Uhr", "ab 22 Uhr", (h) => h >= 22 || h < 5]];
function wann(l) {
  const zellen = ZEITEN.map(([, wort, passt]) => TAGE.map((t, i) => { const x = l.filter((r) => wochentag(r) === i && passt(stunde(r.zeit))); return { t, wort, n: x.length, q: quote(x) }; }));
  const b = bestes(zellen.flat().filter((z) => z.n >= 8), (z) => z.q + z.n / 1000);
  if (!b) return "";
  return `<p class="g-satz">${b.t}s ${b.wort} gewinnst du am öftesten: ${Math.round(b.q)} %.</p>
    <div class="g-woche" role="table" aria-label="Siege nach Wochentag und Uhrzeit"><p role="row"><span></span>${TAGE.map((t) => `<b role="columnheader">${t.slice(0, 2)}</b>`).join("")}</p>${zellen.map((z, i) => `<p role="row"><b role="rowheader">${ZEITEN[i][0]}</b>${z.map((c) => (c.n < 5 ? `<span role="cell" class="wenig" aria-label="zu wenige Runden">·</span>` : `<span role="cell" class="${c === b ? "best" : ""}${c.q >= 54 ? " voll" : ""}" style="--q:${Math.round(Math.min(100, Math.max(6, (c.q - 15) * 1.75)))}%" title="${c.n} Runden">${Math.round(c.q)}</span>`)).join("")}</p>`).join("")}</div>
    <p class="g-klein">So viel Prozent gewinnst du. Je kräftiger, desto besser. Ein Punkt heißt: noch zu wenige Runden.</p>`;
}

// ---------- Kurze und lange Runden ----------
function dauer(l) {
  const s = [["unter 25", 0, 25], ["25 bis 30", 25, 30], ["30 bis 35", 30, 35], ["über 35", 35, 999]].map(([n, a, b]) => { const x = l.filter((r) => r.dauer >= a * 60 && r.dauer < b * 60); return { n, l: x, q: quote(x) }; });
  if (s.some((x) => x.l.length < 5)) return "";
  const b = bestes(s, (x) => x.q);
  return `<p class="g-satz">Runden mit ${b.n} Minuten gewinnst du am öftesten.</p>
    <ul class="g-saeulen">${s.map((x) => `<li class="${x === b ? "best" : ""}"><i><strong>${Math.round(x.q)} %</strong><i style="height:${((x.q / b.q) * 84).toFixed(1)}%"></i></i><b>${x.n}</b><small>${x.l.length} Runden</small></li>`).join("")}</ul><p class="g-klein">Siege nach Länge der Runde in Minuten.</p>`;
}

// ---------- Gegen wen läuft es? ----------
function gegner(l) {
  const m = new Map(); for (const r of l) for (const c of r.gegner || []) m.set(c, [...(m.get(c) || []), r]);
  const s = [...m].filter(([, x]) => x.length >= 10).map(([c, x]) => ({ c, n: x.length, s: x.filter((r) => r.sieg).length, q: quote(x) })).sort((x, y) => y.q - x.q || y.n - x.n);
  if (s.length < 8) return "";
  const zeile = (x) => `<li>${portraet(x.c)}<b>${esc(x.c)}</b><i class="g-mitte"><i class="${x.q >= 50 ? "gut" : "schwer"}" style="width:${Math.abs(x.q - 50).toFixed(1)}%"></i></i><strong>${Math.round(x.q)} %</strong><small>${x.s} von ${x.n}</small></li>`;
  return `<p class="g-satz">Gegen ${esc(s[0].c)} gewinnst du fast immer. Bei ${esc(s.at(-1).c)} pass gut auf.</p><h4>Die liegen dir</h4><ul class="g-gegner">${s.slice(0, 4).map(zeile).join("")}</ul><h4>Da wird es schwer</h4><ul class="g-gegner">${s.slice(-4).reverse().map(zeile).join("")}</ul><p class="g-klein">Der Strich in der Mitte sind 50 %. Gezählt sind Champions, die mindestens 10-mal gegen dich gespielt haben.</p>`.replace("gewinnst du fast immer", s[0].q >= 75 ? "gewinnst du fast immer" : "läuft es am besten");
}

// ---------- Für den Überblick ----------
export function form(l) {
  const x = l.slice(0, 20).reverse(), s = x.filter((r) => r.sieg).length; if (x.length < 10) return "";
  return `<section class="g-karte" id="g-form"><h3>Deine letzten ${x.length} Runden</h3><p class="g-satz">${s} davon gewonnen${s * 2 >= x.length ? "!" : "."}</p><p class="g-form" role="img" aria-label="${s} Siege, ${x.length - s} Niederlagen">${x.map((r) => `<i class="${r.sieg ? "sieg" : ""}">${zeichen("herz")}</i>`).join("")}</p><p class="g-klein">Volles Herz: Sieg. Leeres Herz: Niederlage. Die neueste Runde ist unten rechts.</p></section>`;
}
export function monate(l) {
  if (l.length < 20) return "";
  const s = letzteMonate(l).map((m) => { const x = l.filter((r) => monat(r) === m), g = x.filter((r) => r.sieg).length; return { m, n: x.length, g }; }), h = Math.max(...s.map((x) => x.n)), b = bestes(s, (x) => x.n);
  return `<section class="g-karte" id="g-monate"><h3>Deine Monate</h3><p class="g-satz">Im ${monatsname(b.m)} hast du am meisten gespielt: ${b.n} Runden.</p><p class="g-legende"><span style="--f:var(--g1)"><i></i>Siege</span><span style="--f:var(--g0)"><i></i>Niederlagen</span></p>
    <ul class="g-monate">${s.map((x) => `<li title="${monatsname(x.m)}: ${x.g} Siege, ${x.n - x.g} Niederlagen"><small>${x.n || ""}</small><i style="height:${((x.n / h) * 100).toFixed(1)}%">${x.n - x.g ? `<i class="nieder" style="flex:${x.n - x.g}"></i>` : ""}${x.g ? `<i class="sieg" style="flex:${x.g}"></i>` : ""}</i><b>${monatsname(x.m)[0]}<span class="nurleser">${monatsname(x.m).slice(1)}: ${x.g} Siege, ${x.n - x.g} Niederlagen</span></b></li>`).join("")}</ul></section>`;
}
// Der Rang über die Zeit. Riot verrät nur den Stand von jetzt, deshalb sammelt statistik.mjs ihn seit dem 26. Dezember 2026.
const LIGEN = ["Eisen", "Bronze", "Silber", "Gold", "Platin", "Smaragd", "Diamant"];
const hoehe = ([, rang, lp]) => { const [s, n] = rang.split(" "), i = LIGEN.indexOf(s); return i < 0 ? 2800 + lp : i * 400 + (4 - (n || 1)) * 100 + lp; };
// Fängt eine neue Season an, setzt Riot alle auf einmal weit nach unten. So tief fällt man sonst nie in einem Schritt. Ab da beginnt ein neuer Weg.
export function neustart(v = []) { let i = 0; for (let n = 1; n < v.length; n++) if (hoehe(v[n - 1]) - hoehe(v[n]) >= 250) i = n; return i; }
export const davor = (v = []) => { const l = v.slice(0, neustart(v)); return l.length ? l.reduce((b, x) => (hoehe(x) > hoehe(b) ? x : b)) : null; };
export function rangweg(alle = []) {
  const v = alle.slice(neustart(alle));
  const p = v.map((x) => [x[0], hoehe(x)]); if (p.length < 4) return "";
  const w = p.map(([, y]) => y), u = Math.max(0, Math.floor((Math.min(...w) - 8) / 100) * 100), o = Math.max(u + 200, Math.ceil((Math.max(...w) + 8) / 100) * 100), t0 = p[0][0], t1 = p.at(-1)[0], x = (t) => 62 + ((t - t0) / (t1 - t0 || 1)) * 256, y = (h) => 150 - ((h - u) / (o - u)) * 134, d = w.at(-1) - w[0];
  const stufe = (h) => `${LIGEN[Math.floor(h / 400)] || "Meister"} ${4 - (Math.floor(h / 100) % 4)}`, kurz = (t) => `${Number(tag(t).slice(8))}. ${monatsname(tag(t)).slice(0, 3)}`;
  return `<section class="g-karte" id="g-rang"><h3>Dein Weg nach oben</h3><p class="g-satz">${d > 0 ? `${d} LP geschafft seit dem ${kurz(t0)}!` : "Kurz Luft holen, dann geht es weiter."}</p><svg viewBox="0 0 340 176" role="img" aria-label="Rang von ${esc(v[0][1])}, ${v[0][2]} LP bis ${esc(v.at(-1)[1])}, ${v.at(-1)[2]} LP" style="--f:var(--g1)">${Array.from({ length: (o - u) / 100 + 1 }, (_, i) => u + i * 100).filter((h) => o - u <= 700 || h % (o - u <= 1500 ? 200 : 400) === 0).map((h) => `<path class="g-netz" d="M62 ${y(h).toFixed(1)}H318"/><text class="g-achse" x="56" y="${(y(h) + 4).toFixed(1)}" text-anchor="end">${stufe(h)}</text>`).join("")}<path class="g-linie" d="M${p.map(([t, h]) => `${x(t).toFixed(1)} ${y(h).toFixed(1)}`).join("L")}"/><circle cx="${x(t1).toFixed(1)}" cy="${y(w.at(-1)).toFixed(1)}" r="5.500"/><text class="g-achse" x="62" y="170">${kurz(t0)}</text><text class="g-achse" x="318" y="170" text-anchor="end">${kurz(t1)}</text></svg></section>`;
}

const BAU = { champs: ["Deine Champions", champs], duell: ["Das Duell", duell], weg: ["Dein Weg", weg], wann: ["Wann läuft es am besten?", wann], dauer: ["Kurz oder lang?", dauer], gegner: ["Gegen wen läuft es?", gegner] };
export const vergleich = (runden) => { const l = echte(runden); return l.length < 20 ? '<p class="leer">Nach ein paar Runden mehr gibt es hier Graphen zum Vergleichen.</p>' : `<div class="g-alle">${Object.entries(BAU).map(([id, [t, f]]) => karte(id, t, f(l))).join("")}</div>`; };
// Ein Tipp auf eine Auswahl baut nur diese eine Karte neu
export function waehleGraph(b, runden) {
  WAHL[b.dataset.g] = b.dataset.g === "duell" ? Number(b.dataset.w) : b.dataset.w;
  const id = { champ: "champs" }[b.dataset.g] || b.dataset.g, el = document.getElementById(`g-${id}`), links = el.querySelector(".g-chips").scrollLeft;
  el.outerHTML = karte(id, BAU[id][0], BAU[id][1](echte(runden)));
  const neu = document.getElementById(`g-${id}`), c = neu.querySelector(".g-chips"), an = c.querySelector("[aria-pressed=true]");
  c.scrollLeft = links; c.scrollTo({ left: an.offsetLeft - (c.clientWidth - an.offsetWidth) / 2, behavior: "smooth" }); neu.classList.add("frisch"); an.focus({ preventScroll: true });
}
