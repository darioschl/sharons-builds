// Fragt einmal, wem das Gerät gehört: Sharon sammelt, Dario schaut bei ihr rein.
import { oeffne, neu, schliesse } from "./blatt.js";
import { hatCode } from "./dienst.js";
import { figur } from "./figuren.js";
import { kannTeilen, schautNur, standZeit, wer, werde } from "./stand.js";
import { tag } from "./ziele.js";

const uhrzeit = (t) => { const d = new Date(t), h = tag(t) === tag(Date.now()) ? "heute" : tag(t) === tag(Date.now() - 864e5) ? "gestern" : `am ${d.toLocaleDateString("de-DE", { day: "numeric", month: "long", timeZone: "Europe/Berlin" })}`; return `${h} um ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr`; };
const FEHLER = { offline: "Dafür brauchst du kurz Internet.", falscher_code: "Der Zugangscode stimmt nicht mehr. Öffne die App neu und gib ihn nochmal ein.", zu_oft: "Das waren zu viele Versuche. Morgen geht es wieder." };
const knopf = (wahl, bild, titel, text) => `<button type="button" data-w="${wahl}">${bild}<span><b>${titel}</b>${text}</span></button>`;
const viele = (x) => `${x.karten} ${x.karten === 1 ? "Karte" : "Karten"}, ${x.packs} ${x.packs === 1 ? "Pack" : "Packs"} geöffnet`;

export function werSeite(danach) {
  let konflikt = null, fehler = "", wartet = false, fertig = false;
  return { titel: "Wer schaut hier rein?", farbe: "rosa", zu: () => danach(fertig),
    male: () => `${fertig ? `<p class="mitte"><b>Gesichert!</b> Dein Spielstand liegt jetzt nicht mehr nur auf diesem Handy.</p><button type="button" class="haupt" data-w="zu">Los geht's</button>`
      : konflikt ? `<p class="mitte"><b>Es gibt schon einen Spielstand von Sharon.</b> Welcher ist der richtige? Der andere wird überschrieben.</p><div class="werwahl">${knopf("dort", figur("polina", []), "Der gesicherte", `${viele(konflikt.dort)}, zuletzt ${uhrzeit(konflikt.dort.zeit)}`)}${knopf("hier", figur("berni", []), "Der auf diesem Handy", viele(konflikt.hier))}</div>`
      : `<p class="mitte">Karten, Tiere und Sterne gibt es nur einmal: in Sharons Spielstand. Er wird gesichert, damit nichts verloren geht.</p><div class="werwahl">${knopf("sharon", figur("berni", []), "Ich bin Sharon", "Hier wird gesammelt.")}${knopf("dario", figur("twi", []), "Ich bin Dario", "Ich schaue bei Sharon rein.")}</div>`}
      <p class="mitte" role="status">${fehler || (wartet ? "Einen Moment …" : "")}</p>`,
    klick: async (b) => {
      const w = b?.dataset.w; if (!w || wartet) return;
      if (w === "zu") return schliesse();
      wartet = true; fehler = ""; neu();
      try {
        const r = konflikt ? await werde("sharon", w) : await werde(w);
        if (r.neu) return location.reload();
        if (r.konflikt) konflikt = r.konflikt; else fertig = true;
      } catch (f) { fehler = FEHLER[f?.code] || "Das hat gerade nicht geklappt. Versuch es gleich nochmal."; }
      wartet = false; neu();
    } };
}
// Beim Start, sobald der Zugangscode da ist, aber höchstens einmal je Besuch
let gefragt = false;
export function fragWer(danach) {
  if (gefragt || wer() || !kannTeilen() || !hatCode() || !navigator.onLine || document.querySelector("dialog[open]")) return;
  gefragt = true; oeffne(werSeite(danach));
}
export const gastzeile = () => (schautNur() ? `<p class="gast"><span><b>Sharons Spielstand</b> ${standZeit() ? `von ${uhrzeit(standZeit())}. Du schaust nur zu.` : "ist noch nicht da. Er kommt, sobald sie die App öffnet."}</span></p>` : "");
export const standzeile = () => (!kannTeilen() || !hatCode() ? "" : `<p class="quelle standzeile">${wer() === "sharon" ? `Dein Spielstand ist gesichert${standZeit() ? `, zuletzt ${uhrzeit(standZeit())}` : ""}.` : wer() ? "Auf diesem Handy schaut Dario rein." : "Dein Spielstand liegt nur auf diesem Handy."} <button type="button" data-seite="wer">Ändern</button></p>`);
