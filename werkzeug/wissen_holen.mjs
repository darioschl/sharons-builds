// Holt aus Riots Data Dragon, was die Schule und die Einkaufshilfe brauchen, auf Deutsch:
// Fähigkeiten aller Champions, Items mit Preis und Bauteilen, dazu die kleinen Bilder.
// Aufruf: node werkzeug/wissen_holen.mjs ZIELORDNER
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const ziel = process.argv[2] || "wissen-roh", DD = "https://ddragon.leagueoflegends.com";
const j = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
const version = (await j(`${DD}/api/versions.json`))[0], de = `${DD}/cdn/${version}/data/de_DE`, en = `${DD}/cdn/${version}/data/en_US`;
const rein = (t) => String(t || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const [voll, vollEn, itemsDe, itemsEn] = await Promise.all([j(`${de}/championFull.json`), j(`${en}/championFull.json`), j(`${de}/item.json`), j(`${en}/item.json`)]);
mkdirSync(`${ziel}/faehigkeiten`, { recursive: true }); mkdirSync(`${ziel}/items`, { recursive: true });
const champions = {};
for (const [id, c] of Object.entries(voll.data)) champions[vollEn.data[id].name] = {
  titel: c.title, arten: c.tags, passiv: [c.passive.name, rein(c.passive.description)], f: c.spells.map((s) => [s.name, rein(s.description)]), schwer: c.info?.difficulty, gegen: c.enemytips, mit: c.allytips
};
writeFileSync(`${ziel}/champions.json`, JSON.stringify({ version, champions }, null, 1));
const lade = async (u, f) => { const r = await fetch(u); if (!r.ok) return console.log("fehlt", u); writeFileSync(`${ziel}/${f}`, Buffer.from(await r.arrayBuffer())); };
// Alle Champions, für die es Builds gibt
const { setups } = JSON.parse(readFileSync(new URL("../daten.json", import.meta.url), "utf8"));
for (const id of new Set([...Object.values(setups).map((s) => s.champion), ...(process.env.DAZU || "").split(",").filter(Boolean)])) {
  const c = voll.data[id];
  await lade(`${DD}/cdn/${version}/img/passive/${c.passive.image.full}`, `faehigkeiten/${id}-P.png`);
  for (const [i, s] of c.spells.entries()) await lade(`${DD}/cdn/${version}/img/spell/${s.image.full}`, `faehigkeiten/${id}-${"QWER"[i]}.png`);
}
// Große Porträts von Sharons Champions in allen Skins, für die Karten aus der Kluft
mkdirSync(`${ziel}/kacheln`, { recursive: true });
for (const id of new Set(Object.values(setups).map((x) => x.champion))) for (const k of voll.data[id].skins) await lade(`${DD}/cdn/img/champion/tiles/${id}_${k.num}.jpg`, `kacheln/${id.toLowerCase()}-${k.num}.jpg`);
writeFileSync(`${ziel}/skins.json`, JSON.stringify(Object.fromEntries([...new Set(Object.values(setups).map((x) => x.champion))].map((id) => [id.toLowerCase(), voll.data[id].skins.map((k) => [k.num, k.name])])), null, 1));
// Porträts in 120 Pixeln für Quiz und Gegner-Check
mkdirSync(`${ziel}/portraets`, { recursive: true });
const ids = Object.entries(voll.data);
for (let i = 0; i < ids.length; i += 10) await Promise.all(ids.slice(i, i + 10).map(([id, c]) => lade(`${DD}/cdn/${version}/img/champion/${c.image.full}`, `portraets/${vollEn.data[id].name.replace(/[^A-Za-z]/g, "")}.png`)));
// Alle Items der Karte 11 mit Preis, Bauteilen und Kurztext
const items = {};
for (const [id, i] of Object.entries(itemsDe.data)) if (i.maps?.["11"] && i.gold) items[id] = { n: i.name, en: itemsEn.data[id]?.name, k: rein(i.plaintext), t: rein(i.description), g: i.gold.total, z: i.gold.base, v: i.from || [], kaufbar: i.gold.purchasable, st: i.stats };
writeFileSync(`${ziel}/items.json`, JSON.stringify({ version, items }, null, 1));
const daten = JSON.parse(readFileSync(new URL("../daten.json", import.meta.url), "utf8")), nr = (name) => Object.keys(items).filter((k) => items[k].en === name && items[k].kaufbar);
const brauche = new Set(), dazu = (id) => { if (!id || brauche.has(id)) return; brauche.add(id); (items[id]?.v || []).forEach(dazu); };
for (const n of (process.env.ITEMS || "").split(",").filter(Boolean)) nr(n).forEach(dazu);
for (const s of Object.values(daten.setups)) for (const n of [...s.weg, s.schuhe]) nr(n).forEach(dazu);
["Ionian Boots of Lucidity", "Sorcerer's Shoes", "Plated Steelcaps", "Mercury's Treads", "Control Ward", "World Atlas", "Health Potion", "Doran's Ring", "Refillable Potion", "Elixir of Sorcery", "Elixir of Iron", "Luden's Echo", "Boots"].forEach((n) => nr(n).forEach(dazu));
for (const id of brauche) await lade(`${DD}/cdn/${version}/img/item/${id}.png`, `items/${id}.png`);
console.log(version, Object.keys(champions).length, "Champions,", Object.keys(items).length, "Items,", brauche.size, "Bilder");
