// Twis Schule: Fragen stellen, Lernpfad, Übungsplatz, Champion lernen, Rundenplan, Gegner-Check, Quiz und Wörterbuch.
import { esc } from "./ansicht.js";
import { portraet } from "./bilder.js";
import { CHAMPIONS } from "./champions.js";
import { heft, planbild, zeichen } from "./zeichen.js";
import { figur } from "./figuren.js";
import { oeffne, neu, inhaltVon } from "./blatt.js";
import { frage, KANN_FRAGEN } from "./frage.js";
import { echte, tag } from "./ziele.js";
import { starteQuiz } from "./quiz.js";
import { geschafft, merksaetze, naechste, pfadSeite } from "./lernen.js";
import { alleSterne, starte, sterneGesamt, uebungsSeite } from "./ueben.js";

const hole = (pfad) => fetch(new URL(`../${pfad}`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(pfad); return r.json(); });
const sammlung = {};
export const lade = (f) => (sammlung[f] ||= hole(f).catch((e) => { delete sammlung[f]; throw e; }));
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const grossbild = (n) => `<img class="c-bild" src="bilder/champions/${norm(n)}.webp" alt="" width="104" height="104">`;
const FRAGEN = ["Wann gehe ich nach Hause?", "Was mache ich im Teamkampf?", "Wo stelle ich Augen auf?", "Ich sterbe so oft. Was hilft?", "Wann laufe ich zum Drachen?", "Was mache ich, wenn wir verlieren?"];

export const tagestipp = (S, jetzt = Date.now()) => S.tipps[Math.floor(Date.parse(tag(jetzt)) / 864e5) % S.tipps.length];

// Der Lernpfad steht ganz oben, mit der Lektion, die als Nächstes passt
function einstieg(L, runden) {
  const n = geschafft(L), alle = L.lektionen.length, dran = naechste(L, runden);
  return `<button type="button" class="heft pfad" data-seite="pfad" data-c="minze"><span class="h-bild">${["twi", "berni", "polina"].map((f) => figur(f)).join("")}</span><span class="h-schild"><b>Twis Lernpfad</b><small>${dran ? `${dran.warum ? "Passt zu dir" : n ? "Als Nächstes" : "Fang hier an"}: ${esc(dran.lektion.titel)}` : "Du hast alles gelernt!"}</small><span class="leiste" role="img" aria-label="${n} von ${alle} Lektionen gelernt"><i style="width:${(n / alle) * 100}%"></i></span></span></button>`;
}

