import { writeFileSync, mkdirSync } from "node:fs";
const K = process.env.RIOT_KEY.trim(), [n, t] = process.env.RIOT_ID.trim().split("#").map(encodeURIComponent);
const g = async (h, p) => { for (;;) { const r = await fetch(`https://${h}.api.riotgames.com${p}`, { headers: { "x-riot-token": K } }); if (r.status === 429) { await new Promise((o) => setTimeout(o, 1000 * (+r.headers.get("retry-after") || 10))); continue; } if (!r.ok) throw new Error(`Antwort ${r.status}`); return r.json(); } };
const { puuid } = await g("europe", `/riot/account/v1/accounts/by-riot-id/${n}/${t}`);
const ids = await g("europe", `/lol/match/v5/matches/by-puuid/${puuid}/ids?startTime=1767830400&count=60&type=ranked`);
mkdirSync("raus", { recursive: true });
const alle = [];
for (const id of ids) {
  try {
    const { info } = await g("europe", `/lol/match/v5/matches/${id}`);
    if (info.mapId !== 11 || info.gameDuration < 900) continue;
    const z = (await g("europe", `/lol/match/v5/matches/${id}/timeline`)).info;
    const nr = new Map(z.participants.map((p) => [p.puuid, p.participantId]));
    // Nur Champion, Team, Rolle. Keine Namen, keine Kennungen
    const wer = info.participants.map((p) => ({ i: nr.get(p.puuid), c: p.championName, t: p.teamId, r: p.teamPosition, ich: p.puuid === puuid || undefined, s: p.win }));
    const bilder = z.frames.map((f) => ({ t: f.timestamp, p: Object.values(f.participantFrames).map((x) => [x.participantId, x.position?.x, x.position?.y, x.level, x.totalGold, x.currentGold, x.championStats?.health, x.championStats?.healthMax, x.minionsKilled, x.jungleMinionsKilled]) }));
    const er = z.frames.flatMap((f) => f.events).filter((e) => ["CHAMPION_KILL", "ELITE_MONSTER_KILL", "BUILDING_KILL", "WARD_PLACED", "WARD_KILL", "ITEM_PURCHASED", "LEVEL_UP", "TURRET_PLATE_DESTROYED"].includes(e.type)).map((e) => { const { victimDamageDealt, ...x } = e; if (x.victimDamageReceived) x.victimDamageReceived = x.victimDamageReceived.map((d) => ({ n: d.name, i: d.participantId, s: d.spellName, slot: d.spellSlot, p: d.physicalDamage, m: d.magicDamage, w: d.trueDamage, b: d.basic, y: d.type })); return x; });
    alle.push({ zeit: info.gameStartTimestamp, dauer: info.gameDuration, wer, bilder, er });
  } catch (f) { console.log(f.message); }
}
writeFileSync("raus/probe.json", JSON.stringify(alle)); console.log(alle.length, "Runden");
