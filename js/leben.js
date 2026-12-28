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
import { vorschau } from "./vorschau.js";
import { zeichen } from "./zeichen.js";
import { stunde, tag } from "./ziele.js";

const AUS = Symbol("aus"), eins = (l) => l[Math.floor(Math.random() * l.length)], BREIT = { berni: 30, twi: 24, polina: 27, pandoria: 18, teddy: 18, koalaberni: 21, brownie: 26, jamescharlie: 18, dario: 34, fred: 24, duff: 34 };
let jetzt = null; // der laufende Auftritt
// Dario trägt im Zimmer immer eine Mütze, darunter endet nämlich sein Foto
const darioKopf = () => `${darstellerBild("darionah")}<svg class="l-muetze" viewBox="-20 -500 1040 900" stroke="#1d1322" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"><path fill="#7fb8e8" d="M40 300C40 -120 300 -330 560 -330C830 -330 1000 -110 985 262C700 170 330 180 40 300Z"/><path fill="#fff" d="M22 210C330 80 700 70 1000 170C1030 250 1010 320 985 334C700 236 330 246 50 372C16 340 6 260 22 210Z"/><path fill="none" d="M130 180l18 100M280 136l18 100M430 112l18 100M580 104l18 100M730 112l18 100M870 140l18 100"/><circle cx="560" cy="-380" r="96" fill="#fff"/></svg>`;