export function tafelSchule({ champions, L, runden }) {
  return `<div class="schule">${KANN_FRAGEN ? `<form class="fragfeld" id="fragfeld"><label for="fragtext">Frag Twi, was du wissen willst</label><div><input id="fragtext" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Zum Beispiel: Was ist ein Gank?"><button aria-label="Fragen">${zeichen("herz")}</button></div></form>` : ""}
    <div class="hefte">${L ? `${einstieg(L, runden)}${heft({ id: "ueben", titel: "Übungsplatz", text: `${sterneGesamt()} von ${alleSterne().length * 3} Sternen`, farbe: "pfirsich", bild: zeichen("blitz") })}
      ${heft({ id: "ueben:kombos", titel: "Kombo-Ecke", text: "Clips, mitmachen, retten", farbe: "lila", bild: zeichen("stern") })}` : ""}
      ${heft({ id: "quiz", titel: "Quiz", text: "Fünf Fragen, fünf Herzen", farbe: "butter", bild: zeichen("krone"), breit: true })}</div>
    <h3>So spielst du</h3><div class="hefte vier">${champions.map((c) => heft({ id: `champion:${c}`, titel: c, farbe: c, bild: `<img src="bilder/riot/gross-${c.toLowerCase()}.webp" alt="">` })).join("")}</div>
    <h3>Zum Nachschlagen</h3><div class="hefte drei">
      ${heft({ id: "plan", titel: "Runden\u00adplan", farbe: "butter", bild: zeichen("uhr") })}
      ${heft({ id: "gegner", titel: "Gegner-Check", farbe: "beere", bild: zeichen("krone") })}
      ${heft({ id: "woerter", titel: "Wörter\u00adbuch", farbe: "eis", bild: zeichen("blume") })}
    </div></div>`;
}

// ---------- So spielst du deinen Champion ----------
const taste = (t, klein) => `<kbd${klein ? ' class="klein"' : ""}>${t}</kbd>`;
function championSeite(S, start, setups, zuKombos) {
  let name = start;
  const c = setups[start].champion, rollen = Object.keys(setups).filter((k) => setups[k].champion === c), bild = (t) => `<img src="bilder/faehigkeiten/${c.toLowerCase()}-${t.toLowerCase()}.webp" alt="" width="52" height="52">`;
  const zug = (t) => `<span class="zug">${bild(t)}${taste(t, 1)}</span>`, liste = (l) => `<ul class="punkte">${l.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  return { titel: `So spielst du ${c}`, farbe: c, klick: (b) => { if (b?.dataset.rolle) { name = b.dataset.rolle; neu(); } else if (b?.dataset.kombos) zuKombos(b.dataset.kombos); },
    male: () => { const g = S.guides[name]; return `${rollen.length > 1 ? `<div class="schalter" style="--n:${rollen.length};--i:${rollen.indexOf(name)}" role="group" aria-label="Rolle">${rollen.map((k) => `<button type="button" data-rolle="${k}" data-fokus="${k}" aria-pressed="${k === name}">${esc(k.slice(c.length + 1))}</button>`).join("")}</div>` : ""}<p class="aufgabe">${esc(g.aufgabe)}</p>
    <h3>Deine Fähigkeiten</h3><ul class="koennen">${S.champions[c].map(([t, n, was, trick]) => `<li>${bild(t)}<div><b>${taste(t === "P" ? "Passiv" : t)} ${esc(n)}</b><p>${esc(was)}</p><p class="trick">${esc(trick)}</p></div></li>`).join("")}</ul>
    <h3>Was du zuerst lernst</h3><div class="reihe">${[...g.start].map(zug).join("<i></i>")}</div><p>So startest du auf Level 1, 2 und 3. Danach machst du zuerst ${taste(g.voll[0])} voll, dann ${taste(g.voll[1])}, dann ${taste(g.voll[2])}. Deine Ult ${taste("R")} nimmst du auf Level 6, 11 und 16.</p>
    <h3>Deine Kombos</h3>${g.kombos.map(([z, t]) => `<div class="kombo"><div class="reihe">${z.split(" ").map(zug).join("<i></i>")}</div><p>${esc(t)}</p></div>`).join("")}
    <button type="button" class="haupt" data-kombos="${c}">Kombos anschauen und üben</button>
    <h3>Auf der Lane</h3>${liste(g.lane)}<h3>Im Teamkampf</h3>${liste(g.kampf)}
    <div class="merke">${figur("twi")}<p><b>Twis Geheimtipp</b>${esc(g.trick)}</p></div>`; } };
}

// ---------- Rundenplan mit Uhr ----------
const sek = (t) => { const [m, s] = t.split(":").map(Number); return m * 60 + s; };
export const zeit = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const uhr = { start: null };
try { const s = Number(localStorage.getItem("sharon-uhr")); if (s && Date.now() - s < 5400e3 && s <= Date.now()) uhr.start = s; } catch {}
export function stelleUhr(sekunden) {
  uhr.start = sekunden === null ? null : Date.now() - sekunden * 1000;
  try { uhr.start ? localStorage.setItem("sharon-uhr", uhr.start) : localStorage.removeItem("sharon-uhr"); } catch {}
}
export const laeuftSeit = () => (uhr.start ? Math.max(0, (Date.now() - uhr.start) / 1000) : null);
// Was als Nächstes auf der Karte passiert, für die Sprechblase im Spiel
export function alsNaechstes(S, jetzt = laeuftSeit()) {
  if (jetzt === null || !S) return null;
  const p = S.plan.find(([t]) => sek(t) > jetzt);
  if (p && sek(p[0]) - jetzt <= 150) return { titel: `${p[1]} in ${Math.max(1, Math.round((sek(p[0]) - jetzt) / 60))} Min.`, text: "" };
  return null;
}
function planSeite(S, setup) {
  let takt = null, zuletzt = "";
  const text = (t) => (typeof t === "string" ? t : t[setup.rolle] || t.mid);
  const stelle = () => { const j = laeuftSeit(); return j === null ? -1 : S.plan.findLastIndex(([t]) => sek(t) <= j); };
  const tick = () => {
    const o = inhaltVon().querySelector(".uhrzeit"), j = laeuftSeit();
    if (!o || j === null) return;
    o.textContent = zeit(j);
    const n = S.plan.find(([t]) => sek(t) > j), was = inhaltVon().querySelector(".gleich");
    if (was) was.textContent = n ? `${n[1]} in ${zeit(sek(n[0]) - j)}` : "Ab jetzt zählt jeder Drache und jeder Baron.";
    if (String(stelle()) !== zuletzt) { zuletzt = String(stelle()); neu(); tick(); }
  };
  return { titel: "Rundenplan", farbe: "butter",
    male: () => { const j = laeuftSeit(), da = stelle(); return `<div class="uhr">${j === null ? `<p>Drück auf Start, wenn die Runde losgeht. Dann sag ich dir, was als Nächstes kommt.</p><button type="button" class="haupt" data-uhr="start">Runde startet jetzt</button>`
      : `<b class="uhrzeit">${zeit(j)}</b><p class="gleich"></p><div class="uhrknoepfe"><button type="button" data-uhr="-30" data-fokus="-30">− 30 Sek.</button><button type="button" data-uhr="30" data-fokus="30">+ 30 Sek.</button><button type="button" data-uhr="aus">Anhalten</button></div>`}</div>
      <ol class="plan">${S.plan.map(([t, n, was, z], i) => `<li class="${i < da ? "vorbei" : i === da ? "jetzt" : ""}"><span class="p-bild">${planbild(z)}</span><div><b><time>${t}</time> ${esc(n)}</b><p>${esc(text(was))}</p></div></li>`).join("")}</ol>
      <h3>Und danach?</h3><ul class="koennen kurz">${S.danach.map(([n, t]) => `<li><div><b>${esc(n)}</b><p>${esc(t)}</p></div></li>`).join("")}</ul>`; },
    da: () => { zuletzt = String(stelle()); tick(); takt = setInterval(tick, 500); }, zu: () => clearInterval(takt),
    klick: (b) => { const u = b?.dataset.uhr; if (!u) return; stelleUhr(u === "start" ? 0 : u === "aus" ? null : Math.max(0, laeuftSeit() + Number(u))); zuletzt = String(stelle()); neu(); tick(); } };
}

// ---------- Gegner-Check ----------
function gegnerSeite({ setup, daten, logik, foto, wissen }, start) {
  let wer = start || null, suche = "", alles = false;
  const M = Object.fromEntries(["magisch", "physisch", "zaeh"].map((k) => [k, new Set(daten[k].split(",").map(norm))]));
  const treffer = () => CHAMPIONS.filter((n) => norm(n).includes(norm(suche)));
  const karte = (n) => {
    const x = norm(n), w = wissen[n], duell = logik.duell(setup, n), art = M.physisch.has(x) ? "Normaler Schaden" : M.magisch.has(x) || x === "leblanc" ? "Magieschaden" : "Gemischter Schaden";
    return `<section class="gegner"><div class="g-kopf">${grossbild(n)}<div><h3>${esc(n)}</h3><p>${esc(w?.[0] || "")}</p><p class="marken"><span>${art}</span><span>${M.zaeh.has(x) ? "Hält viel aus" : "Hält wenig aus"}</span>${duell ? `<span class="${duell === "liegt dir" ? "gut" : "schwer"}">${duell === "liegt dir" ? `Liegt ${esc(setup.champion)}` : `Schwer für ${esc(setup.champion)}`}</span>` : ""}</p></div></div>
      <div class="merke">${figur("twi")}<p><b>So passt du auf</b>${esc(daten.tipps[n] || "Schau dir seine Fähigkeiten an.")}</p></div>
      ${w ? `<details${alles ? " open" : ""}><summary>Was ${esc(n)} alles kann</summary><ul class="koennen kurz">${w[1].map(([f, t], i) => `<li><div><b>${taste(i ? "QWER"[i - 1] : "Passiv")} ${esc(f)}</b><p>${esc(t)}</p></div></li>`).join("")}</ul></details>` : ""}</section>`;
  };
  const knopf = (n) => `<button type="button" data-wer="${esc(n)}" aria-label="${esc(n)}">${portraet(n)}<span>${esc(n)}</span></button>`;
  const raster = () => { const l = treffer(); return l.length ? l.map(knopf).join("") : "<p>Den Namen kenne ich nicht.</p>"; };
  const jetzt = (foto?.gegner || []).map((g) => g.champion).filter((n) => n && wissen[n]);
  return { titel: "Gegner-Check", farbe: "beere",
    male: () => `${wer ? karte(wer) : `<p class="aufgabe">Tipp auf einen Champion. Ich sag dir, worauf du aufpassen musst.</p>`}
      ${jetzt.length ? `<h3>In deiner Runde</h3><div class="c-raster">${jetzt.map(knopf).join("")}</div>` : ""}
      <h3>Alle Champions</h3><input type="search" id="gsuche" class="suche" placeholder="Name eintippen" aria-label="Champion suchen" autocomplete="off" value="${esc(suche)}"><div class="c-raster" id="graster">${raster()}</div>`,
    eingabe: (e) => { if (e.target.id !== "gsuche") return; suche = e.target.value; document.getElementById("graster").innerHTML = raster(); },
    klick: (b) => { const d = b?.closest("details"); if (d && b.tagName === "SUMMARY") { alles = !d.open; return; } if (b?.dataset.wer) { wer = b.dataset.wer; neu(false); } } };
}

// ---------- Wörterbuch ----------
function woerterSeite(S) {
  let suche = "";
  const gruppen = [...new Set(S.woerter.map((w) => w[1]))], TITEL = { Leute: "Wer ist wer", Karte: "Auf der Karte", Kämpfen: "Beim Kämpfen", Taktik: "Taktik und Gold", Werte: "Werte auf Items", Chat: "Im Chat" };
  const liste = () => {
    const n = norm(suche), l = S.woerter.filter(([w, , t]) => !n || norm(w).includes(n) || (n.length > 2 && norm(t).includes(n)));
    if (!l.length) return `<p>Das Wort kenne ich noch nicht.${KANN_FRAGEN ? " Frag mich einfach direkt." : ""}</p>`;
    return gruppen.map((g) => { const x = l.filter((w) => w[1] === g); return x.length ? `<h3>${TITEL[g]}</h3><dl class="woerter">${x.map(([w, , t]) => `<div><dt>${esc(w)}</dt><dd>${esc(t)}</dd></div>`).join("")}</dl>` : ""; }).join("");
  };
  return { titel: "Wörterbuch", farbe: "eis", male: () => `<input type="search" id="wsuche" class="suche" placeholder="Welches Wort?" aria-label="Wort suchen" autocomplete="off"><div id="wliste">${liste()}</div>`,
    eingabe: (e) => { if (e.target.id === "wsuche") { suche = e.target.value; document.getElementById("wliste").innerHTML = liste(); } } };
}

// ---------- Frag Twi ----------
const FEHLER = {
  offline: "Gerade ist kein Internet da. Versuch es gleich nochmal.", rate_limited: "Für heute habe ich genug geplappert. Morgen geht es weiter!",
  falscher_code: "Der Zugangscode stimmt nicht. Frag nochmal, dann kannst du ihn neu eingeben.", kein_code: "Dafür brauche ich deinen Zugangscode. Frag nochmal und gib ihn ein.",
  zu_oft: "Der Code war zu oft falsch. Morgen geht es wieder.", schluessel: "Der Claude-Schlüssel geht nicht. Er muss bei Cloudflare neu eingetragen werden.",
  guthaben: "Das Guthaben ist leer. Es lässt sich auf platform.claude.com aufladen.", nicht_da: "Fragen sind noch nicht eingerichtet. Bei Cloudflare fehlt ANTHROPIC_API_KEY.", not_granted: "Fragen sind hier nicht erlaubt."
};
const gespraech = []; // bleibt, solange die App offen ist
function fragSeite(kontext, erste) {
  let stopp = null;
  const absaetze = (t) => t.split(/\n+/).filter(Boolean).map((x) => `<p>${esc(x.replace(/^[-*•]\s*/, "").replace(/\*\*/g, ""))}</p>`).join("");
  const seite = { titel: "Frag Twi", farbe: "pfirsich",
    male: () => `<div class="chat" aria-live="polite">${gespraech.map((n) => (n.von === "ich" ? `<p class="ich">${esc(n.text)}</p>` : `<div class="twi">${figur("twi")}<div>${n.text ? absaetze(n.text) : '<span class="denkt" aria-label="Twi überlegt"><i></i><i></i><i></i></span>'}</div></div>`)).join("")}
      ${gespraech.length ? "" : `<div class="twi">${figur("twi")}<div><p>Frag mich alles zu League of Legends. Es gibt keine dummen Fragen!</p></div></div>`}</div>
      ${stopp ? "" : `<div class="ideen">${FRAGEN.filter((f) => !gespraech.some((n) => n.text === f)).slice(0, 3).map((f) => `<button type="button" data-frage="${esc(f)}">${esc(f)}</button>`).join("")}</div>`}
      <form class="fragfeld unten"><div><input id="fragnoch" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Deine Frage" aria-label="Deine Frage"${stopp ? " disabled" : ""}><button aria-label="Fragen"${stopp ? " disabled" : ""}>${zeichen("herz")}</button></div></form>`,
    da: () => { if (erste) stelle(erste); erste = ""; }, zu: () => stopp?.abort(),
    klick: (b) => { if (b?.dataset.frage) stelle(b.dataset.frage); },
    sende: () => { const t = document.getElementById("fragnoch").value.trim(); if (t) stelle(t); } };
  const runter = () => { const l = inhaltVon().querySelector(".chat")?.lastElementChild; l?.scrollIntoView({ block: "center" }); };
  async function stelle(text) {
    if (stopp) return;
    const mein = (stopp = new AbortController()), verlauf = gespraech.filter((n, i) => n.text && !n.fehler && !gespraech[i + 1]?.fehler).slice(-6);
    const antwort = { von: "twi", text: "" };
    gespraech.push({ von: "ich", text }, antwort); neu(); runter();
    try { antwort.text = await frage(text, verlauf, await kontext(text), mein.signal); }
    catch (f) {
      if (mein.signal.aborted) gespraech.splice(-2);
      else { antwort.text = FEHLER[f?.code] || "Das hat nicht geklappt. Frag mich gleich nochmal."; antwort.fehler = true; }
    }
    stopp = null;
    if (!mein.signal.aborted) { neu(); runter(); }
  }
  return seite;
}

// Was Twi zum Antworten wissen muss: Build, Zeiten, Fähigkeiten und die laufende Runde
export function wissenFuer({ S, L, setup, name, daten, foto, wissen, frage: text, rang, runden = [] }) {
  const n = (x) => daten.namen[x] || x, g = S.guides[name], sagt = norm(text);
  const genannt = CHAMPIONS.filter((c) => norm(c).length > 2 && sagt.includes(norm(c))).slice(0, 3);
  const l = [`Sharon spielt gerade ${name}. ${rang ? `Ihr Rang: ${rang}. ` : ""}Build: ${setup.weg.map((x) => (x === "@" ? n(setup.schuhe) : n(x))).join(", ")}. Runen: ${setup.runen.map(n).join(", ")}. Zauber: ${setup.zauber}.`,
    `Fähigkeiten zuerst: ${[...g.start].join(", ")}, danach voll machen: ${[...g.voll].join(", ")}. Kombos: ${g.kombos.map((k) => k.join(": ")).join(" ")}`,
    `Zeiten in der Runde: ${S.plan.map(([t, x]) => `${t} ${x}`).join(", ")}. Drachen kommen alle 5 Minuten wieder, Baron alle 6 Minuten. Vier Drachen geben die Drachenseele, danach kommt der Ahnendrache.`];
  const neu = echte(runden).slice(0, 20), m = (feld) => { const w = neu.map((r) => r[feld]).filter((x) => typeof x === "number"); return w.length ? (w.reduce((a, b) => a + b, 0) / w.length).toFixed(1).replace(".", ",") : "?"; };
  if (neu.length >= 10) l.push(`Ihre letzten ${neu.length} Runden: ${neu.filter((r) => r.sieg).length} gewonnen, im Schnitt ${m("k")} Kills, ${m("d")} Tode, ${m("a")} Assists, ${m("wards")} Augen, ${m("kontroll")} Kontroll-Augen.`);
  l.push(`Merksätze für sie: ${[...merksaetze(L, text), ...S.tipps].join(" ")}`);
  for (const c of new Set([setup.champion, ...genannt])) if (wissen?.[c]) l.push(`${c}: ${wissen[c][1].map(([f, t], i) => `${i ? "QWER"[i - 1] : "Passiv"} ${f}: ${t}`).join(" ")}${daten.tipps[c] ? ` Tipp gegen ${c}: ${daten.tipps[c]}` : ""}`);
  if (foto) l.push(`Laufende Runde. Ihr Team: ${foto.team.map((s) => s.champion).filter(Boolean).join(", ") || "unbekannt"}. Gegner: ${foto.gegner.map((s) => `${s.champion || "?"}${foto.bild === "tab" ? ` ${s.k}/${s.d}/${s.a}` : ""}`).join(", ")}.`);
  return l.join("\n").slice(0, 9000);
}

// ---------- Aufschlagen ----------
export async function schlageAuf(id, p, erste) {
  const fehlt = () => oeffne({ titel: "Das lädt gerade nicht", farbe: "eis", male: () => '<p class="aufgabe">Prüf dein Internet und versuch es gleich nochmal.</p>' });
  const S = p.S;
  if (!S) return fehlt();
  if (id.startsWith("champion:")) {
    // Rolle beibehalten, wenn es sie bei dem Champion gibt
    const namen = Object.keys(p.daten.setups).filter((k) => p.daten.setups[k].champion === id.slice(9));
    return oeffne(championSeite(S, namen.find((k) => p.daten.setups[k].rolle === p.setup.rolle) || namen[0], p.daten.setups, (c) => schlageAuf(`ueben:kombos:${c}`, p)));
  }
  if (id === "plan") return oeffne(planSeite(S, p.setup));
  if (id === "woerter") return oeffne(woerterSeite(S));
  const L = await lade("lektionen.json").catch(() => null);
  if (id === "pfad" || id === "ueben" || id.startsWith("ueben:")) {
    if (!L) return fehlt();
    const [A, M, C] = await Promise.all(["aufgaben.json", "momente.json", "clips.json"].map((f) => lade(f).catch(() => null)));
    const q = { ...p, L, A, M: M?.momente?.length ? M : null, C, ueben: (u) => starte(q, u) };
    return id.startsWith("ueben:") ? starte(q, id.slice(6)) : oeffne(id === "pfad" ? pfadSeite(q) : uebungsSeite(q));
  }
  const wissen = await lade("champions.json").catch(() => null);
  if (id === "frage") return oeffne(fragSeite(async (text) => wissenFuer({ ...p, L, wissen, frage: text }), erste));
  if (!wissen) return fehlt();
  if (id === "gegner") return oeffne(gegnerSeite({ ...p, wissen }, erste));
  if (id === "quiz") return starteQuiz({ ...p, wissen });
}
