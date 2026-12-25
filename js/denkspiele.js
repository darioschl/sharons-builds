// Übungen für Karte und Kopf: Augen stellen, sichere Wege, Blitz merken, schnelle Entscheidungen, Reihenfolge, Fehlerbilder und Kombos.
import { esc } from "./ansicht.js";
import { portraet } from "./bilder.js";
import { zeichen } from "./zeichen.js";
import { auge, kopf, PLAETZE, szene } from "./szenen.js";
import { eins, misch, serie, suche, takt, zufall } from "./helfer.js";
import { kartenbild, wo } from "./karte.js";

const NAMEN = { vorne: ["Darius", "Garen", "Malphite", "Sett", "Aatrox"], wald: ["Warwick", "Vi", "Lee Sin", "Master Yi", "Jarvan IV", "Hecarim"], mitte: ["Ahri", "Lux", "Zed", "Syndra", "Yasuo", "Katarina"], schuetze: ["Draven", "Caitlyn", "Ashe", "Jhin", "Ezreal"], helfer: ["Leona", "Thresh", "Blitzcrank", "Nami", "Lulu"] };
const team = () => Object.values(NAMEN).map(eins), uhr = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// ---------- Augen stellen: Danach kommen die Gegner wirklich ----------
const ZIELE = {
  drache: { frage: "Gleich kommt der Drache. Stell zwei Augen, damit ihr sie früh seht.", ort: PLAETZE.drache, wege: [[[150, 90], [128, 116], [142, 146], [159, 169]], [[204, 88], [188, 122], [178, 150], [159, 169]], [[222, 140], [208, 178], [186, 184], [159, 169]], [[150, 90], [122, 122], [118, 160], [138, 180], [159, 169]]] },
  baron: { frage: "Die Gegner wollen zum Baron. Stell zwei Augen, die sie verraten.", ort: PLAETZE.baron, wege: [[[150, 90], [124, 108], [102, 92], [82, 72]], [[146, 34], [118, 50], [102, 66], [82, 72]], [[92, 20], [56, 26], [52, 52], [82, 72]], [[150, 90], [122, 122], [92, 112], [70, 92], [82, 72]]] },
  lane: { frage: "Jinx steht unten weit vorne. Stell zwei Augen, die sie vor einem Gank warnen.", ort: [212, 196], wege: [[[186, 90], [182, 126], [190, 164], [212, 196]], [[226, 60], [221, 110], [220, 150], [212, 196]], [[150, 100], [146, 146], [170, 178], [212, 196]], [[128, 118], [126, 166], [152, 204], [212, 196]]] }
};
const SICHT = 17, TEMPO = 5.4; // Punkte je Sekunde, ungefähr wie im Spiel
function augenAufgabe() {
  const art = eins(Object.keys(ZIELE)), z = ZIELE[art], wer = misch([eins(NAMEN.wald), eins(NAMEN.mitte), eins(NAMEN.vorne), eins(NAMEN.helfer)]).slice(0, 3), wege = [...misch(z.wege).slice(0, 2), eins(z.wege)], augen = [];
  let halt = null;
  const lang = (w) => w.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - w[i][0], p[1] - w[i][1]), 0);
  const stelle = (w, d) => { for (let i = 1; i < w.length; i++) { const l = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); if (d <= l) return [w[i - 1][0] + ((w[i][0] - w[i - 1][0]) * d) / l, w[i - 1][1] + ((w[i][1] - w[i - 1][1]) * d) / l]; d -= l; } return w.at(-1); };
  const marke = art === "lane" ? kopf("adc", ...z.ort, 0, "", 10) : `<circle class="trefferkreis" cx="${z.ort[0]}" cy="${z.ort[1]}" r="16"/>`, bildAugen = () => augen.map(([x, y]) => `<circle class="augenkreis" cx="${x}" cy="${y}" r="${SICHT}"/>${auge(x, y, false)}`).join("");
  return { wer: "polina", html: () => `<h3 class="q-frage links">${esc(z.frage)}</h3>${kartenbild({ innen: marke, tippen: true })}<p class="mitte" id="a-text">Tipp zweimal auf die Karte. Ein Auge verschwindet wieder, wenn du drauf tippst.</p><button type="button" class="haupt" data-n="los" disabled>Noch zwei Augen</button>`,
    da: (feld) => { const s = feld.querySelector("#k-bild"); s.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!s.classList.contains("tippbar")) return; const [x, y] = wo(s, e), i = augen.findIndex((a) => Math.hypot(a[0] - x, a[1] - y) < 13); if (i >= 0) augen.splice(i, 1); else if (augen.length < 2) augen.push([Math.max(8, Math.min(232, x)), Math.max(8, Math.min(232, y))]); s.querySelector(".k-nadel").innerHTML = bildAugen(); const b = feld.querySelector("[data-n]"); b.disabled = augen.length < 2; b.textContent = ["Noch zwei Augen", "Noch ein Auge", "Gegner kommen lassen"][augen.length]; }); },
    klick: (b, fertig) => {
      if (b.dataset.n !== "los") return;
      const s = suche("#k-bild"), o = s.querySelector(".k-nadel"), t0 = suche("#a-text"); s.classList.remove("tippbar"); b.remove();
      const l = wege.map((w, i) => ({ w, n: wer[i], d: -i * 16 - zufall(0, 8), ganz: lang(w), seit: null }));
      let t = 0;
      halt = takt((dt) => {
        t += dt; let koepfe2 = "";
        for (const g of l) {
          g.d += dt * TEMPO * 5; const [x, y] = stelle(g.w, Math.max(0, Math.min(g.ganz, g.d)));
          if (g.seit === null && g.d > 0 && augen.some((a) => Math.hypot(a[0] - x, a[1] - y) < SICHT)) g.seit = Math.max(0, (g.ganz - g.d) / TEMPO);
          if (g.seit !== null || g.d >= g.ganz) koepfe2 += `<path class="spurweg" d="M${g.w.map((p) => p.join(" ")).join("L")}"/>${kopf(g.n, x, y, 1, "", 9)}`;
        }
        o.innerHTML = bildAugen() + koepfe2;
        if (l.every((g) => g.d >= g.ganz)) {
          halt(); const frueh = l.filter((g) => g.seit >= 3.5), g = frueh.length >= 2;
          t0.innerHTML = l.map((x) => `<span class="gesehen ${x.seit >= 3.5 ? "gut" : ""}">${portraet(x.n)}${x.seit === null ? "nie gesehen" : `${Math.round(x.seit)} Sek. vorher`}</span>`).join("");
          fertig(g, g ? (frueh.length === 3 ? "Keiner kam unbemerkt durch." : "Zwei von drei hast du früh gesehen. Das reicht, um rechtzeitig wegzugehen.") : augen.some((a) => Math.hypot(a[0] - z.ort[0], a[1] - z.ort[1]) < 22) ? "Direkt am Ziel ist ein Auge zu spät dran. Stell es ein Stück weiter raus, dorthin, wo sich die Wege treffen." : "Sie kamen woanders lang. Gute Plätze sind Stellen, an denen mehrere Wege zusammenlaufen.", frueh.length === 3 ? "Alle gesehen!" : g ? "Gut gestellt!" : "Überrascht worden.");
        }
      });
    }, zu: () => halt?.() };
}

