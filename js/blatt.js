// Das große Blatt, das sich von unten über die App schiebt. Alle Unterseiten benutzen dasselbe.
const d = document.getElementById("seite"), titel = document.getElementById("seiteTitel"), inhalt = document.getElementById("seiteInhalt");
let offen = null;
// seite: { titel, farbe, male() → HTML, klick(ziel, ereignis), eingabe(ereignis), sende(ereignis), zu() }
export function oeffne(seite, y = 0) {
  offen = seite;
  d.dataset.c = seite.farbe || "";
  titel.textContent = seite.titel;
  inhalt.innerHTML = seite.male();
  if (!d.open) d.showModal();
  d.scrollTop = y;
  seite.da?.(inhalt);
}
export function neu(nurInhalt = true) {
  if (!offen) return;
  const y = d.scrollTop, a = document.activeElement, wo = a && inhalt.contains(a) ? (a.id ? `#${a.id}` : a.dataset.fokus ? `[data-fokus="${CSS.escape(a.dataset.fokus)}"]` : "") : "";
  inhalt.innerHTML = offen.male();
  if (wo) inhalt.querySelector(wo)?.focus({ preventScroll: true });
  if (nurInhalt) d.scrollTop = y; else d.scrollTop = 0;
}
export const inhaltVon = () => inhalt, stelle = () => d.scrollTop;
export const schliesse = () => d.close();
inhalt.addEventListener("click", (e) => offen?.klick?.(e.target.closest("button,summary"), e));
inhalt.addEventListener("input", (e) => offen?.eingabe?.(e));
inhalt.addEventListener("submit", (e) => { e.preventDefault(); offen?.sende?.(e); });
d.addEventListener("close", () => { const s = offen; offen = null; inhalt.innerHTML = ""; s?.zu?.(); });
d.querySelector(".schliessen").onclick = () => d.close();
