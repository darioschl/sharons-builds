// Die Kuschelkarten zeigen echte Menschen, die Seite ist aber öffentlich. Bilder und Texte liegen deshalb verschlüsselt
// in bilder/karten. Den Schlüssel gibt der Dienst nur gegen den Zugangscode heraus, danach merkt ihn sich das Gerät.
import { hatCode, rufe } from "./dienst.js";

const ORDNER = new URL("../bilder/karten/", import.meta.url), MERK = "sharon-schloss";
const bytes = (t) => Uint8Array.from(atob(t), (z) => z.charCodeAt(0));
const urls = new Map(), laden = new Map();
let schluessel = null;

// Neue Bilder können einen neuen Schlüssel haben, dann passt der gemerkte nicht mehr
const gemerkt = (paket) => { try { const m = JSON.parse(localStorage.getItem(MERK)); return m?.paket === paket ? m.schluessel : ""; } catch { return ""; } };
const nimm = async (roh) => { schluessel = await crypto.subtle.importKey("raw", bytes(roh), "AES-GCM", false, ["decrypt"]); };

// Ist noch kein Code da, wird nur gefragt, wenn sie selbst darauf getippt hat
export async function schliesseAuf(paket, fragen = false) {
  if (schluessel) return true;
  let roh = gemerkt(paket);
  if (!roh) {
    if (!fragen && !hatCode()) return false;
    roh = (await rufe("/album", { headers: { "content-type": "application/json" }, body: JSON.stringify({ paket }) })).schluessel;
    try { localStorage.setItem(MERK, JSON.stringify({ paket, schluessel: roh })); } catch {}
  }
  await nimm(roh);
  return true;
}
async function hole(name) {
  const r = await fetch(new URL(name, ORDNER));
  if (!r.ok) throw { code: "nicht_da" };
  const b = new Uint8Array(await r.arrayBuffer());
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12), additionalData: new TextEncoder().encode(name) }, schluessel, b.subarray(12));
}
export const holeInhalt = async (name) => JSON.parse(new TextDecoder().decode(await hole(name)));

function holeBild(name) {
  if (!laden.has(name)) laden.set(name, hole(name).then((b) => { const u = URL.createObjectURL(new Blob([b], { type: "image/webp" })); urls.set(name, u); return u; }).catch((f) => { laden.delete(name); throw f; }));
  return laden.get(name);
}
export const bildAdresse = holeBild;
// <geheim-bild n="…"> holt sich sein Bild selbst, sobald es zu sehen ist
if (globalThis.customElements) {
  const sicht = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { sicht.unobserve(e.target); e.target.zeige(); } }, { rootMargin: "300px" });
  customElements.define("geheim-bild", class extends HTMLElement {
    connectedCallback() { const u = urls.get(this.getAttribute("n")); if (u) this.male(u); else if (this.hasAttribute("sofort")) this.zeige(); else sicht.observe(this); }
    disconnectedCallback() { sicht.unobserve(this); }
    zeige() { holeBild(this.getAttribute("n")).then((u) => this.isConnected && this.male(u, true), () => {}); }
    male(u, sanft) { const i = new Image(); i.alt = this.getAttribute("alt") || ""; i.src = u; this.replaceChildren(i); if (sanft) i.animate([{ opacity: 0 }, { opacity: 1 }], 220); }
  });
}
