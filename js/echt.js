// Aufgaben aus Sharons eigenen Runden. Die Szenen kommen aus dem Verlauf, den Riot zu jeder Runde aufzeichnet (momente.json).
import { esc } from "./ansicht.js";
import { figur } from "./figuren.js";
import { portraet } from "./bilder.js";
import { kopf, PLAETZE } from "./szenen.js";
import { auswahl, eins, misch, serie, sterne, sternzeile } from "./helfer.js";
import { gegend, kartenbild, koepfe, nadelAufgabe } from "./karte.js";
import { oeffne } from "./blatt.js";
import { sichere } from "./stand.js";

const TAG = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", timeZone: "UTC" });
const minute = (t) => `Minute ${Math.max(1, Math.round(t / 60))}`;
const woher = (m) => `<p class="woher">${portraet(m.c)}<span><b>Deine Runde vom ${TAG.format(new Date(`${m.tag}T12:00:00Z`))}</b>Du als ${esc(m.c)}, ${minute(m.t)}</span></p>`;
const gold = (x) => `${x.toFixed(1).replace(".", ",")}k`;

// ---------- Die einzelnen Arten ----------
export const ART = {
  jagd: (m) => {
    const [a, b, c] = m.spur, stufe = (p, n) => `<g class="spur" transform="translate(${p[0]} ${p[1]})"><circle r="8.500"/><text y="4.500">${n}</text></g>`;
    return nadelAufgabe({ wer: "twi", kopfzeile: woher(m), frage: `Wo ist ${m.wer} gerade?`, seite: m.s, ziel: m.da, weit: 42, knopf: "Hier ist er!",
      innen: `<path class="spurweg" d="M${a}L${b}L${c}"/>${stufe(a, 3)}${stufe(b, 2)}${stufe(c, 1)}${koepfe(m.w, m.g, m.c, 9)}`,
      unten: `<p class="legende">${portraet(m.wer)}<span>So lief ${esc(m.wer)}, der Jungler der Gegner, bisher: Die Zahl sagt, vor wie vielen Minuten er dort war.</span></p>`,
      loese: (d) => [`${m.wer} war ${gegend(...m.da, m.s)}. ${d <= 42 ? "Genau so ahnst du einen Gank, bevor er kommt." : "Schau, wo er zuletzt war und welche Hälfte er noch nicht besucht hat."}`, kopf(m.wer, ...m.da, 1, "", 12)] });
  },
  knall: (m) => nadelAufgabe({ wer: "polina", kopfzeile: woher(m), frage: `In ${m.in} Sekunden knallt es. Wo?`, seite: m.s, ziel: m.da, weit: 38, knopf: "Dort!", innen: koepfe(m.w, m.g, m.c, 9),
    unten: '<p class="mitte">Du siehst diesmal alle zehn. Wer läuft auf wen zu?</p>',
    loese: (d) => [`Der Kampf war ${gegend(...m.da, m.s)}, dort fielen ${m.n}. ${d <= 38 ? "Du liest die Karte wie ein Profi." : "Such die Stelle, an der beide Teams gerade mehr werden."}`, `<path class="knall" transform="translate(${m.da[0]} ${m.da[1]})" d="M0-17l4 9 9-5-3 9 9 4-9 4 3 9-9-5-4 9-4-9-9 5 3-9-9-4 9-4-3-9 9 5z"/>`] }),
  ziel: (m) => {
    const w = { drache: "der Drache", ahnen: "der Ahnendrache", baron: "der Baron" }[m.was], p = PLAETZE[m.was === "baron" ? "baron" : "drache"], [a, b] = m.nah;
    const text = `Dort standen ${a} von euch und ${b === 1 ? "ein Gegner" : `${b} Gegner`}. ${(a > b) === !!m.sieg && a !== b ? "Meistens bekommt ihn die Seite, die zuerst mit mehr Leuten da ist." : "Diesmal lief es anders, als die Karte es verspricht. Auch das passiert."}`;
    return { ...auswahl({ wer: "polina", bild: woher(m), frage: `In ${m.in} Sekunden fällt ${w}. An wen?`, klasse: "zwei", wahl: [["An euch", !!m.sieg, text], ["An die Gegner", !m.sieg, text]] }), html() { return `${woher(m)}<h3 class="q-frage links">In ${m.in} Sekunden fällt ${w}. An wen?</h3>${kartenbild({ seite: m.s, innen: `<circle class="trefferkreis" cx="${p[0]}" cy="${p[1]}" r="17"/>${koepfe(m.w, m.g, m.c, 9)}` })}<div class="q-wahl zwei"><button type="button" data-w="0">An euch</button><button type="button" data-w="1">An die Gegner</button></div>`; } };
  },
  kampf: (m) => {
    const [a, b] = m.stand, summe = (l) => l.reduce((s, x) => s + x[2], 0), wer = Math.random() < 0.5 && m.w.length + m.g.length >= 5;
    const reihe = (l, s) => `<div class="aufstellung ${s ? "rot" : "blau"}"><b>${s ? "Gegner" : "Ihr"}</b><ul>${l.map(([n, lvl, g]) => `<li>${portraet(n)}<span><b>${esc(n)}${!s && n === m.c ? " (du)" : ""}</b>Level ${lvl}, ${gold(g)} Gold</span></li>`).join("")}</ul></div>`;
    const bild = `${woher(m)}<div class="gegenueber">${reihe(m.w, 0)}${reihe(m.g, 1)}</div>`, zahl = (n) => ["keiner", "einer", "zwei", "drei", "vier", "fünf"][n] || n, aus = `Am Ende fiel${b > 1 ? "en" : ""} ${zahl(b)} von euch und ${a ? `${zahl(a)} von ihnen` : "keiner von ihnen"}. `, mehr = m.w.length - m.g.length;
    if (wer) return auswahl({ wer: "twi", bild, frage: "Wer fällt in diesem Kampf zuerst?", klasse: "gesichter", knopf: (n) => `${portraet(n)}<span>${esc(n)}</span>`, wahl: [...m.w, ...m.g].map(([n]) => [n, n === m.erster, `${m.erster} fiel zuerst. ${aus}`]) });
    const grund = `${aus}${mehr ? `${mehr > 0 ? "Ihr wart" : "Die Gegner waren"} mehr${(mehr > 0) === (a > b) ? ", und das entscheidet fast immer." : ", gereicht hat es trotzdem nicht."}` : `Bei gleich vielen zählt das Gold: ${gold(summe(m.w))} gegen ${gold(summe(m.g))}.`}`;
    return auswahl({ wer: "twi", bild, frage: "Wer gewinnt diesen Kampf?", klasse: "zwei", wahl: [["Ihr", a > b, grund], ["Die Gegner", b > a, grund]] });
  },
  spur: detektiv, fang: detektiv,
  tab: (m) => {
    const reihen = misch(m.g), soll = [...m.g].sort((x, y) => y[6] - x[6]).slice(0, 3).map((x) => x[0]);
    let l = [];
    const zeile = ([n, k, d, a, cs, lvl]) => `<li><button type="button" data-tab="${esc(n)}">${portraet(n)}<b>${esc(n)}</b><span>${k}/${d}/${a}</span><span>${cs} CS</span><span>Lvl ${lvl}</span><em></em></button></li>`;
    return { wer: "berni", html: () => `${woher(m)}<h3 class="q-frage links">Wer hat am meisten Gold? Tipp die drei Reichsten an, den Reichsten zuerst.</h3><ul class="tabliste">${reihen.map(zeile).join("")}</ul>`,
      klick: (b, fertig) => {
        const n = b.dataset.tab, ul = b.closest("ul"); if (!n) return;
        l = l.includes(n) ? l.filter((x) => x !== n) : [...l, n];
        ul.querySelectorAll("button").forEach((x) => { const i = l.indexOf(x.dataset.tab); x.querySelector("em").textContent = i < 0 ? "" : i + 1; x.setAttribute("aria-pressed", i >= 0); });
        if (l.length < 3) return;
        ul.querySelectorAll("button").forEach((x) => { x.disabled = true; const z = m.g.find((y) => y[0] === x.dataset.tab), i = soll.indexOf(z[0]); x.querySelector("em").textContent = gold(z[6]); x.className = i >= 0 && l[i] === z[0] ? "ok" : l.includes(z[0]) ? "ne" : ""; });
        const r = l.filter((x, i) => soll[i] === x).length;
        fertig(r >= 2, `Am reichsten war ${soll[0]}, dann ${soll[1]} und ${soll[2]}. Ein Kill ist ungefähr so viel wert wie 15 Minions.`, r === 3 ? "Perfekt gelesen!" : r === 2 ? "Fast perfekt!" : undefined);
      } };
  }
};
const SPUR = { allein: "Kein Freund war in der Nähe", zahl: "Die Gegner waren in der Überzahl", tief: "Du warst weit auf ihrer Seite", wund: "Du warst vorher schon angeschlagen", turm: "Ein Turm hat mitgeschossen" };
const FANG = { allein: "@ war ganz allein", zahl: "Ihr wart in der Überzahl", tief: "@ war weit auf eurer Seite", wund: "@ war vorher schon angeschlagen", turm: "Euer Turm hat mitgeschossen" };
const RAT = { allein: "Bleib in Gegenden, in denen jemand helfen kann.", zahl: "Zähl vor jedem Kampf kurz durch.", tief: "Je weiter vorne, desto länger der Heimweg.", wund: "Mit wenig Leben lohnt sich der Heimweg fast immer.", turm: "Halt Abstand zum Turmkreis." };
function detektiv(m) {
  const tod = m.a === "spur", texte = tod ? SPUR : FANG, an = new Set(), alle = Object.keys(texte), t = (k) => texte[k].replace("@", m.wer);
  const opfer = tod ? kopf("du", m.da[0], Math.min(m.da[1], 214), 0, m.c, 11, m.hp / 100) : kopf(m.wer, ...m.da, 1, "", 11, m.hp / 100);
  const bild = `${koepfe(m.w, m.g, tod ? "" : m.c, 9)}<circle class="lupe" cx="${m.da[0]}" cy="${tod ? Math.min(m.da[1], 214) : m.da[1]}" r="25"/>${opfer}`;
  return { wer: "twi", html: () => `${woher(m)}<h3 class="q-frage links">${tod ? `Hier hat es dich erwischt. Was war los?` : `Hier habt ihr ${esc(m.wer)} geschnappt. Warum hat das geklappt?`}</h3>${kartenbild({ seite: m.s, innen: bild })}<p class="legende">${m.taeter.map((n) => portraet(n)).join("")}<span>${tod ? (m.taeter.length > 1 ? "haben dich angegriffen." : "hat dich angegriffen.") : m.taeter.length > 1 ? "waren beteiligt." : "war beteiligt."} Der Balken zeigt das Leben kurz davor.</span></p><p>Tipp alles an, was stimmt.</p><div class="q-wahl spuren">${misch(alle).map((k) => `<button type="button" data-spur="${k}" aria-pressed="false">${esc(t(k))}</button>`).join("")}</div><button type="button" class="haupt" data-spur="ok">Fall lösen</button>`,
    klick: (b, fertig) => {
      const k = b.dataset.spur; if (!k) return;
      if (k !== "ok") { if (!an.delete(k)) an.add(k); b.setAttribute("aria-pressed", an.has(k)); return; }
      const fehlt = m.fakt.filter((x) => !an.has(x)), zuviel = [...an].filter((x) => !m.fakt.includes(x));
      b.parentElement.querySelectorAll("[data-spur]").forEach((x) => { const s = x.dataset.spur; x.disabled = true; if (s !== "ok") x.className = m.fakt.includes(s) ? "ok" : an.has(s) ? "ne" : ""; }); b.remove();
      const rat = tod ? RAT[m.fakt[0]] : "Solche Momente darfst du suchen.";
      fertig(!fehlt.length && !zuviel.length, fehlt.length + zuviel.length ? `${fehlt.length ? `Übersehen: „${fehlt.map(t).join("“ und „")}“. ` : ""}${zuviel.length ? `Nicht gestimmt hat: „${zuviel.map(t).join("“ und „")}“. ` : ""}${rat}` : rat, fehlt.length + zuviel.length ? (fehlt.length + zuviel.length === 1 ? "Fast gelöst." : "Da war noch mehr.") : "Fall gelöst!");
    } };
}

