// Die Missionen auf dem Bildschirm: zeichnet das Spielfeld, nimmt Tippen und Tasten an und führt durch Stufen und Runden.
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";
import { EIGENE } from "./champions.js";
import { zeichen } from "./zeichen.js";
import { drachenbild } from "./drache.js";
import { minion, turm, kopf } from "./szenen.js";
import { BREIT, SICHT, greife, kannZaubern, laufe, schritt, zaubere, zauberVon } from "./kampf.js";
import { MISSIONEN, bauWelt } from "./missionen.js";
import { eins, herzchen, merkeSterne, punkte, sterne, sternzeile, suche, takt } from "./helfer.js";
import { oeffne, neu } from "./blatt.js";

// Was die Knöpfe in den Missionen machen, in einem Satz
const KOENNEN = {
  Neeko: { q: "Blüten auf den Boden", w: "Ebenbild läuft los, du verschwindest kurz", e: "Ranke hält fest, geht durch Minions", r: "Ult: betäubt alle um dich nach einer Sekunde" },
  Vex: { q: "Schuss durch alle durch", w: "Schild und Schaden um dich herum", e: "Schatten auf den Boden, macht langsam", r: "Ult: trifft einen weit weg, nochmal tippen und du springst hin" },
  Amumu: { q: "Bandage: zieht dich hin und betäubt, zweimal", w: "Tränen an oder aus", e: "Wutanfall um dich herum", r: "Ult: betäubt alle um dich herum" },
  Morgana: { q: "Hält zwei Sekunden fest, geht durch einen Minion", w: "Dunkler Boden, macht Schaden", e: "Schild für dich oder einen Freund, blockt alles", r: "Ult: Ketten an alle, halt sie nah bei dir" }
};
export const bildVon = (c, t) => (t === "f" ? `<span class="blitzbild">${zeichen("blitz")}</span>` : `<img src="bilder/faehigkeiten/${c.toLowerCase()}-${t}.webp" alt="" width="52" height="52" draggable="false">`);
const busch = (x, y, s = 1) => `<path class="busch" transform="translate(${x} ${y}) scale(${s})" d="M-14 5c-4-5 0-10 4-9 1-6 8-7 10-2 4-5 11-1 9 4 5 0 6 6 2 7z"/>`;
const STERN = "M0-5l1.500 3.300 3.500.4-2.600 2.400.7 3.500L0 2.900-3.100 4.600l.7-3.500L-5-1.300l3.500-.4z";

