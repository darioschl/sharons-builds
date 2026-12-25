// Twis Nest: Erst schlüpfen die Kuscheltiere, die es bei Sharon wirklich gibt, danach die Lane-Bande. Jeder Drache,
// bei dem sie im Spiel mithilft, wärmt das Ei. Gezählt wird aus runden.json, gemerkt wird nur, wer schon da ist.
import { ARTEN, artbild } from "./drache.js";
import { esc } from "./ansicht.js";
import { probe, vorschau } from "./vorschau.js";
import { gemalt } from "./zeichen.js";
import { echte, tag } from "./ziele.js";

export const AB = "2026-12-24", JE = 12; // ab hier zählen die Drachen, so viele braucht jedes Ei. Das erste ist ein Geschenk und schlüpft sofort.
const T = "#2a1712", S = "#3b3542", ROSA = "#ff9cc0";
const auge = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${T}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.36}" fill="#fff" stroke="none"/>`;
const backen = (...l) => `<g stroke="none" fill="${ROSA}">${l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.500"/>`).join("")}</g>`;
const mund = (x, y) => `<path d="M${x} ${y}V${y + 6}M${x - 11} ${y + 5}C${x - 8} ${y + 13} ${x} ${y + 13} ${x} ${y + 6}C${x} ${y + 13} ${x + 8} ${y + 13} ${x + 11} ${y + 5}" fill="none"/>`;
const sohle = (x, y, w, farbe) => `<g transform="translate(${x} ${y}) rotate(${w})" fill="${farbe}" stroke="none"><ellipse cy="4" rx="10" ry="8"/><circle cx="-9.500" cy="-7" r="3.600"/><circle cy="-10.500" r="3.800"/><circle cx="9.500" cy="-7" r="3.600"/></g>`;

// In dieser Reihenfolge schlüpfen sie. Ein neues Kuscheltier kommt vor die Lane-Bande.
// ei: Schale und Flecken, die schon verraten, wer drin ist.
export const TIERE = [
  { id: "pandoria", name: "Pandoria", was: "ein Panda", ei: ["#fffdf8", S], ruft: ["Hello! Do you have some bamboo?", "I cheer for you. Lying down.", "Black and white goes with everything, darling.", "Good game! Cuddle time now?"],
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
      <path fill="#3b3542" d="M100 52C110 52 115 62 115 74C115 88 109 94 100 94C91 94 85 88 85 74C85 62 90 52 100 52Z"/><path fill="none" stroke="#fff" stroke-width="3.400" d="M93 66C94 61 97 59 100 59"/><path fill="none" d="M91 101C95 106 105 106 109 101M90 26C93 32 97 33 100 30M104 25C107 31 111 32 115 29"/>`; } },
  // Die Lane-Bande: fünf ausgedachte Tiere, eins für jede Rolle
  { id: "shiggy", name: "Shiggy", was: "die Schildkröte von der Top Lane", ei: ["#e6f1cd", "#6f8f4c"], ruft: ["Ich stehe vorne. Du bleibst schön hinter mir!", "Langsam? Ich nenne das gründlich.", "Rüstung hilft gegen AD, Magieresistenz gegen AP.", "Mein Haus hab ich immer dabei."],
    bild: () => { const f = "#a5cc78", p = "#6f8f4c", b = "#ffeac2"; return `<path fill="${p}" d="M100 74C152 74 176 108 172 146C169 172 140 184 100 184C60 184 31 172 28 146C24 108 48 74 100 74Z"/><path fill="none" stroke-width="3" d="M40 112L58 122M160 112L142 122M32 150L54 150M168 150L146 150"/>
      <ellipse cx="62" cy="178" rx="22" ry="16" fill="${f}" transform="rotate(-8 62 178)"/><ellipse cx="138" cy="178" rx="22" ry="16" fill="${f}" transform="rotate(8 138 178)"/>
      <path fill="${b}" d="M100 92C132 92 146 118 144 146C142 170 126 180 100 180C74 180 58 170 56 146C54 118 68 92 100 92Z"/><path fill="none" stroke-width="2.800" d="M60 128C84 134 116 134 140 128M57 152C82 159 118 159 143 152M100 116V179"/>
      <path fill="${f}" d="M140 114C166 112 180 132 172 148C162 158 144 148 134 134Z"/><path fill="${f}" d="M60 114C44 114 32 124 30 138C38 150 56 144 68 134Z"/>
      <path fill="#d9955a" d="M42 106C54 114 66 116 76 114C80 146 68 170 42 182C16 170 4 146 8 114C18 116 30 114 42 106Z"/><path fill="#ffd98a" stroke-width="2.800" d="M42 119C50 124 57 126 65 126C66 146 58 160 42 169C26 160 18 146 19 126C27 126 34 124 42 119Z"/><path fill="none" stroke-width="2.800" d="M42 119V169M19 142H65"/>
      <path fill="${f}" d="M100 14C136 14 154 36 152 64C150 92 130 106 100 106C70 106 50 92 48 64C46 36 64 14 100 14Z"/><g stroke="none" fill="${p}" opacity=".55"><ellipse cx="86" cy="28" rx="7" ry="4.500"/><ellipse cx="108" cy="25" rx="8" ry="5"/><ellipse cx="124" cy="36" rx="5" ry="4"/></g>${auge(75, 60, 8.5)}${auge(125, 60, 8.5)}${backen([60, 79], [140, 79])}
      <path fill="none" d="M84 78C92 88 108 88 116 78"/><g stroke="none" fill="${T}"><circle cx="96" cy="70" r="1.800"/><circle cx="104" cy="70" r="1.800"/></g>`; } },
  { id: "buschi", name: "Buschi", was: "der Fuchs aus dem Dschungel", ei: ["#fff1de", "#e8803c"], ruft: ["Pssst! Ich sitze im Busch.", "Ruf mich, wenn deine Lane Hilfe braucht.", "Der Drache kommt gleich. Laufen wir zusammen?", "Hat da eben ein Blatt geraschelt? Das war ich."],
    bild: () => { const f = "#ee8a45", w = "#fff6e8", g = "#7dbb63"; return `<path fill="${f}" d="M138 172C172 180 202 156 196 122C192 102 176 92 162 100C172 116 164 136 140 144Z"/><path fill="${w}" d="M196 122C192 102 176 92 162 100C167 108 168 117 165 124C176 120 188 120 196 127Z"/>
      <path fill="${f}" d="M100 96C134 96 146 126 145 154C143 180 126 188 100 188C74 188 57 180 55 154C54 126 66 96 100 96Z"/><path fill="${w}" d="M100 118C116 118 122 136 120 156C118 172 110 180 100 180C90 180 82 172 80 156C78 136 84 118 100 118Z"/>
      <path fill="${f}" d="M66 128C52 142 54 162 66 168C78 170 84 156 82 138ZM134 128C148 142 146 162 134 168C122 170 116 156 118 138Z"/><path fill="${T}" stroke="none" d="M59 156C60 164 64 168 68 168C74 168 78 162 80 156C74 160 66 160 59 156ZM141 156C140 164 136 168 132 168C126 168 122 162 120 156C126 160 134 160 141 156Z"/>
      <ellipse cx="68" cy="181" rx="20" ry="13" fill="#4a2e22"/><ellipse cx="132" cy="181" rx="20" ry="13" fill="#4a2e22"/>
      <path fill="${f}" d="M44 58C36 30 38 12 46 2C62 8 76 18 84 32ZM156 58C164 30 162 12 154 2C138 8 124 18 116 32Z"/><path fill="${T}" stroke="none" d="M41 20C41 12 43 6 46 2C54 5 61 9 67 14C57 14 48 16 41 20ZM159 20C159 12 157 6 154 2C146 5 139 9 133 14C143 14 152 16 159 20Z"/>
      <path fill="${f}" d="M100 22C140 22 162 44 160 68C158 92 128 116 100 116C72 116 42 92 40 68C38 44 60 22 100 22Z"/><path fill="${w}" stroke="none" d="M42 74C56 68 78 74 92 88C96 92 104 92 108 88C122 74 144 68 158 74C152 96 124 114 100 114C76 114 48 96 42 74Z"/>${auge(74, 62)}${auge(126, 62)}${backen([58, 84], [142, 84])}
      <path fill="${T}" d="M91 86C94 82 106 82 109 86C109 92 104 95 100 95C96 95 91 92 91 86Z"/>${mund(100, 94)}
      <g fill="${g}"><path d="M100 120C88 108 72 108 62 118C74 130 90 130 100 120ZM100 120C112 108 128 108 138 118C126 130 110 130 100 120Z"/><path fill="#94cf78" d="M100 116C90 126 92 140 100 148C108 140 110 126 100 116Z"/></g><path fill="none" stroke-width="2.400" d="M70 118C80 118 90 119 97 120M130 118C120 118 110 119 103 120M100 124V140"/>
      <g transform="translate(118 20) rotate(24)"><path fill="${g}" d="M0 4C-10 -6 -8 -20 4 -26C14 -16 14 -2 0 4Z"/><path fill="none" stroke-width="2.400" d="M1 0L4 -18"/></g>`; } },
  { id: "blinzel", name: "Blinzel", was: "die Eule aus der Mitte", ei: ["#dedafb", "#574ba6"], ruft: ["Huhu! Fehlt auf der Karte jemand?", "Ich zaubere nur im Notfall. Also dauernd.", "Erst schauen, dann laufen.", "Nachts sehe ich am besten. Nur eine Runde noch!"],
    bild: () => { const f = "#8d86cf", h = "#e9e5ff", d = "#574ba6"; const feder = [[82, 124], [100, 124], [118, 124], [73, 142], [91, 142], [109, 142], [127, 142], [82, 160], [100, 160], [118, 160]].map(([x, y]) => `M${x - 8} ${y}C${x - 7} ${y + 10} ${x + 7} ${y + 10} ${x + 8} ${y}`).join(""); return `<path fill="#f5a94a" d="M76 180C68 184 66 194 72 194C76 194 78 191 80 188C82 194 88 194 90 188C93 193 98 193 97 187L94 178ZM124 180C132 184 134 194 128 194C124 194 122 191 120 188C118 194 112 194 110 188C107 193 102 193 103 187L106 178Z"/>
      <path fill="${f}" d="M100 42C146 42 160 82 156 126C153 164 134 184 100 184C66 184 47 164 44 126C40 82 54 42 100 42Z"/><path fill="${h}" d="M100 108C128 108 140 124 138 144C135 168 120 178 100 178C80 178 65 168 62 144C60 124 72 108 100 108Z"/><path fill="none" stroke-width="2.600" d="${feder}"/>
      <path fill="${d}" d="M48 98C30 112 22 138 32 160C50 156 62 138 62 114ZM152 98C170 112 178 138 168 160C150 156 138 138 138 114Z"/><path fill="none" stroke-width="2.600" d="M40 126C44 130 50 131 56 129M35 142C40 145 46 145 51 143M160 126C156 130 150 131 144 129M165 142C160 145 154 145 149 143"/>
      <path fill="${f}" d="M50 72C42 58 44 44 50 36C60 42 70 50 76 58ZM150 72C158 58 156 44 150 36C140 42 130 50 124 58Z"/>
      <circle cx="75" cy="86" r="26" fill="${h}"/><circle cx="125" cy="86" r="26" fill="${h}"/>${auge(78, 86, 14)}${auge(122, 86, 14)}<path fill="#f5a94a" d="M91 98C95 94 105 94 109 98C108 106 103 112 100 114C97 112 92 106 91 98Z"/>${backen([56, 111], [144, 111])}
      <path fill="${d}" d="M66 48C84 40 90 18 104 -2C116 0 126 4 132 12C124 12 120 16 122 24C126 34 130 42 138 50C116 58 88 58 66 48Z"/><path fill="${d}" d="M52 52C70 42 82 44 102 45C122 44 134 44 150 54C124 66 76 66 52 52Z"/><path fill="#ffd257" stroke-width="2.600" d="M104 19L107.200 26L114.500 26.600L109 31.500L110.800 39L104 35L97.200 39L99 31.500L93.500 26.600L100.800 26Z"/>`; } },
  { id: "kritzi", name: "Kritzi", was: "das Eichhörnchen von der Bot Lane", ei: ["#fce3d3", "#b2603a"], ruft: ["Immer schön auf den letzten Schlag warten!", "Meine Nüsse treffen kritisch.", "Ich bleibe ganz hinten. Passt du auf mich auf?", "Gold sammeln ist wie Nüsse sammeln."],
    bild: () => { const f = "#bd6b42", h = "#ffe6cc", d = "#8f4a2b"; return `<path fill="${d}" d="M132 178C160 184 190 164 192 128C194 92 170 74 178 48C180 40 176 34 168 34C146 36 134 60 138 86C142 108 136 124 122 136Z"/><path fill="none" stroke-width="2.800" d="M160 50C150 66 154 84 164 100C174 118 170 142 152 156"/>
      <path fill="${f}" d="M96 98C128 98 140 126 139 154C137 180 121 188 96 188C71 188 55 180 53 154C52 126 64 98 96 98Z"/><path fill="${h}" d="M96 118C112 118 119 136 117 156C115 172 107 180 96 180C85 180 77 172 75 156C73 136 80 118 96 118Z"/>
      <ellipse cx="66" cy="181" rx="21" ry="13" fill="${f}"/><ellipse cx="126" cy="181" rx="21" ry="13" fill="${f}"/>
      <path fill="${f}" d="M50 50C40 34 40 18 46 4C56 12 68 22 74 36ZM142 50C152 34 152 18 146 4C136 12 124 22 118 36Z"/><path fill="none" stroke-width="3" d="M46 4L40 -3M47 7L49 -3M146 4L152 -3M145 7L143 -3"/>
      <path fill="${f}" d="M96 24C134 24 153 46 151 72C149 100 126 114 96 114C66 114 43 100 41 72C39 46 58 24 96 24Z"/><path fill="${h}" stroke="none" d="M96 112C74 112 58 104 52 92C60 80 82 80 96 88C110 80 132 80 140 92C134 104 118 112 96 112Z"/>${auge(71, 66, 8.5)}${auge(121, 66, 8.5)}${backen([55, 88], [137, 88])}
      <path fill="${T}" d="M89 82C92 79 100 79 103 82C103 87 99 89 96 89C93 89 89 87 89 82Z"/>${mund(96, 88)}<path fill="#fff" stroke-width="2.200" d="M91 98H101V104C101 107 91 107 91 104Z"/>
      <path fill="none" stroke="${T}" stroke-width="9" d="M26 100C4 122 4 160 26 182"/><path fill="none" stroke="#e8b25c" stroke-width="4.500" d="M26 100C4 122 4 160 26 182"/><path fill="none" stroke-width="2" d="M26 100L46 141L26 182"/>
      <path fill="none" stroke-width="4" d="M6 141H64"/><path fill="#d9a066" d="M8 130C-2 132 -4 141 -3 141C-4 141 -2 150 8 152C15 150 17 146 17 141C17 136 15 132 8 130Z"/><path fill="${d}" d="M10 128C18 130 23 135 23 141C23 147 18 152 10 154C13 146 13 136 10 128Z"/>
      <path fill="${f}" d="M72 118C54 120 34 130 33 141C34 152 54 150 76 140ZM120 118C140 126 146 148 134 158C122 164 110 154 108 138Z"/>`; } },
  { id: "wardi", name: "Wardi", was: "das Schaf, das allen leuchtet", ei: ["#fffbea", "#f0bf45"], ruft: ["Ich leuchte dir den Weg!", "Hast du noch ein Auge übrig? Der Fluss ist so dunkel.", "Supports sind die Besten. Määäh!", "Ich zähle keine Schafe. Ich zähle Assists."],
    bild: () => { const w = "#fff8ec", g = "#6b5560", wolke = "M100 88C112 80 128 84 132 94C146 92 156 104 152 116C164 124 164 142 152 148C154 162 142 172 130 168C124 180 108 182 100 174C92 182 76 180 70 168C58 172 46 162 48 148C36 142 36 124 48 116C44 104 54 92 68 94C72 84 88 80 100 88Z"; return `<path fill="${g}" d="M70 160H88V184C88 190 70 190 70 184ZM112 160H130V184C130 190 112 190 112 184Z"/><path fill="${w}" d="${wolke}"/><path fill="none" stroke-width="2.600" d="M66 126C72 122 78 124 80 130M116 150C122 146 128 148 130 154M88 158C93 154 99 156 101 161"/>
      <path fill="${g}" d="M52 52C34 44 18 50 14 62C22 74 42 74 56 68ZM148 52C166 44 182 50 186 62C178 74 158 74 144 68Z"/><path fill="#ffb9cf" stroke="none" d="M46 57C36 54 27 56 23 62C30 67 40 67 48 64ZM154 57C164 54 173 56 177 62C170 67 160 67 152 64Z"/>
      <path fill="#f6ddd0" d="M100 26C132 26 148 48 146 74C144 98 124 112 100 112C76 112 56 98 54 74C52 48 68 26 100 26Z"/>
      <path fill="${w}" d="M58 52C46 46 48 30 60 28C62 14 78 8 88 16C96 4 114 4 120 14C132 8 146 18 142 30C152 34 152 48 142 52C136 58 126 56 122 50C114 58 102 56 98 50C92 58 80 58 76 50C72 56 64 57 58 52Z"/>${auge(78, 74)}${auge(122, 74)}${backen([64, 92], [136, 92])}
      <path fill="#e88fa8" stroke-width="2.800" d="M94 86H106C107 91 103 94 100 94C97 94 93 91 94 86Z"/>${mund(100, 93)}
      <circle cx="170" cy="150" r="32" fill="#ffe27a" opacity=".45" stroke="none"/><path fill="none" stroke-width="4" d="M158 126C158 112 182 112 182 126"/><path fill="#8b7bd1" d="M154 126H186L182 134H158Z"/><path fill="#fff3b0" d="M158 134H182L186 164H154Z"/><path fill="#8b7bd1" d="M151 164H189V172H151Z"/><path fill="#ffb52e" stroke-width="2.600" d="M170 141C177 148 178 154 175 158C173 161 167 161 165 158C162 154 163 148 170 141Z"/>
      <path fill="${g}" d="M138 124C150 118 164 114 172 114C178 116 178 124 172 126C160 130 150 136 144 140ZM62 128C52 134 46 146 52 152C60 156 68 146 72 138Z"/>`; } }
];
export const tierbild = (t) => gemalt("-4 -4 210 202", t.bild(), `tier ${t.id}`);