// ---------- Wo ist es gerade sicher? ----------
const STELLEN = [["Welle oben", 24, 84], ["Welle oben", 60, 24], ["Welle in der Mitte", 120, 120], ["Welle in der Mitte", 98, 142], ["Welle unten", 176, 218], ["Welle unten", 217, 170], ["Krabbe oben", 72, 88], ["Krabbe unten", 172, 154], ["Wölfe", 60, 132], ["Raptoren", 112, 158], ["Rotes Lager", 126, 190]];
const LAUF = 5.4; // so weit kommt ein Champion je Sekunde auf der Karte
export function sicherRunde() {
  for (let v = 0; v < 400; v++) {
    const namen = misch(team()), gegner = namen.map((n, i) => ({ n, x: zufall(20, 225), y: zufall(16, 220), seit: i < 2 ? 0 : i === 2 ? Math.round(zufall(4, 8)) : Math.round(zufall(8, 16)) })).filter((_, i) => i < 4);
    const orte = misch(STELLEN).filter((o, i, l) => l.findIndex((p) => Math.hypot(p[1] - o[1], p[2] - o[2]) < 30) === i).slice(0, 5);
    if (orte.length < 5 || gegner.some((g) => g.x + (240 - g.y) < 130)) continue;
    const luft = orte.map(([, x, y]) => Math.min(...gegner.map((g) => Math.hypot(g.x - x, g.y - y) - 26 - g.seit * LAUF)));
    const sicher = luft.filter((d) => d > 9).length;
    if (luft.some((d) => d > -9 && d <= 9) || sicher < 1 || sicher > 3 || gegner.some((g) => orte.some(([, x, y]) => Math.hypot(g.x - x, g.y - y) < 19)) || gegner.some((g, i) => gegner.some((h, j) => j < i && Math.hypot(g.x - h.x, g.y - h.y) < 24))) continue;
    return { gegner, orte: orte.map((o, i) => ({ n: o[0], x: o[1], y: o[2], sicher: luft[i] > 9 })) };
  }
  return null;
}
function sicherAufgabe() {
  const r = sicherRunde(), an = new Set();
  if (!r) return folgeAufgabe({ folge: [["Du bist fertig mit Einkaufen.", ["Karte anschauen", "Loslaufen", "Auge stellen", "Welle holen"], ""]] });
  const muenze = (o, i, k = "") => `<g class="muenze ${an.has(i) ? "an" : ""} ${k}" data-ort="${i}" transform="translate(${o.x} ${o.y})"><circle r="11.500"/><path d="M-3.500-5h7M-3.500 5h7M0-5V5"/></g>`;
  const gesichter = (weit) => r.gegner.map((g) => `${weit ? `<circle class="lauf" cx="${g.x}" cy="${g.y}" r="${26 + g.seit * LAUF}"/>` : ""}<g class="${g.seit ? "geist" : ""}">${kopf(g.n, g.x, g.y, 1, "", 9)}</g>${g.seit ? `<g class="zettel" transform="translate(${g.x} ${g.y - 17})"><rect x="-22" y="-8" width="44" height="16" rx="8"/><text y="4">vor ${g.seit}s</text></g>` : ""}`).join("");
  return { wer: "polina", html: () => `<h3 class="q-frage links">Wo kannst du dir gerade sicher Gold holen? Tipp alle sicheren Plätze an.</h3>${kartenbild({ innen: `<g class="k-gegner">${gesichter(false)}</g><g class="k-gold">${r.orte.map((o, i) => muenze(o, i)).join("")}</g>` })}<p class="mitte">Blasse Gegner sind verschwunden. Die Zahl sagt, vor wie vielen Sekunden.</p><button type="button" class="haupt" data-n="ok">Fertig</button>`,
    da: (feld) => feld.querySelector(".k-gold").addEventListener("pointerdown", (e) => { const g = e.target.closest("[data-ort]"); if (!g || g.classList.contains("zu")) return; e.preventDefault(); const i = Number(g.dataset.ort); if (!an.delete(i)) an.add(i); g.classList.toggle("an", an.has(i)); }),
    klick: (b, fertig) => {
      if (b.dataset.n !== "ok") return; b.remove();
      suche(".k-gegner").innerHTML = gesichter(true); suche(".k-gold").innerHTML = r.orte.map((o, i) => muenze(o, i, `zu ${o.sicher ? "ok" : "ne"}`)).join("");
      const falsch = r.orte.filter((o, i) => an.has(i) && !o.sicher), fehlt = r.orte.filter((o, i) => !an.has(i) && o.sicher);
      fertig(!falsch.length && !fehlt.length, falsch.length ? `Aufpassen: ${falsch[0].n} liegt in Reichweite. Der rote Kreis zeigt, wie weit sie in der Zeit kommen.` : fehlt.length ? `${fehlt[0].n} wäre auch sicher gewesen. Dort liegt gerade freies Gold.` : "Der rote Kreis zeigt, wie weit sie in der Zeit kommen. Du bleibst schön draußen.", falsch.length ? "Das wäre gefährlich." : fehlt.length ? "Sicher, aber nicht alles." : undefined);
    } };
}

