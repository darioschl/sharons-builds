// Twis Ei und der Drache, der daraus schlüpft. Er wächst mit jedem Drachen, bei dem Sharon im Spiel dabei ist.
// Gezählt wird aus runden.json, gemerkt werden nur sein Name und seine Art.
import { esc } from "./ansicht.js";
import { probe, vorschau } from "./vorschau.js";
import { gemalt } from "./zeichen.js";
import { echte, tag } from "./ziele.js";

export const AB = "2026-12-24"; // ab hier zählen die Drachen
// Ab wie vielen Drachen welche Stufe beginnt
export const STUFEN = [0, 5, 12, 25, 60, 120];
const SCHLUEPFT = 3;
// f: Körper, Bauch, Flügel, Hörner, Fleck auf dem Ei. Die Schlüssel kommen so aus werkzeug/statistik.mjs.
export const ARTEN = {
  hoelle: { name: "Höllendrache", kurz: "Hölle", bringt: "Eure Angriffe und Fähigkeiten machen mehr Schaden.", ruft: ["Ffft!", "Hups, das war eine kleine Flamme."], f: ["#ffa274", "#fff1dd", "#ffcf8a", "#ffd257", "#ff9d7a"], z: '<path d="M12 2.500c1 4 6.500 6.300 6.500 12a6.500 6.500 0 0 1-13 0c0-2.700 1.500-4.300 2.500-5.300.3 1.500 1 2.300 2 2.500C10 9 10.500 6 12 2.500Z"/>' },
  ozean: { name: "Meeresdrache", kurz: "Meer", bringt: "Ihr heilt euch nach und nach von selbst.", ruft: ["Blubb!", "Hast du auch genug getrunken?"], f: ["#8fdcec", "#f1fdff", "#c9f0ff", "#ffe08a", "#7fd3e8"], z: '<path d="M12 2.500C16 8.500 18.500 12 18.500 15.500a6.500 6.500 0 0 1-13 0C5.500 12 8 8.500 12 2.500Z"/>' },
  wolke: { name: "Wolkendrache", kurz: "Wolke", bringt: "Ihr lauft außerhalb vom Kampf schneller.", ruft: ["Puff!", "Ich bin ganz leicht. Schau!"], f: ["#cddcff", "#ffffff", "#eef4ff", "#ffe08a", "#b9ccff"], z: '<path d="M7 18.500a4.300 4.300 0 0 1-.3-8.600 5.300 5.300 0 0 1 10-1.200A5 5 0 0 1 17 18.500Z"/>' },
  berg: { name: "Bergdrache", kurz: "Berg", bringt: "Ihr haltet mehr aus.", ruft: ["Rumms!", "Ich hab dir einen Kieselstein mitgebracht."], f: ["#d3a67c", "#fff3e2", "#eacba6", "#c9c3cf", "#d9b48c"], z: '<path d="M2.500 19.500L9 6.500l3.800 6.300 2-2.800 6.700 9.500Z"/>' },
  hextech: { name: "Hextech-Drache", kurz: "Hextech", bringt: "Ihr greift schneller an, und eure Fähigkeiten laden schneller nach.", ruft: ["Bzzt!", "Nicht erschrecken, das kribbelt nur."], f: ["#aab0ff", "#eef0ff", "#c9f3f0", "#7fe3dc", "#a9b8ff"], z: '<path d="M13.500 2L5.500 13.500h5.300L9.500 22 19 10h-5.700Z"/>' },
  chemtech: { name: "Chemtech-Drache", kurz: "Chemtech", bringt: "Ihr lasst euch schwerer festhalten, und Heilungen und Schilde werden stärker.", ruft: ["Blubber!", "Ich rieche gar nicht komisch. Oder?"], f: ["#b4dd79", "#f8ffe6", "#dcf5b0", "#ffb3cc", "#b7e07a"], z: '<path d="M8.500 2.500h7M9.500 2.500v6.300l-5 9a2.200 2.200 0 0 0 2 3.200h11a2.200 2.200 0 0 0 2-3.200l-5-9V2.500Z"/>' },
  ahnen: { name: "Ahnendrache", kurz: "Ahnen", bringt: "Für kurze Zeit besiegt ihr Gegner schneller, die nur noch wenig Leben haben. Er ist der seltenste.", ruft: [], f: ["#e6d3ff", "#fff", "#f4eaff", "#ffd257", "#d9c2ff"], z: '<path d="M12 1.800l3.100 6.700 7.200.9-5.300 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.300-5 7.200-.9z"/>' }
};
export const artbild = (a) => `<i class="artbild" style="background:${ARTEN[a].f[4]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ARTEN[a].z}</svg></i>`;

