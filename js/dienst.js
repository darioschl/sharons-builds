// Verbindung zum eigenen Dienst bei Cloudflare, gesichert mit Sharons Zugangscode.
import { DIENST } from "../konfig.js";

export const AN = !!DIENST;
const merker = {
  lies() { try { return localStorage.getItem("sharon-code") || ""; } catch { return ""; } },
  setze(c) { try { c ? localStorage.setItem("sharon-code", c) : localStorage.removeItem("sharon-code"); } catch {} }
};
let code = merker.lies(), offen = null;
// Persönlicher Link: Steht der Code hinter #code= in der Adresse, merkt ihn sich die App und nimmt ihn dort wieder weg.
// Alles hinter # bleibt auf dem Gerät und wird nie an die Seite geschickt.
const mitgebracht = globalThis.location?.hash?.startsWith("#code=") ? location.hash.slice(6) : "";
if (mitgebracht) { try { if (!code) { code = decodeURIComponent(mitgebracht).trim(); merker.setze(code); } } catch {} history.replaceState(null, "", location.pathname + location.search); }
export const hatCode = () => !!code;

// Fragt höchstens einmal gleichzeitig, auch wenn Foto und Live-Daten beide den Code brauchen
function frageCode() {
  if (offen) return offen;
  const d = document.getElementById("zugang"), feld = document.getElementById("code");
  feld.value = ""; d.returnValue = "";
  offen = new Promise((ok) => {
    d.addEventListener("close", () => { offen = null; code = d.returnValue === "ok" ? feld.value.trim() : ""; merker.setze(code); ok(code); }, { once: true });
    d.showModal();
  });
  return offen;
}

export async function rufe(pfad, { headers, ...rest } = {}) {
  if (!navigator.onLine) throw { code: "offline" };
  if (!code && !(await frageCode())) throw { code: "kein_code" };
  const r = await fetch(new URL(pfad, DIENST), { method: "POST", ...rest, headers: { ...headers, "x-code": encodeURIComponent(code) } });
  if (r.status === 401) { code = ""; merker.setze(""); throw { code: "falscher_code" }; }
  if (r.status === 501) throw { code: "nicht_da" };
  if (!r.ok) {
    const { fehler } = await r.json().catch(() => ({}));
    throw { code: { Versuche: "zu_oft", Limit: "rate_limited", Schluessel: "schluessel", Guthaben: "guthaben" }[fehler] || "sonst" };
  }
  return r.json();
}
