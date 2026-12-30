// Zwei Geschenke in Zuhause: von Polina „Dein Jahr 2026“, von Twi ein Ei. Aufmachen geht ab Heiligabend, 16 Uhr.
import { tonZu } from "./buehne.js";
import { gemalt } from "./zeichen.js";
import { probe, vorschau } from "./vorschau.js";
import { sichere } from "./stand.js";
import { tag } from "./ziele.js";

export const AUF = probe ? 0 : Date.parse("2026-12-24T16:00:00+01:00");
export const GESCHENKE = [
  { id: "ei", von: "Twi", papier: "#cbb9ff", band: "#ff8bb2" },
  { id: "jahr", von: "Polina", papier: "#8fd3f4", band: "#fffdf8" }
];
let auf = /^[a-z]/.test(vorschau || "") ? { ei: 1, jahr: 1 } : {};
try { const alt = !probe && JSON.parse(localStorage.getItem("sharon-geschenke")); if (alt && typeof alt === "object") auf = alt; } catch {}
export const ausgepackt = (id) => !!auf[id];
export const offene = () => GESCHENKE.filter((g) => !auf[g.id]);
function packeAus(id) { auf = { ...auf, [id]: Date.now() }; sichere("sharon-geschenke", auf); }

const paket = (g) => gemalt("-6 -14 104 104", `<g class="kasten"><rect x="8" y="38" width="76" height="46" rx="5" fill="${g.papier}"/><path fill="${g.band}" d="M38 38H54V84H38Z"/></g><g class="deckel"><path fill="${g.band}" d="M46 24C16 -8 2 12 18 24ZM46 24C76 -8 90 12 74 24Z"/><rect x="3" y="23" width="86" height="18" rx="6" fill="${g.papier}"/><path fill="${g.band}" d="M38 23H54V41H38Z"/></g>`, "paket");
export const pakete = () => offene().map((g) => `<button type="button" class="geschenk ${g.id}" data-geschenk="${g.id}" aria-label="Geschenk von ${g.von}">${paket(g)}<span>${g.von}</span></button>`).join("");

function wieLange(jetzt) {
  const minuten = Math.ceil((AUF - jetzt) / 6e4), stunden = Math.round(minuten / 60);
  if (tag(jetzt) !== tag(AUF)) return tag(jetzt + 864e5) === tag(AUF) ? "Die gehen erst morgen um 16 Uhr auf." : "Die gehen erst an Heiligabend um 16 Uhr auf.";
  return minuten < 60 ? `Nur noch ${minuten} ${minuten === 1 ? "Minute" : "Minuten"}!` : `Nur noch ${stunden} ${stunden === 1 ? "Stunde" : "Stunden"}, dann darfst du sie aufmachen.`;
}
export function geschenkGruss(jetzt) {
  const n = offene().length;
  if (!n) return null;
  if (jetzt < AUF) return { titel: "Geschenke für dich!", text: wieLange(jetzt) };
  const fest = tag(jetzt) <= "2026-12-26";
  if (n === 1) return { titel: "Eins ist noch zu!", text: `Mach auch das Geschenk von ${offene()[0].von} auf.` };
  return { titel: fest ? "Frohe Weihnachten!" : "Da liegt was für dich!", text: "Tipp auf ein Geschenk und mach es auf." };
}

const MAHNUNG = ["Nicht schummeln!", "Hey, nicht schütteln!", "Pfoten weg, das ist eine Überraschung!"];
let versuch = 0;
// Vorher wackelt es nur. Danach fliegt der Deckel weg, und dann passiert, was darin steckt.
export function tippeAn(b, { ruhig, sage, herzen, danach }) {
  const id = b.dataset.geschenk, jetzt = Date.now();
  if (b.classList.contains("auf")) return;
  if (jetzt < AUF) {
    tonZu(b).folge([[60, "kiste", 0.45], [330, "wabbel", 0.35]]);
    if (!ruhig.matches) b.firstElementChild.animate([0, -7, 7, -5, 5, 0].map((w) => ({ transform: `rotate(${w}deg)` })), { duration: 460 });
    return sage(MAHNUNG[versuch++ % MAHNUNG.length], wieLange(jetzt));
  }
  b.classList.add("auf"); tonZu(b).folge([[60, "papier_reiss", 0.6], [380, "plopp3", 0.5], [640, "glitzer2", 0.55]]);
  if (!ruhig.matches) herzen(b, 12);
  setTimeout(() => { packeAus(id); danach(id); }, ruhig.matches ? 0 : 900);
}