// ---------- Wer hat keinen Blitz? ----------
function blitzAufgabe(nr) {
  const l = team(), start = Math.round(zufall(5, 9)) * 60, jetzt = start + 390 + Math.round(zufall(0, 6)) * 10, ANDER = ["Entzünden", "Heilen", "Erschöpfen", "die Ult"];
  let halt = null, zeigt = -1, stand = "film", uhrzeit = start;
  const wer = misch(l), ereignisse = [{ n: wer[0], t: jetzt - Math.round(zufall(320, 380)), blitz: true }, { n: wer[1], t: jetzt - Math.round(zufall(60, 270)), blitz: true }, { n: wer[2], t: jetzt - Math.round(zufall(60, 250)), blitz: false }, { n: wer[3], t: jetzt - Math.round(zufall(40, 280)), blitz: Math.random() < 0.65 }, ...(nr > 1 ? [{ n: wer[0], t: jetzt - Math.round(zufall(30, 160)), blitz: false }] : [])].sort((a, b) => a.t - b.t);
  const ohne = new Set(ereignisse.filter((e) => e.blitz && jetzt - e.t < 300).map((e) => e.n)), an = new Set(), DAUER = [2.6, 2.4, 2.2, 2, 1.8][Math.min(4, nr)];
  const frage = () => `<h3 class="q-frage links">Es ist ${uhr(jetzt)}. Wer hat gerade keinen Blitz?</h3><div class="gesichter q-wahl">${l.map((n) => `<button type="button" data-wer="${esc(n)}" aria-pressed="false">${portraet(n)}<span>${esc(n)}</span></button>`).join("")}</div><button type="button" class="haupt" data-n="ok">Fertig</button>`;
  return { wer: "twi", html: () => `<div class="ticker"><b class="t-uhr">${uhr(start)}</b><div class="t-was"><p>Merk dir, wer Blitz benutzt. Er ist erst nach fünf Minuten wieder da.</p></div></div><div id="b-frage"></div>`,
    da: () => { let t = -1.6; halt = takt((dt) => { t += dt; const i = Math.floor(t / DAUER); if (t < 0 || i === zeigt) return; zeigt = i; const o = suche(".t-was"), e = ereignisse[i]; if (e) { suche(".t-uhr").textContent = uhr(e.t); o.innerHTML = `<div class="t-karte${e.blitz ? " blitzt" : ""}">${portraet(e.n)}<span><b>${esc(e.n)}</b> benutzt ${e.blitz ? "Blitz" : eins(ANDER)}</span>${e.blitz ? zeichen("blitz") : ""}</div>`; } else { halt(); suche(".ticker").remove(); suche("#b-frage").innerHTML = frage(); } }); },
    klick: (b, fertig) => {
      if (b.dataset.wer) { const n = b.dataset.wer; if (!an.delete(n)) an.add(n); b.setAttribute("aria-pressed", an.has(n)); return; }
      if (b.dataset.n !== "ok") return; b.remove();
      suche("#b-frage").querySelectorAll("[data-wer]").forEach((x) => { x.disabled = true; x.className = ohne.has(x.dataset.wer) ? "ok" : an.has(x.dataset.wer) ? "ne" : ""; });
      const wieder = ereignisse.find((e) => e.blitz && jetzt - e.t >= 300);
      fertig(l.every((n) => ohne.has(n) === an.has(n)), `${ereignisse.filter((e) => ohne.has(e.n) && e.blitz).map((e) => `${e.n} hat um ${uhr(e.t)} geblitzt, das ist erst ${Math.floor((jetzt - e.t) / 60)} Min. her`).join(". ")}. ${wieder ? `${wieder.n} hat seinen seit ${uhr(wieder.t + 300)} wieder.` : ""}`);
    }, zu: () => halt?.() };
}

