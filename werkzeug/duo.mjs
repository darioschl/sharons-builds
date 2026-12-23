// Einmalige Suche: In welchen Runden dieser Saison haben Sharon und Dario zusammen gespielt?
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { CHAMPIONS } from "../js/champions.js";
const KEY = process.env.RIOT_KEY.trim(), warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
const klein = (n) => String(n).toLowerCase().replace(/[^a-z]/g, ""), ANDERS = { monkeyking: "Wukong", nunu: "Nunu & Willump", renata: "Renata Glasc" };
const champion = (n) => ANDERS[klein(n)] || CHAMPIONS.find((c) => klein(c) === klein(n)) || n;
const kennung = (id) => createHash("sha256").update(id).digest("hex").slice(0, 10);
async function riot(host, pfad, versuch = 0) {
  const r = await fetch(`https://${host}.api.riotgames.com${pfad}`, { headers: { "x-riot-token": KEY } });
  if (r.status === 429 && versuch < 8) { await warte((Number(r.headers.get("retry-after")) || 10) * 1000 + 300); return riot(host, pfad, versuch + 1); }
  if (!r.ok) throw new Error(`Status ${r.status}`);
  return r.json();
}
const konto = async (id) => { const [n, k] = id.trim().split("#").map((t) => encodeURIComponent(t.trim())); return (await riot("europe", `/riot/account/v1/accounts/by-riot-id/${n}/${k}`)).puuid; };
const ich = await konto(process.env.RIOT_ID), er = await konto(process.env.DUO);
// Nur nachsehen, ob der Schlüssel diese Daten liefert. Inhalte werden nicht ausgegeben.
for (const [name, host, pfad] of [["Meisterschaft", "euw1", `/lol/champion-mastery/v4/champion-masteries/by-puuid/${ich}/top?count=3`], ["Herausforderungen", "euw1", `/lol/challenges/v1/player-data/${ich}`]])
  await riot(host, pfad).then(() => console.log("geht:", name), (f) => console.log("geht nicht:", name, f.message));
const ids = [];
for (let s = 0; s < 1500; s += 100) { const l = await riot("europe", `/lol/match/v5/matches/by-puuid/${ich}/ids?startTime=${Date.UTC(2026, 0, 8) / 1000}&start=${s}&count=100`); ids.push(...l); if (l.length < 100) break; }
console.log(ids.length, "Runden");
const runden = []; let fehlt = 0, verlauf = false;
for (const [i, id] of ids.entries()) {
  try {
    const { info } = await riot("europe", `/lol/match/v5/matches/${id}`);
    const s = info.participants.find((p) => p.puuid === ich), d = info.participants.find((p) => p.puuid === er);
    if (s && d && info.mapId === 11 && info.queueId !== 0) runden.push({ nr: kennung(id), mit: d.teamId === s.teamId, champion: champion(d.championName), rolle: d.teamPosition, k: d.kills, d: d.deaths, a: d.assists, sieg: d.win });
    if (!verlauf) {
      verlauf = true;
      await riot("europe", `/lol/match/v5/matches/${id}/timeline`).then((t) => { const e = t.info.frames.flatMap((f) => f.events), k = e.find((x) => x.type === "CHAMPION_KILL"); console.log("geht: Verlauf | Ort bei Kills:", !!k?.position, "| Drachenarten:", [...new Set(e.filter((x) => x.type === "ELITE_MONSTER_KILL").map((x) => x.monsterSubType || x.monsterType))].join(", ")); }, (f) => console.log("geht nicht: Verlauf", f.message));
    }
  } catch (f) { fehlt++; if (i < 3) throw f; }
  if (i % 100 === 99) console.log(i + 1, "geprüft");
}
mkdirSync("roh", { recursive: true });
writeFileSync("roh/duo.json", JSON.stringify({ stand: new Date().toISOString(), geprueft: ids.length, fehlt, runden }));
console.log("fertig, zusammen:", runden.filter((r) => r.mit).length, "gegeneinander:", runden.filter((r) => !r.mit).length, "nicht lesbar:", fehlt);