let kind = null; // { name, art }, sobald er geschlüpft ist
try { const alt = !probe && JSON.parse(localStorage.getItem("sharon-drache")); if (ARTEN[alt?.art]) kind = { name: String(alt.name || "").slice(0, 14), art: alt.art }; } catch {}
export function merkeDrache(neu) { kind = { ...kind, ...neu }; if (!probe) try { localStorage.setItem("sharon-drache", JSON.stringify(kind)); } catch {} }

const vorn = (z) => Object.entries(z).filter(([a]) => a !== "ahnen").sort((a, b) => b[1] - a[1])[0]?.[0];
export function drache(runden) {
  const l = echte(runden).filter((r) => r.drachen > 0 && tag(r.zeit) >= AB).sort((a, b) => a.zeit - b.zeit), arten = {}, bisher = {};
  let zahl = 0;
  for (const r of l) {
    for (const [a, n] of Object.entries(r.arten || {})) if (ARTEN[a]) { arten[a] = (arten[a] || 0) + n; if (zahl < STUFEN[SCHLUEPFT]) bisher[a] = (bisher[a] || 0) + n; }
    zahl += r.drachen;
  }
  if (Number(vorschau) > 0) { zahl = Number(vorschau); for (const [i, a] of Object.keys(ARTEN).entries()) if (a !== "ahnen") arten[a] = bisher[a] = Math.max(1, Math.round(zahl / (i + 3))); }
  const da = STUFEN.filter((n) => zahl >= n).length - 1;
  // Solange niemand aufs Ei getippt hat, wartet er mit dem Schlüpfen. Welche Art er wird, entscheiden die ersten 25 Drachen.
  const stufe = kind ? Math.max(da, SCHLUEPFT) : Math.min(da, SCHLUEPFT);
  return { zahl, arten, stufe, bereit: !kind && da >= SCHLUEPFT, da: !!kind, name: kind?.name || "", art: kind?.art || vorn(bisher) || "ozean", geahnt: !!vorn(bisher), naechste: STUFEN.find((n) => n > zahl) || null, davor: STUFEN[da] };
}