// ---------- Rein oder raus? ----------
const wert = (p) => (0.3 + 0.7 * p.hp) * (1 + 0.07 * (p.lvl - 6)) * (p.ult ? 1.28 : 1);
export function reinRunde() {
  for (;;) {
    const a = 1 + Math.floor(Math.random() * 3), b = Math.max(1, Math.min(4, a + Math.floor(zufall(-1, 2)))), lvl = Math.round(zufall(5, 13)), p = (n) => ({ n, hp: eins([1, 0.85, 0.7, 0.5, 0.35, 0.2]), lvl: lvl + Math.round(zufall(-1.4, 1.4)), ult: lvl > 5 && Math.random() < 0.55 });
    const wir = ["du", ...misch(["Jinx", "Vi", "Garen"]).slice(0, a - 1)].map(p), sie = misch(team()).slice(0, b).map(p), turm = eins([null, null, "wir", "sie"]), fehlt = Math.random() < 0.3 && b < 4 ? 5 - b : 0;
    const w = wir.reduce((s, x) => s + wert(x), 0) + (turm === "wir" ? 0.7 : 0), g = sie.reduce((s, x) => s + wert(x), 0) + (turm === "sie" ? 0.8 : 0) + (fehlt >= 3 ? 0.35 : 0), v = w / g;
    if (v < 1.3 && v > 0.77) continue;
    const rein = v > 1, d = [[`Ihr seid ${wir.length} gegen ${sie.length}.`, wir.length !== sie.length && (wir.length > sie.length) === rein], ["Ihr Turm hilft ihnen.", turm === "sie" && !rein], ["Euer Turm hilft mit.", turm === "wir" && rein], ["Ihr habt viel mehr Leben.", rein && wir.reduce((s, x) => s + x.hp, 0) / wir.length > sie.reduce((s, x) => s + x.hp, 0) / sie.length + 0.2], ["Ihr habt viel weniger Leben.", !rein && wir.reduce((s, x) => s + x.hp, 0) / wir.length < sie.reduce((s, x) => s + x.hp, 0) / sie.length - 0.2], ["Ihr habt mehr Ults bereit.", rein && wir.filter((x) => x.ult).length > sie.filter((x) => x.ult).length], ["Sie haben mehr Ults bereit.", !rein && wir.filter((x) => x.ult).length < sie.filter((x) => x.ult).length], [`${fehlt} Gegner fehlen auf der Karte.`, !rein && fehlt >= 3]].filter(([, x]) => x).map(([t]) => t);
    if (d.length) return { wir, sie, turm, fehlt, rein, warum: d.slice(0, 2).join(" ") };
  }
}
function reinAufgabe(p, nr) {
  const r = reinRunde(), zeit = Math.max(4, 7 - nr * 0.35), c = p.setup.champion; let halt = null, t = 0;
  const reihe = (l, s) => `<div class="aufstellung ${s ? "rot" : "blau"}"><b>${s ? "Gegner" : "Ihr"}${r.turm === (s ? "sie" : "wir") ? " am Turm" : ""}</b><ul>${l.map((x) => `<li>${portraet(x.n === "du" ? c : x.n)}<span><b>${x.n === "du" ? "Du" : esc(x.n)}</b><i class="hp" style="--h:${x.hp}"></i>Level ${x.lvl}</span>${x.ult ? '<em aria-label="Ult bereit">R</em>' : ""}</li>`).join("")}</ul></div>`;
  const ende = (rein, b, fertig) => { halt?.(); suche(".schnell").querySelectorAll("[data-rein]").forEach((x) => { x.disabled = true; const s = x.dataset.rein === "1"; x.className = s === r.rein ? "ok" : x === b ? "ne" : ""; }); fertig(rein === r.rein, r.warum, rein === null ? "Zu langsam!" : undefined); };
  return { wer: "berni", html: () => `<div class="schnell"><span class="leiste"><i></i></span><div class="gegenueber">${reihe(r.wir, 0)}${reihe(r.sie, 1)}</div>${r.fehlt ? `<p class="mitte">${r.fehlt} weitere Gegner sind nicht zu sehen.</p>` : ""}<h3 class="q-frage">Rein oder raus?</h3><div class="q-wahl zwei"><button type="button" data-rein="1">Rein!</button><button type="button" data-rein="0">Weg hier!</button></div></div>`,
    da: (_, fertig) => { const l = suche(".schnell .leiste i"); halt = takt((dt) => { t += dt; l.style.width = `${Math.max(0, 1 - t / zeit) * 100}%`; if (t >= zeit) ende(null, null, fertig); }); },
    klick: (b, fertig) => { if (b.dataset.rein !== undefined) ende(b.dataset.rein === "1", b, fertig); }, zu: () => halt?.() };
}

