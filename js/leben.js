// Zuhause lebt: Alle paar Sekunden passiert im Zimmer etwas, je nach Tageszeit etwas anderes. Die Kuscheltiere glauben,
// dass keiner zuschaut. Tippt man währenddessen ins Zimmer, fühlen sie sich ertappt.
import { esc } from "./ansicht.js";
import { darstellerBild } from "./karten.js";
import { an, kleidung, PUPPENPLATZ } from "./figuren.js";
import { FESTE, festDazu, festHeute, festWort } from "./festtag.js";
import { kritzel } from "./kritzel.js";
import { besuchJetzt, besuchWar, MAMA } from "./mama.js";
import { POSEN } from "./posen.js";
import { puppe } from "./puppen.js";
import { requisit } from "./requisiten.js";
import { probe, vorschau } from "./vorschau.js";
import { zeichen } from "./zeichen.js";
import { stunde, tag } from "./ziele.js";
import { geraeusche, tierlaut, zuSehen } from "./buehne.js";
import { klinge, lade } from "./toene.js";

const AUS = Symbol("aus"), eins = (l) => l[Math.floor(Math.random() * l.length)], BREIT = { berni: 30, twi: 24, polina: 27, pandoria: 18, teddy: 21, koalaberni: 21, brownie: 26, jamescharlie: 18, dario: 34, dutt: 37, fred: 24, duff: 34 };
// Wie jemand auftritt: Tempo der Aufnahme und Lautstärke. Kleine klingen heller, Kater hört man kaum.
const TRITT = { polina: [1.15, 0.45], jamescharlie: [1.1, 0.45], twi: [1.05, 0.45], koalaberni: [0.94, 0.5], brownie: [1, 0.5], dario: [0.82, 0.55], fred: [1.25, 0.2], duff: [1.1, 0.25] };
let jetzt = null; // der laufende Auftritt
// Dario trägt im Zimmer immer eine Mütze, darunter endet nämlich sein Foto
const darioKopf = () => `${darstellerBild("darionah")}<svg class="l-muetze" viewBox="-20 -500 1040 900" stroke="#1d1322" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"><path fill="#7fb8e8" d="M40 300C40 -120 300 -330 560 -330C830 -330 1000 -110 985 262C700 170 330 180 40 300Z"/><path fill="#fff" d="M22 210C330 80 700 70 1000 170C1030 250 1010 320 985 334C700 236 330 246 50 372C16 340 6 260 22 210Z"/><path fill="none" d="M130 180l18 100M280 136l18 100M430 112l18 100M580 104l18 100M730 112l18 100M870 140l18 100"/><circle cx="560" cy="-380" r="96" fill="#fff"/></svg>`;