// ---------- Zeichnungen ----------
const T = "#2a1712";
const SCHWANZ = {
  hoelle: '<path fill="#ffd257" d="M172 131C154 126 154 106 168 92C169 103 177 104 180 95C193 107 192 127 172 131Z"/><path fill="#ff7a59" d="M173 130C164 127 164 117 171 110C173 115 177 115 179 111C184 118 182 128 173 130Z" stroke-width="2.600"/>',
  ozean: '<path fill="#5cc3dd" d="M172 131C158 127 149 112 153 100C162 102 169 107 172.500 113C177 105 185 101 195 101C197 114 188 128 172 131Z"/>',
  wolke: '<path fill="#fff" d="M160 126a10 10 0 0 1 2-19 11 11 0 0 1 20 1 9 9 0 0 1 3 17 10 10 0 0 1-13 4 10 10 0 0 1-12-3Z"/>',
  berg: '<path fill="#b9b2c0" d="M159 127L156 110L169 99L185 105L189 121L175 132Z"/><path fill="none" stroke-width="2.600" d="M169 99L172 114L189 121M172 114L159 127"/>',
  hextech: '<path fill="#7fe3dc" d="M172 98L186 106V122L172 130L158 122V106Z"/><path fill="none" stroke-width="2.600" d="M158 106L172 114L186 106M172 114V130"/>',
  chemtech: '<circle cx="172" cy="115" r="14" fill="#8fce4a"/><path fill="none" stroke="#fff" stroke-width="4" d="M164 113A9 9 0 0 1 171 106"/>'
};
const DAZU = {
  hoelle: '<g fill="#ff9d7a" stroke="none"><circle cx="100" cy="36" r="4.500"/><circle cx="88" cy="31" r="3.500"/><circle cx="112" cy="31" r="3.500"/></g>',
  ozean: '<path fill="#5cc3dd" d="M50 56C34 54 24 42 24 30C36 28 48 34 55 44ZM150 56C166 54 176 42 176 30C164 28 152 34 145 44Z"/><g fill="#eafcff" stroke-width="2.600"><circle cx="16" cy="52" r="6"/><circle cx="4" cy="34" r="4"/></g>',
  wolke: '<path fill="#fff" d="M56 112a11 11 0 0 1 8-19 13 13 0 0 1 22-3 15 15 0 0 1 28 0 13 13 0 0 1 22 3 11 11 0 0 1 8 19 13 13 0 0 1-18 4 16 16 0 0 1-26 2 16 16 0 0 1-26-2 13 13 0 0 1-18-4Z"/>',
  berg: '<path fill="#b9b2c0" d="M80 22L78 11L89 5L98 11L96 22ZM102 21L104 9L117 7L122 17L115 24Z" stroke-width="3"/><g fill="#b98d63" stroke="none"><circle cx="58" cy="44" r="3.500"/><circle cx="66" cy="36" r="3"/><circle cx="142" cy="44" r="3.500"/></g>',
  hextech: '<path fill="#ffe08a" d="M104 116L88 140H99L95 160L114 134H102Z" stroke-width="3"/><path fill="none" stroke="#7fe3dc" stroke-width="4" d="M20 62L28 54L24 46L34 40M182 62L174 54L178 46L168 40"/>',
  chemtech: '<g fill="#8fce4a" stroke="none"><circle cx="62" cy="38" r="5"/><circle cx="74" cy="30" r="3.500"/><circle cx="140" cy="40" r="5"/><circle cx="64" cy="126" r="4"/><circle cx="137" cy="130" r="4.500"/></g><g fill="#e6ffbd" stroke-width="2.600"><circle cx="12" cy="56" r="6"/><circle cx="24" cy="38" r="4"/><circle cx="184" cy="50" r="5"/></g>'
};
export function drachenbild(art, stufe = 3) {
  const [k, b, fl, h] = ARTEN[art].f, gross = stufe > 3;
  const am = (x) => (gross ? ` transform="translate(${x} 100) scale(1.62) translate(${-x} -100)"` : "");
  const fluegel = `<g class="fluegel"><g${am(54)}><path class="links" fill="${fl}" d="M54 112C30 122 8 108 8 78C16 84 22 82 26 74C32 82 42 80 50 72Z"/></g><g${am(146)}><path class="rechts" fill="${fl}" d="M146 112C170 122 192 108 192 78C184 84 178 82 174 74C168 82 158 80 150 72Z"/></g></g>`;
  return gemalt(gross ? "-26 -14 252 208" : "0 -14 200 208", `${fluegel}<path fill="${h}" d="M70 28C62 18 60 8 62 2C74 4 84 10 88 18ZM130 28C138 18 140 8 138 2C126 4 116 10 112 18Z"/>
    <path fill="${k}" d="M150 150C176 158 178 134 168 128C186 122 198 150 180 166C166 178 150 176 140 172Z"/>${SCHWANZ[art]}
    <path fill="${k}" d="M100 82C140 82 158 112 154 146C151 170 132 180 100 180C68 180 49 170 46 146C42 112 60 82 100 82Z"/><path fill="${b}" d="M100 108C124 108 134 126 132 146C130 166 118 174 100 174C82 174 70 166 68 146C66 126 76 108 100 108Z"/>${art === "hextech" ? "" : '<path fill="none" stroke-width="2.600" d="M74 132C90 138 110 138 126 132M72 150C90 156 110 156 128 150"/>'}${art === "wolke" ? DAZU.wolke : ""}
    <path fill="${k}" d="M100 16C138 16 158 42 154 70C151 94 130 104 100 104C70 104 49 94 46 70C42 42 62 16 100 16Z"/>${art === "wolke" ? "" : DAZU[art]}
    <ellipse cx="74" cy="62" rx="11" ry="14" fill="${T}"/><ellipse cx="126" cy="62" rx="11" ry="14" fill="${T}"/><g stroke="none"><circle cx="78" cy="56" r="4.500" fill="#fff"/><circle cx="130" cy="56" r="4.500" fill="#fff"/><circle cx="59" cy="80" r="7.500" fill="#ff9cc0"/><circle cx="141" cy="80" r="7.500" fill="#ff9cc0"/></g>
    <path fill="none" d="M91 80C95 86 100 86 100 81C100 86 105 86 109 80"/><path fill="${k}" d="M60 168C52 184 76 190 84 178ZM140 168C148 184 124 190 116 178Z"/><path fill="none" d="M62 118C70 126 78 126 82 120M138 118C130 126 122 126 118 120"/>${art === "berg" || art === "hoelle" ? "" : `<path fill="${h}" stroke-width="3" d="M100 14C94 4 97 -4 100 -8C104 -4 106 4 100 14Z"/>`}`, `drache s${stufe}`);
}
// Das Ei. Seine Flecken haben die Farbe der Art, die gerade vorn liegt.
export function eibild(stufe, art) {
  const fleck = art ? ARTEN[art].f[4] : "#fff0f6", augen = stufe > 1;
  return gemalt("-6 -10 142 138", `<g class="ei"><path fill="#d9c9ff" d="M65 6C92 6 104 46 104 70C104 96 88 108 65 108C42 108 26 96 26 70C26 46 38 6 65 6Z"/><g stroke="none" fill="${fleck}"><circle cx="50" cy="32" r="7"/><circle cx="80" cy="26" r="5"/><circle cx="90" cy="${augen ? 72 : 56}" r="8"/><circle cx="${augen ? 38 : 46}" cy="${augen ? 70 : 62}" r="5.500"/><circle cx="70" cy="${augen ? 80 : 46}" r="4"/></g>${augen ? `<path fill="#3a2333" d="M36 48L46 40L56 47L66 38L77 47L88 40L95 49L88 60L76 64L64 60L52 65L42 59Z"/><g stroke="none"><circle cx="55" cy="53" r="6.500" fill="#fff"/><circle cx="77" cy="53" r="6.500" fill="#fff"/><circle cx="56" cy="54" r="3.500" fill="${T}"/><circle cx="76" cy="54" r="3.500" fill="${T}"/></g>` : stufe ? '<path fill="none" stroke-width="3" d="M58 14L64 22L60 30"/>' : ""}</g>
    <path fill="#d9a066" d="M10 82C40 92 90 92 120 82C124 104 104 116 65 116C26 116 6 104 10 82Z"/><path fill="none" stroke-width="2.800" d="M20 94L44 104M36 90L60 110M62 92L84 108M88 92L106 102M112 90L92 108"/>`, `nest s${stufe}`);
}