function boden(w, id) {
  const H = w.hoch, l = [`<rect class="gras" x="-10" y="-10" width="${BREIT + 20}" height="${H + 20}"/>`];
  if (id === "drache") l.push(`<path class="weg weich" d="M-10-10H330V215H-10z"/><path class="fluss" d="M-20 120Q160 60 340 120"/><circle class="fluss2" cx="160" cy="346" r="92"/>`);
  else if (id === "flucht") l.push(`<path class="weg weich" d="M100-10C60 220 250 330 200 470S40 640 110 800 150 960 110 ${H + 20}H214C250 960 210 860 200 780S150 640 270 500 180 220 220-10z"/><path class="fluss" d="M-20 520Q160 440 340 520"/>`);
  else l.push(`<path class="weg weich" d="M52-10C40 100 62 ${H * 0.6} 48 ${H + 10}H272C284 ${H * 0.6} 262 100 274-10z"/>`);
  if (id === "ult") l.push(`<circle class="fluss2" cx="160" cy="165" r="104"/>`);
  if (id !== "flucht" && id !== "drache") l.push(`<g class="steine">${[[92, 46], [214, 92], [118, 176], [236, 214], [84, 262], [196, 372], [140, 340]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${9 + (i % 3) * 4}" ry="${5 + (i % 2) * 2}"/>`).join("")}</g>`);
  for (let i = 0; i < H / 110; i++) l.push(busch(24 + (i % 2) * 6, 60 + i * 118, 0.9), busch(298 - (i % 2) * 8, 20 + i * 126, 0.9));
  for (const m of w.mauern) l.push(`<g class="fels"><rect x="${m.x - 6}" y="${m.y}" width="${m.b + 12}" height="${m.h + 7}" rx="14"/><rect class="oben" x="${m.x - 6}" y="${m.y - 5}" width="${m.b + 12}" height="${m.h}" rx="14"/></g>`);
  for (const [x, y] of w.buesche || []) l.push(`<g class="versteck">${busch(x - 14, y - 12, 1.8)}${busch(x + 14, y - 8, 1.8)}${busch(x, y + 14, 1.9)}</g>`);
  if (w.turm) l.push(`<circle class="kreis blau" cx="${w.turm.x}" cy="${w.turm.y}" r="150"/>`);
  return l.join("");
}
function figurVon(e, ich) {
  if (e.art === "turm") return turm(e.team, 0, 12);
  if (e.art === "drache") return drachenbild("ozean", 4).replace("<svg ", '<svg x="-52" y="-52" width="104" height="86" ');
  if (e.art !== "champ") return `<g transform="translate(0 6) scale(${e.team ? -1.250 : 1.250} 1.250)"><g class="huepf" style="--v:${(e.id % 5) * 0.130}s">${minion(e.art, e.team)}</g></g><rect class="lb" x="-10" y="-22" width="20" height="4" rx="2"/><rect class="lv" x="-10" y="-22" width="20" height="4" rx="2"/>`;
  return `<circle class="st-schild" r="${e.r + 7}"/><circle class="st-grusel" r="${e.r + 6}"/><circle class="st-lang" r="${e.r + 4}"/>${kopf(e === ich ? "du" : e.name, 0, 0, e.team, ich.name, e.r, 1)}<path class="st-fest" d="M-17 6C-10-4-4 14 4 4S14-2 17 7M-16-6C-8-14-2 2 6-6S14-8 16-5"/><g class="st-stern">${[-10, 0, 10].map((x, i) => `<path d="${STERN}" transform="translate(${x} ${i === 1 ? -30 : -26})"/>`).join("")}</g><g class="st-angst"><circle cy="-31" r="8"/><path d="M0-35v5M0-27.500v.2"/></g>`;
}

// Baut das Spielfeld in „feld“ auf und spielt, bis m.laeuft(w, dt) ein Ergebnis hat. ende(gut, text)
// wahl: { tempo, sofort, film(w, dt, zeige) } – film spielt von allein und bekommt keine Eingaben
export function spiele(feld, m, w, ende, wahl = {}) {
  const id = m.id, ich = w.ich, tasten = ["q", "w", "e", "r", "f"];
  feld.innerHTML = `<div class="mission"><div class="m-zeile"><span class="leiste"><i></i></span><b></b></div>
    <div class="m-buehne"><svg class="lbild spielfeld hoch kampffeld" viewBox="0 0 ${BREIT} ${SICHT}" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="Spielfeld"><g class="welt"><g>${boden(w, id)}</g><g class="unten"></g><g class="leute"></g><g class="oben"></g><g class="rufe"></g></g><g class="m-sagt"></g></svg>${wahl.sofort ? "" : `<div class="m-start"><p>${esc(m.ziel)}</p><button type="button" class="haupt">Start</button></div>`}<div class="m-taste" hidden></div></div>
    <div class="m-tasten" role="group" aria-label="Fähigkeiten">${tasten.map((t) => `<button type="button" data-t="${t}" aria-label="${t === "f" ? "Blitz" : `Fähigkeit ${t.toUpperCase()}`}">${bildVon(ich.name, t)}<i class="cd"></i><span></span><kbd>${t.toUpperCase()}</kbd></button>`).join("")}</div></div>`;
  const $ = (s) => feld.querySelector(s), svg = $("svg"), welt = $(".welt"), unten = $(".unten"), leute = $(".leute"), oben = $(".oben"), rufe = $(".rufe"), balken = $(".m-zeile i"), text = $(".m-zeile b"), sagt = $(".m-sagt");
  const knoepfe = Object.fromEntries(tasten.map((t) => [t, $(`[data-t=${t}]`)])), knoten = new Map();
  let an = !!wahl.sofort, aus = null, kam = 0, scharf = null, maus = null, zieht = false, gesagt = "", laeuft = true;
  const mitte = () => Math.max(0, Math.min(w.hoch - SICHT, ich.y - (m.hoch > 600 ? 150 : 250)));
  kam = mitte();
  const stell = (t) => { scharf = t; for (const k of tasten) knoepfe[k].setAttribute("aria-pressed", k === t); };
  const los = () => { if (an) return; an = true; $(".m-start").remove(); };
  $(".m-start")?.addEventListener("click", (e) => { e.stopPropagation(); los(); });
  const welcher = (x, y) => w.leute.filter((e) => e.team === 1 && !e.tot && e.art !== "drache" && !(e.s.weg > 0)).map((e) => [Math.hypot(e.x - x, e.y - y) - (e.art === "champ" ? 10 : 2), e]).filter(([d]) => d < 18).sort((a, b) => a[0] - b[0])[0]?.[1];
  const wo = (e) => { const r = svg.getBoundingClientRect(), s = Math.min(r.width / BREIT, r.height / SICHT); return [(e.clientX - r.left - (r.width - BREIT * s) / 2) / s, (e.clientY - r.top - (r.height - SICHT * s) / 2) / s + kam]; };
  const druecke = (t, ziel) => { // Knopf oder Taste
    if (wahl.film) return; los();
    const z = zauberVon(w, t);
    if (!kannZaubern(w, t)) { knoepfe[t].classList.remove("ruettel"); void knoepfe[t].offsetWidth; knoepfe[t].classList.add("ruettel"); return; }
    if (z.art === "selbst" || (t === "r" && ich.sprungZiel)) { zaubere(w, t, ziel?.[0], ziel?.[1]); return stell(null); }
    if (ziel) { zaubere(w, t, ...ziel); return stell(null); }
    stell(scharf === t ? null : t);
  };
  svg.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (wahl.film) return; if (!an) return los();
    const [x, y] = wo(e); maus = e.pointerType === "mouse" ? [x, y] : null;
    if (scharf) { zaubere(w, scharf, x, y); return stell(null); }
    const z = welcher(x, y); if (z) greife(w, z); else { laufe(w, x, y); zieht = true; svg.setPointerCapture?.(e.pointerId); }
  });
  svg.addEventListener("pointermove", (e) => { const p = wo(e); if (e.pointerType === "mouse") maus = p; if (zieht && an) laufe(w, ...p); });
  for (const n of ["pointerup", "pointercancel"]) svg.addEventListener(n, () => { zieht = false; });
  $(".m-tasten").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-t]"); if (b) { e.preventDefault(); druecke(b.dataset.t); } });
  $(".m-tasten").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b && e.detail === 0) druecke(b.dataset.t); }); // Tastatur und Vorleser
  const taste = (e) => { const t = e.key?.toLowerCase(); if (tasten.includes(t) && !e.repeat && !e.metaKey && !e.ctrlKey) { e.preventDefault(); druecke(t, maus && [maus[0], maus[1]]); } };
  document.addEventListener("keydown", taste);

  const kreis = (k, x, y, r, rest = "") => `<circle class="${k}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}"${rest}/>`, strich = (k, a, b, breit) => `<path class="${k}" d="M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}"${breit ? ` style="stroke-width:${breit}"` : ""}/>`;
  const male = () => {
    kam += (mitte() - kam) * 0.12; welt.setAttribute("transform", `translate(0 ${(-kam).toFixed(1)})`);
    const z = m.zeig(w), u = [], o = [];
    if (z.ring) u.push(kreis(`ring${z.ring.warnt ? " warnt" : ""}`, z.ring.mit.x, z.ring.mit.y, z.ring.r));
    if (z.pfeil && !z.pfeil.tot) o.push(`<path class="ziel-da" transform="translate(${z.pfeil.x.toFixed(1)} ${(z.pfeil.y - 34).toFixed(1)})" d="M-8-9L0 0 8-9z"/>`);
    if (z.dort) o.push(`<g class="dort" transform="translate(${z.dort[0].toFixed(1)} ${z.dort[1].toFixed(1)})"><circle r="17"/><path d="M-24 0h10M14 0h10M0-24v10M0 14v10"/></g>`);
    if (scharf) u.push(kreis("reich", ich.x, ich.y, Math.min(zauberVon(w, scharf).reich, 430)));
    if (ich.aura) u.push(kreis("aura", ich.x, ich.y, 62));
    if (ich.nach && !ich.tot) u.push(kreis("hierhin", ich.nach.x, ich.nach.y, 7));
    for (const f of w.felder) {
      const k = f.meins ? "eigen" : f.team === 1 ? "feind" : "freund";
      if (f.vor > 0) u.push(kreis(`feld ${k} kommt`, f.x, f.y, f.r)); else u.push(kreis(`feld ${k} ${f.laufend ? "bleibt" : "da"}`, f.x, f.y, f.r));
    }
    for (const e of w.leute) {
      if (e.tot) continue;
      if (e.vorlauf && ["haken", "fessel", "schuss"].includes(e.vorlauf.art)) { const v = e.vorlauf, d = Math.hypot(v.x - e.x, v.y - e.y) || 1; u.push(strich(e.team ? "droht" : "hilft", e, { x: e.x + ((v.x - e.x) / d) * v.z.reich, y: e.y + ((v.y - e.y) / d) * v.z.reich }, v.z.r * 2)); }
      else if (e.vorlauf && e.team && ["sprung", "rammt"].includes(e.vorlauf.art)) u.push(strich("droht duenn", e, e.vorlauf.ziel));
    }
    for (const k of w.ketten) o.push(strich("kette", k.a, k.b));
    for (const s of w.schuesse) { if (s.art === "haken") o.push(strich("seil", s.wer, s)); o.push(kreis(`schuss ${s.meins ? "eigen" : s.team ? "feind" : "freund"}${s.ziel ? " klein" : ""}`, s.x, s.y, s.ziel ? s.r : s.r * 0.75)); }
    unten.innerHTML = u.join(""); oben.innerHTML = o.join("");
    for (const e of w.leute) {
      let k = knoten.get(e.id);
      if (!k) { const fest = !e.tempo; leute.insertAdjacentHTML(fest ? "afterbegin" : "beforeend", `<g>${figurVon(e, ich)}</g>`); const g = fest ? leute.firstElementChild : leute.lastElementChild; if (knoten.get(ich.id)) leute.append(knoten.get(ich.id).g); k = { g, lv: g.querySelector(".lv"), breit: Number(g.querySelector(".lv")?.getAttribute("width")) || 0, klasse: "" }; knoten.set(e.id, k); }
      k.g.setAttribute("transform", `translate(${e.x.toFixed(1)} ${e.y.toFixed(1)})`);
      if (k.lv) k.lv.setAttribute("width", Math.max(0, (k.breit * e.leben) / e.max).toFixed(1));
      const s = e.s, klasse = [e.team ? "rot" : "blau", e.tot && "tot", s.stumm > 0 && "stumm", s.fest > 0 && "fest", s.furcht > 0 && "angst", s.langsam > 0 && "lang", e.schild > 0 && "schild", e === ich && ich.unheil && "grusel", s.weg > 0 && "weg", e.rot > 0 && "autsch", w.farmen && e.team && e.art !== "champ" && e.leben <= ich.hieb && "reif"].filter(Boolean).join(" ");
      if (klasse !== k.klasse) { k.klasse = klasse; k.g.setAttribute("class", klasse); }
    }
    for (const [i, k] of knoten) if (!w.leute.some((e) => e.id === i)) { k.g.remove(); knoten.delete(i); }
    for (const r of w.rufe.splice(0)) { if (!r.text) continue; rufe.insertAdjacentHTML("beforeend", `<text class="ruf ${r.art}" x="${Math.max(50, Math.min(270, r.x)).toFixed(0)}" y="${r.y.toFixed(0)}">${esc(r.text)}</text>`); const t = rufe.lastElementChild; setTimeout(() => t.remove(), 700); }
    balken.style.width = `${(z.anteil || 0) * 100}%`; if (text.textContent !== z.text) text.textContent = z.text;
    if ((z.sagt || "") !== gesagt) { gesagt = z.sagt || ""; const b = gesagt.length * 7.4 + 26; sagt.innerHTML = gesagt ? `<rect x="${160 - b / 2}" y="10" width="${b}" height="28" rx="14"/><text x="160" y="29">${esc(gesagt)}</text>` : ""; }
    for (const t of tasten) {
      const cd = ich.cd[t], z2 = zauberVon(w, t), b = knoepfe[t], bereit = kannZaubern(w, t), mehr = t === "q" && z2.ladungen;
      b.classList.toggle("laedt", !bereit); b.style.setProperty("--r", cd > 0 && !(mehr && ich.ladung.q) ? Math.min(1, cd / z2.cd).toFixed(2) : 0);
      const s = mehr ? (ich.ladung.q ? `${ich.ladung.q}×` : Math.ceil(cd)) : t === "r" && ich.sprungZiel ? "Los!" : cd > 60 ? "" : cd > 0 ? Math.ceil(cd) : ""; if (b.children[2].textContent !== String(s)) b.children[2].textContent = s;
      b.classList.toggle("dran", z.dran === t);
      b.classList.toggle("an", (t === "w" && ich.aura) || (t === "r" && !!ich.sprungZiel));
    }
  };
  const gross = $(".m-taste"), zeigeTaste = (t, sagt) => { gross.hidden = !t && !sagt; gross.innerHTML = `${t ? `${bildVon(ich.name, t)}<kbd>${t.toUpperCase()}</kbd>` : ""}${sagt ? `<p>${esc(sagt)}</p>` : ""}`; for (const k of tasten) knoepfe[k].classList.toggle("gedrueckt", k === t); };
  let rest = wahl.film ? 1.6 : 0.9;
  const halt = takt((dt) => {
    if (!laeuft) return;
    if (an) {
      const d = (aus ? dt * 0.45 : dt) * (wahl.tempo || 1) * (wahl.film ? wahl.film(w, dt, zeigeTaste) : 1);
      if (d > 0) schritt(w, d);
      if (!aus) { aus = m.laeuft(w, d); if (aus) { stell(null); svg.classList.add(aus.gut ? "gewonnen" : "verloren"); } } else if ((rest -= dt) <= 0) { laeuft = false; document.removeEventListener("keydown", taste); ende(aus.gut, aus.text); }
    }
    male();
  });
  return () => { laeuft = false; halt(); document.removeEventListener("keydown", taste); };
}

// ---------- Eine Runde als Aufgabe, für die Bunte Runde ----------
export function missionsAufgabe(p, id, stufe) {
  const m = MISSIONEN[id]; let halt = null;
  return { wer: m.wer, html: () => '<div id="m-feld"></div>', da: (feld, fertig) => { halt = spiele(feld.querySelector("#m-feld"), { ...m, id }, bauWelt(id, p.setup.champion, stufe), (gut, text) => fertig(gut, text, gut ? "Geschafft!" : "Das war knapp.")); }, zu: () => halt?.() };
}

// ---------- Liste und Seite einer Mission ----------
export const missionsSterne = () => Object.keys(MISSIONEN).map((id) => `mission:${id}`);
export function missionsListe(p, zurueck) {
  return { titel: "Missionen", farbe: "beere", zu: () => p.fertig?.(),
    male: () => `<div class="merke">${figur("berni")}<p><b>Hier spielst du selbst</b>Tippen heißt laufen oder angreifen, unten liegen deine Fähigkeiten. Jede Mission hat drei Stufen und immer andere Gegner.</p></div><ul class="aufgaben">${Object.entries(MISSIONEN).map(([id, m]) => `<li><button type="button" data-seite="${id}"><b>${esc(m.titel)}</b><span>${esc(m.ziel)}</span>${sternzeile(sterne(`mission:${id}`))}</button></li>`).join("")}</ul><button type="button" class="leise" data-u="liste">Andere Übung</button>`,
    klick: (b) => { if (b?.dataset.u === "liste") zurueck(); else if (b?.dataset.seite) oeffne(missionsSeite(p, b.dataset.seite, zurueck)); } };
}
const STUFEN = ["Normal", "Schwer", "Richtig schwer"];
export function missionsSeite(p, id, zurueck) {
  const m = MISSIONEN[id], key = `mission:${id}`, darf = EIGENE.filter((c) => !m.nur || m.nur.includes(c));
  let stand = "vor", stufe = Math.min(3, sterne(key) + 1), champ = darf.includes(p.setup.champion) ? p.setup.champion : darf[0], l = [], halt = null, plus = 0, text = "";
  const siege = () => l.filter(Boolean).length;
  const runde = () => {
    halt?.(); stand = "spiel"; neu(false);
    halt = spiele(suche("#m-feld"), { ...m, id }, bauWelt(id, champ, stufe), (gut, t) => {
      l.push(gut); text = t;
      const vorbei = siege() >= m.noetig || l.length - siege() > m.runden - m.noetig;
      if (vorbei) { plus = siege() >= m.noetig ? merkeSterne(key, stufe) : 0; stand = "aus"; return neu(false); }
      suche("#m-stand").innerHTML = punkte(l, m.runden);
      const d = suche("#s-danach"); d.innerHTML = `<div class="q-danach" role="status"><div class="erklaer schmal">${figur(m.wer)}<div><p><b>${gut ? "Geschafft!" : "Das war knapp."}</b> ${esc(t)}</p></div></div><button type="button" class="haupt" data-u="weiter">Nächste Runde</button></div>`;
      d.querySelector("button").focus({ preventScroll: true }); d.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  };
  return { titel: m.titel, farbe: m.farbe, zu: () => { halt?.(); stand = "zu"; p.fertig?.(); },
    male: () => {
      if (stand === "vor") return `<div class="erklaer">${figur(m.wer)}<div><h3>${esc(m.ziel)}</h3><p>${esc(m.tipp[champ] || m.tipp.alle)}</p></div></div>
        <div class="stufen" role="group" aria-label="Stufe">${STUFEN.map((s, i) => `<button type="button" data-stufe="${i + 1}" data-fokus="s${i}" aria-pressed="${i + 1 === stufe}">${sternzeile(i + 1, i + 1)}<b>${s}</b></button>`).join("")}</div>
        <button type="button" class="haupt" data-u="los">Los!</button>
        <h3>Mit wem spielst du?</h3><div class="m-champs" role="group" aria-label="Champion">${darf.map((c) => `<button type="button" data-champ="${c}" data-fokus="${c}" aria-pressed="${c === champ}" aria-label="${c}"><img src="bilder/riot/gross-${c.toLowerCase()}.webp" alt=""></button>`).join("")}</div>
        <ul class="m-koennen">${["q", "w", "e", "r", "f"].map((t) => `<li>${bildVon(champ, t)}<p><b>${t.toUpperCase()}</b> ${t === "f" ? "Blitz: ein Sprung zur Rettung" : esc(KOENNEN[champ][t])}</p></li>`).join("")}</ul>${champ === "Vex" ? '<p>Leuchtet dein Rand, macht dein nächster Treffer mit Q, W oder E Angst.</p>' : ""}${m.runden > 1 ? `<p>${m.runden} Runden, ${m.noetig === m.runden ? "du brauchst alle" : `${m.noetig} musst du schaffen`}.</p>` : ""}<button type="button" class="leise" data-u="liste">Andere Mission</button>`;
      if (stand === "aus") {
        const gut = siege() >= m.noetig;
        return `<div class="q-ende">${figur(gut ? m.wer : "twi")}${sternzeile(gut ? stufe : 0)}<b class="klein">${gut ? eins(["Geschafft!", "Mission erfüllt!", "Stark!"]) : "Gleich nochmal?"}</b><p>${esc(text)}</p>${herzchen(plus)}${gut && stufe < 3 ? `<button type="button" class="haupt" data-u="hoeher">Stufe „${STUFEN[stufe]}“</button><button type="button" class="leise" data-u="los">Nochmal</button>` : '<button type="button" class="haupt" data-u="los">Nochmal</button>'}<button type="button" class="leise" data-u="${gut ? "liste" : "vor"}">${gut ? "Andere Mission" : "Stufe oder Champion ändern"}</button></div>`;
      }
      return `${m.runden > 1 ? `<div id="m-stand">${punkte(l, m.runden)}</div>` : ""}<div id="m-feld"></div><div id="s-danach"></div>`;
    },
    klick: (b) => {
      const u = b?.dataset.u;
      if (b?.dataset.stufe) { stufe = Number(b.dataset.stufe); neu(); } else if (b?.dataset.champ) { champ = b.dataset.champ; neu(); }
      else if (u === "los" || u === "hoeher") { if (u === "hoeher") stufe++; l = []; runde(); } else if (u === "weiter") runde(); else if (u === "vor") { stand = "vor"; neu(false); }
      else if (u === "liste") { halt?.(); oeffne(missionsListe(p, zurueck)); }
    } };
}
