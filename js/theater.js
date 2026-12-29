// Das Theater für die nachgespielten Runden ist groß. Damit die App sofort da ist, wird es erst nach dem Start geholt.
let N = null, wartet = null;
const holeTheater = () => (wartet ??= import("./nachgespielt.js").then((m) => (N = m), () => { wartet = null; }));
if (globalThis.customElements) setTimeout(holeTheater, 1200);
// Die Eintrittskarte. Ist das Theater noch unterwegs, hält ein leerer Platz sie frei, und fuelle() legt sie nachher hin.
export const eintrittskarte = (r, runden, klein = false) => (N ? N.eintrittskarte(r, runden, klein) : `<div class="ng-platz${klein ? " klein" : ""}" data-platz="${Number(r.zeit)}"></div>`);
export function fuelle(el, runden) {
  if (el.querySelector(".ng-platz")) holeTheater().then(() => { for (const p of el.querySelectorAll(".ng-platz")) { const r = runden.find((x) => x.zeit === Number(p.dataset.platz)), k = N && r ? N.eintrittskarte(r, runden, p.classList.contains("klein")) : ""; if (k) p.outerHTML = k; else p.remove(); } });
}
export const stueckSeite = (...a) => N?.stueckSeite(...a) || null;
