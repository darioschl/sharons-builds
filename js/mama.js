// Mama kommt ins Zimmer: Etwa alle zehn Tage schaut Sharon selbst vorbei, manchmal mit Dario. Einmal, wenn man Zuhause öffnet, dann ist es wieder vorbei.
import { festAm } from "./festtag.js";
import { darstellerBild, wuerfel } from "./karten.js";
import { kritzel } from "./kritzel.js";
import { puppe } from "./puppen.js";
import { probe } from "./vorschau.js";
import { tag } from "./ziele.js";

const trio = (a, w) => a.szene.querySelector(`.kuschel[data-figur=${w}]`);
const DECKE = '<svg viewBox="0 0 400 210" stroke="#1d1322" stroke-width="6" stroke-linejoin="round"><path fill="#b79cff" d="M6 200C-4 128 24 84 66 80C74 40 122 26 156 48C186 14 238 16 262 46C300 26 342 48 344 86C384 92 402 140 394 200Q200 222 6 200Z"/><path fill="#ffd0e4" stroke="none" d="M96 120c-10-16-32-4-18 14l18 17 18-17c14-18-8-30-18-14ZM210 96c-10-16-32-4-18 14l18 17 18-17c14-18-8-30-18-14ZM316 134c-10-16-32-4-18 14l18 17 18-17c14-18-8-30-18-14Z"/><path fill="none" d="M52 196Q66 150 60 118M150 200Q160 160 150 120M262 200Q250 160 266 116M348 196Q334 156 344 122"/></svg>';
const SOFA = '<svg viewBox="0 0 400 220" stroke="#1d1322" stroke-width="6" stroke-linejoin="round"><rect x="40" y="8" width="320" height="150" rx="40" fill="#ff9cc0"/><rect x="8" y="78" width="70" height="130" rx="30" fill="#ff86b0"/><rect x="322" y="78" width="70" height="130" rx="30" fill="#ff86b0"/><rect x="66" y="120" width="268" height="86" rx="26" fill="#ffb7d1"/><path d="M200 122V204" fill="none"/></svg>';
const blitz = (a) => { const e = document.createElement("span"); e.className = "l-blitz"; a.ebene.append(e); e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], { duration: 620, fill: "both" }).onfinish = () => e.remove(); };
const wackeln = (el, n = 6, ms = 130) => el.animate([{ transform: "translateX(-1.200%) rotate(-1deg)" }, { transform: "translateX(1.200%) rotate(1deg)" }], { duration: ms, iterations: n, direction: "alternate" });
const huepft = (a, mal = 2) => a.szene.querySelectorAll(".kuschel").forEach((k, i) => k.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-10%) rotate(-3deg)" }, { transform: "scale(1.05,.95)" }, { transform: "none" }], { duration: 420, delay: i * 90, iterations: mal }));