class Auftritt {
  constructor(szene) {
    this.szene = szene; this.aus = false; this.weg = []; this.spieler = []; this.fest = festHeute();
    this.ebene = document.createElement("div"); this.ebene.className = "leben"; this.ebene.setAttribute("aria-hidden", "true"); szene.append(this.ebene);
    this.w = this.ebene.clientWidth; this.h = this.ebene.clientHeight;
  }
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
  bild(wer, g) { return ["dario", "fred", "duff"].includes(wer) ? (wer === "dario" ? (darstellerBild("darionah") ? darioKopf() : kritzel("dario")) : darstellerBild(wer) || kritzel("katze")) : puppe(wer, { ...g, dazu: `${g?.dazu || ""}${this.fest ? festDazu(this.fest, wer, g?.hut ? "kopf" : "") : kleidung(PUPPENPLATZ[wer], an(wer), g?.hut ? "kopf" : "")}` }); }
  gesicht(s, g) { this.pruefe(); s.innen.innerHTML = this.bild(s.wer, g); }
  // Hüpft zu einer Stelle, 0 bis 100 von links
  async geh(s, nach, tempo = 1, art = "huepf") {
    this.pruefe();
    const ziel = (nach / 100) * this.w - s.breit / 2, weit = Math.abs(ziel - s.x), dauer = Math.max(260, (weit / this.w) * 2300 / tempo);
    s.innen.getAnimations().forEach((a) => a.cancel());
    const h = -s.breit * 0.13;
    if (art === "huepf") s.innen.animate([{ transform: "none" }, { transform: `translateY(${h}px) rotate(-6deg)` }, { transform: "none" }, { transform: `translateY(${h}px) rotate(6deg)` }, { transform: "none" }], { duration: 520 / tempo, iterations: Infinity });
    if (art === "rollt") s.innen.animate([{ transform: "rotate(0)" }, { transform: `rotate(${ziel > s.x ? 360 : -360}deg)` }], { duration: 620 / tempo, iterations: Infinity });
    if (art === "schleicht") s.innen.animate([{ transform: "none" }, { transform: "rotate(-3deg) scale(1.02,.98)" }, { transform: "none" }], { duration: 460, iterations: Infinity });
    const a = s.e.animate([{ transform: `translateX(${s.x}px)` }, { transform: `translateX(${ziel}px)` }], { duration: dauer, easing: art === "rollt" ? "cubic-bezier(.3,.1,.6,1)" : "linear", fill: "forwards" });
    await a.finished.catch(() => {}); s.x = ziel; s.e.style.transform = `translateX(${ziel}px)`; a.cancel(); s.innen.getAnimations().forEach((x) => x.cancel()); this.pruefe();
  }
  heim(s, tempo = 1.4, art) { return s.da ? this.geh(s, ((s.start + s.breit / 2) / this.w) * 100, tempo, art) : this.geh(s, s.start < 0 ? -20 : 120, tempo, art); }
  async spring(s, mal = 1, hoch = 0.35) { this.pruefe(); await s.innen.animate([{ transform: "scale(1.08,.88)" }, { transform: `translateY(${-s.breit * hoch}px) scale(.95,1.06)`, offset: 0.45 }, { transform: "scale(1.1,.86)", offset: 0.9 }, { transform: "none" }], { duration: 460, iterations: mal, easing: "ease-in-out" }).finished.catch(() => {}); this.pruefe(); }
  zittern(s, ms = 500) { return s.innen.animate([{ transform: "translateX(-2.500%) rotate(-1.500deg)" }, { transform: "translateX(2.500%) rotate(1.500deg)" }], { duration: 70, iterations: Math.round(ms / 70), direction: "alternate" }); }
  async sag(s, text, ms = 1500, art = "", roh = false) {
    this.pruefe(); if (this.fest && !roh) text = festWort(this.fest, s.wer || s.dataset?.figur, text);
    const b = document.createElement("span"); b.className = `l-blase ${art}`; b.textContent = text; this.ebene.append(b);
    const r = s.gx ? this.gesichtVon(s) : s.e ? s.e.getBoundingClientRect() : s.getBoundingClientRect(), o = this.ebene.getBoundingClientRect(), m = r.left - o.left + r.width / 2, breit = b.offsetWidth, links = Math.max(6, Math.min(this.w - breit - 6, m - breit / 2));
    b.style.left = `${links}px`; b.style.top = `${Math.max(4, r.top - o.top - b.offsetHeight - 10)}px`; if (s.gx) { b.style.top = "6px"; b.style.setProperty("--spitze", `${Math.max(14, Math.min(breit - 14, m - links))}px`); } b.style.setProperty("--spitze", `${Math.max(14, Math.min(breit - 14, m - links))}px`);
    b.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1 }, { transform: "none" }], { duration: 220, easing: "ease-out" });
    await this.warte(ms); b.remove();
  }
  gesichtVon(s) { const r = s.e.getBoundingClientRect(), b = s.breit * 0.3; return { left: r.left + s.gx * r.width - b / 2, width: b, top: r.top + 2 }; }
  ding(html, x, y, b) { const e = document.createElement("span"); e.className = "l-ding"; e.innerHTML = html; e.style.cssText = `left:${x}%;bottom:${y}%;width:${b}%`; this.ebene.append(e); return e; }
  herzen(s, n = 6) { const r = s.gx ? { ...this.gesichtVon(s), height: 90 } : s.e.getBoundingClientRect(), o = this.ebene.getBoundingClientRect(); for (let i = 0; i < n; i++) { const h = document.createElement("span"); h.className = "flugherz"; h.innerHTML = zeichen("herz"); h.style.left = `${r.left - o.left + r.width * Math.random()}px`; h.style.top = `${r.top - o.top + r.height * 0.3}px`; this.ebene.append(h); h.animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${(Math.random() - 0.5) * 50}px,-90px) scale(1.1)`, opacity: 0 }], { duration: 1100, delay: i * 90, fill: "both" }).onfinish = () => h.remove(); } }
  beben() { this.szene.animate([{ transform: "none" }, { transform: "translate(-5px,3px)" }, { transform: "translate(5px,-3px)" }, { transform: "translate(-4px,-2px)" }, { transform: "none" }], { duration: 280, iterations: 2 }); }
  berni(art) { const b = this.szene.querySelector('.kuschel[data-figur="berni"]'); this.pruefe(); if (art === "springt") b?.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-10%) rotate(-3deg)" }, { transform: "scale(1.05,.95)" }, { transform: "none" }], { duration: 420, iterations: 2 }); if (art === "schaut") b?.firstElementChild.animate([{ transform: "none" }, { transform: "rotate(6deg)", offset: 0.15 }, { transform: "rotate(6deg)", offset: 0.85 }, { transform: "none" }], { duration: 1600 }); return b; }
  ende() { this.aus = true; for (const f of this.weg) f(); this.ebene.remove(); if (jetzt === this) jetzt = null; }
}

// ---------- Was alles passieren kann ----------
const IMMER = {
  async oink(a) { const j = a.hol("jamescharlie", { seite: "links", augen: "gross", mund: "smile" }); await a.geh(j, 50, 0.9); await a.sag(j, "Oink?", 1100); a.gesicht(j, { augen: "froh", mund: "lach" }); await a.spring(j, 2); await a.sag(j, "Oink!", 900); await a.geh(j, 122, 1.2); },
  async stoeckchen(a) {
    const stock = a.ding('<svg viewBox="0 0 100 24"><path d="M4 14Q40 4 96 10" fill="none" stroke="#1d1322" stroke-width="15" stroke-linecap="round"/><path d="M4 14Q40 4 96 10" fill="none" stroke="#a5653a" stroke-width="8" stroke-linecap="round"/></svg>', 0, 8, 15);
    stock.animate([{ transform: "translate(-20cqw,-20cqh) rotate(0)" }, { transform: "translate(40cqw,-55cqh) rotate(400deg)", offset: 0.5 }, { transform: "translate(112cqw,0) rotate(760deg)" }], { duration: 1100, easing: "linear", fill: "forwards" });
    const b = a.hol("brownie", { seite: "links", augen: "stern", mund: "zunge" }); await a.warte(350); await a.geh(b, 125, 2); await a.warte(700); stock.remove();
    a.gesicht(b, { augen: "stern", mund: "zaehne" }); const zaun = document.createElement("span"); zaun.className = "l-zaun"; zaun.innerHTML = kritzel("zaun"); b.e.append(zaun); b.innen.style.scale = "-1 1"; await a.geh(b, 50, 0.9); await a.sag(b, "Wuff! (Ging leider nicht kleiner.)", 1900); await a.geh(b, -25, 1.3);
  },
  async bremse(a) { const t = a.hol("twi", { augen: "schock", mund: "schrei" }), links = t.x < a.w / 2; await a.geh(t, links ? 60 : 40, 1.6, "rollt"); a.sag(t, "BREMSEEE!", 900, "laut").catch(() => {}); await a.geh(t, links ? 125 : -25, 1.7, "rollt"); await a.warte(700); a.gesicht(t, { augen: "wirr", mund: "welle" }); await a.heim(t, 0.9); await a.sag(t, "Ich hab nix gemacht.", 1300); },
  async faellt(a) { const k = a.hol("koalaberni", { augen: "froh", mund: "smile" }); if (!k.da) k.x = a.w * 0.48; k.e.style.transform = `translateX(${k.x}px)`; k.innen.animate([{ transform: `translateY(${-a.h}px)` }, { transform: `translateY(${-a.h * 0.55}px)`, offset: 0.4 }, { transform: `translateY(${-a.h * 0.55}px) rotate(-8deg)`, offset: 0.62 }, { transform: `translateY(${-a.h * 0.55}px) rotate(8deg)`, offset: 0.75 }, { transform: "none", offset: 0.95 }, { transform: "scale(1.2,.75)" }], { duration: 2100, easing: "ease-in", fill: "forwards" }); await a.warte(2100); k.innen.getAnimations().forEach((x) => x.cancel()); a.gesicht(k, { augen: "wirr", mund: "welle" }); a.beben(); await a.sag(k, "…", 1000); a.gesicht(k, { augen: "stern", mund: "lach" }); await a.spring(k, 1, 0.2); if (!k.da) await a.geh(k, 122, 0.8); },
  async nein(a) { const p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await a.geh(p, 52, 0.7); await a.warte(500); a.gesicht(p, { augen: "halb", mund: "schief", blick: [-0.8, 0] }); await a.warte(700); a.gesicht(p, { augen: "halb", mund: "strich", blick: [0.8, 0] }); await a.warte(600); await a.sag(p, eins(["No.", "I leave you alone for five minutes.", "Is this a home or a zoo? … Right.", "Nobody saw me. Goodbye.", "I came for snacks. I leave with regrets."]), 1700); await a.heim(p, 0.8); },
  async pantomime(a) { const t = a.hol("teddy", { augen: "gross", mund: "" }); await a.geh(t, 54, 0.8); a.gesicht(t, { augen: "kneif", mund: "zaehne" }); const w = t.innen.animate([{ transform: "rotate(-14deg)" }, { transform: "rotate(-20deg)" }], { duration: 160, iterations: 12, direction: "alternate" }); for (let i = 0; i < 6; i++) { const s = a.ding('<svg viewBox="0 0 100 20"><path d="M2 12q25 -14 50 0t46 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>', 100, 14 + i * 9, 18); s.animate([{ transform: "translateX(0)" }, { transform: "translateX(-140cqw)" }], { duration: 900, delay: i * 190, fill: "both" }).onfinish = () => s.remove(); } await w.finished.catch(() => {}); a.pruefe(); a.gesicht(t, { augen: "froh", mund: "" }); await a.sag(t, "(verbeugt sich)", 1300); await a.heim(t); },
  async guckguck(a) { const p = a.hol("polina", { augen: "gross", mund: "lach", y: -4 }); if (!p.da) { p.x = a.w * 0.62; p.e.style.transform = `translateX(${p.x}px)`; } for (const [t, ms] of [["Pau!", 700], ["Pau!", 700], ["PAU!!!", 1100]]) { await p.innen.animate([{ transform: "translateY(110%)" }, { transform: "translateY(-6%)", offset: 0.7 }, { transform: "none" }], { duration: 380, easing: "ease-out" }).finished.catch(() => {}); a.pruefe(); await a.sag(p, t, ms, t.length > 4 ? "laut" : ""); await p.innen.animate([{ transform: "none" }, { transform: "translateY(110%)" }], { duration: 260, fill: "forwards" }).finished.catch(() => {}); p.innen.getAnimations().forEach((x) => x.cancel()); a.pruefe(); } },
  async kuss(a) { const t = a.hol("twi", { augen: "herz", mund: "smile" }); await a.geh(t, 40, 0.8); a.herzen(t, 8); a.berni("springt"); await a.warte(700); await a.sag(t, eins(["Du bist die Schönste, Berni.", "Ich hab mich extra gekämmt.", "Au. Also: Ich liebe dich."]), 1600); await a.heim(t); },
  async schmetterling(a) { const s = a.ding('<svg viewBox="0 0 100 80"><g stroke="#1d1322" stroke-width="5" stroke-linejoin="round"><path class="fl" fill="#ff8fb5" d="M50 40C20 -10 -6 20 10 40C-4 60 26 80 50 40Z"/><path class="fl r" fill="#8fd3ff" d="M50 40C80 -10 106 20 90 40C104 60 74 80 50 40Z"/><path d="M50 26V58" fill="none"/></g></svg>', 0, 0, 9), k = a.hol("koalaberni", { augen: "stern", mund: "o", seite: "links" }); s.classList.add("falter"); s.animate([{ transform: "translate(-10cqw,-60cqh)" }, { transform: "translate(25cqw,-40cqh)" }, { transform: "translate(48cqw,-62cqh)" }, { transform: "translate(62cqw,-38cqh)" }, { transform: "translate(112cqw,-70cqh)" }], { duration: 5200, fill: "forwards" }); await a.geh(k, 44, 0.55); await a.spring(k, 2, 0.5); await a.geh(k, 62, 0.7); await a.spring(k, 1, 0.6); a.gesicht(k, { augen: "schiel", mund: "smile" }); await a.sag(k, "(hat ihn fast. Seit Dienstag.)", 1500); await a.heim(k, 1); },
  async dario(a) { if (!darstellerBild("darionah")) return IMMER.nein(a); const d = a.hol("dario", { y: -24 }); await a.geh(d, 86, 0.8, "schleicht"); a.berni("schaut"); await a.warte(500); const b = a.berni(); await a.sag(b, eins(["Ich seh dich, Dario.", "Mama, da ist wieder dieser Mann.", "Klopfen! Schon mal gehört?", "Falsches Zimmer. Falsches Haus."]), 1700); await a.geh(d, 130, 1.6, "schleicht"); a.berni("springt"); await a.sag(b, "Er ist weg! Ich hab gewonnen!", 1300); },
  async fred(a) { if (!darstellerBild("fred")) return IMMER.oink(a); const f = a.hol("fred", { seite: "links", y: -3 }); await a.geh(f, 46, 0.5, "schleicht"); await a.sag(f, eins(["Miau. (Futter.)", "Miau. (Ich wollte nur gucken.)", "Miau. (Das ist jetzt mein Platz.)"]), 1500); await a.geh(f, 124, 0.6, "schleicht"); },
  async fangen(a) { const b = a.hol("brownie", { seite: "links", augen: "wut", mund: "schrei" }), j = a.hol("jamescharlie", { seite: "links", augen: "schock", mund: "schrei" }); const l1 = (async () => { await a.geh(j, 125, 1.7); })(); await a.warte(380); await Promise.all([l1, a.geh(b, 125, 1.6)]); b.innen.style.scale = j.innen.style.scale = "-1 1"; a.gesicht(b, { augen: "schock", mund: "schrei" }); a.gesicht(j, { augen: "wut", mund: "lach" }); const l2 = a.geh(b, -25, 1.7); await a.warte(380); await Promise.all([l2, a.geh(j, -25, 1.6)]); }
};
const MORGENS = {
  async wach(a) { const t = a.hol("twi", { augen: "gross", mund: "smile" }); await a.warte(300); await a.spring(t, 1); a.gesicht(t, { augen: "schock", mund: "schrei" }); a.zittern(t, 1700); a.beben(); await a.sag(t, "WAS?! SEID IHR SCHON WACH?!", 1900, "laut"); a.gesicht(t, { augen: "froh", mund: "lach" }); await a.sag(t, "Guten Morgen, Mama.", 1300); },
  async pfanne(a) { const b = a.berni("springt"), p = a.ding(requisit("pfanne"), 58, 26, 17); for (let i = 0; i < 9; i++) { const r = a.ding('<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#8d8596" stroke="#1d1322" stroke-width="3"/></svg>', 62 + Math.random() * 6, 44, 6); r.animate([{ transform: "scale(.4)", opacity: 0 }, { opacity: 0.85, offset: 0.2 }, { transform: `translate(${(Math.random() - 0.5) * 40}px,-150px) scale(2.2)`, opacity: 0 }], { duration: 1700, delay: i * 260, fill: "both" }).onfinish = () => r.remove(); } p.animate([{ transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }], { duration: 120, iterations: 30, direction: "alternate" }); await a.sag(b, "Frühstück ist fertig, Mama!", 1700); await a.sag(b, "Es piept. Das heißt: Es schmeckt.", 1800); }
};
const NACHTS = {
  async kissen(a) { if (!darstellerBild("darionah")) return NACHTS.wandelt(a); const j = a.hol("jamescharlie", { augen: "schock", mund: "strich" }); if (!j.da) { await a.geh(j, 44, 0.9); } const d = document.createElement("span"), b = j.breit * 1.05; d.className = "l-schlaeft"; d.innerHTML = `${darioKopf()}<svg class="l-decke" viewBox="0 0 400 230" stroke="#1d1322" stroke-width="8" stroke-linejoin="round"><path fill="#c9a7f0" d="M14 40Q60 8 110 34T206 32T300 34T386 40L392 196Q392 222 366 222H34Q8 222 8 196Z"/><path fill="#fff" stroke="none" d="M100 104c-16-24-48-6-28 20l28 26 28-26c20-26-12-44-28-20ZM290 124c-16-24-48-6-28 20l28 26 28-26c20-26-12-44-28-20Z"/></svg>`; d.style.cssText = `width:${b}px;left:${(j.breit - b) / 2}px;top:${j.breit * 0.3 - b * 0.62}px`; j.e.append(d);
    d.animate([{ transform: `translate(30px,${-a.h}px) rotate(-60deg)` }, { transform: "rotate(-84deg)" }], { duration: 620, easing: "ease-in", fill: "forwards" }); await a.warte(620); j.innen.style.transform = "scale(1.2,.72)"; await a.sag(j, "Oink …", 1100); a.gesicht(j, { augen: "traurig", mund: "sad" }); await a.sag(j, "(Acht Kilo Kopf.)", 1700); },
  async wandelt(a) { const k = a.hol("koalaberni", { seite: "links", augen: "zu", mund: "smile", hut: "muetze" }); await a.geh(k, 42, 0.35, "schleicht"); await a.sag(k, "Zzz …", 1000); await a.geh(k, 124, 0.4, "schleicht"); },
  async nochwach(a) { const t = a.hol("twi", { augen: "halb", mund: "strich", hut: "muetze" }); await a.warte(600); a.gesicht(t, { augen: "schock", mund: "schrei", hut: "muetze" }); a.beben(); await a.sag(t, "SEID IHR NOCH WACH?!", 1700, "laut"); a.gesicht(t, { augen: "halb", mund: "smile", hut: "muetze" }); await a.sag(t, "Ich auch. Geht nicht anders.", 1400); },
  async sternschnuppe(a) { const s = a.ding('<svg viewBox="0 0 100 60"><path d="M4 6L70 40" stroke="#fff6c8" stroke-width="5" stroke-linecap="round"/><path d="M78 30l5 10l11 1l-8 8l2 11l-10 -5l-10 5l2 -11l-8 -8l11 -1Z" fill="#ffd257"/></svg>', 4, 74, 12); s.animate([{ transform: "translate(0,0)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translate(22cqw,16cqh)", opacity: 0 }], { duration: 1100, fill: "both" }); await a.warte(900); const b = a.berni("springt"); await a.sag(b, eins(["Eine Sternschnuppe! Ich wünsch mir Mama. Oh. Hab ich schon.", "Ich hab mir Kekse gewünscht. Pssst."]), 2300); }
};
const ABENDS = {
  async disco(a) { const l = document.createElement("span"); l.className = "l-disco"; a.ebene.append(l); const wer = [a.hol("jamescharlie", { seite: "links", augen: "froh", mund: "lach" }), a.hol("pandoria", { augen: "halb", mund: "strich" })]; await Promise.all([a.geh(wer[0], 30, 1.2), a.geh(wer[1], 74, 1.2)]); const n = [20, 48, 80].map((x, i) => { const e = a.ding(kritzel("note"), x, 52, 9); e.animate([{ transform: "translateY(0) rotate(-14deg)" }, { transform: "translateY(-26px) rotate(14deg)" }], { duration: 420, delay: i * 120, iterations: 10, direction: "alternate" }); return e; }); a.szene.querySelectorAll(".kuschel").forEach((k, i) => k.firstElementChild.animate([{ transform: "rotate(-4deg)" }, { transform: "translateY(-6%) rotate(4deg)" }], { duration: 360, delay: i * 90, iterations: 10, direction: "alternate" })); await Promise.all(wer.map((w) => a.spring(w, 7, 0.22))); n.forEach((x) => x.remove()); await a.sag(wer[1], "I had fun. Tell no one.", 1500); await Promise.all(wer.map((w) => a.heim(w, 1.2))); }
};
const FEST = {
  async feuerwerk(a) { const farben = ["#ffd257", "#ff5d8f", "#7fd6ff", "#8effc9"]; for (let j = 0; j < 7; j++) { const x = 12 + Math.random() * 76, y = 52 + Math.random() * 36; for (let i = 0; i < 12; i++) { const f = document.createElement("i"); f.className = "l-funke"; f.style.cssText = `left:${x}%;bottom:${y}%;background:${farben[j % 4]}`; a.ebene.append(f); const w = (i / 12) * 6.283; f.animate([{ transform: "scale(.4)", opacity: 1 }, { transform: `translate(${Math.cos(w) * 58}px,${Math.sin(w) * 58}px)`, opacity: 0 }], { duration: 800, delay: j * 330, easing: "ease-out", fill: "both" }).onfinish = () => f.remove(); } } const s = a.hol("jamescharlie", { seite: "links", augen: "stern", mund: "lach", hut: "party" }); await a.geh(s, 50, 1); await a.sag(s, "Oink, oink! (Frohes neues Jahr!)", 2000); await a.heim(s); }
};
export const AUFTRITTE = { ...IMMER, ...MORGENS, ...NACHTS, ...ABENDS, ...FEST, ...MAMA, ...Object.assign({}, ...Object.values(FESTE).map((f) => f.auftritte)) };

let vorhin = [];
let gezeigt = "";
function waehle(ms) {
  const fest = festHeute(ms);
  if (fest) { // Der erste Auftritt gehört immer zum Feiertag, danach etwa jeder zweite
    const l = [...Object.keys(fest.auftritte), ...(fest.privat && darstellerBild("m-swiese") ? ["umarmen", "tanzen"] : [])], neu = l.filter((k) => !vorhin.includes(k)), k = gezeigt !== fest.id || Math.random() < 0.5 ? eins(neu.length ? neu : l) : null;
    if (k) { gezeigt = fest.id; vorhin = [k, ...vorhin].slice(0, 2); return k; }
  }
  const s = stunde(ms), d = tag(ms).slice(5), eigene = d === "12-31" || d === "01-01" ? FEST : s >= 5 && s < 11 ? MORGENS : s >= 22 || s < 5 ? NACHTS : s >= 17 ? ABENDS : null;
  const pool = (eigene && Math.random() < 0.5 ? Object.keys(eigene) : Object.keys(IMMER)).filter((k) => !vorhin.includes(k)), k = eins(pool.length ? pool : Object.keys(IMMER));
  vorhin = [k, ...vorhin].slice(0, 6); return k;
}
// Erwischt! Alle erstarren kurz und flitzen dann weg.
const ERTAPPT = ["Äh. Hallo Mama.", "Wir haben nix gemacht!", "Du hast nichts gesehen.", "Pssst! Sie guckt!", "Das ist nicht, wonach es aussieht."];
async function ertappt(a) {
  if (a.erwischt || a.aus) return; a.erwischt = true; a.aus = true;
  a.ebene.getAnimations({ subtree: true }).forEach((x) => { try { x.pause(); } catch {} });
  const l = a.spieler.filter((s) => !["dario", "fred", "duff"].includes(s.wer)); for (const s of l) s.innen.innerHTML = a.bild(s.wer, { augen: "schock", mund: "strich" });
  const b = document.createElement("span"); b.className = "l-blase laut"; b.textContent = eins(ERTAPPT); a.ebene.append(b); b.style.left = `${Math.max(8, a.w / 2 - b.offsetWidth / 2)}px`; b.style.top = "46%"; b.style.setProperty("--spitze", "50%");
  await new Promise((ok) => setTimeout(ok, 1100));
  for (const s of a.spieler) if (!s.da) s.e.animate([{}, { transform: `translateX(${s.x > a.w / 2 ? a.w + 200 : -260}px)` }], { duration: 420, easing: "ease-in", fill: "forwards" });
  await new Promise((ok) => setTimeout(ok, 430)); a.ende();
}
export async function spiele(name, szene) {
  jetzt?.ende(); const a = (jetzt = new Auftritt(szene));
  const tipp = (e) => { if (!e.target.closest("button:not(.kuschel,.haustier)")) ertappt(a); };
  if (!MAMA[name]) szene.addEventListener("pointerdown", tipp); // Mamas Besuch ist selten, den bricht kein Tippen ab
  let fertig = false;
  try { await AUFTRITTE[name](a); fertig = true; a.ende(); } catch (f) { if (f !== AUS) { a.ende(); throw f; } if (!a.erwischt) a.ende(); }
  szene.removeEventListener("pointerdown", tipp); return fertig;
}
// Läuft nur, wenn man das Zimmer auch sieht
export function starteLeben(ruhig) {
  const lauf = async () => {
    const s = document.querySelector("#zuhause .szene"), r = s?.getBoundingClientRect();
    if (s && !ruhig.matches && !document.hidden && !document.querySelector("dialog[open]") && !s.querySelector(".geschenk") && r.bottom > r.height * 0.5) { const mama = besuchJetzt(), fertig = await spiele(vorschau?.startsWith("leben-") ? vorschau.slice(6) : mama || waehle(Date.now()), s).catch(() => {}); if (mama && fertig) besuchWar(); }
    setTimeout(lauf, 7000 + Math.random() * 8000);
  };
  setTimeout(lauf, 2600);
}