// Das Ei wackelt, bekommt einen Riss, und dann schauen zwei Augen heraus
export function eibild(stufe, t) {
  const [schale, fleck] = t.ei, augen = stufe > 1;
  return gemalt("-6 -10 142 138", `<g class="ei"><path fill="${schale}" d="M65 6C92 6 104 46 104 70C104 96 88 108 65 108C42 108 26 96 26 70C26 46 38 6 65 6Z"/><g stroke="none" fill="${fleck}"><circle cx="50" cy="32" r="7"/><circle cx="80" cy="26" r="5"/><circle cx="90" cy="${augen ? 72 : 56}" r="8"/><circle cx="${augen ? 38 : 46}" cy="${augen ? 70 : 62}" r="5.500"/><circle cx="70" cy="${augen ? 80 : 46}" r="4"/></g>${augen ? `<path fill="#3a2333" d="M36 48L46 40L56 47L66 38L77 47L88 40L95 49L88 60L76 64L64 60L52 65L42 59Z"/><g stroke="none"><circle cx="55" cy="53" r="6.500" fill="#fff"/><circle cx="77" cy="53" r="6.500" fill="#fff"/><circle cx="56" cy="54" r="3.500" fill="${T}"/><circle cx="76" cy="54" r="3.500" fill="${T}"/></g>` : stufe ? '<path fill="none" stroke-width="3" d="M58 14L64 22L60 30"/>' : ""}</g>
    <path fill="#d9a066" d="M10 82C40 92 90 92 120 82C124 104 104 116 65 116C26 116 6 104 10 82Z"/><path fill="none" stroke-width="2.800" d="M20 94L44 104M36 90L60 110M62 92L84 108M88 92L106 102M112 90L92 108"/>`, `nest s${stufe}`);
}

