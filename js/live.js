// Fragt den eigenen Dienst alle 30 Sekunden, ob Sharon in einer Runde ist.
// melde(antwort) gibt true zurück, solange das Ergebnis der letzten Runde noch fehlt.
import { AN, hatCode, rufe } from "./dienst.js";

const PAUSE = 30000;
export function starteLive(melde) {
  if (!AN) return;
  let alles = true, uhr, dran = false, aus = false;
  async function frage() {
    clearTimeout(uhr);
    if (dran || aus || document.hidden) return;
    dran = true;
    try {
      // Nach dem Code fragt die App erst beim ersten Foto oder bei der ersten Frage, nie einfach so beim Öffnen
      if (hatCode()) alles = melde(await rufe(alles ? "live?alles" : "live")) === true;
    } catch (f) {
      if (f?.code === "nicht_da") aus = true;
      if (f?.code === "falscher_code") melde({ falscherCode: true });
    }
    dran = false;
    if (!aus) uhr = setTimeout(frage, PAUSE);
  }
  document.addEventListener("visibilitychange", frage);
  frage();
}
