// Holt die Emotes und Symbole von Sharons Champions aus den Spieldaten, für die Karten aus der Kluft.
// Aufruf: node werkzeug/emotes_holen.mjs ZIELORDNER
import { mkdirSync, writeFileSync } from "node:fs";
const ziel = process.argv[2] || "roh", B = "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default", WER = /neeko|vex(?!t)|amumu|morgana/i;
const j = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const pfad = (p) => `${B}${p.replace(/^\/lol-game-data\/assets/i, "").toLowerCase()}`;
const liste = {};
async function hole(art, l, bild) {
  mkdirSync(`${ziel}/${art}`, { recursive: true }); liste[art] = [];
  const passt = l.filter((x) => WER.test(JSON.stringify(x)));
  for (let i = 0; i < passt.length; i += 8) await Promise.all(passt.slice(i, i + 8).map(async (x) => {
    const p = bild(x); if (!p) return;
    const r = await fetch(pfad(p)); if (!r.ok) return console.log("fehlt", art, x.id, p);
    const f = `${x.id}.${p.split(".").pop().toLowerCase()}`; writeFileSync(`${ziel}/${art}/${f}`, Buffer.from(await r.arrayBuffer()));
    liste[art].push({ id: x.id, datei: f, name: x.name || x.title, text: x.description || x.descriptions?.[0]?.description || "", pfad: p });
  }));
}
await hole("emotes", await j(`${B}/v1/summoner-emotes.json`), (x) => x.inventoryIcon);
await hole("symbole", await j(`${B}/v1/summoner-icons.json`), (x) => x.imagePath || `/lol-game-data/assets/v1/profile-icons/${x.id}.jpg`);
writeFileSync(`${ziel}/emotes.json`, JSON.stringify(liste, null, 1));
console.log(Object.entries(liste).map(([a, l]) => `${a}: ${l.length}`).join(", "));