// ---------- Zählen ----------
let da = []; // Kennungen von allen, die schon geschlüpft sind
try { const alt = !probe && JSON.parse(localStorage.getItem("sharon-tiere")); da = Array.isArray(alt) ? alt.filter((id) => TIERE.some((t) => t.id === id)) : alt > 0 ? TIERE.slice(0, alt).map((t) => t.id) : []; } catch {}
function schluepf(id) { if (da.includes(id)) return; da = [...da, id]; if (!probe) try { localStorage.setItem("sharon-tiere", JSON.stringify(da)); } catch {} }

export function nest(runden, schon = da) {
  const arten = {};
  let zahl = 0;
  for (const r of echte(runden).filter((r) => r.drachen > 0 && tag(r.zeit) >= AB)) { for (const [a, n] of Object.entries(r.arten || {})) if (ARTEN[a]) arten[a] = (arten[a] || 0) + n; zahl += r.drachen; }
  if (Number(vorschau) > 0) { zahl = Number(vorschau); for (const [i, a] of Object.keys(ARTEN).entries()) if (a !== "ahnen") arten[a] = Math.max(1, Math.round(zahl / (i + 3))); }
  const ei = TIERE.find((t) => !schon.includes(t.id)) || null, warm = !ei ? 0 : schon.length ? Math.min(JE, Math.max(0, zahl - (schon.length - 1) * JE)) : JE, stufe = Math.floor((warm * 3) / JE);
  return { zahl, arten, ei, tiere: schon.map((id) => TIERE.find((t) => t.id === id)), warm, stufe, bereit: !!ei && stufe === 3, marke: schon.length * 4 + Math.min(2, stufe) };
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
    return `${n.ei ? `<div class="drachenkopf">${eibild(Math.min(2, n.stufe), n.ei)}</div>${nestkarte(n, false)}` : ""}<p>Jeder Drache, bei dem du im Spiel mithilfst, wärmt das Ei. Nach ${JE} Drachen schlüpft jemand. Die Flecken verraten schon ein bisschen, wer.</p>
      <h3>${n.ei ? "Schon geschlüpft" : "Alle sind da"}</h3><ul class="tiere">${[...n.tiere, ...TIERE.filter((t) => !n.tiere.includes(t))].map((t, i) => (i < n.tiere.length ? `<li>${tierbild(t)}<b>${esc(t.name)}</b></li>` : `<li class="fehlt">${eibild(0, t)}<b>Wer ist das?</b></li>`)).join("")}</ul>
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
    da: (el) => { schluepf(t.id); if (!ruhig.matches) el.querySelector(".gemalt").animate([{ transform: "scale(.2) rotate(-12deg)", opacity: 0 }, { transform: "scale(1.12) rotate(4deg)", opacity: 1 }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.3,1.4,.5,1)" }); },
    klick: (b) => { if (b?.dataset.u) schliesse(); } };
}