// ---------- Auswählen, ohne dass sich etwas wiederholt ----------
let gesehen = [];
// Früher lag das im selben Fach wie die gesehenen Sticker, eine Liste dort stammt also von hier
try { const g = JSON.parse(localStorage.getItem("sharon-momente")) || JSON.parse(localStorage.getItem("sharon-gesehen")); if (Array.isArray(g)) gesehen = g.filter((x) => typeof x === "string").slice(-160); } catch {}
const key = (m) => `${m.nr}${m.a}${m.t}`;
export function echteAufgabe(M, arten) {
  const passt = M.momente.filter((m) => arten.includes(m.a) && ART[m.a]), art = eins([...new Set(passt.map((m) => m.a))]), l = passt.filter((m) => m.a === art), neu = l.filter((m) => !gesehen.includes(key(m))), m = eins(neu.length ? neu : l);
  gesehen = [...gesehen, key(m)].slice(-160); sichere("sharon-momente", gesehen);
  return ART[m.a](m);
}

// ---------- Die Reihen ----------
export const REIHEN = {
  jagd: { titel: "Jungler-Jagd", text: "Wo versteckt er sich gerade?", arten: ["jagd"], N: 5, marken: [4, 3, 2], start: ["Finde den Jungler", "Du siehst, wo er in den letzten Minuten war. Setz die Nadel dahin, wo er jetzt ist."], lob: ["Bei dir kommt kein Gank mehr durch!", "Du ahnst schon gut, wo er steckt.", "Ein Anfang! Schau immer auf seinen letzten Weg.", "Der ist auch schwer zu finden. Achte darauf, welche Seite er noch nicht besucht hat."] },
  knall: { titel: "Gleich knallt es", text: "Wo beginnt der nächste Kampf?", arten: ["knall", "ziel"], N: 6, marken: [5, 4, 2], start: ["Ein Blick in die Zukunft", "Die Karte steht still. Du sagst mir, was gleich passiert. Danach zeige ich dir, wie es wirklich kam."], lob: ["Du kannst ja hellsehen!", "Du liest die Karte richtig gut.", "Schon gut! Such immer die Stelle mit den meisten Leuten.", "Schau zuerst, wer sich von seiner Lane wegbewegt."] },
  spur: { titel: "Twis Detektivbüro", text: "Was hat den Ausschlag gegeben?", arten: ["spur", "fang"], N: 5, marken: [4, 3, 2], start: ["Ein neuer Fall", "Ich habe Fälle aus deinen Runden mitgebracht, gute und knifflige. Finde heraus, woran es lag."], lob: ["Kommissarin Sharon löst jeden Fall!", "Du siehst schon fast jede Spur.", "Gute Spürnase! Zähl zuerst, wer in der Nähe war.", "Schau auf drei Dinge: Wer ist da, wessen Seite ist es, wie viel Leben ist übrig?"] },
  kampf: { titel: "Kampf lesen", text: "Wer gewinnt, wer fällt zuerst?", arten: ["kampf", "ziel"], N: 6, marken: [5, 4, 2], start: ["Lohnt sich der Kampf?", "Echte Kämpfe aus deinen Runden, angehalten kurz vor dem Knall. Sag mir, wie sie ausgehen."], lob: ["Dir macht keiner was vor!", "Richtig gut eingeschätzt.", "Schon nicht schlecht. Zähl zuerst die Leute, dann das Gold.", "Kämpfe sind schwer vorherzusehen. Mehr Leute gewinnen meistens."] },
  tab: { titel: "Tab lesen", text: "Wer von denen ist gefährlich?", arten: ["tab"], N: 4, marken: [4, 3, 2], start: ["Ein Blick auf Tab", "So sah die Tafel in deinen Runden aus. Finde die drei reichsten Gegner. Kills sind nicht alles!"], lob: ["Du erkennst den Gefährlichsten sofort.", "Sehr gut, du achtest auf die Minions.", "Gut angefangen. Viele Minions zählen so viel wie Kills.", "Schau auf Kills und auf CS zusammen."] }
};
export const echteSterne = () => Object.keys(REIHEN).map((id) => `echt:${id}`);
export function echteListe(p, zurueck) {
  return { titel: "Aus deinen Runden", farbe: "eis", zu: () => p.fertig?.(),
    male: () => `<div class="merke">${figur("twi")}<p><b>Das ist dir wirklich passiert</b>Ich habe ${p.M.momente.length} Szenen aus deinen eigenen Runden gesammelt. Spielst du neue Runden, kommen neue dazu.</p></div><ul class="aufgaben">${Object.entries(REIHEN).map(([id, r]) => `<li><button type="button" data-seite="${id}"><b>${r.titel}</b><span>${r.text}</span>${sternzeile(sterne(`echt:${id}`))}</button></li>`).join("")}</ul><button type="button" class="leise" data-u="liste">Andere Übung</button>`,
    klick: (b) => { if (b?.dataset.u === "liste") zurueck(); else if (b?.dataset.seite) oeffne(echteReihe(p, b.dataset.seite, zurueck)); } };
}
export function echteReihe(p, id, zurueck) {
  const r = REIHEN[id];
  return serie({ id: `echt:${id}`, titel: r.titel, farbe: "eis", wer: id === "tab" ? "berni" : id === "knall" ? "polina" : "twi", start: r.start, N: r.N, marken: r.marken, lob: r.lob, zieh: () => echteAufgabe(p.M, r.arten), zurueck: () => oeffne(echteListe(p, zurueck)), zu: () => p.fertig?.() });
}
