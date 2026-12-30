// Vergleicht die App mit Riots Data Dragon: Was ist seit dem letzten Patch neu, weg oder umbenannt?
// Läuft in GitHub im Ablauf „Wissen“ (dort ist Data Dragon erreichbar) und legt patch.json, stand.json und Bilder in den Zielordner.
// Aufruf: node werkzeug/saison/vergleich.mjs ZIELORDNER
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
const ziel = process.argv[2] || "roh", DD = "https://ddragon.leagueoflegends.com", app = (f) => new URL(`../../${f}`, import.meta.url);
const j = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); }, lies = (f) => JSON.parse(readFileSync(app(f), "utf8"));
const version = (await j(`${DD}/api/versions.json`))[0], de = `${DD}/cdn/${version}/data/de_DE`, en = `${DD}/cdn/${version}/data/en_US`;
const [iDe, iEn, rDe, rEn, cEn] = await Promise.all([j(`${de}/item.json`), j(`${en}/item.json`), j(`${de}/runesReforged.json`), j(`${en}/runesReforged.json`), j(`${en}/champion.json`)]);
const items = {}, runen = {}, dateien = {};
for (const [id, i] of Object.entries(iEn.data)) if (i.maps?.["11"] && i.gold?.total > 0 && !i.requiredAlly && Number(id) < 10000) items[i.name] = { id, name: iDe.data[id]?.name || i.name, gold: i.gold.total, fertig: !i.into?.length && i.gold.total >= 1600, ap: i.tags?.includes("SpellDamage") || false };
// Aufgewertete Support-Items kosten nichts, gehören aber zu den Builds
for (const [id, i] of Object.entries(iEn.data)) if (i.maps?.["11"] && !items[i.name] && Number(id) < 10000) items[i.name] = { id, name: iDe.data[id]?.name || i.name, gold: 0, fertig: false, ap: false };
for (const [b, baum] of rEn.entries()) for (const [s, reihe] of baum.slots.entries()) for (const [n, r] of reihe.runes.entries()) { runen[r.name] = { name: rDe[b].slots[s].runes[n].name, baum: rDe[b].name, gross: s === 0 }; dateien[r.name] = `${DD}/cdn/img/${r.icon}`; }
const stand = { version, items: Object.fromEntries(Object.entries(items).map(([n, i]) => [n, [i.name, i.gold]])), runen: Object.fromEntries(Object.entries(runen).map(([n, r]) => [n, r.name])), champions: Object.values(cEn.data).map((c) => c.name).sort() };
const alt = existsSync(app("werkzeug/saison/stand.json")) ? lies("werkzeug/saison/stand.json") : null, daten = lies("daten.json");
const gebraucht = [...new Set(Object.values(daten.setups).flatMap((s) => [...s.weg.filter((x) => x !== "@"), s.schuhe]))], gerunt = [...new Set(Object.values(daten.setups).flatMap((s) => s.runen))];
const neu = (a, b) => Object.keys(a).filter((n) => !(n in b)), bericht = {
  version, vorher: alt?.version || null, appPatch: daten.patch,
  itemsNeu: alt ? neu(stand.items, alt.items).map((n) => ({ en: n, ...items[n] })) : [], itemsWeg: alt ? neu(alt.items, stand.items) : [],
  preisAnders: alt ? Object.keys(stand.items).filter((n) => alt.items[n] && alt.items[n][1] !== stand.items[n][1] && gebraucht.includes(n)).map((n) => [n, alt.items[n][1], stand.items[n][1]]) : [],
  runenNeu: alt ? neu(stand.runen, alt.runen).map((n) => ({ en: n, ...runen[n] })) : [], runenWeg: alt ? neu(alt.runen, stand.runen) : [], championsNeu: alt ? stand.champions.filter((c) => !alt.champions.includes(c)) : [],
  // Das hier muss vor dem Hochladen leer sein
  fehltImSpiel: { items: gebraucht.filter((n) => !items[n]), runen: gerunt.filter((n) => !runen[n]) },
  nameAnders: [...gebraucht.filter((n) => items[n] && daten.namen[n] !== items[n].name).map((n) => [n, daten.namen[n], items[n].name]), ...gerunt.filter((n) => runen[n] && daten.namen[n] !== runen[n].name).map((n) => [n, daten.namen[n], runen[n].name])]
};
mkdirSync(`${ziel}/saison`, { recursive: true });
const lade = async (u, f) => { const r = await fetch(u); if (r.ok) writeFileSync(`${ziel}/saison/${f}`, Buffer.from(await r.arrayBuffer())); else console.log("fehlt", u); }, klein = (n) => n.toLowerCase().replace(/[^a-z]/g, "");
for (const n of [...gebraucht, ...bericht.itemsNeu.map((x) => x.en), ...(process.env.ITEMS || "").split(",").map((x) => x.trim()).filter(Boolean)]) if (items[n]) await lade(`${DD}/cdn/${version}/img/item/${items[n].id}.png`, `item-${klein(n)}.png`);
// Bauteile der möglichen Neuzugänge, damit die Einkaufshilfe sie zeigen kann
mkdirSync(`${ziel}/items`, { recursive: true });
const teil = async (id) => { if (!existsSync(`${ziel}/items/${id}.png`)) { const r = await fetch(`${DD}/cdn/${version}/img/item/${id}.png`); if (r.ok) writeFileSync(`${ziel}/items/${id}.png`, Buffer.from(await r.arrayBuffer())); } for (const t of iEn.data[id]?.from || []) await teil(t); };
for (const n of [...bericht.itemsNeu.map((x) => x.en), ...(process.env.ITEMS || "").split(",")].map((x) => x.trim())) if (items[n]) await teil(items[n].id);
for (const n of [...gerunt, ...bericht.runenNeu.map((x) => x.en), ...(process.env.RUNEN || "").split(",").map((x) => x.trim()).filter(Boolean)]) if (dateien[n]) await lade(dateien[n], `rune-${klein(n)}.png`);
writeFileSync(`${ziel}/saison/runen.json`, JSON.stringify(Object.fromEntries(Object.entries(runen).map(([n, r]) => [n, r.baum]))));
writeFileSync(`${ziel}/saison/patch.json`, JSON.stringify(bericht, null, 1)); writeFileSync(`${ziel}/saison/stand.json`, JSON.stringify(stand));
console.log(JSON.stringify({ version, neueItems: bericht.itemsNeu.length, neueRunen: bericht.runenNeu.length, fehlt: bericht.fehltImSpiel, nameAnders: bericht.nameAnders.length }));