export const MAMA = {
  async decke(a) {
    await a.sag(trio(a, "twi"), "MAMA KOMMT! ALLE UNTER DIE DECKE!", 1500, "laut");
    const d = a.ding(DECKE, 1, -5, 98); await d.animate([{ transform: "translateY(-120cqh)" }, { transform: "none", offset: 0.7 }, { transform: "scale(1.03,.92)", offset: 0.85 }, { transform: "none" }], { duration: 620, easing: "ease-in" }).finished.catch(() => {}); a.pruefe();
    const m = a.mensch("sharon", "ausschau", 130); await a.schritt(m, 58, 0.8); await a.sag(m, "Wo sind denn alle?", 1600); wackeln(d, 12); await a.sag(d, "Hihihi.", 1200); await a.sag(m, "Komisch. Die Decke kichert.", 1800); wackeln(d, 16, 90); await a.sag(d, "PSSST! ICH BIN GANZ LEISE!", 1300, "laut");
    a.pose(m, "greif"); await a.warte(500); await d.animate([{ transform: "none" }, { transform: "translate(70cqw,-130cqh) rotate(50deg)" }], { duration: 460, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}); d.remove(); a.pruefe(); huepft(a, 3); await a.sag(trio(a, "twi"), "ERWISCHT!!!", 1200, "laut");
    a.pose(m, "wiese"); a.herzen(m, 14); await a.sag(m, "Na ihr?", 1500); await a.sag(trio(a, "berni"), "Mama! Woher wusstest du das?!", 1800); await a.schritt(m, 135, 1);
  },
  async fenster(a) {
    const m = a.mensch("sharon", "fenster", -25, 0.9); await a.schritt(m, 25, 0.6); await a.warte(700); const j = a.hol("jamescharlie", { seite: "links", augen: "gross", mund: "strich", blick: [0, -0.8] }); await a.geh(j, 12, 0.7); await a.sag(trio(a, "berni"), "Mama, was gucken wir?", 1500); const t = trio(a, "twi"); await a.sag(t, "SEH ICH NICHT! IST ES SCHÖN?!", 1500, "laut"); await a.sag(trio(a, "polina"), "Pau?", 900);
    await a.warte(700); a.pose(m, "seite"); await a.sag(m, "Nichts. Ich wollte mal kurz fünf Minuten Ruhe.", 2300); await a.warte(500); huepft(a, 1); await a.sag(trio(a, "berni"), "Au ja! Ruhe! Wo? Zeig!", 1700); await a.sag(j, "Oink!", 700); await a.schritt(m, 135, 0.8); await a.geh(j, -25, 1);
  },
  async blick(a) {
    const krempel = [[8, 12, "keks"], [24, 4, "blatt"], [40, 14, "keks"], [58, 3, "socke"], [74, 12, "keks"], [88, 5, "blatt"], [66, 20, "socke"]].map(([x, y, w], i) => { const e = a.ding(w === "keks" ? kritzel("keks") : w === "socke" ? SOCKE : ZETTEL, x, y, 8); e.animate([{ transform: "translateY(-60cqh) rotate(0)" }, { transform: `rotate(${i * 47}deg)` }], { duration: 500, delay: i * 80, easing: "ease-in", fill: "both" }); return e; });
    const b = a.hol("brownie", { seite: "links", augen: "wirr", mund: "zunge" }), j = a.hol("jamescharlie", { seite: "links", augen: "stern", mund: "schrei" }); await Promise.all([a.geh(j, 78, 1.7), a.warte(300).then(() => a.geh(b, 30, 1.6))]); huepft(a, 3); await a.sag(trio(a, "twi"), "KISSENSCHLACHT!!!", 1200, "laut");
    const m = a.mensch("sharon", "boese", 50, 1.25, 0.34); m.innen.animate([{ transform: "translateY(70%)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); a.gesicht(b, { augen: "schock", mund: "strich" }); a.gesicht(j, { augen: "schock", mund: "strich" }); await a.warte(1500); await a.sag(m, "…", 1500);
    krempel.forEach((e, i) => e.animate([{}, { transform: `translate(${i % 2 ? 110 : -110}cqw,-20cqh) rotate(700deg)` }], { duration: 420, delay: i * 40, easing: "ease-in", fill: "forwards" })); await Promise.all([a.geh(j, 128, 3), a.geh(b, -30, 3)]); krempel.forEach((e) => e.remove()); await a.sag(trio(a, "berni"), "Welche Krümel, Mama?", 1700); a.pose(m, "peace"); await a.sag(m, "Geht doch.", 1600); a.herzen(m, 8); await a.schritt(m, 135, 1);
  },
  async sofa(a) {
    const s = a.ding(SOFA, 22, 26, 74); a.hinten.append(s); const m = a.mensch("sharon", "schlaf", 58, 1.15, 0.3); m.innen.animate([{ transform: "none" }, { transform: "scale(1.012,1.02)" }], { duration: 2200, iterations: 12, direction: "alternate", easing: "ease-in-out" }); await a.warte(900); await a.sag(m, "Zzz …", 1200);
    const t = a.hol("twi", { augen: "schock", mund: "zaehne" }); await a.sag(t, "(flüstert) pssst … sie schläft …", 1800); const p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await a.geh(p, 88, 1); await a.sag(p, "Twi. Don’t.", 1200); const z = a.zittern(t, 1700); t.innen.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }], { duration: 1700, composite: "add" }); await z.finished.catch(() => {}); a.pruefe();
    a.gesicht(t, { augen: "schock", mund: "schrei" }); a.beben(); await a.sag(t, "SIE SCHLÄÄÄFT!!!", 1500, "laut"); a.gesicht(t, { augen: "schock", mund: "strich" }); a.gesicht(p, { augen: "zu", mund: "strich" }); await a.warte(900); await a.sag(m, "Zzz …", 1400); a.gesicht(t, { augen: "froh", mund: "smile" }); await a.sag(t, "Hab ich doch gesagt.", 1500); await Promise.all([a.heim(t), a.heim(p)]); s.remove();
  },
  async dutt(a) {
    const m = a.mensch("sharon", "fenster", -25, 1.05, 0.42); await a.schritt(m, 44, 0.7); const p = a.hol("polina", { augen: "gross", mund: "lach" }), kopf = m.e.getBoundingClientRect(), o = a.ebene.getBoundingClientRect(); await a.spring(p, 1);
    const x = kopf.left - o.left + kopf.width * 0.46 - p.breit * 0.55, hoch = o.bottom - kopf.top - p.breit * 0.34 - 4; await p.e.animate([{ transform: `translateX(${p.x}px)` }, { transform: `translate(${(p.x + x) / 2}px,${-hoch - 40}px) rotate(-200deg) scale(.6)`, offset: 0.6 }, { transform: `translate(${x + p.breit * 0.1}px,${-hoch}px) rotate(-360deg) scale(.46)` }], { duration: 900, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {}); a.pruefe(); a.gesicht(p, { augen: "froh", mund: "smile" });
    await a.sag(p, "Pau. (Hier wohnt sie jetzt.)", 1900); const q = a.hol("pandoria", { augen: "halb", mund: "schief" }); await a.geh(q, 82, 1); await a.sag(q, "And who pays the rent?", 1500); a.gesicht(p, { augen: "gross", mund: "strich" }); await a.sag(p, "… Pau.", 1100); await a.sag(m, "Hab ich was im Haar?", 1600); huepft(a, 1); a.gesicht(p, { augen: "schock", mund: "strich" }); await a.sag(trio(a, "twi"), "NEIN!!!", 1100, "laut"); await a.sag(trio(a, "berni"), "Nur Polina.", 1300); a.gesicht(p, { augen: "traurig", mund: "sad" }); await a.warte(700);
    p.e.getAnimations().forEach((k) => k.cancel()); a.gesicht(p, { augen: "gross", mund: "smile" }); await a.schritt(m, 135, 0.9); await a.geh(q, 122, 1);
  },
  async selfie(a) {
    const m = a.mensch("sharon", "doppel", 135, 1.1, 0.32); await a.schritt(m, 50, 0.9); await a.sag(m, "Selfie! Alle mal lächeln!", 1600); const l = [a.hol("brownie", { seite: "links", augen: "stern", mund: "zunge" }), a.hol("jamescharlie", { augen: "froh", mund: "lach" }), a.hol("koalaberni", { seite: "links", augen: "schiel", mund: "smile" })]; await Promise.all([a.geh(l[0], 14, 1.6), a.geh(l[1], 90, 1.6), a.warte(400).then(() => a.geh(l[2], 64, 1.6))]); huepft(a, 2); await a.sag(trio(a, "twi"), "HAB ICH DIE AUGEN ZU?!", 1300, "laut"); blitz(a); await a.warte(700);
    const f = document.createElement("span"); f.className = "l-polaroid"; f.innerHTML = `<span>${puppe("twi", { nah: true, augen: "schock", mund: "schrei" })}</span><b>Alle drauf!</b>`; a.ebene.append(f); f.animate([{ transform: "translate(-50%,120cqh) rotate(-30deg)" }, { transform: "translate(-50%,-50%) rotate(-5deg)" }], { duration: 520, easing: "cubic-bezier(.3,1.4,.5,1)", fill: "both" }); await a.warte(2300); f.remove(); a.pose(m, "peace"); await a.sag(m, "Nochmal. Und Twi steht hinten.", 1800); await Promise.all([a.schritt(m, 140, 0.9), a.geh(l[0], -30, 1.3), a.geh(l[1], 128, 1.3), a.geh(l[2], -30, 1.3)]);
  },
  async passwort(a) {
    const m = a.mensch("sharon", "huefte", -25); await a.schritt(m, 34, 0.8); await a.sag(m, "Kuschelrunde!", 1200); huepft(a, 2); a.herzen(m, 8); const d = a.mensch("dario", "hocke", 140, 0.95, 0.42); await a.schritt(d, 88, 0.7); await a.sag(d, "Darf ich auch mitmachen?", 1600); await a.sag(trio(a, "berni"), "Passwort?", 1100); a.pose(m, "zeigt"); await a.sag(d, "Äh … Kekse?", 1300); await a.sag(trio(a, "berni"), "Falsch. Aber Kekse nehm ich.", 1700);
    const k = a.ding(kritzel("keks"), 78, 34, 9); await k.animate([{ transform: "none" }, { transform: "translate(-14cqw,-26cqh) rotate(200deg)", offset: 0.5 }, { transform: "translate(-28cqw,-2cqh) rotate(420deg) scale(.6)" }], { duration: 760, fill: "forwards" }).finished.catch(() => {}); k.remove(); a.pruefe(); a.berni("springt"); await a.sag(trio(a, "berni"), "Mmmh. Er darf rein.", 1400); a.pose(m, "wiese"); a.herzen(m, 10); a.herzen(d, 10); await a.sag(trio(a, "twi"), "KUSS! KUSS! KUSS!", 1300, "laut"); const p = a.hol("pandoria", { seite: "links", augen: "halb", mund: "schief" }); await a.geh(p, 12, 1.3); await a.sag(p, "Get a room. Not this one.", 1800); await Promise.all([a.schritt(m, -40, 0.8), a.schritt(d, 145, 0.8), a.geh(p, -25, 1)]);
  },
  async tanzen(a) {
    const l = document.createElement("span"); l.className = "l-disco"; a.ebene.append(l); const m = a.mensch("sharon", "peace", -25), d = a.mensch("dario", "steht", 140, 1.15); await Promise.all([a.schritt(m, 28, 1), a.schritt(d, 76, 1)]); const n = [14, 46, 84].map((x, i) => { const e = a.ding(kritzel("note"), x, 56, 9); e.animate([{ transform: "rotate(-14deg)" }, { transform: "translateY(-26px) rotate(14deg)" }], { duration: 400, delay: i * 120, iterations: 18, direction: "alternate" }); return e; });
    huepft(a, 14); const w = [m, d].map((x, i) => x.innen.animate([{ transform: `rotate(${i ? 4 : -4}deg)` }, { transform: `translateY(-4%) rotate(${i ? -4 : 4}deg)` }], { duration: 420, iterations: 16, direction: "alternate" })); for (const [p, q] of [["huefte", "steht"], ["doppel", "steht"], ["ganz", "steht"], ["peace", "steht"]]) { await a.warte(1050); a.pose(m, p); a.pose(d, q); } await a.sag(trio(a, "berni"), "Ich tanz dazwischen!", 1500); a.beben(); await a.sag(trio(a, "twi"), "LAUTER!!!", 1100, "laut"); w.forEach((x) => x.cancel()); n.forEach((x) => x.remove()); l.remove(); a.herzen(m, 8); a.herzen(d, 8); await a.sag(d, "Ich brauch ein Kissen.", 1500); const j = a.hol("jamescharlie", { seite: "links", augen: "schock", mund: "strich" }); await a.geh(j, 48, 1.1); a.gesicht(j, { augen: "traurig", mund: "sad" }); await a.sag(j, "Oink …", 1100); await Promise.all([a.schritt(m, -40, 0.9), a.schritt(d, 145, 0.9), a.geh(j, 128, 0.8)]);
  },
  async cola(a) {
    const c = a.ding(DOSE, 26, 51.5, 7.5), m = a.mensch("sharon", "zeigt", 135, 1.05); a.hinten.append(c); await a.schritt(m, 66, 0.8); await a.sag(m, "Finger weg von meiner Cola.", 1700); a.pose(m, "seite"); await a.schritt(m, 140, 0.9); await a.warte(500); await a.sag(trio(a, "berni"), "Wir fassen nichts an. Wir sind ganz …", 1500);
    const t = a.hol("twi", { augen: "stern", mund: "o" }); await a.sag(t, "NUR EINEN SCHLUCK!", 1200, "laut"); await c.animate([{ transform: "none" }, { transform: "translate(-3cqw,-9cqh) rotate(-30deg)" }, { transform: "translate(-9cqw,14cqh) rotate(-110deg)" }], { duration: 520, fill: "forwards", easing: "ease-in-out" }).finished.catch(() => {}); a.pruefe(); await a.sag(t, "Gluck, gluck, gluck.", 1100); c.remove(); a.gesicht(t, { augen: "schock", mund: "strich" }); await a.warte(900); a.gesicht(t, { augen: "wirr", mund: "schrei" }); a.beben(); a.sag(t, "KOFFEIIIIN!!!", 900, "laut").catch(() => {});
    for (const x of [130, -30, 130, -30]) await a.geh(t, x, 2.6, "rollt"); await a.geh(t, 20, 2, "rollt"); a.gesicht(t, { augen: "wirr", mund: "welle" }); await a.sag(t, "Ich kann Farben hören.", 1600); a.pose(m, "boese"); m.y = 0.34; await a.schritt(m, 60, 1.3); a.gesicht(t, { augen: "schock", mund: "zaehne" }); await a.warte(1100); await a.sag(t, "Welche Cola?", 1400); a.pose(m, "peace"); await a.sag(m, "Heute schläft hier keiner mehr.", 1900); await Promise.all([a.heim(t, 0.8), a.schritt(m, 140, 0.8)]);
  },
  async umarmen(a) {
    const m = a.mensch("sharon", "greif", 50, 1.1, 0.3); m.innen.animate([{ transform: "translateY(80%)" }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.3,1.4,.5,1)" }); await a.warte(500); await a.sag(m, "Gruppenkuscheln!", 1500); a.pose(m, "wiese"); huepft(a, 3); const l = ["jamescharlie", "koalaberni", "teddy"].map((w, i) => a.hol(w, { seite: i % 2 ? "rechts" : "links", augen: "herz", mund: w === "teddy" ? "" : "lach" })); await Promise.all(l.map((x, i) => a.geh(x, [14, 86, 34][i], 1.5))); a.herzen(m, 18); const p = a.hol("pandoria", { augen: "halb", mund: "strich" }); await a.geh(p, 88, 0.7); await a.sag(p, "I’m fine over here.", 1700); await a.warte(1100); a.gesicht(p, { augen: "traurig", mund: "sad" }); await a.warte(700); a.gesicht(p, { augen: "zu", mund: "smile" }); await a.geh(p, 62, 2.4); a.herzen(p, 10); await a.sag(p, "Tell no one.", 1500); await a.warte(700); await Promise.all([a.schritt(m, 145, 0.9), ...l.map((x, i) => a.heim(x, 1 + i * 0.2)), a.heim(p)]);
  }
};
const DOSE = '<svg viewBox="0 0 50 84" stroke="#1d1322" stroke-width="4" stroke-linejoin="round"><path fill="#e0304f" d="M6 14Q25 6 44 14V70Q25 80 6 70Z"/><ellipse cx="25" cy="13" rx="19" ry="6" fill="#d9dce6"/><path d="M8 40Q18 28 25 40T42 38" fill="none" stroke="#fff" stroke-width="5"/></svg>';
const SOCKE = '<svg viewBox="0 0 60 60" stroke="#1d1322" stroke-width="4" stroke-linejoin="round"><path fill="#7fd6ff" d="M16 4H38V30Q56 38 54 48Q50 58 30 54Q14 50 16 34Z"/><path fill="#fff" d="M14 4H40V14H14Z"/></svg>';
const ZETTEL = '<svg viewBox="0 0 60 60" stroke="#1d1322" stroke-width="4" stroke-linejoin="round"><path fill="#fff" d="M8 10L44 4L54 48L18 56Z"/><path d="M18 20L40 16M20 30L43 26M23 40L36 38" fill="none"/></svg>';

// ---------- Wann sie kommt ----------
const TAG = 864e5, AB = Date.UTC(2026, 11, 29), BLOCK = 10, LISTE = Object.keys(MAMA);
// In jedem Block von zehn Tagen gibt es einen Besuch, nie an einem Feiertag. Jede Szene kommt einmal dran, dann geht es von vorn los.
export function besuchAm(d) {
  const n = Math.floor((Date.parse(d) - AB) / TAG); if (n < 0) return null;
  const b = Math.floor(n / BLOCK), w = wuerfel(b * 6151 + 77), frei = Array.from({ length: BLOCK }, (_, i) => i).filter((i) => !festAm(new Date(AB + (b * BLOCK + i) * TAG).toISOString().slice(0, 10)));
  return frei[Math.floor(w() * frei.length)] === n % BLOCK ? LISTE[b % LISTE.length] : null;
}
const MERK = "sharon-besuch";
export function besuchJetzt(ms = Date.now()) {
  const d = tag(ms); if (probe || !darstellerBild("m-swiese")) return null;
  try { if (localStorage.getItem(MERK) === d) return null; } catch {}
  return besuchAm(d);
}
export const besuchWar = (ms = Date.now()) => { try { localStorage.setItem(MERK, tag(ms)); } catch {} };
