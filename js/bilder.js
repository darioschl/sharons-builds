// Riots Originalbilder für Items, Runen und Champions, fest in der App (bilder/riot).
// Fehlt eines, zeigt die App das gezeichnete Symbol aus symbole.js.
import { SYMBOLE } from "./symbole.js";
import { CHAMPIONS } from "./champions.js";

const klein = (n) => String(n || "").toLowerCase().replace(/[^a-z]/g, "");
export const bilder = Object.fromEntries(Object.keys(SYMBOLE).map((n) => [n, `bilder/riot/${klein(n)}.webp`]));

const platz = new Map(CHAMPIONS.map((n, i) => [klein(n), i]));
// Ausschnitt aus dem Porträtbogen: zehn Champions nebeneinander
export function portraet(name) {
  const i = platz.get(klein(name));
  return i === undefined ? "" : `<i class="portraet" style="--x:${i % 10};--y:${Math.floor(i / 10)}" aria-hidden="true"></i>`;
}
