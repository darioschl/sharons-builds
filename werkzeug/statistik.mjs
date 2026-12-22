// Holt Sharons letzte Runden und ihren Rang von Riot. Schreibt woche.json (Rückblick) und
// runden.json (Match History) und lädt fehlende Item-Bilder nach bilder/items.
// Läuft automatisch über GitHub. Braucht RIOT_KEY und RIOT_ID (Name#Kürzel) als Geheimnisse.
// Klappt der Abruf nicht, bleibt der Stand, der schon online ist.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { CHAMPIONS } from "../js/champions.js";
import { fasseZusammen } from "./woche.mjs";

const ort = (f) => new URL(`../${f}`, import.meta.url);
const VERLAUF = 40; // so viele Runden zeigt die Match History
const { SEITE } = process.env;
// Beim Kopieren rutscht leicht ein Leerzeichen oder Zeilenumbruch mit
const [RIOT_KEY, RIOT_ID] = [process.env.RIOT_KEY, process.env.RIOT_ID].map((x) => (x || "").trim());
const STUFEN = { IRON: "Eisen", BRONZE: "Bronze", SILVER: "Silber", GOLD: "Gold", PLATINUM: "Platin", EMERALD: "Smaragd", DIAMOND: "Diamant", MASTER: "Meister", GRANDMASTER: "Großmeister", CHALLENGER: "Herausforderer" };
const STUFE = { I: 1, II: 2, III: 3, IV: 4 };
const klein = (n) => String(n).toLowerCase().replace(/[^a-z]/g, "");
const ANDERS = { monkeyking: "Wukong", nunu: "Nunu & Willump", renata: "Renata Glasc" };
const champion = (n) => ANDERS[klein(n)] || CHAMPIONS.find((c) => klein(c) === klein(n)) || n;
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
const schreibe = (f, w) => writeFileSync(ort(f), `${JSON.stringify(w, null, 2)}\n`);
const MODUS = { 420: "Rangliste", 440: "Flex", 400: "Normal", 430: "Normal", 480: "Normal", 490: "Normal", 700: "Clash" };

async function riot(host, pfad, versuch = 0) {
  const r = await fetch(`https://${host}.api.riotgames.com${pfad}`, { headers: { "x-riot-token": RIOT_KEY } });
  if (r.status === 429 && versuch < 5) { await warte((Number(r.headers.get("retry-after")) || 10) * 1000); return riot(host, pfad, versuch + 1); }
  if (r.status === 401 || r.status === 403) throw new Error(`Riot kennt den Schlüssel nicht oder er ist abgelaufen (${r.status}). Neu erzeugen und bei RIOT_KEY eintragen.`);
  if (r.status === 404 && pfad.includes("by-riot-id")) throw new Error("Riot findet den Account nicht. Stimmt RIOT_ID in der Form Name#Kürzel?");
  if (!r.ok) throw new Error(`Riot antwortet mit ${r.status}`);
  return r.json();
}