// ---------- In der richtigen Reihenfolge ----------
let folgeDa = [], fehlerDa = [];
const neuer = (l, da) => { const frei = l.map((_, i) => i).filter((i) => !da.includes(i)), i = eins(frei.length ? frei : l.map((_, k) => k)); da.push(i); if (da.length > l.length - 3) da.shift(); return l[i]; };
function folgeAufgabe(A, S) {
  // Manchmal kommen die Zeiten der Runde dran
  let [frage, schritte, warum] = neuer(A.folge, folgeDa);
  if (S?.plan && Math.random() < 0.22) { const zeiten = [...new Map(S.plan.map((x) => [x[1], x])).values()], w = misch(zeiten.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b).map((i) => zeiten[i]); if (new Set(w.map((x) => x[0])).size === 4) { frage = "Was passiert in einer Runde zuerst?"; schritte = w.map((x) => x[1]); warum = `${w.map((x) => `${x[1]} um ${x[0]}`).join(", ")}.`; } }
  const l = misch(schritte), dran = [];
  return { wer: "twi", html: () => `<h3 class="q-frage links">${esc(frage)}</h3><p>Tipp die Schritte in der richtigen Reihenfolge an.</p><ol class="folge">${l.map((t, i) => `<li><button type="button" data-schritt="${i}"><i></i>${esc(t)}</button></li>`).join("")}</ol>`,
    klick: (b, fertig) => {
      if (b.dataset.schritt === undefined) return;
      const i = Number(b.dataset.schritt), o = b.closest("ol"), k = dran.indexOf(i); if (k >= 0) dran.splice(k, 1); else dran.push(i);
      const zahlen = () => o.querySelectorAll("button").forEach((x) => { const n = dran.indexOf(Number(x.dataset.schritt)); x.querySelector("i").textContent = n < 0 ? "" : n + 1; x.setAttribute("aria-pressed", n >= 0); });
      zahlen(); if (dran.length < l.length) return;
      const gut = dran.every((x, n) => l[x] === schritte[n]);
      o.innerHTML = schritte.map((t, n) => `<li><button type="button" disabled class="${l[dran[n]] === t ? "ok" : "ne"}"><i>${n + 1}</i>${esc(t)}</button></li>`).join("");
      fertig(gut, warum, gut ? undefined : "So herum ist es besser.");
    } };
}

