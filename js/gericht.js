// Das Kuschelgericht tagt nur, wenn sie auf einer Niederlage aufgehört hat, höchstens einmal am Abend.
// Berni klagt immer Dario an, die Beweise sind echt, und schuldig ist am Ende jemand, mit dem keiner gerechnet hat.
import { esc } from "./ansicht.js";
import { abend, alltag, derReiheNach, ende, LOS, merkeAlltag, waehle, zufall } from "./alltag.js";
import { neu, schliesse } from "./blatt.js";
import { szene, tierlaut, tonZu } from "./buehne.js";
import * as T from "./gerichtstexte.js";
import { klinge } from "./toene.js";
import { gemalt } from "./zeichen.js";

const NICHT_DARIO = ["Not Dario. He was busy being tall.", "Dario? Please. He could not even plan breakfast.", "Not him. Look at that face. Nothing going on in there.", "Nice try, Berni. He is innocent. Annoying, but innocent.", "The court finds Dario not guilty. The court is also surprised.", "No. But he may leave the room anyway."];
export function wartetGericht(l, jetzt = Date.now()) {
  const r = l.find((x) => !x.abgebrochen);
  return !!r && !r.sieg && r.zeit > Math.max(LOS, alltag().gericht || 0) && jetzt - ende(r) < 20 * 36e5 && abend(r.zeit) !== alltag().sitzung;
}
// Der ganze Fall, fest ausgewürfelt aus der Runde und der Nummer der Sitzung
export function fall(r, nr = 0) {
  const s = String(r.zeit), w = { ...r, min: Math.round(r.dauer / 60), nr: nr + 47, dd: r.duo?.d, dk: r.duo?.k, dchamp: r.duo?.champion }, fuelle = (t) => t.replace(/\{(\w+)\}/g, (_, k) => String(w[k]));
  const passt = T.BEWEIS.filter(([f, ab]) => typeof w[f] === "number" && w[f] >= ab), pau = derReiheNach(T.POLINA, "pau", nr), schuld = derReiheNach(T.SCHULDIG, "schuld", nr);
  const andere = T.SCHULDIG.filter((x) => x !== schuld), falsch = andere[Math.floor(zufall(`${s}falsch`) * andere.length)];
  const verdacht = [["Dario", "dario"], [schuld[0], "schuld"], [falsch[0], "falsch"]].sort((a, b) => zufall(s + a[0]) - zufall(s + b[0]));
  return { auf: fuelle(derReiheNach(T.EROEFFNUNG, "auf", nr)), klage: fuelle(derReiheNach(r.duo ? T.KLAGE_DA : T.KLAGE_WEG, r.duo ? "da" : "weg", nr)), beweis: fuelle((passt.length ? waehle(passt, `${s}beweis`) : ["", 0, "BEWEISSTÜCK A! Mama war da! Und sie war super!"])[2]), teddy: fuelle(derReiheNach(T.TEDDY, "teddy", nr)), pau, schuld, verdacht, ende: derReiheNach(T.BERNI_ENDE, "ende", nr), nicht: derReiheNach(NICHT_DARIO, "nicht", nr) };
}
const gross = (t) => t.replace(/^./, (c) => c.toUpperCase());
export function gerichtSeite(l, { ruhig, fertig }) {
  const r = l.find((x) => !x.abgebrochen), nr = alltag().faelle || 0, f = fall(r, nr);
  merkeAlltag({ gericht: r.zeit, sitzung: abend(r.zeit), faelle: nr + 1 });
  let i = 0, wahl = "";
  const richterin = (mehr = {}) => ({ wer: "pandoria", x: 50, b: 25, y: 19, hut: "peruecke", augen: "halb", mund: "strich", ...mehr });
  const pult = '<svg class="s-pult" viewBox="0 0 160 70" aria-hidden="true" stroke="#1d1322" stroke-width="2.600"><rect x="6" y="14" width="148" height="58" fill="#8a4f2a"/><rect x="16" y="24" width="128" height="40" fill="#a5653a"/><rect x="0" y="4" width="160" height="13" rx="3" fill="#6b3a1c"/></svg>', gericht = (o) => szene({ grund: "gericht", klasse: "gross", vorn: pult, ...o });
  const BILD = [
    () => gericht({ figuren: [richterin({ augen: "wut", mund: "schrei" }), { wer: "berni", x: 19, b: 29, y: 2, augen: "wut", mund: "schrei", vorne: true }, { wer: "dario", x: 86, b: 19, y: -14, vorne: true }], blasen: [{ t: f.auf, x: 50, y: 3, b: 60, en: true, art: "laut spaet0" }] }) + `<p class="ge-text"><b>Berni klagt an:</b> „${esc(f.klage)}“</p>`,
    () => gericht({ figuren: [richterin({ augen: "gross", mund: "schief" }), { wer: "twi", x: 22, b: 34, y: 2, augen: "wut", mund: "schrei", vorne: true }, { wer: "koalaberni", x: 83, b: 24, y: 3, augen: "gross", mund: "o", vorne: true }], blasen: [{ t: f.beweis, x: 50, y: 3, b: 86, art: "laut", wo: "links" }] }),
    () => gericht({ figuren: [richterin({ augen: "halb", mund: "strich" }), { wer: "teddy", x: 20, b: 25, y: 2, augen: "schock", mund: "", vorne: true, klasse: "wackelt" }, { wer: "polina", x: 80, b: 36, y: 2, augen: "gross", mund: "lach", vorne: true, flip: true }], blasen: [{ t: f.pau[0], x: 74, y: 5, b: 44, wo: "rechts" }] }) + `<p class="ge-text"><b>Zeuge Teddy</b> ${esc(f.teddy)}</p><p class="ge-text"><b>Zeugin Polina,</b> übersetzt von Twi: „${esc(f.pau[1])}“</p>`,
    () => gericht({ figuren: [richterin({ augen: "gross", mund: "strich" }), { wer: "berni", x: 19, b: 29, y: 2, augen: "stern", mund: "lach", vorne: true }, { wer: "brownie", x: 81, b: 30, y: 2, augen: "gross", mund: "o", vorne: true, flip: true }], blasen: [{ t: "So. Who did it?", x: 50, y: 5, b: 52, en: true }] }) + `<p class="mitte"><b>Wer war’s?</b> Du entscheidest.</p><div class="ge-wahl">${f.verdacht.map(([n, id]) => `<button type="button" class="haupt" data-g="${id}">${esc(gross(n))}</button>`).join("")}</div>`,
    () => gericht({ klasse: "gross urteil", figuren: [richterin({ augen: "wut", mund: "schrei" }), { wer: "berni", x: 19, b: 29, y: 2, augen: wahl === "dario" ? "traene" : "schock", mund: wahl === "dario" ? "sad" : "o", vorne: true }, { wer: "jamescharlie", x: 84, b: 21, y: 2, augen: "froh", mund: "smile", vorne: true }], blasen: [{ t: "GUILTY!", x: 50, y: 2, b: 48, en: true, art: "laut riesig" }] })
      + `${wahl === "dario" ? `<p class="ge-text" lang="en">„${esc(f.nicht)}“</p>` : ""}<div class="ge-urteil"><small>${wahl === "schuld" ? "Du hattest recht. Schuldig ist" : "Schuldig ist"}</small><b>${esc(gross(f.schuld[0]))}</b><p lang="en">„${esc(f.schuld[1])}“</p><p><b>Strafe:</b> ${esc(f.schuld[2])}</p></div><p class="ge-text"><b>Berni:</b> „${esc(f.ende)}“</p>`
  ];
  const hammer = (el) => { if (ruhig.matches) return; try { navigator.vibrate?.([40, 60, 40]); } catch {} el.querySelector(".szenchen")?.animate([{ transform: "none" }, { transform: "translateY(5px)" }, { transform: "translateY(-3px)" }, { transform: "none" }], { duration: 260, iterations: i === 4 ? 3 : 2 }); };
  // Der Hammer schlägt im Takt der Bewegung, danach kommt, was auf der Seite passiert
  const klingt = (el) => { const b = el.querySelector(".szenchen"); if (b) tonZu(b).folge([
    [[70, "brett", 0.75], [330, "brett", 0.65], [950, "blase2", 0.6]], [[0, "papier", 0.5], [500, "blase2", 0.7]], [[0, "stoff", 0.4], [500, "stoff", 0.35, 1.1], ...tierlaut(f.pau[0]).map(([ms, ...x]) => [ms + 950, ...x])], [[0, "jingle_spannend", 0.4], [1300, "wuff", 0.35]],
    [[70, "brett", 0.75], [330, "brett", 0.7], [590, "brett", 0.65], [950, "gong", 0.4], [1700, wahl === "schuld" ? "jingle_sieg" : wahl === "dario" ? "jingle_ohje" : "jingle_frage", 0.45]]
  ][i]); };
  return { titel: "Kuschelgericht", farbe: "pfirsich", zu: fertig, da: (el) => { hammer(el); klingt(el); },
    male: () => `${BILD[i]()}${i === 3 ? "" : `<button type="button" class="haupt" data-g="${i === 4 ? "zu" : "weiter"}">${i === 4 ? "Mama ist unschuldig" : "Weiter"}</button>`}`,
    klick: (b) => {
      const g = b?.dataset.g; if (!g) return;
      if (g === "zu") { klinge("jingle_froh", 0.4)?.catch?.(() => {}); return schliesse(); }
      if (g !== "weiter") wahl = g;
      i++; neu(false); const el = document.getElementById("seiteInhalt"); if (i === 4) hammer(el); klingt(el);
    } };
}
export const hammerbild = () => gemalt("-8 -8 116 116", '<g transform="rotate(-32 50 50)"><path fill="#c98a52" d="M46 40H56V108H46Z"/><path fill="#a5653a" d="M20 8H82V44H20Z"/><path fill="#ffd257" d="M14 4H28V48H14ZM74 4H88V48H74Z"/></g><path fill="#8a4f2a" d="M4 90H58V104H4Z"/><path fill="none" stroke-width="4" d="M6 78L-2 68M20 74L18 62M36 76L42 66"/>', "hammerbild");
