// Foto verkleinern und auswerten lassen: über den eigenen Dienst oder direkt in Claude.
import { AN, rufe } from "./dienst.js";
import { auftrag } from "./auftrag.js";
import { SCHUHE } from "./logik.js";

export const FEHLER = {
  not_granted: ["Fotos sind hier nicht erlaubt", "Öffne die Seite in Claude und erlaube die Auswertung."],
  images_unavailable: ["Hier gehen keine Fotos", "Öffne die Seite in der Claude-App."],
  rate_limited: ["Zu viele Fotos", "Mach eine kurze Pause und versuch es dann nochmal."],
  session_expired: ["Du bist abgemeldet", "Melde dich neu an und mach das Foto nochmal."],
  image_rejected: ["Das Bild geht nicht auf", "Mach bitte ein neues Foto."],
  falscher_code: ["Der Code stimmt nicht", "Mach nochmal ein Foto, dann frage ich neu danach."],
  kein_code: ["Ohne Zugangscode geht es nicht", "Mach nochmal ein Foto und gib ihn ein."],
  zu_oft: ["Der Code war zu oft falsch", "Versuch es morgen nochmal."],
  nicht_da: ["Fotos sind noch nicht eingerichtet", "Bei Cloudflare fehlt ANTHROPIC_API_KEY."],
  schluessel: ["Der Claude-Schlüssel geht nicht", "Er muss bei Cloudflare neu eingetragen werden."],
  guthaben: ["Das Guthaben ist leer", "Es lässt sich auf platform.claude.com aufladen."],
  offline: ["Kein Internet", "Der Build geht trotzdem. Tipp gekaufte Items einfach an."],
  sonst: ["Das hat nicht geklappt", "Mach bitte nochmal ein Foto."]
};

export async function verkleinere(datei) {
  const url = URL.createObjectURL(datei);
  try {
    const bild = new Image();
    bild.src = url;
    await bild.decode().catch(() => { throw { code: "image_rejected" }; });
    const f = Math.min(1, 1800 / Math.max(bild.naturalWidth, bild.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(bild.naturalWidth * f);
    c.height = Math.round(bild.naturalHeight * f);
    c.getContext("2d").drawImage(bild, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88));
    if (!blob) throw { code: "image_rejected" };
    return { blob, leinwand: c };
  } finally { URL.revokeObjectURL(url); }
}

const sampleBereit = window.claude?.use ? window.claude.use("sample").catch(() => null) : Promise.resolve(null);

export async function werteAus(blob, name, setup, signal, bekannt) {
  const namen = { team: bekannt.team.map((s) => s.champion), gegner: bekannt.gegner.map((s) => s.champion) };
  if (AN) return rufe("foto", { signal, headers: { "content-type": "image/jpeg", "x-setup": encodeURIComponent(name), "x-bekannt": encodeURIComponent(JSON.stringify(namen)) }, body: blob });
  const sample = await sampleBereit;
  if (!sample) throw { code: "not_granted" };
  if (!(await sample.limits().catch(() => null))?.images) throw { code: "images_unavailable" };
  return sample.json(auftrag(setup.champion, [...setup.weg.filter((n) => n !== "@"), ...SCHUHE], namen), { images: blob, signal, cache: false });
}
