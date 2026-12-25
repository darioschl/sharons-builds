// Die Drachen aus dem Spiel: was sie bringen und wie sie aussehen. Gebraucht in Twis Nest und in den Missionen.
import { gemalt } from "./zeichen.js";

// f: Körper, Bauch, Flügel, Hörner, Fleck auf dem Ei. Die Schlüssel kommen so aus werkzeug/statistik.mjs.
export const ARTEN = {
  hoelle: { name: "Höllendrache", kurz: "Hölle", bringt: "Eure Angriffe und Fähigkeiten machen mehr Schaden.", f: ["#ffa274", "#fff1dd", "#ffcf8a", "#ffd257", "#ff9d7a"], z: '<path d="M12 2.500c1 4 6.500 6.300 6.500 12a6.500 6.500 0 0 1-13 0c0-2.700 1.500-4.300 2.500-5.300.3 1.500 1 2.300 2 2.500C10 9 10.500 6 12 2.500Z"/>' },
  ozean: { name: "Meeresdrache", kurz: "Meer", bringt: "Ihr heilt euch nach und nach von selbst.", f: ["#8fdcec", "#f1fdff", "#c9f0ff", "#ffe08a", "#7fd3e8"], z: '<path d="M12 2.500C16 8.500 18.500 12 18.500 15.500a6.500 6.500 0 0 1-13 0C5.500 12 8 8.500 12 2.500Z"/>' },
  wolke: { name: "Wolkendrache", kurz: "Wolke", bringt: "Ihr lauft außerhalb vom Kampf schneller.", f: ["#cddcff", "#ffffff", "#eef4ff", "#ffe08a", "#b9ccff"], z: '<path d="M7 18.500a4.300 4.300 0 0 1-.3-8.600 5.300 5.300 0 0 1 10-1.200A5 5 0 0 1 17 18.500Z"/>' },
  berg: { name: "Bergdrache", kurz: "Berg", bringt: "Ihr haltet mehr aus.", f: ["#d3a67c", "#fff3e2", "#eacba6", "#c9c3cf", "#d9b48c"], z: '<path d="M2.500 19.500L9 6.500l3.800 6.300 2-2.800 6.700 9.500Z"/>' },
  hextech: { name: "Hextech-Drache", kurz: "Hextech", bringt: "Ihr greift schneller an, und eure Fähigkeiten laden schneller nach.", f: ["#aab0ff", "#eef0ff", "#c9f3f0", "#7fe3dc", "#a9b8ff"], z: '<path d="M13.500 2L5.500 13.500h5.300L9.500 22 19 10h-5.700Z"/>' },
  chemtech: { name: "Chemtech-Drache", kurz: "Chemtech", bringt: "Ihr lasst euch schwerer festhalten, und Heilungen und Schilde werden stärker.", f: ["#b4dd79", "#f8ffe6", "#dcf5b0", "#ffb3cc", "#b7e07a"], z: '<path d="M8.500 2.500h7M9.500 2.500v6.300l-5 9a2.200 2.200 0 0 0 2 3.200h11a2.200 2.200 0 0 0 2-3.200l-5-9V2.500Z"/>' },
  ahnen: { name: "Ahnendrache", kurz: "Ahnen", bringt: "Für kurze Zeit besiegt ihr Gegner schneller, die nur noch wenig Leben haben. Er ist der seltenste.", f: ["#e6d3ff", "#fff", "#f4eaff", "#ffd257", "#d9c2ff"], z: '<path d="M12 1.800l3.100 6.700 7.200.9-5.300 5 1.400 7.200L12 18l-6.400 3.600L7 14.400l-5.300-5 7.200-.9z"/>' }
};
export const artbild = (a) => `<i class="artbild" style="background:${ARTEN[a].f[4]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ARTEN[a].z}</svg></i>`;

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
