// Überraschungsbesuch: Etwa bei jedem zehnten Öffnen von Schule oder Stats huscht jemand durchs Bild. Nie während einer Runde und höchstens einmal am Tag.
import { geraeusche, tierlaut, zuSehen } from "./buehne.js";
import { an, kleidung, PUPPENPLATZ } from "./figuren.js";
import { puppe } from "./puppen.js";
import { requisit } from "./requisiten.js";
import { vorschau } from "./vorschau.js";
import { tag } from "./ziele.js";

const MERK = "sharon-huscht", warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), eins = (l) => l[Math.floor(Math.random() * l.length)];
const mal = (wer, g) => puppe(wer, { ...g, dazu: kleidung(PUPPENPLATZ[wer], an(wer)) });
class Gast {
  constructor(darf = () => true) { this.hoer = geraeusche(() => zuSehen(this.e) && darf()); this.e = document.createElement("div"); this.e.className = "gastlauf"; this.e.setAttribute("aria-hidden", "true"); document.body.append(this.e); }
  neu(html, breit) { const s = document.createElement("span"); s.className = "g-fig"; s.style.width = `${breit}px`; s.innerHTML = `<span>${html}</span>`; this.e.append(s); return s; }
  // Läuft von x1 nach x2 auf der Höhe y, alles in Pixeln
  async lauf(s, x1, x2, y, dauer, art = "huepf") {
    s.style.top = `${y}px`; const i = s.firstElementChild;
    i.getAnimations().forEach((a) => a.cancel());
    if (art === "rollt") this.hoer.folge([[0, "dreh", 0.4, 1.1], [1100, "huschs", 0.35]]); else for (let t = 460; t < dauer; t += 460) this.hoer.ton("schritt_holz", 0.35, t, 1 + Math.random() * 0.1, true);
    i.animate(art === "rollt" ? [{ transform: "rotate(0)" }, { transform: `rotate(${x2 > x1 ? 360 : -360}deg)` }] : [{ transform: "none" }, { transform: "translateY(-13%) rotate(-6deg)" }, { transform: "none" }, { transform: "translateY(-13%) rotate(6deg)" }, { transform: "none" }], { duration: art === "rollt" ? 520 : 460, iterations: Infinity });
    await s.animate([{ transform: `translateX(${x1}px)` }, { transform: `translateX(${x2}px)` }], { duration: dauer, easing: "linear", fill: "forwards" }).finished.catch(() => {}); i.getAnimations().forEach((a) => a.cancel());
  }
  async sag(s, t, ms, laut) { const b = document.createElement("span"); b.className = `l-blase${laut ? " laut" : ""}`; b.textContent = t; this.e.append(b); const l = tierlaut(t, 0.9); if (l.length) this.hoer.folge(l); else this.hoer.ton(laut ? "blase2" : "blase", 0.6); const r = s.getBoundingClientRect(), w = b.offsetWidth, m = r.left + r.width / 2, x = Math.max(8, Math.min(innerWidth - w - 8, m - w / 2)); b.style.left = `${x}px`; if (r.top < b.offsetHeight + 16) { b.classList.add("unten"); b.style.top = `${r.bottom + 6}px`; } else b.style.top = `${r.top - b.offsetHeight - 10}px`; b.style.setProperty("--spitze", `${Math.max(14, Math.min(w - 14, m - x))}px`); b.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], 180); await warte(ms); b.remove(); }
  ende() { this.hoer.stopp(); this.e.remove(); }
}
const BESUCHE = {
  // Brownie klaut den letzten Buchstaben der Überschrift und bringt ihn verkehrt herum zurück
  async buchstabe(g) {
    const t = document.getElementById("titel"), text = t.textContent; if (!text.trim() || !t.offsetWidth) return BESUCHE.rollt(g);
    t.innerHTML = `${text.slice(0, -1).replace(/&/g, "&amp;")}<span class="g-letzter">${text.slice(-1)}</span>`; const l = t.lastElementChild, r = l.getBoundingClientRect(), b = g.neu(mal("brownie", { augen: "stern", mund: "zunge" }), 96), y = Math.max(8, r.bottom - 78), da = r.right - 14;
    await g.lauf(b, innerWidth + 20, da, y, 900); b.firstElementChild.innerHTML = mal("brownie", { augen: "froh", mund: "zaehne" }); const beute = document.createElement("b"); beute.className = "g-beute"; beute.textContent = l.textContent; beute.style.cssText = `font-size:${getComputedStyle(t).fontSize};color:${getComputedStyle(t).color}`; b.append(beute); l.style.visibility = "hidden"; g.hoer.ton("plopp3", 0.5); await g.sag(b, "Wuff!", 700); await g.lauf(b, da, innerWidth + 30, y, 700);
    await warte(2200); b.firstElementChild.innerHTML = mal("brownie", { augen: "traurig", mund: "zaehne" }); await g.lauf(b, innerWidth + 30, da, y, 1500); beute.remove(); g.hoer.ton("tock", 0.5); l.style.visibility = ""; l.style.rotate = "180deg"; b.firstElementChild.innerHTML = mal("brownie", { augen: "gross", mund: "smile" }); await g.sag(b, "Wuff. (So gehört der doch, oder?)", 2100); await g.lauf(b, da, innerWidth + 30, y, 1100); await warte(900); l.style.transition = "rotate .5s cubic-bezier(.3,1.6,.5,1)"; l.style.rotate = "0deg"; g.hoer.ton("boing", 0.35, 80); await warte(600); if (t.contains(l)) t.textContent = text;
  },
  async rollt(g) { const s = g.neu(mal("twi", { augen: "schock", mund: "schrei" }), 118), y = innerHeight * 0.42; const l = g.lauf(s, -140, innerWidth + 30, y, 2300, "rollt"); await warte(700); g.hoer.ton("quietsch", 0.35, 350); g.sag(s, "FALSCHE SEITEEE!", 1100, true); await l; },
  async guck(g) { const s = g.neu(mal("polina", { augen: "gross", mund: "lach" }), 130), y = innerHeight * 0.4, x = innerWidth; s.style.top = `${y}px`; const zeig = (a, b, ms) => (g.hoer.ton(b < a ? "schwupp" : "weg", 0.4), s).animate([{ transform: `translateX(${a}px) rotate(-16deg)` }, { transform: `translateX(${b}px) rotate(-16deg)` }], { duration: ms, easing: "ease-out", fill: "forwards" }).finished.catch(() => {}); await zeig(x, x - 92, 420); await g.sag(s, "Pau?", 1100); await zeig(x - 92, x, 260); await warte(900); s.firstElementChild.innerHTML = mal("polina", { augen: "stern", mund: "schrei" }); await zeig(x, x - 108, 200); await g.sag(s, "PAU!!!", 1000, true); await zeig(x - 108, x + 10, 300); },
  async schirm(g) { const s = g.neu(`<i class="g-schirm">${requisit("schirm")}</i>${mal("koalaberni", { augen: "stern", mund: "smile" })}`, 96), x = innerWidth * 0.58, unten = innerHeight - 220; s.style.top = "0"; g.hoer.ton("schirm", 0.5, 80); g.hoer.schleife("wind", 4.1, 0.2); await s.animate([{ transform: `translate(${x}px,-190px) rotate(-7deg)` }, { transform: `translate(${x - 34}px,${unten * 0.35}px) rotate(7deg)` }, { transform: `translate(${x + 26}px,${unten * 0.7}px) rotate(-7deg)` }, { transform: `translate(${x}px,${unten}px)` }], { duration: 4200, easing: "linear", fill: "forwards" }).finished.catch(() => {}); g.hoer.ton("dumpf", 0.5); s.firstElementChild.innerHTML = mal("koalaberni", { augen: "schiel", mund: "o" }); await g.sag(s, "(Er wollte eigentlich ins Bett.)", 2000); await s.animate([{ transform: `translate(${x}px,${unten}px)` }, { transform: `translate(${innerWidth + 40}px,${unten}px)` }], { duration: 1500, fill: "forwards" }).finished.catch(() => {}); },
  async spaziert(g) { const s = g.neu(mal("pandoria", { augen: "halb", mund: "strich" }), 92), y = innerHeight * 0.5; await g.lauf(s, innerWidth + 10, innerWidth * 0.42, y, 1900); await g.sag(s, eins(["Don’t mind me. I’m not here.", "I was told there would be snacks.", "Numbers. How exhausting."]), 2100); await g.lauf(s, innerWidth * 0.42, -130, y, 2100); },
  async pause(g) { const d = document.getElementById("dock").getBoundingClientRect(), s = g.neu(mal("jamescharlie", { augen: "zu", mund: "smile" }), 86), y = Math.min(innerHeight, d.top) - 108, x = innerWidth * 0.2; await g.lauf(s, -110, x, y, 1500); s.firstElementChild.animate([{ transform: "none" }, { transform: "rotate(-74deg) translateX(-8%)" }], { duration: 700, easing: "ease-in", fill: "forwards" }); g.hoer.ton("sofa", 0.45, 660); await warte(800); await g.sag(s, "Oink … zzz", 2300); g.hoer.ton("pfeife_runter", 0.35, 0, 1.2); await s.animate([{ transform: `translateX(${x}px)` }, { transform: `translate(${x}px,260px)` }], { duration: 520, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}); }
};
let laeuft = false;
export async function vielleichtBesuch({ ruhig, darf }) {
  const probe = vorschau?.startsWith("gast-") ? vorschau.slice(5) : "", d = tag(Date.now());
  if (laeuft || ruhig.matches || (!probe && Math.random() > 0.1)) return;
  if (!probe) try { if (localStorage.getItem(MERK) === d) return; } catch {}
  laeuft = true; await warte(1600);
  if (darf() && !document.hidden && !document.querySelector("dialog[open]")) { try { if (!probe) localStorage.setItem(MERK, d); } catch {} const g = new Gast(darf); try { await (BESUCHE[probe] || eins(Object.values(BESUCHE)))(g); } finally { g.ende(); } }
  laeuft = false;
}
