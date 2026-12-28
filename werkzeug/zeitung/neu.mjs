// Prüft eine Ausgabe der Tageszeitung und trägt sie ins Verzeichnis ein: node werkzeug/zeitung/neu.mjs zeitung/2026-12-29.json
// --namen   zeigt alle Kulissen, Figuren, Gesichter, Gesten, Hüte und Dinge für den Film
// --sieb X  für die Webseite: nimmt aus dem Ordner X alles heraus, was nicht in Ordnung ist, damit ein Fehler nie die ganze App aufhält
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { NAMEN_FILM, pruefeAusgabe } from "./pruefen.mjs";
const [was, wo] = process.argv.slice(2), lies = (u) => JSON.parse(readFileSync(u, "utf8"));
const verzeichnis = (ordner, sieb) => {
  const l = [];
  for (const f of readdirSync(ordner).filter((n) => /^\d{4}-\d\d-\d\d\.json$/.test(n)).sort()) {
    let x, fehler; try { x = lies(new URL(f, ordner)); fehler = sieb ? pruefeAusgabe(x, f) : []; } catch (e) { fehler = [e.message]; }
    if (fehler.length) { console.log(`::warning title=Zeitung::${f} bleibt weg: ${fehler.join("; ")}`); if (sieb) rmSync(new URL(f, ordner)); } else l.push({ tag: x.tag, titel: x.titel });
  }
  writeFileSync(new URL("liste.json", ordner), `${JSON.stringify({ ausgaben: l }, null, 1)}\n`); return l.length;
};
if (was === "--namen") for (const [k, v] of Object.entries(NAMEN_FILM)) console.log(`${k}: ${Array.isArray(v) ? v.join(" ") : JSON.stringify(v)}`);
else if (was === "--sieb") console.log(`${verzeichnis(pathToFileURL(`${wo}/`), true)} Ausgaben`);
else if (!was || !existsSync(was)) { console.log("Welche Datei? node werkzeug/zeitung/neu.mjs zeitung/JJJJ-MM-TT.json"); process.exit(1); }
else {
  const fehler = pruefeAusgabe(lies(was), was); if (fehler.length) { console.log(`Noch nicht in Ordnung:\n- ${fehler.join("\n- ")}`); process.exit(1); }
  const n = verzeichnis(new URL("../../zeitung/", import.meta.url)); console.log(`In Ordnung. ${n} ${n === 1 ? "Ausgabe" : "Ausgaben"} im Verzeichnis.`);
}