// ---------- Fehler im Bild finden ----------
function fehlerAufgabe(A, c) {
  const [frage, bild, stellen, merk] = neuer(A.fehler, fehlerDa), da = new Set(), LEBEN = 3; let daneben = 0;
  const stand = () => `${da.size} von ${stellen.length} gefunden${daneben ? `, ${daneben}-mal daneben` : ""}`;
  return { wer: "berni", html: () => `<h3 class="q-frage links">${esc(frage)}</h3><div class="suchbild">${szene(bild, c)}</div><p class="mitte" id="f-stand">${stellen.length === 1 ? "Tipp auf die eine Stelle, die nicht stimmt." : `Tipp auf ${stellen.length} Stellen.`}</p><ul class="gefunden"></ul>`,
    da: (feld, fertig) => {
      const s = feld.querySelector(".suchbild svg"), [, , B, H] = s.getAttribute("viewBox").split(" ").map(Number), liste = feld.querySelector(".gefunden");
      let zu = false;
      s.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (zu) return;
        const r = s.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * B, y = ((e.clientY - r.top) / r.height) * H, i = stellen.findIndex(([a, b, w], k) => !da.has(k) && Math.hypot(a - x, b - y) <= w);
        const male = (k, gut) => s.insertAdjacentHTML("beforeend", `<circle class="gefundenkreis${gut ? "" : " ne"}" cx="${stellen[k][0]}" cy="${stellen[k][1]}" r="${Math.min(30, stellen[k][2])}"/>`);
        if (i >= 0) { da.add(i); male(i, true); liste.insertAdjacentHTML("beforeend", `<li>${esc(stellen[i][3])}</li>`); } else if (!stellen.some(([a, b, w]) => Math.hypot(a - x, b - y) <= w)) { daneben++; s.insertAdjacentHTML("beforeend", `<path class="daneben" d="M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12"/>`); }
        suche("#f-stand").textContent = stand();
        if (da.size === stellen.length || daneben >= LEBEN) { zu = true; stellen.forEach(([, , , t], k) => { if (!da.has(k)) { male(k, false); liste.insertAdjacentHTML("beforeend", `<li class="ne">${esc(t)}</li>`); } }); fertig(da.size === stellen.length && daneben <= 1, merk, da.size === stellen.length ? (daneben > 1 ? "Gefunden, mit etwas Raten." : "Alles gefunden!") : "Da war noch was."); }
      });
    } };
}

