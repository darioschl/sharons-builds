// Verschlüsselt die Kuschelkarten für die öffentliche Seite.
// Aufruf: node werkzeug/karten-packen.mjs <ordner mit karten.json und bilder/> <schlüsseldatei> <offener Teil des Schlosses>
// Der Ordner und die Schlüsseldatei gehören nie ins Repository. Den offenen Teil zeigt der Dienst unter /schloss.
import { createHmac, randomBytes, webcrypto } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const { subtle } = webcrypto, KURVE = { name: "ECDH", namedCurve: "P-256" }, bytes = (t) => new Uint8Array(Buffer.from(t, "base64"));
// Verpackt den Bilderschlüssel so, dass ihn nur der Dienst wieder auspacken kann
export async function verpacke(roh, offen) {
  const p = await subtle.generateKey(KURVE, true, ["deriveBits"]), mein = new Uint8Array(await subtle.exportKey("raw", p.publicKey)), iv = randomBytes(12);
  const stoff = await subtle.importKey("raw", await subtle.deriveBits({ name: "ECDH", public: await subtle.importKey("raw", bytes(offen), KURVE, false, []) }, p.privateKey, 256), "HKDF", false, ["deriveKey"]);
  const k = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: mein, info: new TextEncoder().encode("kuschelkarten") }, stoff, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  return Buffer.concat([mein, iv, new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, k, roh))]).toString("base64");
}
// Der Startwert kommt aus Schlüssel, Name und Inhalt. Unveränderte Bilder ergeben so dieselbe Datei und verschieben im Repository nichts.
export async function verschluessle(roh, name, daten) {
  const iv = createHmac("sha256", roh).update(name).update(daten).digest().subarray(0, 12), k = await subtle.importKey("raw", roh, "AES-GCM", false, ["encrypt"]);
  return Buffer.concat([iv, new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(name) }, k, daten))]);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , ordner, datei, offen] = process.argv, ziel = new URL("../bilder/karten/", import.meta.url), schild = new URL("../karten.json", import.meta.url);
  const attrappe = { addEventListener() {}, querySelector: () => ({}), dataset: {} };
  globalThis.document ??= { getElementById: () => attrappe, addEventListener() {}, createElement: () => ({}) }; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
  if (!existsSync(datei)) writeFileSync(datei, randomBytes(32).toString("base64"), { mode: 0o600 });
  const roh = bytes(readFileSync(datei, "utf8").trim()), D = JSON.parse(readFileSync(`${ordner}/karten.json`, "utf8")), S = JSON.parse(readFileSync(schild, "utf8"));
  const deckname = (x) => `${createHmac("sha256", roh).update(x).digest("hex").slice(0, 12)}.bin`; // verrät nicht, was drin ist
  for (const f of readdirSync(ziel)) rmSync(new URL(f, ziel));
  let summe = 0;
  const packe = async (name, daten) => { const n = deckname(name), b = await verschluessle(roh, n, daten); writeFileSync(new URL(n, ziel), b); summe += b.length; return n; };
  for (const k of D.karten) if (k.bild) { const b = k.bild; for (const [feld, zusatz] of [["bild", ""], ["klein", "-klein"], ["gross", "-gross"]]) k[feld] = await packe(b + zusatz, readFileSync(`${ordner}/bilder/${b}${zusatz}.webp`)); }
  // Menschen und Kater für die Comics, sie gehören nicht offen ins Repository
  if (existsSync(`${ordner}/extra`)) { D.extra = {}; for (const f of readdirSync(`${ordner}/extra`).filter((x) => x.endsWith(".webp")).sort()) D.extra[f.slice(0, -5)] = await packe(`extra-${f}`, readFileSync(`${ordner}/extra/${f}`)); }
  // Die Filme der mythischen Karten: Hintergrund und Beschreibung, Bilder darin heißen danach wie ihre verschlüsselten Dateien
  const { pruefeFilm, pruefeKarten } = await import("./karten-pruefen.mjs");
  const packeFilm = async (name, laengste) => {
    const f = JSON.parse(readFileSync(`${ordner}/filme/${name}.json`, "utf8")); pruefeFilm(f, name, laengste);
    const grund = (g) => packe(g, readFileSync(`${ordner}/filme/${g}.webp`));
    if (Array.isArray(f.g)) for (const g of f.g) g[1] = await grund(g[1]); else f.g = await grund(f.g);
    for (const e of f.e) { if (e.k === "bild") { e.n = D.extra[e.n]; for (const q of e.po || []) { if (!D.extra[q[1]]) throw new Error(`Bild ${q[1]} fehlt`); q[1] = D.extra[q[1]]; } } if (e.teile) for (const n in e.teile) e.teile[n] = D.extra[e.teile[n]]; }
    return packe(`film-${name}.json`, new TextEncoder().encode(JSON.stringify(f)));
  };
  for (const k of D.karten) if (k.film) k.film = await packeFilm(k.film);
  for (const t in D.tagesfilme || {}) D.tagesfilme[t] = await packeFilm(D.tagesfilme[t], 30); // laufen an ihrem Tag in Zuhause
  pruefeKarten(D);
  S.inhalt = await packe("inhalt", new TextEncoder().encode(JSON.stringify(D)));
  if (offen) S.schluessel = await verpacke(roh, offen);
  writeFileSync(schild, JSON.stringify(S, null, 1) + "\n");
  console.log(`${D.karten.length} Karten, ${D.karten.filter((k) => k.bild).length} mit Bild, ${Math.round(summe / 1024)} KB${S.schluessel ? "" : ", noch ohne Schloss"}`);
}