class Auftritt {
  constructor(szene) {
    this.szene = szene; this.aus = false; this.weg = []; this.spieler = []; this.fest = festHeute();
    this.ebene = document.createElement("div"); this.ebene.className = "leben"; this.ebene.setAttribute("aria-hidden", "true"); szene.append(this.ebene);
    this.w = this.ebene.clientWidth; this.h = this.ebene.clientHeight;
    // Ist der Auftritt vorbei oder gestört, verdeckt oder aus dem Bild geschoben, klingt nichts mehr
    this.hoer = geraeusche(() => !this.aus && zuSehen(this.ebene) && this.ebene.getBoundingClientRect().bottom > 40);
  }
  ton(name, laut, ms, tempo) { this.hoer.ton(name, laut, ms, tempo); }
  folge(...l) { this.hoer.folge(l); }
  schleife(name, sekunden, laut) { return this.hoer.schleife(name, sekunden, laut); }
  // Schritte für einen Weg von so vielen Millisekunden. Öfter als etwa zweimal in der Sekunde hört man keinen.
  schritte(ms, takt, laut, tempo = 1, ab = 0) { const alle = Math.ceil(430 / takt) * takt; for (let t = Math.max(ab, takt); t < ms - 40; t += alle) this.hoer.ton("schritt_teppich", laut, t, tempo * (0.95 + Math.random() * 0.1), true); }
  pruefe() { if (this.aus || !this.ebene.isConnected) throw AUS; }
  // Ebene hinter Berni, Twi und Polina: Dort stehen Menschen, damit unten nichts abgeschnitten aussieht
  get hinten() { if (!this.hinter) { this.hinter = document.createElement("div"); this.hinter.className = "leben hinten"; this.hinter.setAttribute("aria-hidden", "true"); this.szene.querySelector(".trio").before(this.hinter); this.weg.push(() => this.hinter.remove()); const s = this.szene.querySelector(".sprech"); if (s) { s.classList.add("leise-weg"); this.weg.push(() => s.classList.remove("leise-weg")); } } return this.hinter; }
  // Sharon oder Dario, x: Mitte des Gesichts in Prozent, gross: 1 ist normal, y: Höhe des Gesichts in Anteilen vom Zimmer
  mensch(wer, pose, x, gross = 1, y = 0.27) {
    const e = document.createElement("span"); e.className = "l-fig mensch"; e.innerHTML = "<span></span>"; this.hinten.append(e);
    const s = { e, wer, x: 0, mitte: x, gross, y, da: false, breit: 0, innen: e.firstElementChild }; this.pose(s, pose, true); return s;
  }
  pose(s, pose, still) {
    this.pruefe(); let [b, h, kopf, gx, gy] = POSEN[s.wer][pose], breit = (Math.min(this.h, this.w * 0.95) * 0.15 * s.gross) / kopf, hoch = (breit * h) / b, oben = this.h * s.y - gy * hoch;
    if (oben + hoch < this.h + 6) { const f = Math.min(1.45, (this.h * (1 - s.y) + 6) / ((1 - gy) * hoch)); breit *= f; hoch *= f; oben = Math.max(this.h * s.y - gy * hoch, this.h + 6 - hoch); }
    s.breit = breit; s.gx = gx; s.x = (s.mitte / 100) * this.w - gx * breit; s.innen.innerHTML = darstellerBild(`m-${s.wer[0]}${pose}`);
    s.e.style.cssText = `width:${breit}px;height:${hoch}px;top:${oben}px;transform:translateX(${s.x}px)`;
    if (!still) s.innen.animate([{ transform: "scale(1.05,.95)" }, { transform: "scale(.98,1.02)" }, { transform: "none" }], { duration: 240, easing: "ease-out" });
  }
  async schritt(s, nach, tempo = 1) {
    this.pruefe(); const von = s.x, weit = Math.abs(nach - s.mitte) / 100, dauer = Math.max(300, (weit * 2600) / tempo); s.mitte = nach; s.x = (nach / 100) * this.w - s.gx * s.breit;
    s.innen.animate([{ transform: "none" }, { transform: "translateY(-1.800%) rotate(-1.200deg)" }, { transform: "none" }, { transform: "translateY(-1.800%) rotate(1.200deg)" }, { transform: "none" }], { duration: 640 / tempo, iterations: Math.max(1, Math.round((dauer * tempo) / 640)) });
    const war = s.draussen ?? (von + s.gx * s.breit < 0 || von + s.gx * s.breit > this.w), geht = nach < 0 || nach > 100; s.draussen = geht; if (war) this.ton("tuer_auf", 0.5); if (geht) this.ton("tuer_zu", 0.5, dauer - 120); this.schritte(dauer, 320 / tempo, 0.55, s.wer === "dario" ? 0.82 : 0.95, war ? 420 : 0);
    const a = s.e.animate([{ transform: `translateX(${von}px)` }, { transform: `translateX(${s.x}px)` }], { duration: dauer, easing: "ease-in-out" }); s.e.style.transform = `translateX(${s.x}px)`; await a.finished.catch(() => {}); this.pruefe();
  }
  async warte(ms) { await new Promise((ok) => setTimeout(ok, ms)); this.pruefe(); }
  // Ein Mitspieler. Steht er schon im Zimmer, übernimmt er dessen Platz, sonst wartet er draußen auf der Seite.
  hol(wer, { seite = "rechts", b = BREIT[wer] * (this.fest?.klein || 1), y = 2, ...gesicht } = {}) {
    const da = this.szene.querySelector(`.kuschel[data-figur="${wer}"],.haustier[data-haustier="${wer}"]`), e = document.createElement("span");
    e.className = `l-fig ${wer}`; e.innerHTML = `<span>${this.bild(wer, gesicht)}</span>`;
    const platz = da?.querySelector(".figur,.tier")?.getBoundingClientRect(), breit = platz?.width || (b / 100) * Math.min(this.w, this.h * 1.35);
    let x = seite === "links" ? -breit * 1.15 : this.w + breit * 0.15, unten = (y / 100) * this.h;
    if (da) { const r = platz?.width ? platz : da.getBoundingClientRect(), o = this.ebene.getBoundingClientRect(); x = r.left - o.left + (r.width - breit) / 2; unten = Math.max(4, o.bottom - r.bottom); da.style.visibility = "hidden"; this.weg.push(() => { da.style.visibility = ""; }); }
    e.style.cssText = `width:${breit}px;bottom:${unten}px;transform:translateX(${x}px)`;
    this.ebene.append(e);
    const s = { e, wer, x, breit, da: !!da, start: x, innen: e.firstElementChild, blick: 1 };
    this.spieler.push(s); return s;
  }
  bild(wer, g) { if (wer === "dutt") return darstellerBild("duttberni"); return ["dario", "fred", "duff"].includes(wer) ? (wer === "dario" ? (darstellerBild("darionah") ? darioKopf() : kritzel("dario")) : darstellerBild(wer) || kritzel("katze")) : puppe(wer, { ...g, dazu: `${g?.dazu || ""}${this.fest ? festDazu(this.fest, wer, g?.hut ? "kopf" : "") : kleidung(PUPPENPLATZ[wer], an(wer), g?.hut ? "kopf" : "")}` }); }
  gesicht(s, g) { this.pruefe(); s.innen.innerHTML = this.bild(s.wer, g); }
  // Hüpft zu einer Stelle, 0 bis 100 von links
  async geh(s, nach, tempo = 1, art = "huepf") {
    this.pruefe();
    const ziel = (nach / 100) * this.w - s.breit / 2, weit = Math.abs(ziel - s.x), dauer = Math.max(260, (weit / this.w) * 2300 / tempo);
    s.innen.getAnimations().forEach((a) => a.cancel());
    const h = -s.breit * 0.13, [hell, laut] = TRITT[s.wer] || [1, 0.45], klein = this.fest?.klein ? 1.35 : 1;
    if (art === "rollt") for (let t = 0; t < Math.min(dauer, 3000); t += 1100) this.ton(t ? "huschs" : "dreh", 0.45, t, 1.1); else if (art === "schleicht") this.schritte(dauer, 690, laut * 0.6, hell * 0.92 * klein); else if (art === "huepf") this.schritte(dauer, 260 / tempo, laut / klein, hell * klein);
    if (art === "huepf") s.innen.animate([{ transform: "none" }, { transform: `translateY(${h}px) rotate(-6deg)` }, { transform: "none" }, { transform: `translateY(${h}px) rotate(6deg)` }, { transform: "none" }], { duration: 520 / tempo, iterations: Infinity });
    if (art === "rollt") s.innen.animate([{ transform: "rotate(0)" }, { transform: `rotate(${ziel > s.x ? 360 : -360}deg)` }], { duration: 620 / tempo, iterations: Infinity });
    if (art === "schleicht") s.innen.animate([{ transform: "none" }, { transform: "rotate(-3deg) scale(1.02,.98)" }, { transform: "none" }], { duration: 460, iterations: Infinity });
    const a = s.e.animate([{ transform: `translateX(${s.x}px)` }, { transform: `translateX(${ziel}px)` }], { duration: dauer, easing: art === "rollt" ? "cubic-bezier(.3,.1,.6,1)" : "linear", fill: "forwards" });
    await a.finished.catch(() => {}); s.x = ziel; s.e.style.transform = `translateX(${ziel}px)`; a.cancel(); s.innen.getAnimations().forEach((x) => x.cancel()); this.pruefe();
  }
  heim(s, tempo = 1.4, art) { return s.da ? this.geh(s, ((s.start + s.breit / 2) / this.w) * 100, tempo, art) : this.geh(s, s.start < 0 ? -20 : 120, tempo, art); }
  async spring(s, mal = 1, hoch = 0.35) { this.pruefe(); if (hoch > 0.25) this.ton("huepf", 0.4, 60); for (let i = 0; i < Math.min(mal, 4); i++) this.hoer.ton("dumpf", 0.4, i * 460 + 414, 1.1, i > 0); await s.innen.animate([{ transform: "scale(1.08,.88)" }, { transform: `translateY(${-s.breit * hoch}px) scale(.95,1.06)`, offset: 0.45 }, { transform: "scale(1.1,.86)", offset: 0.9 }, { transform: "none" }], { duration: 460, iterations: mal, easing: "ease-in-out" }).finished.catch(() => {}); this.pruefe(); }
  zittern(s, ms = 500) { this.ton("wabbel", 0.45); return s.innen.animate([{ transform: "translateX(-2.500%) rotate(-1.500deg)" }, { transform: "translateX(2.500%) rotate(1.500deg)" }], { duration: 70, iterations: Math.round(ms / 70), direction: "alternate" }); }
  async sag(s, text, ms = 1500, art = "", roh = false) {
    this.pruefe(); if (this.fest && !roh) text = festWort(this.fest, s.wer === "dutt" ? "berni" : s.wer || s.dataset?.figur, text);
    const b = document.createElement("span"); b.className = `l-blase ${art}`; b.textContent = text; this.ebene.append(b); const l = tierlaut(text); if (l.length) this.folge(...l); else this.ton(art.includes("laut") ? "blase2" : "blase", art.includes("laut") ? 0.8 : 0.7);
    const r = s.gx ? this.gesichtVon(s) : s.e ? s.e.getBoundingClientRect() : s.getBoundingClientRect(), o = this.ebene.getBoundingClientRect(), m = r.left - o.left + r.width / 2, breit = b.offsetWidth, links = Math.max(6, Math.min(this.w - breit - 6, m - breit / 2));
    b.style.left = `${links}px`; b.style.top = `${Math.max(4, r.top - o.top - b.offsetHeight - 10)}px`; if (s.gx) { b.style.top = "6px"; b.style.setProperty("--spitze", `${Math.max(14, Math.min(breit - 14, m - links))}px`); } b.style.setProperty("--spitze", `${Math.max(14, Math.min(breit - 14, m - links))}px`);
    b.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1 }, { transform: "none" }], { duration: 220, easing: "ease-out" });
    await this.warte(ms); b.remove();
  }
  gesichtVon(s) { const r = s.e.getBoundingClientRect(), b = s.breit * 0.3; return { left: r.left + s.gx * r.width - b / 2, width: b, top: r.top + 2 }; }
  ding(html, x, y, b) { const e = document.createElement("span"); e.className = "l-ding"; e.innerHTML = html; e.style.cssText = `left:${x}%;bottom:${y}%;width:${b}%`; this.ebene.append(e); return e; }
  herzen(s, n = 6) { if (n > 11) this.folge([0, "herz", 0.75], [420, "glitzer2", 0.45]); else this.ton((this.nr = !this.nr) ? "herz" : "glitzer", 0.65); const r = s.gx ? { ...this.gesichtVon(s), height: 90 } : s.e.getBoundingClientRect(), o = this.ebene.getBoundingClientRect(); for (let i = 0; i < n; i++) { const h = document.createElement("span"); h.className = "flugherz"; h.innerHTML = zeichen("herz"); h.style.left = `${r.left - o.left + r.width * Math.random()}px`; h.style.top = `${r.top - o.top + r.height * 0.3}px`; this.ebene.append(h); h.animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${(Math.random() - 0.5) * 50}px,-90px) scale(1.1)`, opacity: 0 }], { duration: 1100, delay: i * 90, fill: "both" }).onfinish = () => h.remove(); } }
  beben() { this.ton("rums", 0.85); this.szene.animate([{ transform: "none" }, { transform: "translate(-5px,3px)" }, { transform: "translate(5px,-3px)" }, { transform: "translate(-4px,-2px)" }, { transform: "none" }], { duration: 280, iterations: 2 }); }
  berni(art) { const b = this.szene.querySelector('.kuschel[data-figur="berni"]'); this.pruefe(); if (art === "springt") { this.ton("huepf", 0.4); this.hoer.ton("dumpf", 0.4, 760, 0.95, true); } if (art === "springt") b?.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-10%) rotate(-3deg)" }, { transform: "scale(1.05,.95)" }, { transform: "none" }], { duration: 420, iterations: 2 }); if (art === "schaut") b?.firstElementChild.animate([{ transform: "none" }, { transform: "rotate(6deg)", offset: 0.15 }, { transform: "rotate(6deg)", offset: 0.85 }, { transform: "none" }], { duration: 1600 }); return b; }
  steht(wer) { this.pruefe(); return this.szene.querySelector(`.kuschel[data-figur="${wer}"]`); }
  // Teddy sagt nichts. Er nickt, schüttelt den Kopf oder macht es vor.
  async nein(s) { this.pruefe(); this.folge([80, "stoff", 0.35], [420, "stoff", 0.35, 0.9]); await s.innen.animate([{ transform: "none" }, { transform: "rotate(-9deg)" }, { transform: "rotate(9deg)" }, { transform: "none" }], { duration: 340, iterations: 2 }).finished.catch(() => {}); this.pruefe(); }
  async ja(s) { this.pruefe(); this.ton("wabbel", 0.35); await s.innen.animate([{ transform: "none" }, { transform: "scale(1.04,.92)" }, { transform: "none" }], { duration: 260, iterations: 3 }).finished.catch(() => {}); this.pruefe(); }
  ende() { this.aus = true; this.hoer.stopp(); for (const f of this.weg) f(); this.ebene.remove(); if (jetzt === this) jetzt = null; }
}

// ---------- Was alles passieren kann ----------
const IMMER = {
  async oink(a) { const j = a.hol("jamescharlie", { seite: "links", augen: "gross", mund: "smile" }); await a.geh(j, 50, 0.9); await a.sag(j, "Oink?", 1100); a.gesicht(j, { augen: "froh", mund: "lach" }); await a.spring(j, 2); await a.sag(j, "Oink!", 900); await a.geh(j, 122, 1.2); },
  async stoeckchen(a) {
    const stock = a.ding('<svg viewBox="0 0 100 24"><path d="M4 14Q40 4 96 10" fill="none" stroke="#1d1322" stroke-width="15" stroke-linecap="round"/><path d="M4 14Q40 4 96 10" fill="none" stroke="#a5653a" stroke-width="8" stroke-linecap="round"/></svg>', 0, 8, 15);
    stock.animate([{ transform: "translate(-20cqw,-20cqh) rotate(0)" }, { transform: "translate(40cqw,-55cqh) rotate(400deg)", offset: 0.5 }, { transform: "translate(112cqw,0) rotate(760deg)" }], { duration: 1100, easing: "linear", fill: "forwards" }); a.folge([250, "wusch", 0.5], [1080, "brett", 0.35]);
    const b = a.hol("brownie", { seite: "links", augen: "stern", mund: "zunge" }); await a.warte(350); await a.geh(b, 125, 2); await a.warte(700); stock.remove();
    a.gesicht(b, { augen: "stern", mund: "zaehne" }); const zaun = document.createElement("span"); zaun.className = "l-zaun"; zaun.innerHTML = kritzel("zaun"); b.e.append(zaun); b.innen.style.scale = "-1 1"; a.folge([0, "poltern", 0.5], [700, "schlitten", 0.35], [1700, "brett", 0.45]); await a.geh(b, 50, 0.9); await a.sag(b, "Wuff! (Ging leider nicht kleiner.)", 1900); await a.geh(b, -25, 1.3);
  },
  async bremse(a) { const t = a.hol("twi", { augen: "schock", mund: "schrei" }), links = t.x < a.w / 2; await a.geh(t, links ? 60 : 40, 1.6, "rollt"); a.sag(t, "BREMSEEE!", 900, "laut").catch(() => {}); a.ton("quietsch", 0.55, 150); await a.geh(t, links ? 125 : -25, 1.7, "rollt"); a.folge([0, "poltern", 0.6], [380, "klirr", 0.35]); await a.warte(700); a.gesicht(t, { augen: "wirr", mund: "welle" }); a.ton("wabbel", 0.45, 500); await a.heim(t, 0.9); await a.sag(t, "Ich hab nix gemacht.", 1300); },
  async faellt(a) { const k = a.hol("koalaberni", { augen: "froh", mund: "smile" }); if (!k.da) k.x = a.w * 0.48; k.e.style.transform = `translateX(${k.x}px)`; k.innen.animate([{ transform: `translateY(${-a.h}px)` }, { transform: `translateY(${-a.h * 0.55}px)`, offset: 0.4 }, { transform: `translateY(${-a.h * 0.55}px) rotate(-8deg)`, offset: 0.62 }, { transform: `translateY(${-a.h * 0.55}px) rotate(8deg)`, offset: 0.75 }, { transform: "none", offset: 0.95 }, { transform: "scale(1.2,.75)" }], { duration: 2100, easing: "ease-in", fill: "forwards" }); a.folge([80, "pfeife_runter", 0.5], [1340, "seil", 0.4], [2030, "dumpf", 0.7]); await a.warte(2100); k.innen.getAnimations().forEach((x) => x.cancel()); a.gesicht(k, { augen: "wirr", mund: "welle" }); a.beben(); await a.sag(k, "…", 1000); a.gesicht(k, { augen: "stern", mund: "lach" }); await a.spring(k, 1, 0.2); if (!k.da) await a.geh(k, 122, 0.8); },
  async nein(a) { const p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await a.geh(p, 52, 0.7); a.ton("jingle_frage", 0.35, 200); await a.warte(500); a.gesicht(p, { augen: "halb", mund: "schief", blick: [-0.8, 0] }); await a.warte(700); a.gesicht(p, { augen: "halb", mund: "strich", blick: [0.8, 0] }); await a.warte(600); await a.sag(p, eins(["No.", "I leave you alone for five minutes.", "Is this a home or a zoo? … Right.", "Nobody saw me. Goodbye.", "I came for snacks. I leave with regrets."]), 1700); await a.heim(p, 0.8); },
  async pantomime(a) { const t = a.hol("teddy", { augen: "gross", mund: "" }); await a.geh(t, 54, 0.8); a.gesicht(t, { augen: "kneif", mund: "zaehne" }); a.schleife("wind", 2, 0.4); a.folge([100, "luft", 0.4], [900, "flattern", 0.35]); const w = t.innen.animate([{ transform: "rotate(-14deg)" }, { transform: "rotate(-20deg)" }], { duration: 160, iterations: 12, direction: "alternate" }); for (let i = 0; i < 6; i++) { const s = a.ding('<svg viewBox="0 0 100 20"><path d="M2 12q25 -14 50 0t46 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>', 100, 14 + i * 9, 18); s.animate([{ transform: "translateX(0)" }, { transform: "translateX(-140cqw)" }], { duration: 900, delay: i * 190, fill: "both" }).onfinish = () => s.remove(); } await w.finished.catch(() => {}); a.pruefe(); a.gesicht(t, { augen: "froh", mund: "" }); await a.sag(t, "(verbeugt sich)", 1300); await a.heim(t); },
  // Berni verschwindet kurz und kommt mit Dutt zurück. Twi erkennt sie nicht und verliebt sich neu.
  async duttberni(a) {
    const b = a.steht("berni"); if (!darstellerBild("duttberni")) return IMMER.nein(a); void a.hinten; await a.sag(b, "Kurz umdrehen, Mama!", 1400); const bild = b.firstElementChild; a.ton("flutsch", 0.5, 120);
    await bild.animate([{ transform: "none" }, { transform: "translateY(-6%)", offset: 0.25 }, { transform: "translateY(130%)" }], { duration: 480, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}); b.style.visibility = "hidden"; a.weg.push(() => { b.style.visibility = ""; bild.getAnimations().forEach((x) => x.cancel()); }); a.pruefe();
    const d = a.hol("dutt", { y: -3 }); d.e.classList.add("davor"); d.x = a.w * 0.53 - d.breit / 2; d.e.style.transform = `translateX(${d.x}px)`; d.innen.style.visibility = "hidden"; for (let i = 0; i < 30 && !d.innen.querySelector("img")?.naturalWidth; i++) await a.warte(100);
    await a.warte(400); d.innen.style.visibility = ""; a.folge([0, "pfeife_hoch", 0.4], [900, "tada", 0.5]); await d.innen.animate([{ transform: "translateY(110%)" }, { transform: "translateY(-5%)", offset: 0.7 }, { transform: "none" }], { duration: 460, easing: "ease-out" }).finished.catch(() => {}); a.pruefe(); a.herzen(d, 7); await a.sag(d, "Tadaaa!", 1100);
    const t = a.hol("twi", { augen: "schock", mund: "o" }); await a.warte(500); a.gesicht(t, { augen: "herz", mund: "schrei" }); a.beben(); a.herzen(t, 8); await a.sag(t, "WER IST DIESE SCHÖNE FRAU?!", 1900, "laut eng"); await a.sag(d, "Ich bin’s! Dutt Berni!", 1600);
    const [x, y, z] = eins([["ICH BIN VERHEIRATET! MIT BERNI!", "Dutt Berni. Freut mich.", "That IS your wife, Twi."], ["DUTT! WAS FÜR EIN NAME!", "Und ich bin Mamas Zwilling.", "Same bear. More hair."], ["DARF ICH DEN ANFASSEN?! AU! WEICH!", "Nur gucken. Hat Mama gesagt.", "Get your own bun, Twi."]]);
    a.gesicht(t, { augen: "schock", mund: "schrei" }); await a.sag(t, x, 1800, "laut eng"); a.ton("wabbel", 0.45); await d.innen.animate([{ transform: "none" }, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], { duration: 560, iterations: 2 }).finished.catch(() => {}); a.pruefe(); await a.sag(d, y, 1700); const p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await a.geh(p, 88, 1.1); await a.sag(p, z, 1700); a.gesicht(t, { augen: "gross", mund: "strich" }); a.ton("jingle_ohje", 0.35, 300); await a.sag(t, "… Ach so.", 1200); a.ton("flutsch", 0.5, 100);
    await d.innen.animate([{ transform: "none" }, { transform: "translateY(-4%)", offset: 0.25 }, { transform: "translateY(115%)" }], { duration: 480, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}); a.pruefe(); d.e.style.visibility = "hidden"; b.style.visibility = ""; bild.getAnimations().forEach((k) => k.cancel()); a.ton("plopp3", 0.6, 260); await bild.animate([{ transform: "translateY(130%)" }, { transform: "translateY(-5%)", offset: 0.7 }, { transform: "none" }], { duration: 420, easing: "ease-out" }).finished.catch(() => {}); a.pruefe(); a.gesicht(t, { augen: "froh", mund: "lach" }); await a.sag(b, "Na, Mama? Hat er was gemerkt?", 1700); await Promise.all([a.heim(p), a.heim(t)]);
  },
  async raten(a) {
    const t = a.hol("teddy", { augen: "gross", mund: "" }), twi = a.steht("twi"); await a.geh(t, 60, 1); const l = [["EIN TOASTER!", "EINE ENTE MIT RÜCKEN!"], ["EIN KAPUTTER REGENSCHIRM!", "SUPPE! ES IST SUPPE!"], ["DU HAST EINE BIENE IM OHR!", "EIN BAGGER! NEIN! OPA!"]], [x, y] = eins(l);
    const zeigt = () => { a.folge([0, "stoff", 0.45], [260, "schwupp", 0.4], [560, "gummi", 0.4], [820, "schwupp", 0.35, 1.1]); a.gesicht(t, { augen: "kneif", mund: "zaehne" }); return t.innen.animate([{ transform: "rotate(-12deg)" }, { transform: "translateY(-8%) rotate(10deg)" }, { transform: "scale(1.12,.86)" }, { transform: "rotate(-12deg)" }], { duration: 520, iterations: 2 }).finished.catch(() => {}); };
    await zeigt(); await a.sag(twi, x, 1300, "laut"); a.ton("falsch", 0.35); a.gesicht(t, { augen: "halb", mund: "strich" }); await a.nein(t); await zeigt(); await a.sag(twi, y, 1300, "laut"); a.ton("nein", 0.4); a.gesicht(t, { augen: "halb", mund: "strich" }); await a.nein(t); a.gesicht(t, { augen: "herz", mund: "" }); a.herzen(t, 5); await a.warte(700); await a.sag(twi, "ACH SO! MAMA!", 1200, "laut"); a.ton("richtig", 0.45); a.gesicht(t, { augen: "froh", mund: "" }); a.herzen(t, 8); await a.spring(t, 3); await a.sag(t, "(verbeugt sich)", 1100); await a.heim(t);
  },
  async seil(a) {
    const t = a.hol("teddy", { augen: "gross", mund: "" }); await a.geh(t, 38, 1); await a.sag(t, "(findet ein unsichtbares Seil)", 1500); a.gesicht(t, { augen: "kneif", mund: "zaehne" }); const z = t.innen.animate([{ transform: "rotate(-16deg)" }, { transform: "translateX(-6%) rotate(-24deg)" }], { duration: 420, iterations: 10, direction: "alternate" }); a.folge([200, "seil", 0.5], [1050, "seil", 0.5, 0.92]);
    await a.warte(1500); a.folge([200, "schlitten", 0.4], [1100, "seil", 0.45, 0.86], [1900, "schlitten", 0.4, 0.95]); const j = a.hol("jamescharlie", { seite: "rechts", augen: "schock", mund: "o" }); if (j.da) await a.geh(j, 122, 2); await a.geh(j, 66, 0.45, "rutscht"); z.cancel(); a.ton("gummi", 0.5); await a.sag(j, "Oink?!", 1000); a.gesicht(t, { augen: "schock", mund: "" }); await a.warte(500); a.gesicht(t, { augen: "froh", mund: "" }); a.gesicht(j, { augen: "froh", mund: "lach" }); await Promise.all([a.spring(t, 2), a.spring(j, 2)]); await Promise.all([a.heim(j), a.heim(t)]);
  },
  async gemaltes(a) {
    const t = a.hol("teddy", { augen: "stern", mund: "" }), blatt = document.createElement("span"); blatt.className = "l-zaun"; blatt.innerHTML = GEMALT; blatt.style.cssText = "left:46%;bottom:26%;width:66%"; t.e.append(blatt); a.ton("papier", 0.45, 200); await a.geh(t, 58, 0.8); await a.spring(t, 1, 0.2); a.ton("stift", 0.35, 350); await a.sag(t, "(Selbst gemalt.)", 1300);
    await a.sag(a.steht("berni"), eins(["Oh! Das bin ja ich!", "Eine Tomate! Wie schön!", "Ist das eine Kartoffel mit Gefühlen?"]), 1600); a.gesicht(t, { augen: "halb", mund: "strich" }); await a.nein(t); a.gesicht(t, { augen: "herz", mund: "" }); a.ton("waechst", 0.45); blatt.animate([{ transform: "none" }, { transform: "scale(1.5) rotate(-6deg)" }], { duration: 360, fill: "forwards", easing: "cubic-bezier(.3,1.4,.5,1)" }); a.herzen(t, 9); await a.sag(t, "(zeigt auf dich)", 1700); await a.heim(t, 1);
  },
  async knuddel(a) {
    const t = a.hol("teddy", { augen: "froh", mund: "" }), druck = async (x, wer, text, laut) => { await a.geh(t, x, 1.2); a.gesicht(t, { augen: "zu", mund: "smile" }); a.herzen(t, 6); a.ton({ twi: "gummi", berni: "stoff" }[wer] || "wabbel", 0.5, 220); await t.innen.animate([{ transform: "none" }, { transform: "scale(1.1,.94) rotate(-5deg)" }, { transform: "scale(1.1,.94) rotate(5deg)" }, { transform: "none" }], { duration: 700 }).finished.catch(() => {}); await a.sag(a.steht(wer), text, 1100, laut); a.gesicht(t, { augen: "froh", mund: "" }); };
    await druck(20, "twi", "AUA! NOCHMAL!", "laut"); await druck(50, "berni", "Hihi. Du riechst nach Waschmittel."); await druck(80, "polina", "Pau!"); await a.geh(t, 52, 1); a.gesicht(t, { augen: "herz", mund: "" }); a.ton("waechst", 0.5); await t.innen.animate([{ transform: "none" }, { transform: "scale(1.45) translateY(-4%)" }], { duration: 420, fill: "forwards", easing: "ease-out" }).finished.catch(() => {}); a.pruefe(); a.herzen(t, 14); await a.sag(t, "(Und jetzt du, Mama.)", 1700); t.innen.getAnimations().forEach((x) => x.cancel()); await a.heim(t);
  },
  async unsichtbar(a) {
    const t = a.hol("teddy", { augen: "gross", mund: "" }); await a.geh(t, 42, 0.6, "schleicht"); a.gesicht(t, { augen: "zu", mund: "strich" }); a.ton("zauber", 0.35, 250); await a.sag(t, "(Augen zu. Also ist er unsichtbar.)", 1900); const p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await a.geh(p, 74, 0.9); await a.warte(500); await a.sag(p, eins(["I can see you, Teddy.", "Lovely lamp. Is it new?", "Who put a bear here?"]), 1500); a.gesicht(t, { augen: "schiel", mund: "strich" }); a.ton("quietsch", 0.3, 150); await a.warte(700); a.gesicht(t, { augen: "zu", mund: "strich" }); await a.sag(p, "Fine. Nobody here. How strange.", 1700); await a.heim(p, 0.9); a.gesicht(t, { augen: "froh", mund: "" }); await a.spring(t, 2, 0.22); await a.heim(t);
  },
  async guckguck(a) { const p = a.hol("polina", { augen: "gross", mund: "lach", y: -4 }); if (!p.da) { p.x = a.w * 0.62; p.e.style.transform = `translateX(${p.x}px)`; } for (const [t, ms] of [["Pau!", 700], ["Pau!", 700], ["PAU!!!", 1100]]) { a.ton("schwupp", 0.4, 60, 1.1); await p.innen.animate([{ transform: "translateY(110%)" }, { transform: "translateY(-6%)", offset: 0.7 }, { transform: "none" }], { duration: 380, easing: "ease-out" }).finished.catch(() => {}); a.pruefe(); await a.sag(p, t, ms, t.length > 4 ? "laut" : ""); a.ton("weg", 0.5, 120); await p.innen.animate([{ transform: "none" }, { transform: "translateY(110%)" }], { duration: 260, fill: "forwards" }).finished.catch(() => {}); p.innen.getAnimations().forEach((x) => x.cancel()); a.pruefe(); } },
  async kuss(a) { const t = a.hol("twi", { augen: "herz", mund: "smile" }); await a.geh(t, 40, 0.8); a.herzen(t, 8); a.berni("springt"); a.ton("jingle_froh", 0.3, 450); await a.warte(700); await a.sag(t, eins(["Du bist die Schönste, Berni.", "Ich hab mich extra gekämmt.", "Au. Also: Ich liebe dich."]), 1600); await a.heim(t); },
  async schmetterling(a) { const s = a.ding('<svg viewBox="0 0 100 80"><g stroke="#1d1322" stroke-width="5" stroke-linejoin="round"><path class="fl" fill="#ff8fb5" d="M50 40C20 -10 -6 20 10 40C-4 60 26 80 50 40Z"/><path class="fl r" fill="#8fd3ff" d="M50 40C80 -10 106 20 90 40C104 60 74 80 50 40Z"/><path d="M50 26V58" fill="none"/></g></svg>', 0, 0, 9), k = a.hol("koalaberni", { augen: "stern", mund: "o", seite: "links" }); s.classList.add("falter"); a.schleife("voegel", 5.2, 0.2); a.folge([250, "flattern", 0.3, 1.2], [2250, "flattern", 0.3, 1.25], [4200, "flattern", 0.25, 1.2]); s.animate([{ transform: "translate(-10cqw,-60cqh)" }, { transform: "translate(25cqw,-40cqh)" }, { transform: "translate(48cqw,-62cqh)" }, { transform: "translate(62cqw,-38cqh)" }, { transform: "translate(112cqw,-70cqh)" }], { duration: 5200, fill: "forwards" }); await a.geh(k, 44, 0.55); await a.spring(k, 2, 0.5); await a.geh(k, 62, 0.7); await a.spring(k, 1, 0.6); a.gesicht(k, { augen: "schiel", mund: "smile" }); a.ton("jingle_ohje", 0.3, 250); await a.sag(k, "(hat ihn fast. Seit Dienstag.)", 1500); await a.heim(k, 1); },
  async dario(a) { if (!darstellerBild("darionah")) return IMMER.nein(a); const d = a.hol("dario", { y: -24 }); a.ton("tuer_auf", 0.4); await a.geh(d, 86, 0.8, "schleicht"); a.ton("knarz", 0.3, 150); a.berni("schaut"); await a.warte(500); const b = a.berni(); await a.sag(b, eins(["Ich seh dich, Dario.", "Mama, da ist wieder dieser Mann.", "Klopfen! Schon mal gehört?", "Falsches Zimmer. Falsches Haus."]), 1700); a.ton("tuer_zu", 0.5, 600); await a.geh(d, 130, 1.6, "schleicht"); a.berni("springt"); a.ton("jingle_sieg", 0.35, 350); await a.sag(b, "Er ist weg! Ich hab gewonnen!", 1300); },
  async fred(a) { if (!darstellerBild("fred")) return IMMER.oink(a); const f = a.hol("fred", { seite: "links", y: -3 }); await a.geh(f, 46, 0.5, "schleicht"); await a.sag(f, eins(["Miau. (Futter.)", "Miau. (Ich wollte nur gucken.)", "Miau. (Das ist jetzt mein Platz.)"]), 1500); a.ton("schnurren", 0.5); await a.geh(f, 124, 0.6, "schleicht"); },
  async fangen(a) { const b = a.hol("brownie", { seite: "links", augen: "wut", mund: "schrei" }), j = a.hol("jamescharlie", { seite: "links", augen: "schock", mund: "schrei" }); a.schleife("tippeln", 1.8, 0.35); a.folge([250, "quietschtier", 0.45, 1.1], [900, "wuff", 0.4]); const l1 = (async () => { await a.geh(j, 125, 1.7); })(); await a.warte(380); await Promise.all([l1, a.geh(b, 125, 1.6)]); b.innen.style.scale = j.innen.style.scale = "-1 1"; a.gesicht(b, { augen: "schock", mund: "schrei" }); a.gesicht(j, { augen: "wut", mund: "lach" }); a.schleife("tippeln", 1.8, 0.35); a.folge([0, "pfeife_hoch", 0.4], [950, "quietschtier", 0.5]); const l2 = a.geh(b, -25, 1.7); await a.warte(380); await Promise.all([l2, a.geh(j, -25, 1.6)]); }
};
const GEMALT = '<svg viewBox="0 0 120 100" stroke="#1d1322" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="4" width="112" height="92" rx="5" fill="#fff"/><path d="M60 80C18 54 24 22 44 24C54 25 60 34 60 40C60 34 66 25 76 24C96 22 102 54 60 80Z" fill="#ff5d8f"/><path d="M14 88l8-9M24 90l7-8M96 90l9-9" stroke="#7fd6ff"/><path d="M14 18q6-8 12 0t12 0" stroke="#ffb84d" fill="none"/></svg>';
const BUCH = '<svg viewBox="0 0 120 76" stroke="#1d1322" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path fill="#8f7be8" d="M4 12H116V72H4Z"/><path fill="#fff6e4" d="M60 16Q36 4 10 10V64Q36 58 60 70Q84 58 110 64V10Q84 4 60 16Z"/><path fill="none" d="M60 16V70M20 24q16-3 30 3M20 38q16-3 30 3M70 27q14-6 30-3M70 41q14-6 30-3"/></svg>';
const ZUDECKE = '<svg viewBox="0 0 300 130" stroke="#1d1322" stroke-width="5" stroke-linejoin="round"><path fill="#b79cff" d="M8 26Q50 6 90 24T170 22T250 24T292 26L296 112Q150 136 4 112Z"/><path fill="#ffd0e4" stroke="none" d="M66 62c-8-13-26-3-15 11l15 14 15-14c11-14-7-24-15-11ZM150 62c-8-13-26-3-15 11l15 14 15-14c11-14-7-24-15-11ZM234 62c-8-13-26-3-15 11l15 14 15-14c11-14-7-24-15-11Z"/></svg>';
const MORGENS = {
  async tablett(a) {
    const t = a.hol("teddy", { augen: "froh", mund: "" }), tee = document.createElement("span"); tee.className = "l-zaun"; tee.innerHTML = requisit("tee"); tee.style.cssText = "left:56%;bottom:24%;width:52%"; t.e.append(tee); a.folge([700, "teller", 0.3], [1900, "besteck", 0.25]); await a.geh(t, 56, 0.6, "schleicht"); a.ton("kanne", 0.45); await a.sag(t, "(Frühstück. Psst.)", 1400); await a.sag(a.steht("berni"), eins(["Ist das für mich?", "Ich nehm das mal. Danke!", "Mmh, riecht nach Morgen."]), 1400); a.gesicht(t, { augen: "halb", mund: "strich" }); await a.nein(t); a.gesicht(t, { augen: "herz", mund: "" }); a.herzen(t, 7); await a.sag(t, "(Für Mama.)", 1500); await a.sag(a.steht("twi"), "MAMA! TEE! AUFSTEHEN!", 1200, "laut"); a.ton("klirr", 0.4); a.gesicht(t, { augen: "schock", mund: "" }); await a.warte(500); await a.heim(t);
  },
  async wach(a) { const t = a.hol("twi", { augen: "gross", mund: "smile" }); a.ton("hahn", 0.3); await a.warte(300); await a.spring(t, 1); a.gesicht(t, { augen: "schock", mund: "schrei" }); a.zittern(t, 1700); a.beben(); await a.sag(t, "WAS?! SEID IHR SCHON WACH?!", 1900, "laut"); a.gesicht(t, { augen: "froh", mund: "lach" }); await a.sag(t, "Guten Morgen, Mama.", 1300); },
  async pfanne(a) { const b = a.berni("springt"), p = a.ding(requisit("pfanne"), 58, 26, 17); a.schleife("feuer", 3.6, 0.3); a.folge([0, "topf", 0.5], [700, "zisch", 0.35], [2100, "puff", 0.35]); for (let i = 0; i < 9; i++) { const r = a.ding('<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#8d8596" stroke="#1d1322" stroke-width="3"/></svg>', 62 + Math.random() * 6, 44, 6); r.animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { transform: `translate(${(Math.random() - 0.5) * 40}px,-150px) scale(2.2)`, opacity: 0 }], { duration: 1700, delay: i * 260, fill: "both" }).onfinish = () => r.remove(); } p.animate([{ transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }], { duration: 120, iterations: 30, direction: "alternate" }); await a.sag(b, "Frühstück ist fertig, Mama!", 1700); a.folge([150, "piep", 0.4], [480, "piep", 0.4], [810, "piep", 0.4]); await a.sag(b, "Es piept. Das heißt: Es schmeckt.", 1800); }
};
const NACHTS = {
  async zudecken(a) {
    const t = a.hol("teddy", { augen: "halb", mund: "smile", hut: "muetze" }); await a.geh(t, 66, 0.5, "schleicht"); const d = a.ding(ZUDECKE, 27, 1, 44); a.folge([60, "flattern", 0.4], [620, "stoff", 0.5]); await d.animate([{ transform: "translate(60cqw,-10cqh) rotate(20deg)" }, { transform: "none" }], { duration: 700, easing: "ease-out" }).finished.catch(() => {}); a.pruefe(); await a.sag(t, "(deckt Berni zu)", 1500); a.herzen(t, 4); await a.sag(a.steht("twi"), "UND ICH?!", 1000, "laut"); a.gesicht(t, { augen: "schock", mund: "", hut: "muetze" }); await a.sag(t, "(Psssst!)", 1100);
    a.gesicht(t, { augen: "froh", mund: "", hut: "muetze" }); a.ton("stoff", 0.5, 150); await d.animate([{ transform: "none" }, { transform: "translateX(-22cqw)" }], { duration: 700, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {}); a.pruefe(); await a.sag(a.steht("twi"), "danke.", 1000); a.schleife("schlaflied", 4, 0.3); a.gesicht(t, { augen: "zu", mund: "smile", hut: "muetze" }); await a.warte(900); await a.heim(t, 0.6, "schleicht"); await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).finished.catch(() => {});
  },
  async kissen(a) { if (!darstellerBild("darionah")) return NACHTS.wandelt(a); const j = a.hol("jamescharlie", { augen: "schock", mund: "strich" }); if (!j.da) { await a.geh(j, 44, 0.9); } const d = document.createElement("span"), b = j.breit * 1.05; d.className = "l-schlaeft"; d.innerHTML = `${darioKopf()}<svg class="l-decke" viewBox="0 0 400 230" stroke="#1d1322" stroke-width="8" stroke-linejoin="round"><path fill="#c9a7f0" d="M14 40Q60 8 110 34T206 32T300 34T386 40L392 196Q392 222 366 222H34Q8 222 8 196Z"/><path fill="#fff" stroke="none" d="M100 104c-16-24-48-6-28 20l28 26 28-26c20-26-12-44-28-20ZM290 124c-16-24-48-6-28 20l28 26 28-26c20-26-12-44-28-20Z"/></svg>`; d.style.cssText = `width:${b}px;left:${(j.breit - b) / 2}px;top:${j.breit * 0.3 - b * 0.62}px`; j.e.append(d);
    d.animate([{ transform: `translate(30px,${-a.h}px) rotate(-60deg)` }, { transform: "rotate(-84deg)" }], { duration: 620, easing: "ease-in", fill: "forwards" }); a.folge([60, "pfeife_runter", 0.35, 1.3], [600, "sofa", 0.6], [720, "quietschtier", 0.55, 0.85]); await a.warte(620); j.innen.style.transform = "scale(1.2,.72)"; await a.sag(j, "Oink …", 1100); a.gesicht(j, { augen: "traurig", mund: "sad" }); await a.sag(j, "(Acht Kilo Kopf.)", 1700); },
  async wandelt(a) { const k = a.hol("koalaberni", { seite: "links", augen: "zu", mund: "smile", hut: "muetze" }); a.schleife("schlaflied", 9, 0.25); await a.geh(k, 42, 0.35, "schleicht"); await a.sag(k, "Zzz …", 1000); await a.geh(k, 124, 0.4, "schleicht"); },
  async nochwach(a) { const t = a.hol("twi", { augen: "halb", mund: "strich", hut: "muetze" }); a.schleife("grillen", 4.6, 0.22); await a.warte(600); a.gesicht(t, { augen: "schock", mund: "schrei", hut: "muetze" }); a.beben(); await a.sag(t, "SEID IHR NOCH WACH?!", 1700, "laut"); a.gesicht(t, { augen: "halb", mund: "smile", hut: "muetze" }); await a.sag(t, "Ich auch. Geht nicht anders.", 1400); },
  async sternschnuppe(a) { const s = a.ding('<svg viewBox="0 0 100 60"><path d="M4 6L70 40" stroke="#fff6c8" stroke-width="5" stroke-linecap="round"/><path d="M78 30l5 10l11 1l-8 8l2 11l-10 -5l-10 5l2 -11l-8 -8l11 -1Z" fill="#ffd257"/></svg>', 4, 74, 12); s.animate([{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translate(22cqw,16cqh)", opacity: 0 }], { duration: 1100, fill: "both" }); a.folge([80, "glitzer3", 0.55], [900, "zauber", 0.35]); await a.warte(900); const b = a.berni("springt"); await a.sag(b, eins(["Eine Sternschnuppe! Ich wünsch mir Mama. Oh. Hab ich schon.", "Ich hab mir Kekse gewünscht. Pssst."]), 2300); }
};
const ABENDS = {
  async walzer(a) {
    const t = a.hol("teddy", { augen: "froh", mund: "", seite: "links" }), p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await Promise.all([a.geh(t, 42, 1), a.geh(p, 62, 0.8)]); await a.sag(t, "(verbeugt sich)", 1100); await a.sag(p, "Fine. One dance.", 1300); a.schleife("walzer", 4.6, 0.42); const n = [18, 50, 82].map((x, i) => { const e = a.ding(kritzel("note"), x, 54, 8); e.animate([{ transform: "rotate(-14deg)" }, { transform: "translateY(-24px) rotate(14deg)" }], { duration: 520, delay: i * 140, iterations: 12, direction: "alternate" }); return e; });
    const w = [t, p].map((s, i) => s.innen.animate([{ transform: "rotate(-9deg)" }, { transform: "translateY(-5%) rotate(0)" }, { transform: "rotate(9deg)" }], { duration: 620, iterations: 9, direction: i ? "alternate-reverse" : "alternate", easing: "ease-in-out" })); await a.warte(2200); a.gesicht(p, { augen: "zu", mund: "smile" }); a.gesicht(t, { augen: "zu", mund: "smile" }); a.herzen(t, 5); await a.warte(2400); w.forEach((x) => x.cancel()); n.forEach((x) => x.remove()); a.gesicht(p, { augen: "schock", mund: "strich" }); a.ton("stoerung", 0.4); await a.sag(p, "Nobody saw that.", 1500); await Promise.all([a.heim(p), a.heim(t)]);
  },
  async vorlesen(a) {
    const t = a.hol("teddy", { augen: "gross", mund: "" }), b = document.createElement("span"); b.className = "l-zaun"; b.innerHTML = BUCH; b.style.cssText = "left:8%;bottom:10%;width:84%"; t.e.append(b); await a.geh(t, 60, 0.7); a.folge([0, "buch", 0.6], [900, "blatt", 0.4]); await a.sag(t, "(liest vor. Ohne Ton.)", 1600); a.gesicht(t, { augen: "schock", mund: "o" }); await a.warte(900); await a.sag(a.steht("twi"), "UND DANN?!", 1000, "laut"); a.ton("blatt", 0.4); a.gesicht(t, { augen: "traurig", mund: "sad" }); a.ton("traurig", 0.3, 350); await a.warte(900); await a.sag(a.steht("berni"), "Oh nein. Der arme Keks.", 1500); a.ton("buch", 0.6); b.animate([{ transform: "none" }, { transform: "scaleX(.8)" }, { transform: "none" }], { duration: 320 }); a.gesicht(t, { augen: "herz", mund: "" }); a.herzen(t, 6); await a.warte(700); await a.sag(a.steht("polina"), "Pau!", 900); a.gesicht(t, { augen: "froh", mund: "" }); await a.sag(t, "(Ende.)", 1100); await a.sag(a.steht("twi"), "NOCHMAL VON VORNE!", 1200, "laut"); await a.heim(t);
  },
  async disco(a) { const l = document.createElement("span"); l.className = "l-disco"; a.ebene.append(l); a.ton("schalter", 0.6); const musik = a.schleife("disko", 7, 0.38); const wer = [a.hol("jamescharlie", { seite: "links", augen: "froh", mund: "lach" }), a.hol("pandoria", { augen: "halb", mund: "strich" })]; await Promise.all([a.geh(wer[0], 30, 1.2), a.geh(wer[1], 74, 1.2)]); const n = [20, 48, 80].map((x, i) => { const e = a.ding(kritzel("note"), x, 52, 9); e.animate([{ transform: "translateY(0) rotate(-14deg)" }, { transform: "translateY(-26px) rotate(14deg)" }], { duration: 420, delay: i * 120, iterations: 10, direction: "alternate" }); return e; }); a.szene.querySelectorAll(".kuschel").forEach((k, i) => k.firstElementChild.animate([{ transform: "rotate(-4deg)" }, { transform: "translateY(-6%) rotate(4deg)" }], { duration: 360, delay: i * 90, iterations: 10, direction: "alternate" })); await Promise.all(wer.map((w) => a.spring(w, 7, 0.22))); n.forEach((x) => x.remove()); musik(); await a.sag(wer[1], "I had fun. Tell no one.", 1500); await Promise.all(wer.map((w) => a.heim(w, 1.2))); }
};
const FEST = {
  async feuerwerk(a) { const farben = ["#ffd257", "#ff5d8f", "#7fd6ff", "#8effc9"]; for (let j = 0; j < 7; j++) { const x = 12 + Math.random() * 76, y = 52 + Math.random() * 36; for (let i = 0; i < 12; i++) { const f = document.createElement("i"); f.className = "l-funke"; f.style.cssText = `left:${x}%;bottom:${y}%;background:${farben[j % 4]}`; a.ebene.append(f); const w = (i / 12) * 6.283; f.animate([{ transform: "scale(.4)", opacity: 1 }, { transform: `translate(${Math.cos(w) * 58}px,${Math.sin(w) * 58}px)`, opacity: 0 }], { duration: 800, delay: j * 330, easing: "ease-out", fill: "both" }).onfinish = () => f.remove(); } } a.folge([0, "zisch", 0.35], [500, "knaller", 0.35], [1000, "feuerwerk", 0.4], [2300, "knaller", 0.3, 1.1]); const s = a.hol("jamescharlie", { seite: "links", augen: "stern", mund: "lach", hut: "party" }); await a.geh(s, 50, 1); a.folge([0, "korken", 0.6], [1100, "glas", 0.5]); await a.sag(s, "Oink, oink! (Frohes neues Jahr!)", 2000); await a.heim(s); }
};
export const AUFTRITTE = { ...IMMER, ...MORGENS, ...NACHTS, ...ABENDS, ...FEST, ...MAMA, ...Object.assign({}, ...Object.values(FESTE).map((f) => f.auftritte)) };

let vorhin = [];
let gezeigt = "";
// Erst wird ausgesucht, wer dran ist, dann was er macht. So kommt jeder gleich oft vorbei, egal wie viele Auftritte er hat.
// Wer gerade keinen Platz im Zimmer hat, besucht es doppelt so oft. Teddy sagt ja nichts, also darf er sich öfter zeigen.
const WER = { duttberni: "dutt", oink: "jamescharlie", fangen: "jamescharlie", kissen: "jamescharlie", disco: "jamescharlie", stoeckchen: "brownie", bremse: "twi", kuss: "twi", wach: "twi", nochwach: "twi", faellt: "koalaberni", schmetterling: "koalaberni", wandelt: "koalaberni", nein: "pandoria", pantomime: "teddy", raten: "teddy", seil: "teddy", gemaltes: "teddy", knuddel: "teddy", unsichtbar: "teddy", tablett: "teddy", zudecken: "teddy", walzer: "teddy", vorlesen: "teddy", guckguck: "polina", dario: "dario", fred: "fred", pfanne: "berni", sternschnuppe: "berni" }, OFT = { teddy: 1.5, dario: 0.6, fred: 0.6, dutt: 0.5 };
export function zuerst(l, szene, w = Math.random) {
  const leute = [...new Set(l.map((k) => WER[k] || k))].map((x) => [x, (OFT[x] || 1) * (szene && !["dario", "fred"].includes(x) && !szene.querySelector(`[data-figur="${x}"],[data-haustier="${x}"]`) ? 2 : 1)]); let r = w() * leute.reduce((s, x) => s + x[1], 0);
  const dran = (leute.find((x) => (r -= x[1]) < 0) || leute.at(-1))[0]; return l.filter((k) => (WER[k] || k) === dran);
}
// Neues zeigt sich beim ersten Öffnen gleich selbst, danach kommt es wie alle anderen dran
const NEUES = ["duttberni", "knuddel"], VORGESTELLT = "sharon-vorgestellt";
function neues() {
  if (probe || !darstellerBild("duttberni")) return null;
  let da = []; try { da = JSON.parse(localStorage.getItem(VORGESTELLT)) || []; } catch { return null; }
  const n = NEUES.find((k) => !da.includes(k)); if (n) try { localStorage.setItem(VORGESTELLT, JSON.stringify([...da, n])); } catch { return null; } return n || null;
}
export function waehle(ms, szene) {
  const fest = festHeute(ms);
  if (fest) { // Der erste Auftritt gehört immer zum Feiertag, danach etwa jeder zweite
    const l = [...Object.keys(fest.auftritte), ...(fest.privat && darstellerBild("m-swiese") ? ["umarmen", "tanzen"] : [])], neu = l.filter((k) => !vorhin.includes(k)), k = gezeigt !== fest.id || Math.random() < 0.5 ? eins(neu.length ? neu : l) : null;
    if (k) { gezeigt = fest.id; vorhin = [k, ...vorhin].slice(0, 2); return k; }
  }
  const s = stunde(ms), d = tag(ms).slice(5), eigene = d === "12-31" || d === "01-01" ? FEST : s >= 5 && s < 11 ? MORGENS : s >= 22 || s < 5 ? NACHTS : s >= 17 ? ABENDS : null;
  const pool = (eigene && Math.random() < 0.5 ? Object.keys(eigene) : Object.keys(IMMER)).filter((k) => !vorhin.includes(k)), k = eins(zuerst(pool.length ? pool : Object.keys(IMMER), szene));
  vorhin = [k, ...vorhin].slice(0, 6); return k;
}
// Erwischt! Alle erstarren kurz und flitzen dann weg.
const ERTAPPT = ["Äh. Hallo Mama.", "Wir haben nix gemacht!", "Du hast nichts gesehen.", "Pssst! Sie guckt!", "Das ist nicht, wonach es aussieht."];
async function ertappt(a) {
  if (a.erwischt || a.aus) return; a.erwischt = true; a.aus = true; a.hoer.stopp(); const leise = (n, l) => { if (zuSehen(a.ebene)) klinge(n, l)?.catch?.(() => {}); }; leise(eins(["quietsch", "ohno", "jingle_ohje"]), 0.45);
  a.ebene.getAnimations({ subtree: true }).forEach((x) => { try { x.pause(); } catch {} });
  const l = a.spieler.filter((s) => !["dario", "fred", "duff"].includes(s.wer)); for (const s of l) s.innen.innerHTML = a.bild(s.wer, { augen: "schock", mund: "strich" });
  const b = document.createElement("span"); b.className = "l-blase laut"; b.textContent = eins(ERTAPPT); a.ebene.append(b); b.style.left = `${Math.max(8, a.w / 2 - b.offsetWidth / 2)}px`; b.style.top = "46%"; b.style.setProperty("--spitze", "50%");
  await new Promise((ok) => setTimeout(ok, 1100)); leise("huschs", 0.5);
  for (const s of a.spieler) if (!s.da) s.e.animate([{}, { transform: `translateX(${s.x > a.w / 2 ? a.w + 200 : -260}px)` }], { duration: 420, easing: "ease-in", fill: "forwards" });
  await new Promise((ok) => setTimeout(ok, 430)); a.ende();
}
export async function spiele(name, szene) {
  jetzt?.ende(); const a = (jetzt = new Auftritt(szene));
  const tipp = (e) => { if (!e.target.closest("button:not(.kuschel,.haustier)")) ertappt(a); };
  if (!MAMA[name]) szene.addEventListener("pointerdown", tipp); // Mamas Besuch ist selten, den bricht kein Tippen ab
  // Was in der Szene vorkommt, wird gleich geladen, damit das erste Geräusch nicht zu spät kommt
  try { lade("blase", "blase2", "schritt_teppich", "huepf", "dumpf", ...[...AUFTRITTE[name].toString().matchAll(/(?:ton|schleife)\("(\w+)"|\[\d+, "(\w+)"/g)].map((m) => m[1] || m[2])); } catch {}
  let fertig = false;
  try { await AUFTRITTE[name](a); fertig = true; a.ende(); } catch (f) { if (f !== AUS) { a.ende(); throw f; } if (!a.erwischt) a.ende(); }
  szene.removeEventListener("pointerdown", tipp); return fertig;
}
// Läuft nur, wenn man das Zimmer auch sieht
export function starteLeben(ruhig) {
  const lauf = async () => {
    const s = document.querySelector("#zuhause .szene"), r = s?.getBoundingClientRect();
    if (s && !ruhig.matches && !document.hidden && !document.querySelector("dialog[open]") && !s.querySelector(".geschenk") && r.bottom > r.height * 0.5) { const mama = besuchJetzt(), fertig = await spiele(vorschau?.startsWith("leben-") ? vorschau.slice(6) : mama || neues() || waehle(Date.now(), s), s).catch(() => {}); if (mama && fertig) besuchWar(); }
    setTimeout(lauf, 7000 + Math.random() * 8000);
  };
  setTimeout(lauf, 2600);
}
