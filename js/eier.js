// Twis Nest: Aus jedem Ei schlüpft ein Kuscheltier, das es bei Sharon wirklich gibt. Jeder Drache, bei dem sie
// im Spiel mithilft, wärmt das Ei. Gezählt wird aus runden.json, gemerkt wird nur, wie viele schon da sind.
import { ARTEN, artbild } from "./drache.js";
import { esc } from "./ansicht.js";
import { probe, vorschau } from "./vorschau.js";
import { gemalt } from "./zeichen.js";
import { echte, tag } from "./ziele.js";

export const AB = "2026-12-24", JE = 12; // ab hier zählen die Drachen, so viele braucht jedes Ei
const T = "#2a1712", S = "#3b3542", ROSA = "#ff9cc0";
const auge = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="#fff" stroke="none"/>`;
const backen = (...l) => `<g stroke="none" fill="${ROSA}">${l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.500"/>`).join("")}</g>`;
const mund = (x, y) => `<path d="M${x} ${y}V${y + 6}M${x - 11} ${y + 5}C${x - 8} ${y + 13} ${x} ${y + 13} ${x} ${y + 6}C${x} ${y + 13} ${x + 8} ${y + 13} ${x + 11} ${y + 5}" fill="none"/>`;
const sohle = (x, y, w, farbe) => `<g transform="translate(${x} ${y}) rotate(${w})" fill="${farbe}" stroke="none"><ellipse cy="4" rx="10" ry="8"/><circle cx="-9.500" cy="-7" r="3.600"/><circle cy="-10.500" r="3.800"/><circle cx="9.500" cy="-7" r="3.600"/></g>`;

// In dieser Reihenfolge schlüpfen sie. Ein neues Tier kommt einfach hinten dran.
// ei: Schale und Flecken, die schon verraten, wer drin ist.
export const TIERE = [
  { id: "pandoria", name: "Pandoria", was: "ein Panda", ei: ["#fffdf8", S], ruft: ["Hast du Bambus dabei?", "Ich feuere dich an. Aber im Liegen.", "Schwarz und Weiß passt zu allem, oder?", "Nach der Runde wird gekuschelt!"],
    bild: () => `<circle cx="55" cy="34" r="19" fill="${S}"/><circle cx="145" cy="34" r="19" fill="${S}"/>
      <path fill="#fffdf8" d="M100 94C140 94 154 124 152 152C150 180 130 189 100 189C70 189 50 180 48 152C46 124 60 94 100 94Z"/>
      <path fill="${S}" d="M54 122C64 100 136 100 146 122L141 138C120 126 80 126 59 138Z"/>
      <path fill="${S}" d="M62 112C36 116 24 142 36 158C48 168 66 152 72 130ZM138 112C164 116 176 142 164 158C152 168 134 152 128 130Z"/>
      <ellipse cx="60" cy="176" rx="25" ry="21" fill="${S}" transform="rotate(-10 60 176)"/><ellipse cx="140" cy="176" rx="25" ry="21" fill="${S}" transform="rotate(10 140 176)"/>${sohle(59, 177, -10, "#ffb9cf")}${sohle(141, 177, 10, "#ffb9cf")}
      <path fill="#fffdf8" d="M100 18C144 18 165 45 161 77C158 104 134 115 100 115C66 115 42 104 39 77C35 45 56 18 100 18Z"/>
      <ellipse cx="72" cy="68" rx="16" ry="20" fill="${S}" transform="rotate(26 72 68)"/><ellipse cx="128" cy="68" rx="16" ry="20" fill="${S}" transform="rotate(-26 128 68)"/>
      <circle cx="75" cy="66" r="9.500" fill="#fff" stroke="none"/><circle cx="125" cy="66" r="9.500" fill="#fff" stroke="none"/>${auge(76, 67, 7)}${auge(124, 67, 7)}${backen([54, 91], [146, 91])}
      <path fill="${T}" d="M91 82C94 78 106 78 109 82C109 87 104 90 100 90C96 90 91 87 91 82Z"/>${mund(100, 90)}<path fill="none" d="M92 19C92 11 97 8 101 9M101 18C102 12 107 11 110 13"/>` },
  { id: "teddy", name: "Teddy", was: "ein Teddybär", ei: ["#ffe6bf", "#a4693a"], ruft: ["Hallo! Ich winke dir schon die ganze Zeit.", "Ich halte dir den Platz warm.", "Du schaffst das, ich hab ein gutes Gefühl.", "Wer hat gewonnen? Egal, komm her!"],
    bild: () => { const f = "#a4693a", h = "#ecca9c"; return `<circle cx="54" cy="36" r="20" fill="${f}"/><circle cx="146" cy="36" r="20" fill="${f}"/><circle cx="54" cy="37" r="10.500" fill="${h}" stroke="none"/><circle cx="146" cy="37" r="10.500" fill="${h}" stroke="none"/>
      <path fill="${f}" d="M62 118C42 122 20 112 10 92C2 74 22 62 34 76C44 90 60 98 78 104Z"/><g fill="${h}" stroke="none"><ellipse cx="21" cy="84" rx="7.500" ry="8.500" transform="rotate(-30 21 84)"/></g>
      <path fill="${f}" d="M100 94C138 94 151 124 149 152C147 180 128 189 100 189C72 189 53 180 51 152C49 124 62 94 100 94Z"/><ellipse cx="100" cy="150" rx="31" ry="32" fill="${h}"/><path fill="none" stroke-width="2.600" stroke-dasharray="5 6" d="M100 122V178"/>
      <path fill="${f}" d="M138 112C162 118 172 144 160 158C148 167 132 152 127 132Z"/>
      <ellipse cx="59" cy="176" rx="25" ry="21" fill="${f}" transform="rotate(-10 59 176)"/><ellipse cx="141" cy="176" rx="25" ry="21" fill="${f}" transform="rotate(10 141 176)"/>${sohle(58, 177, -10, h)}${sohle(142, 177, 10, h)}
      <path fill="${f}" d="M100 17C140 17 160 42 157 74C154 103 132 115 100 115C68 115 46 103 43 74C40 42 60 17 100 17Z"/><ellipse cx="100" cy="88" rx="28" ry="20" fill="${h}"/>${auge(74, 63)}${auge(126, 63)}${backen([57, 85], [143, 85])}
      <path fill="${T}" d="M88 77C92 72 108 72 112 77C113 84 106 88 100 88C94 88 87 84 88 77Z"/>${mund(100, 88)}<path fill="none" d="M86 27C90 33 94 34 98 32M102 25C105 31 110 32 114 29M62 130C66 134 68 138 68 143"/>`; } },
  { id: "brownie", name: "Brownie", was: "ein Braunbär auf vier Pfoten", ei: ["#d8f0e2", "#74452a"], ruft: ["Ich renne schon mal vor!", "Auf vier Pfoten bin ich schneller als jeder Minion.", "Wo geht's lang? Ach egal, los!", "Hast du zufällig Honig gekauft?"],
    bild: () => { const f = "#7d4b2d", d = "#643a22", h = "#d9ab7c"; return `<path fill="${d}" d="M96 132L112 168C116 180 104 188 92 184C84 182 82 174 82 166L74 140ZM150 134L134 166C128 178 136 188 148 186C158 184 162 178 164 170L176 140Z"/>
      <circle cx="187" cy="96" r="10" fill="${f}"/>
      <path fill="${f}" d="M58 90C74 62 104 58 124 66C152 62 184 78 188 108C190 134 180 150 158 152C128 158 96 158 76 150C54 142 48 112 58 90Z"/><path fill="none" d="M112 70C116 66 122 65 126 67M140 84C146 84 150 87 152 91M120 96C126 95 131 97 134 101M150 112C156 111 161 113 164 117"/>
      <path fill="${f}" d="M66 126L40 164C32 176 40 188 54 187C64 186 68 180 72 172L96 142ZM150 126C150 144 160 158 168 170C174 182 190 184 197 174C202 166 196 158 192 152L184 118Z"/>
      <path fill="none" stroke-width="2.800" d="M41 178L44 184M50 179L52 186M182 176L184 180M190 170L194 174"/>
      <circle cx="26" cy="46" r="15" fill="${f}"/><circle cx="86" cy="44" r="15" fill="${f}"/><circle cx="26" cy="47" r="7.500" fill="${h}" stroke="none"/><circle cx="86" cy="45" r="7.500" fill="${h}" stroke="none"/>
      <path fill="${f}" d="M55 34C86 34 104 54 102 82C100 108 82 121 54 121C26 121 8 108 7 82C6 54 24 34 55 34Z"/><ellipse cx="49" cy="97" rx="25" ry="18" fill="${h}"/>${auge(32, 72, 7.5)}${auge(74, 72, 7.5)}${backen([17, 91], [87, 91])}
      <path fill="${T}" d="M38 87C42 82 56 82 60 87C60 93 54 97 49 97C44 97 38 93 38 87Z"/>${mund(49, 97)}<path fill="none" d="M44 43C47 49 52 50 56 47M58 42C61 48 66 49 70 45"/>`; } },
  { id: "koalaberni", name: "Koalaberni", was: "ein Koala", ei: ["#ffd9e4", "#8e96a8"], ruft: ["Ich bin gar nicht müde. Gääähn.", "Ich halte mich einfach an dir fest.", "Berni und ich haben fast den gleichen Namen!", "Riecht es hier nach Eukalyptus?"],
    bild: () => { const f = "#a3abbc", w = "#fffdf8", r = "#ffc2d2"; return `<path fill="${f}" d="M100 96C138 96 150 124 149 152C147 180 128 189 100 189C72 189 53 180 51 152C50 124 62 96 100 96Z"/><path fill="${w}" d="M100 108C124 108 133 128 131 150C129 170 117 179 100 179C83 179 71 170 69 150C67 128 76 108 100 108Z"/>
      <ellipse cx="60" cy="177" rx="24" ry="20" fill="${f}" transform="rotate(-10 60 177)"/><ellipse cx="140" cy="177" rx="24" ry="20" fill="${f}" transform="rotate(10 140 177)"/>${sohle(59, 178, -10, "#5b6170")}${sohle(141, 178, 10, "#5b6170")}
      <path fill="${f}" d="M60 114C38 124 38 152 56 158C72 163 88 156 94 146C98 136 88 130 78 134C74 135 72 134 72 130ZM140 114C162 124 162 152 144 158C128 163 112 156 106 146C102 136 112 130 122 134C126 135 128 134 128 130Z"/>
      <path fill="${f}" d="M58 36C58 14 38 4 24 12C18 8 8 14 10 24C0 28 0 42 8 46C4 56 12 66 22 64C32 74 54 68 58 54ZM142 36C142 14 162 4 176 12C182 8 192 14 190 24C200 28 200 42 192 46C196 56 188 66 178 64C168 74 146 68 142 54Z"/>
      <path fill="${r}" stroke="none" d="M50 38C48 24 36 18 28 24C18 26 16 40 22 46C24 58 42 60 50 52ZM150 38C152 24 164 18 172 24C182 26 184 40 178 46C176 58 158 60 150 52Z"/>
      <path fill="${f}" d="M100 18C138 18 157 42 156 72C155 102 132 115 100 115C68 115 45 102 44 72C43 42 62 18 100 18Z"/><path fill="${w}" stroke="none" d="M100 113C80 113 66 107 57 97C68 90 84 92 100 98C116 92 132 90 143 97C134 107 120 113 100 113Z"/>${auge(71, 68, 7.5)}${auge(129, 68, 7.5)}${backen([57, 87], [143, 87])}
      <path fill="#3b3542" d="M100 52C110 52 115 62 115 74C115 88 109 94 100 94C91 94 85 88 85 74C85 62 90 52 100 52Z"/><path fill="none" stroke="#fff" stroke-width="3.400" d="M93 66C94 61 97 59 100 59"/><path fill="none" d="M91 101C95 106 105 106 109 101M90 26C93 32 97 33 100 30M104 25C107 31 111 32 115 29"/>`; } }
];
export const tierbild = (t) => gemalt("-4 -4 210 202", t.bild(), `tier ${t.id}`);

// Das Ei wackelt, bekommt einen Riss, und dann schauen zwei Augen heraus
export function eibild(stufe, t) {
  const [schale, fleck] = t.ei, augen = stufe > 1;
  return gemalt("-6 -10 142 138", `<g class="ei"><path fill="${schale}" d="M65 6C92 6 104 46 104 70C104 96 88 108 65 108C42 108 26 96 26 70C26 46 38 6 65 6Z"/><g stroke="none" fill="${fleck}"><circle cx="50" cy="32" r="7"/><circle cx="80" cy="26" r="5"/><circle cx="90" cy="${augen ? 72 : 56}" r="8"/><circle cx="${augen ? 38 : 46}" cy="${augen ? 70 : 62}" r="5.500"/><circle cx="70" cy="${augen ? 80 : 46}" r="4"/></g>${augen ? `<path fill="#3a2333" d="M36 48L46 40L56 47L66 38L77 47L88 40L95 49L88 60L76 64L64 60L52 65L42 59Z"/><g stroke="none"><circle cx="55" cy="53" r="6.500" fill="#fff"/><circle cx="77" cy="53" r="6.500" fill="#fff"/><circle cx="56" cy="54" r="3.500" fill="${T}"/><circle cx="76" cy="54" r="3.500" fill="${T}"/></g>` : stufe ? '<path fill="none" stroke-width="3" d="M58 14L64 22L60 30"/>' : ""}</g>
    <path fill="#d9a066" d="M10 82C40 92 90 92 120 82C124 104 104 116 65 116C26 116 6 104 10 82Z"/><path fill="none" stroke-width="2.800" d="M20 94L44 104M36 90L60 110M62 92L84 108M88 92L106 102M112 90L92 108"/>`, `nest s${stufe}`);
}

// ---------- Zählen ----------
let da = 0; // so viele sind schon geschlüpft
try { if (!probe) da = Math.min(TIERE.length, Math.max(0, Math.floor(Number(localStorage.getItem("sharon-tiere")) || 0))); } catch {}
function schluepf() { da = Math.min(TIERE.length, da + 1); if (!probe) try { localStorage.setItem("sharon-tiere", String(da)); } catch {} }

export function nest(runden, schon = da) {
  const arten = {};
  let zahl = 0;
  for (const r of echte(runden).filter((r) => r.drachen > 0 && tag(r.zeit) >= AB)) { for (const [a, n] of Object.entries(r.arten || {})) if (ARTEN[a]) arten[a] = (arten[a] || 0) + n; zahl += r.drachen; }
  if (Number(vorschau) > 0) { zahl = Number(vorschau); for (const [i, a] of Object.keys(ARTEN).entries()) if (a !== "ahnen") arten[a] = Math.max(1, Math.round(zahl / (i + 3))); }
  const ei = TIERE[schon] || null, warm = ei ? Math.min(JE, Math.max(0, zahl - schon * JE)) : 0, stufe = Math.floor((warm * 3) / JE);
  return { zahl, arten, ei, tiere: TIERE.slice(0, schon), warm, stufe, bereit: !!ei && stufe === 3, marke: schon * 4 + Math.min(2, stufe) };
}

// ---------- In Zuhause ----------
const EI = ["Es ist ganz warm.", "Pssst, da schläft noch jemand.", "Hast du das gehört? Da hat was geklopft!"], zaehl = {};
const dran = (id, l) => l[(zaehl[id] = ((zaehl[id] ?? -1) + 1) % l.length)];
// wer: "ei" oder die Kennung von einem Tier
export function tierSagt(n, wer) {
  const t = TIERE.find((x) => x.id === wer);
  if (t) return { titel: t.name, text: dran(wer, t.ruft) };
  return { titel: "Das Ei", text: n.stufe > 1 ? dran("augen", ["Zwei Augen schauen dich an!", "Schau dir die Flecken an. Wer könnte das sein?"]) : n.stufe ? dran("riss", ["Huch, es hat gewackelt!", ...EI]) : dran("ei", EI) };
}
// Was es seit dem letzten Mal Neues gibt
export function nestNeu(n, zuletzt = 0) {
  if (n.bereit) return { titel: "Da schlüpft jemand!", text: "Tipp schnell auf das Ei!" };
  if (!n.ei || n.marke <= zuletzt) return null;
  return [n.tiere.length ? { titel: "Noch ein Ei!", text: "Schau mal, was Twi gefunden hat." } : null, { titel: "Das Ei wackelt!", text: "Ich glaub, da drin bewegt sich was." }, { titel: "Ein Riss!", text: "Da schauen zwei Augen heraus." }][n.stufe];
}
const drachen = (n) => `${n} ${n === 1 ? "Drache" : "Drachen"}`;
// In der Szene sitzen die Neuesten, höchstens vier mit dem Ei
export const nestszene = (n) => { const l = [...n.tiere.slice(n.ei ? -3 : -4).map((t) => `<button type="button" class="haustier" data-haustier="${t.id}" aria-label="${t.name} streicheln">${tierbild(t)}</button>`), n.ei ? `<button type="button" class="haustier s${n.stufe}${n.bereit ? " bereit" : ""}" data-haustier="ei" aria-label="Das Ei streicheln">${eibild(Math.min(2, n.stufe), n.ei)}</button>` : ""].filter(Boolean); return `<div class="haustiere" style="--n:${l.length}">${l.join("")}</div>`; };
export function nestkarte(n, knopf = true) {
  const titel = !n.ei ? "Alle sind geschlüpft" : n.tiere.length ? `Ei Nummer ${n.tiere.length + 1}` : "Twis Ei";
  return `<section class="drachenkarte"><h3>${titel}</h3>${knopf ? '<button type="button" class="pille" data-seite="nest">Twis Nest</button>' : ""}
    ${n.ei ? `<span class="leiste"><i style="width:${Math.max(3, Math.round((n.warm / JE) * 100))}%"></i></span>` : ""}
    <p class="klein">${n.bereit ? "Da will jemand raus. Tipp auf das Ei!" : n.ei ? `Noch ${drachen(JE - n.warm)}, dann schlüpft jemand.` : "Twi sucht schon das nächste Ei."}</p></section>`;
}

// ---------- Twis Nest ----------
export function nestbuch(runden) {
  const alle = echte(runden).filter((r) => typeof r.drachen === "number"), zwei = alle.filter((r) => r.drachen >= 2);
  return { titel: "Twis Nest", farbe: "eis", male: () => {
    const n = nest(runden);
    return `${n.ei ? `<div class="drachenkopf">${eibild(Math.min(2, n.stufe), n.ei)}</div>${nestkarte(n, false)}` : ""}<p>Jeder Drache, bei dem du im Spiel mithilfst, wärmt das Ei. Nach ${JE} Drachen schlüpft jemand, den du kennst. Die Flecken verraten schon, wer.</p>
      <h3>${n.ei ? "Schon geschlüpft" : "Alle sind da"}</h3><ul class="tiere">${TIERE.map((t, i) => (i < n.tiere.length ? `<li>${tierbild(t)}<b>${esc(t.name)}</b></li>` : `<li class="fehlt">${eibild(0, t)}<b>Wer ist das?</b></li>`)).join("")}</ul>
      <h3>Diese Drachen gibt es</h3><ul class="arten">${Object.entries(ARTEN).map(([id, x]) => { const k = n.arten[id] || 0; return `<li class="${k ? "" : "fehlt"}">${artbild(id)}<div><b>${x.name}</b><span>${k ? x.bringt : "Noch nicht dabei gewesen"}</span></div>${k ? `<em>${k}-mal</em>` : ""}</li>`; }).join("")}</ul>
      ${zwei.length >= 10 ? `<p>In Runden mit mindestens zwei Drachen hast du diese Saison ${zwei.filter((r) => r.sieg).length} von ${zwei.length} gewonnen. Mitlaufen lohnt sich!</p>` : ""}
      <p class="klein">Seit Heiligabend: ${drachen(n.zahl)}. Niemand hier wird je hungrig oder traurig, auch wenn du mal nicht spielst.</p>`;
  } };
}
// Es schlüpft: Das Tier springt heraus und sagt Hallo
export function geburt(runden, { ruhig, fertig, schliesse }) {
  const t = nest(runden).ei;
  return { titel: `${t.name} ist da!`, farbe: "eis", zu: fertig,
    male: () => `<div class="drachenkopf geburt">${tierbild(t)}</div><p class="mitte"><b>${esc(t.name)}, ${esc(t.was)}!</b> ${esc(t.ruft[0])}</p><button type="button" class="haupt" data-u="hallo">Hallo ${esc(t.name)}!</button>`,
    da: (el) => { schluepf(); if (!ruhig.matches) el.querySelector(".gemalt").animate([{ transform: "scale(.2) rotate(-12deg)", opacity: 0 }, { transform: "scale(1.12) rotate(4deg)", opacity: 1 }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.3,1.4,.5,1)" }); },
    klick: (b) => { if (b?.dataset.u) schliesse(); } };
}