// ---------- In Zuhause ----------
const EI = ["Es ist ganz warm.", "Pssst, es schläft noch.", "Hast du das gehört? Da hat was geklopft!"];
let zaehl = 0;
export function dracheSagt(d) {
  if (!d.da) return { titel: "Dein Ei", text: d.stufe > 1 ? "Zwei Augen schauen dich an!" : d.stufe && zaehl % 2 ? "Huch, es hat gewackelt!" : EI[zaehl++ % EI.length] };
  const l = ARTEN[d.art].ruft;
  return { titel: d.name || ARTEN[d.art].name, text: l[zaehl++ % l.length] };
}
// Was es seit dem letzten Mal Neues gibt
export function dracheNeu(d, zuletzt = 0) {
  if (d.bereit) return { titel: "Es schlüpft!", text: "Tipp schnell auf das Ei!" };
  if (d.stufe <= zuletzt) return null;
  const wer = d.name || "Dein Drache";
  return [null, { titel: "Das Ei wackelt!", text: "Ich glaub, da drin bewegt sich was." }, { titel: "Ein Riss!", text: "Da schauen zwei Augen heraus." }, null, { titel: `${wer} ist gewachsen!`, text: "Schau mal, was für Flügel!" }, { titel: `${wer} kann fliegen!`, text: "Ganz allein. Wir sind so stolz." }][d.stufe];
}
const drachen = (n) => `${n} ${n === 1 ? "Drache" : "Drachen"}`;
const dann = (d) => (d.naechste === 60 ? "dann wächst er wieder ein Stück" : d.naechste === 120 ? "dann lernt er fliegen" : d.naechste === 25 ? "dann schlüpft es" : "dann passiert etwas");
export function drachenkarte(d) {
  const p = d.bereit ? 1 : d.naechste ? (d.zahl - d.davor) / (d.naechste - d.davor) : 1;
  return `<section class="drachenkarte"><h3>${d.da ? esc(d.name || "Dein Drache") : "Twis Ei"}</h3><button type="button" class="pille" data-seite="drache">Drachenbuch</button>
    <span class="leiste"><i style="width:${Math.max(3, Math.round(p * 100))}%"></i></span>
    <p class="klein">${d.bereit ? "Es will raus. Tipp auf das Ei!" : d.naechste ? `Noch ${drachen(d.naechste - d.zahl)}, ${dann(d)}.` : `${drachen(d.zahl)} habt ihr schon zusammen geholt.`}</p></section>`;
}