export async function hole(jetzt = Date.now()) {
  const [name, kuerzel] = RIOT_ID.split("#").map((t) => encodeURIComponent(t.trim()));
  const { puuid } = await riot("europe", `/riot/account/v1/accounts/by-riot-id/${name}/${kuerzel}`);
  const seit = Math.floor((jetzt - 7 * 864e5) / 1000), liste = `/lol/match/v5/matches/by-puuid/${puuid}/ids`;
  // Alles aus der letzten Woche und mindestens die letzten Runden für die Match History
  const ids = new Set([...(await riot("europe", `${liste}?startTime=${seit}&count=100`)), ...(await riot("europe", `${liste}?count=${VERLAUF}`))]);
  const runden = [];
  for (const id of ids) {
    const { info } = await riot("europe", `/lol/match/v5/matches/${id}`);
    const s = info.participants.find((p) => p.puuid === puuid), c = s?.challenges || {};
    // Nur Runden auf der Kluft der Beschwörer (Karte 11). Eigene Spiele (Modus 0) darf man laut Riot nicht öffentlich zeigen
    if (s && info.mapId === 11 && info.queueId !== 0) runden.push({
      zeit: info.gameStartTimestamp, champion: champion(s.championName), sieg: s.win, abgebrochen: !!s.gameEndedInEarlySurrender,
      k: s.kills, d: s.deaths, a: s.assists, beteiligung: c.killParticipation, cc: s.timeCCingOthers, wards: s.wardsPlaced,
      gerettet: c.saveAllyFromDeath, mehrfach: s.doubleKills + s.tripleKills + s.quadraKills + s.pentaKills,
      modus: MODUS[info.queueId] || "Andere", dauer: info.gameDuration, mehr: s.largestMultiKill,
      items: [s.item0, s.item1, s.item2, s.item3, s.item4, s.item5].filter((i) => i > 0)
    });
    await warte(60);
  }
  const e = (await riot("euw1", `/lol/league/v4/entries/by-puuid/${puuid}`)).find((x) => x.queueType === "RANKED_SOLO_5x5");
  const hoch = e && ["MASTER", "GRANDMASTER", "CHALLENGER"].includes(e.tier);
  runden.sort((x, y) => y.zeit - x.zeit);
  const rang = e ? { rang: { rang: hoch ? STUFEN[e.tier] : `${STUFEN[e.tier]} ${STUFE[e.rank]}`, lp: e.leaguePoints, siege: e.wins } } : {};
  const kurz = ({ zeit, modus, champion: c, sieg, abgebrochen, dauer, k, d, a, beteiligung, mehr, items }) => ({ zeit, modus, champion: c, sieg, abgebrochen, dauer, k, d, a, beteiligung: beteiligung === undefined ? undefined : Math.round(beteiligung * 100) / 100, mehr, items });
  return { woche: { ...fasseZusammen(runden, jetzt), ...rang }, runden: { stand: new Date(jetzt).toISOString(), runden: runden.slice(0, VERLAUF).map(kurz) } };
}

// Bilder zu Items, die noch nicht dabei sind, kommen aus Riots Data Dragon
export async function holeBilder(runden) {
  const fehlt = [...new Set(runden.flatMap((r) => r.items))].filter((i) => !existsSync(ort(`bilder/items/${i}.png`)));
  if (!fehlt.length) return 0;
  const dd = "https://ddragon.leagueoflegends.com", version = (await (await fetch(`${dd}/api/versions.json`)).json())[0];
  let n = 0;
  mkdirSync(ort("bilder/items"), { recursive: true });
  for (const i of fehlt) {
    const r = await fetch(`${dd}/cdn/${version}/img/item/${i}.png`);
    if (r.ok) { writeFileSync(ort(`bilder/items/${i}.png`), Buffer.from(await r.arrayBuffer())); n++; }
  }
  return n;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  try {
    if (!RIOT_KEY || !RIOT_ID.includes("#")) throw new Error("RIOT_KEY oder RIOT_ID fehlt");
    const { woche: w, runden } = await hole();
    schreibe("woche.json", w);
    schreibe("runden.json", runden);
    console.log(`Neu: ${w.spiele} Runden vom ${w.von} bis ${w.bis}, ${runden.runden.length} in der Match History.`);
    console.log(`Item-Bilder nachgeladen: ${await holeBilder(runden.runden).catch(() => 0)}`);
  } catch (f) {
    console.log(`::warning::Statistik nicht neu geholt: ${f.message}`);
    // Beides muss zusammenpassen, deshalb nur gemeinsam übernehmen
    try {
      const alt = SEITE && (await Promise.all(["woche.json", "runden.json"].map(async (f) => { const r = await fetch(`${SEITE.replace(/\/$/, "")}/${f}`); if (!r.ok) throw new Error(f); return r.json(); })));
      if (alt) {
        schreibe("woche.json", alt[0]); schreibe("runden.json", alt[1]);
        console.log("Der Stand, der schon online ist, bleibt.");
        await holeBilder(alt[1].runden);
      }
    } catch {}
  }
}