// ---------- Kombo aus dem Kopf ----------
function komboAufgabe(p, nr) {
  const alle = Object.entries(p.S.guides), eigene = alle.filter(([k]) => k.startsWith(p.setup.champion)), [name, g] = eins(nr % 3 === 2 ? alle : eigene.length ? eigene : alle), c = Object.keys(p.S.champions).find((x) => name.startsWith(x)), [folge, text] = eins(g.kombos), soll = folge.split(" "), ZEIT = Math.max(1.7, 3.4 - nr * 0.25) + soll.length * 0.35;
  let halt = null, i = 0, t = 0, laeuft = false, aus = null;
  const bild = (k) => `<img src="bilder/faehigkeiten/${c.toLowerCase()}-${k.toLowerCase()}.webp" alt="">`;
  const drueck = (k, fertig) => {
    if (!laeuft) return; const b = suche(`.klavier [data-k="${k}"]`);
    if (k === soll[i]) { suche(".kombozeile").children[i].innerHTML = bild(k); i++; b.classList.remove("puff"); void b.offsetWidth; b.classList.add("puff"); if (i === soll.length) { laeuft = false; fertig(true, `${text} Du hast ${t.toFixed(1).replace(".", ",")} Sekunden gebraucht.`, t < soll.length * 0.45 ? "Blitzschnell!" : "Sitzt!"); } }
    else { laeuft = false; b.classList.add("ne"); fertig(false, `Richtig ist ${soll.join(", ")}. ${text}`, "Falsche Taste."); }
  };
  const taste = (e) => { const k = e.key?.toUpperCase(); if ("QWER".includes(k) && k.length === 1 && !e.repeat) aus?.(k); };
  return { wer: "berni", html: () => `<h3 class="q-frage links">${esc(c)}: Merk dir die Kombo!</h3><div class="kombozeile">${soll.map((k) => `<span>${bild(k)}<kbd>${k}</kbd></span>`).join("")}</div><span class="leiste zeitleiste"><i></i></span><div class="klavier">${["Q", "W", "E", "R"].map((k) => `<button type="button" data-k="${k}" disabled>${bild(k)}<kbd>${k}</kbd></button>`).join("")}</div>`,
    da: (feld, fertig) => {
      const l = feld.querySelector(".zeitleiste i"), z = feld.querySelector(".kombozeile"); aus = (k) => drueck(k, fertig); document.addEventListener("keydown", taste);
      feld.querySelector(".klavier").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-k]"); if (b) { e.preventDefault(); drueck(b.dataset.k, fertig); } });
      let vor = 1.1 + soll.length * 0.4;
      halt = takt((dt) => {
        if (vor > 0) { if ((vor -= dt) > 0) return; laeuft = true; z.innerHTML = soll.map(() => "<span>?</span>").join(""); feld.querySelector("h3").textContent = "Jetzt du!"; feld.querySelectorAll("[data-k]").forEach((b) => { b.disabled = false; }); }
        if (!laeuft) return; t += dt; l.style.width = `${Math.max(0, 1 - t / ZEIT) * 100}%`;
        if (t > ZEIT) { laeuft = false; fertig(false, `Richtig ist ${soll.join(", ")}. ${text}`, "Zu langsam!"); }
      });
    }, klick: () => {}, zu: () => { halt?.(); document.removeEventListener("keydown", taste); } };
}