// ---------- Drachenbuch ----------
export function drachenbuch(runden, neuMale) {
  const lies = () => drache(runden), alle = echte(runden).filter((r) => typeof r.drachen === "number"), zwei = alle.filter((r) => r.drachen >= 2);
  const male = () => {
    const d = lies(), a = ARTEN[d.art];
    const steht = d.da ? `Ein ${a.name}${Object.keys(d.arten).length ? `, denn bis zum Schlüpfen warst du am häufigsten bei ${a.name.replace(/e$/, "en")} dabei` : ""}.` : d.geahnt ? `Die Flecken auf dem Ei verraten es: Gerade liegt der ${a.name} vorn.` : "Welcher Drache darin steckt, entscheidet das Spiel. Bei welcher Art du am häufigsten dabei bist, der schlüpft.";
    return `<div class="drachenkopf">${d.da ? drachenbild(d.art, d.stufe) : eibild(d.stufe, d.geahnt ? d.art : "")}</div>
      ${d.da ? `<form class="taufe"><label for="drachenname">Er heißt</label><div><input id="drachenname" maxlength="14" autocomplete="off" value="${esc(d.name)}" placeholder="Name"><button class="pille">Speichern</button></div></form>` : ""}
      <p>${steht}</p>${drachenkarte(d).replace(/<button.*?<\/button>/, "").replace(/<h3>.*?<\/h3>/, `<h3>${drachen(d.zahl)} seit Heiligabend</h3>`)}
      <h3>Diese Drachen gibt es</h3><ul class="arten">${Object.entries(ARTEN).map(([id, x]) => { const n = d.arten[id] || 0; return `<li class="${n ? "" : "fehlt"}">${artbild(id)}<div><b>${x.name}</b><span>${n ? x.bringt : "Noch nicht dabei gewesen"}</span></div>${n ? `<em>${n}-mal</em>` : ""}</li>`; }).join("")}</ul>
      ${zwei.length >= 10 ? `<p>In Runden mit mindestens zwei Drachen hast du diese Saison ${zwei.filter((r) => r.sieg).length} von ${zwei.length} gewonnen. Mitlaufen lohnt sich!</p>` : ""}
      <p class="klein">Es zählt jeder Drache, bei dem du im Spiel mitgeholfen hast. Er wird nie hungrig oder traurig, auch wenn du mal nicht spielst.</p>`;
  };
  return { titel: "Drachenbuch", farbe: "eis", male, sende: () => { const n = document.getElementById("drachenname").value.trim(); if (n) { merkeDrache({ name: n }); neuMale(); } } };
}
// Er schlüpft: erst das Ei, dann er, dann bekommt er seinen Namen
export function geburt(runden, { ruhig, fertig, schliesse }) {
  const { art } = drache(runden), a = ARTEN[art];
  return { titel: "Er ist da!", farbe: "eis", zu: fertig,
    male: () => `<div class="drachenkopf geburt">${drachenbild(art, 3)}</div><p class="mitte"><b>Ein ${a.name}!</b> ${a.ruft[0]}</p>
      <form class="taufe"><label for="drachenname">Wie soll er heißen?</label><div><input id="drachenname" maxlength="14" autocomplete="off" required placeholder="Name"><button class="pille">Fertig</button></div></form>`,
    da: (el) => { merkeDrache({ art, name: "" }); if (!ruhig.matches) el.querySelector(".gemalt").animate([{ transform: "scale(.2) rotate(-12deg)", opacity: 0 }, { transform: "scale(1.12) rotate(4deg)", opacity: 1 }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.3,1.4,.5,1)" }); },
    sende: () => { const n = document.getElementById("drachenname").value.trim(); if (n) { merkeDrache({ name: n }); schliesse(); } } };
}