// ---------- Alles, was es gibt ----------
export const DENKEN = {
  augen: { titel: "Augen stellen", text: "Dann kommen sie wirklich", farbe: "lila", zeichen: "auge", wer: "polina", N: 4, marken: [4, 3, 2], zieh: () => augenAufgabe(), start: ["Zwei Augen, drei Gegner", "Stell deine Augen auf die Karte. Danach laufen drei Gegner los, und du siehst, wen deine Augen früh genug verraten."], lob: ["An dir kommt keiner vorbei!", "Richtig gute Plätze.", "Ein Anfang. Stell sie dorthin, wo sich Wege treffen.", "Ein Auge direkt am Ziel kommt zu spät. Geh ein Stück weiter raus."] },
  sicher: { titel: "Wo ist es sicher?", text: "Gold holen ohne Gefahr", farbe: "minze", zeichen: "herz", wer: "polina", N: 5, marken: [4, 3, 2], zieh: () => sicherAufgabe(), start: ["Freies Gold", "Überall liegt Gold, aber einige Gegner fehlen. Rechne kurz: Wo könnten sie schon sein? In zehn Sekunden kommt man ungefähr von der Mitte bis zur Drachengrube."], lob: ["Du holst dir alles und stirbst nie!", "Sehr gut gerechnet.", "Schon ganz gut. Achte auf die Sekunden.", "Je länger einer fehlt, desto weiter kann er sein."] },
  rein: { titel: "Rein oder raus?", text: "Entscheiden in Sekunden", farbe: "beere", zeichen: "blitz", wer: "berni", N: 10, marken: [9, 7, 5], zieh: (p, i) => reinAufgabe(p, i), start: ["Schnelle Entscheidungen", "Du siehst beide Seiten nur ein paar Sekunden. Zähl die Leute, schau auf Leben, Ults und Türme. Dann: rein oder weg!"], lob: ["Eiskalt und immer richtig!", "Du hast ein richtig gutes Gefühl dafür.", "Das wird! Zähl immer zuerst die Leute.", "Schau erst auf die Anzahl, dann auf das Leben."] },
  blitz: { titel: "Wer hat keinen Blitz?", text: "Merken und rechnen", farbe: "butter", zeichen: "uhr", wer: "twi", N: 4, marken: [4, 3, 2], zieh: (p, i) => blitzAufgabe(i), start: ["Gedächtnis-Training", "Ich zeige dir, wer wann Blitz benutzt. Nach fünf Minuten ist er wieder da. Wer ohne Blitz ist, ist leichte Beute."], lob: ["Dir entgeht kein Blitz!", "Fast perfekt gemerkt.", "Ganz gut! Merk dir nur die Blitze, nicht den Rest.", "Schreib in der echten Runde die Uhrzeit in den Chat, dann musst du sie dir nicht merken."] },
  folge: { titel: "Was kommt zuerst?", text: "Schritte sortieren", farbe: "eis", zeichen: "blatt", wer: "twi", N: 5, marken: [5, 4, 2], zieh: (p) => folgeAufgabe(p.A, p.S), start: ["Eins nach dem anderen", "Alles Richtige in der falschen Reihenfolge hilft auch nicht. Bring die Schritte in Ordnung."], lob: ["Dein Plan steht!", "Fast alles in der richtigen Reihenfolge.", "Gar nicht so leicht, oder? Weiter so.", "Denk dich in die Runde rein: Was brauchst du, bevor das andere geht?"] },
  fehler: { titel: "Finde die Fehler", text: "Was läuft hier schief?", farbe: "pfirsich", zeichen: "krone", wer: "berni", N: 4, marken: [4, 3, 2], zieh: (p) => fehlerAufgabe(p.A, p.setup.champion), start: ["Suchbild", "In jedem Bild macht euer Team etwas falsch. Tipp auf die Stellen. Dreimal daneben, und die Auflösung kommt."], lob: ["Du siehst sofort, was nicht stimmt!", "Sehr aufmerksam.", "Gut hingeschaut. Such zuerst nach dem, der allein ist.", "Frag dich bei jedem: Steht der richtig? Hat er Hilfe?"] },
  kombo: { titel: "Kombo-Klavier", text: "Q, W, E, R aus dem Kopf", farbe: "lila", zeichen: "stern", wer: "berni", N: 6, marken: [6, 5, 3], zieh: (p, i) => komboAufgabe(p, i), start: ["Spiel deine Kombo", "Kurz merken, dann schnell nachspielen. Am Computer geht es auch mit den Tasten Q, W, E und R."], lob: ["Deine Finger können das im Schlaf!", "Richtig flott.", "Schon gut! Noch ein paar Mal, dann sitzt es.", "Sag dir die Buchstaben laut vor, dann bleiben sie hängen."] }
};
export const denkSterne = () => Object.keys(DENKEN);
export const denkAufgabe = (p, id, nr = 2) => DENKEN[id].zieh(p, nr);
export function denkReihe(p, id, zurueck) { const d = DENKEN[id]; return serie({ id, titel: d.titel, farbe: d.farbe, wer: d.wer, start: d.start, N: d.N, marken: d.marken, lob: d.lob, zieh: (i) => d.zieh(p, i), zurueck, zu: () => p.fertig?.() }); }
