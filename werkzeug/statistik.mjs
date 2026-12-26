// Holt Sharons Runden dieser Saison und ihren Rang von Riot. Schreibt woche.json (Rückblick) und
// runden.json (Match History) und lädt fehlende Item-Bilder nach bilder/items.
// Läuft automatisch über GitHub. Braucht RIOT_KEY und RIOT_ID (Name#Kürzel) als Geheimnisse.
// Klappt der Abruf nicht, bleibt der Stand, der schon online ist.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { CHAMPIONS } from "../js/champions.js";
import { fasseZusammen } from "./woche.mjs";
import { momenteAus, normal, waehle } from "./momente.mjs";

const ort = (f) => new URL(`../${f}`, import.meta.url);
const HOECHSTENS = 1500; // so viele Runden bleiben gespeichert
const SAISON = Math.floor(Date.UTC(2026, 0, 8) / 1000); // Beginn der Saison 2026
const DRACHEN_AB = Date.UTC(2026, 11, 23, 23); // 24. Dezember, 0 Uhr in Deutschland
const { SEITE } = process.env;
// Beim Kopieren rutscht leicht ein Leerzeichen oder Zeilenumbruch mit
const [RIOT_KEY, RIOT_ID, DUO] = [process.env.RIOT_KEY, process.env.RIOT_ID, process.env.DUO].map((x) => (x || "").trim());
const STUFEN = { IRON: "Eisen", BRONZE: "Bronze", SILVER: "Silber", GOLD: "Gold", PLATINUM: "Platin", EMERALD: "Smaragd", DIAMOND: "Diamant", MASTER: "Meister", GRANDMASTER: "Großmeister", CHALLENGER: "Herausforderer" };
const STUFE = { I: 1, II: 2, III: 3, IV: 4 };
const ZUZWEIT = JSON.parse(readFileSync(new URL("duo.json", import.meta.url), "utf8"));
const klein = (n) => String(n).toLowerCase().replace(/[^a-z]/g, "");
const ANDERS = { monkeyking: "Wukong", nunu: "Nunu & Willump", renata: "Renata Glasc" };
const champion = (n) => ANDERS[klein(n)] || CHAMPIONS.find((c) => klein(c) === klein(n)) || n;
const warte = (ms) => new Promise((ok) => setTimeout(ok, ms));
const schreibe = (f, w) => writeFileSync(ort(f), w.runden || w.momente ? `{"stand":${JSON.stringify(w.stand)},"${w.runden ? "runden" : "momente"}":[\n${(w.runden || w.momente).map((r) => JSON.stringify(r)).join(",\n")}\n]}\n` : `${JSON.stringify(w, null, 2)}\n`);
const MODUS = { 420: "Rangliste", 440: "Flex", 400: "Normal", 430: "Normal", 480: "Normal", 490: "Normal", 700: "Clash" };

async function riot(host, pfad, versuch = 0) {
  const r = await fetch(`https://${host}.api.riotgames.com${pfad}`, { headers: { "x-riot-token": RIOT_KEY } });
  if (r.status === 429 && versuch < 5) { await warte((Number(r.headers.get("retry-after")) || 10) * 1000); return riot(host, pfad, versuch + 1); }
  if (r.status === 401 || r.status === 403) throw new Error(`Riot kennt den Schlüssel nicht oder er ist abgelaufen (${r.status}). Neu erzeugen und bei RIOT_KEY eintragen.`);
  if (r.status === 404 && pfad.includes("by-riot-id")) throw new Error("Riot findet den Account nicht. Stimmt RIOT_ID in der Form Name#Kürzel?");
  if (!r.ok) throw new Error(`Riot antwortet mit ${r.status}`);
  return r.json();
}

// Kurze Kennung statt der echten Spielnummer. Sie reicht, um eine Runde nicht doppelt zu holen.
const kennung = (id) => createHash("sha256").update(id).digest("hex").slice(0, 10);
const ROLLE = { TOP: "top", JUNGLE: "jungle", MIDDLE: "mid", BOTTOM: "adc", UTILITY: "support" }, REIHE = Object.values(ROLLE);
const rund = (x, stellen = 0) => (typeof x === "number" && Number.isFinite(x) ? Math.round(x * 10 ** stellen) / 10 ** stellen : undefined);

// Alles, was die App über eine Runde wissen will. Von anderen Spielern kommen nur die Champions mit, keine Namen.
// duo: Darios Account. Spielt er in ihrem Team, kommen sein Champion und seine Zahlen dazu.
export function kurz(nr, info, puuid, duo) {
  const s = info.participants.find((p) => p.puuid === puuid);
  // Nur Runden auf der Kluft der Beschwörer (Karte 11). Eigene Spiele (Modus 0) darf man laut Riot nicht öffentlich zeigen
  if (!s || info.mapId !== 11 || info.queueId === 0) return { nr, weg: true };
  const c = s.challenges || {}, mein = info.participants.filter((p) => p.teamId === s.teamId), andere = info.participants.filter((p) => p.teamId !== s.teamId);
  const liste = (l) => [...l].sort((x, y) => REIHE.indexOf(ROLLE[x.teamPosition]) - REIHE.indexOf(ROLLE[y.teamPosition])).map((p) => champion(p.championName));
  const kills = (l) => l.reduce((n, p) => n + p.kills, 0), er = duo && mein.find((p) => p.puuid === duo);
  return {
    ...(er ? { duo: { champion: champion(er.championName), rolle: ROLLE[er.teamPosition] || "", k: er.kills, d: er.deaths, a: er.assists } } : {}),
    nr, zeit: info.gameStartTimestamp, modus: MODUS[info.queueId] || "Andere", champion: champion(s.championName), rolle: ROLLE[s.teamPosition] || "", sieg: s.win, abgebrochen: !!s.gameEndedInEarlySurrender, dauer: info.gameDuration,
    k: s.kills, d: s.deaths, a: s.assists, beteiligung: rund(c.killParticipation, 2), mehr: s.largestMultiKill, mehrfach: s.doubleKills + s.tripleKills + s.quadraKills + s.pentaKills,
    items: [s.item0, s.item1, s.item2, s.item3, s.item4, s.item5].filter((i) => i > 0), stand: [kills(mein), kills(andere)],
    team: liste(mein), gegner: liste(andere),
    cs: s.totalMinionsKilled + s.neutralMinionsKilled, sicht: s.visionScore, wards: s.wardsPlaced, kontroll: s.detectorWardsPlaced, wardsWeg: s.wardsKilled,
    schaden: rund(c.teamDamagePercentage, 2), cc: s.timeCCingOthers, fest: rund(c.enemyChampionImmobilizations), schutz: rund((s.totalDamageShieldedOnTeammates || 0) + (s.totalHealsOnTeammates || 0)),
    gerettet: rund(c.saveAllyFromDeath), ausgewichen: rund(c.skillshotsDodged), getroffen: rund(c.skillshotsHit), drachen: rund(c.dragonTakedowns), tuerme: rund(c.turretTakedowns), lebt: s.longestTimeSpentLiving, knapp: rund(c.survivedSingleDigitHpCount)
  };
}

// Bei welchen Drachen war sie dabei? Das steht nur im Verlauf der Runde, und den gibt es einzeln.
const ART = { FIRE_DRAGON: "hoelle", WATER_DRAGON: "ozean", AIR_DRAGON: "wolke", EARTH_DRAGON: "berg", HEXTECH_DRAGON: "hextech", CHEMTECH_DRAGON: "chemtech", ELDER_DRAGON: "ahnen" };
export function drachenarten(verlauf, puuid) {
  const ich = verlauf.info.participants.find((p) => p.puuid === puuid)?.participantId, arten = {};
  for (const e of verlauf.info.frames.flatMap((f) => f.events)) {
    const art = e.type === "ELITE_MONSTER_KILL" && e.monsterType === "DRAGON" && ART[e.monsterSubType];
    if (art && (e.killerId === ich || (e.assistingParticipantIds || []).includes(ich))) arten[art] = (arten[art] || 0) + 1;
  }
  return arten;
}

// alt: Runden, die schon da sind. Geholt werden nur neue, beim ersten Mal die ganze Saison.
export async function hole(alt = [], jetzt = Date.now()) {
  const [name, kuerzel] = RIOT_ID.split("#").map((t) => encodeURIComponent(t.trim()));
  const { puuid } = await riot("europe", `/riot/account/v1/accounts/by-riot-id/${name}/${kuerzel}`);
  // Darios Account ist nur Beigabe. Fehlt er, läuft der Rest trotzdem.
  const duo = DUO.includes("#") ? await riot("europe", `/riot/account/v1/accounts/by-riot-id/${DUO.split("#").map((t) => encodeURIComponent(t.trim())).join("/")}`).then((x) => x.puuid, () => null) : null;
  const da = new Map(alt.filter((r) => r.nr).map((r) => [r.nr, r])), neu = [], frisch = [];
  // Die gemeinsamen Runden bis zum 23. Dezember 2026 wurden einmal nachgeschlagen
  for (const [nr, d] of Object.entries(ZUZWEIT)) { const r = da.get(nr); if (r && !r.weg) r.duo ||= d; }
  for (let start = 0; start < HOECHSTENS; start += 100) {
    const ids = await riot("europe", `/lol/match/v5/matches/by-puuid/${puuid}/ids?startTime=${SAISON}&start=${start}&count=100`);
    neu.push(...ids.filter((id) => !da.has(kennung(id))));
    if (ids.length < 100) break;
  }
  for (const [i, id] of neu.entries()) {
    try {
      const { info } = await riot("europe", `/lol/match/v5/matches/${id}`), nr = kennung(id), r = kurz(nr, info, puuid, duo);
      // Der Verlauf bringt neue Aufgaben für den Übungsplatz und die Drachenarten. Fehlt er, zählt die Runde trotzdem.
      if (!r.weg && !r.abgebrochen && i < 60) {
        const verlauf = await riot("europe", `/lol/match/v5/matches/${id}/timeline`).catch((f) => { console.log(`::warning::Verlauf fehlt: ${f.message}`); return null; });
        if (verlauf) {
          try { frisch.push(...momenteAus(normal(info, verlauf, puuid), champion).map((m) => ({ ...m, nr }))); } catch (f) { console.log(`::warning::Keine Aufgaben aus dieser Runde: ${f.message}`); }
          if (r.drachen > 0 && r.zeit >= DRACHEN_AB) r.arten = drachenarten(verlauf, puuid);
        }
      }
      da.set(nr, r);
    } catch (f) {
      if (!i) throw f;
      console.log(`::warning::Nach ${i} von ${neu.length} neuen Runden abgebrochen, der Rest kommt beim nächsten Mal: ${f.message}`);
      break;
    }
    await warte(60);
  }
  // Für Twis Ei: die Drachenarten ab Heiligabend. Was heute nicht klappt, kommt beim nächsten Mal nach.
  const gesucht = [...da.entries()].filter(([, r]) => r.drachen > 0 && !r.arten && r.zeit >= DRACHEN_AB).slice(0, 40);
  if (gesucht.length) {
    const nummern = new Map((await riot("europe", `/lol/match/v5/matches/by-puuid/${puuid}/ids?startTime=${Math.floor(Math.min(...gesucht.map(([, r]) => r.zeit)) / 1000) - 7200}&count=100`)).map((id) => [kennung(id), id]));
    for (const [nr, r] of gesucht) {
      if (!nummern.has(nr)) continue;
      try { r.arten = drachenarten(await riot("europe", `/lol/match/v5/matches/${nummern.get(nr)}/timeline`), puuid); } catch (f) { console.log(`::warning::Drachenarten fehlen noch: ${f.message}`); break; }
      await warte(60);
    }
  }
  const e = (await riot("euw1", `/lol/league/v4/entries/by-puuid/${puuid}`)).find((x) => x.queueType === "RANKED_SOLO_5x5");
  const hoch = e && ["MASTER", "GRANDMASTER", "CHALLENGER"].includes(e.tier);
  const rang = e ? { rang: { rang: hoch ? STUFEN[e.tier] : `${STUFEN[e.tier]} ${STUFE[e.rank]}`, lp: e.leaguePoints, siege: e.wins, niederlagen: e.losses } } : {};
  const runden = [...da.values()].sort((x, y) => (y.zeit || 0) - (x.zeit || 0)).slice(0, HOECHSTENS), echte = runden.filter((r) => !r.weg);
  return { neu: neu.length, frisch, woche: { ...fasseZusammen(echte, jetzt), ...rang }, runden: { stand: new Date(jetzt).toISOString(), runden } };
}

// Bilder zu Items, die noch nicht dabei sind, kommen aus Riots Data Dragon
export async function holeBilder(runden) {
  // Die App zeigt höchstens 40 Runden, auch wenn nur ein Champion gewählt ist
  const je = {}, gezeigt = runden.filter((r) => !r.weg && (je[r.champion] = (je[r.champion] || 0) + 1) <= 40);
  const fehlt = [...new Set(gezeigt.flatMap((r) => r.items || []))].filter((i) => !existsSync(ort(`bilder/items/${i}.png`)));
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

// Der Stand, der schon online ist. Er ist das Gedächtnis: Was dort steht, muss nicht noch einmal geholt werden.
const holeDatei = async (f) => { const r = await fetch(`${SEITE.replace(/\/$/, "")}/${f}?${Date.now()}`); if (!r.ok) throw new Error(f); return r.json(); };
async function online() {
  try { const [woche, runden] = await Promise.all([holeDatei("woche.json"), holeDatei("runden.json")]); return { woche, runden }; } catch { return null; }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  const alt = (SEITE && (await online())) || { woche: JSON.parse(readFileSync(ort("woche.json"), "utf8")), runden: JSON.parse(readFileSync(ort("runden.json"), "utf8")) };
  // Die Aufgaben aus ihren Runden sammeln sich genauso an
  const momente = (SEITE && (await holeDatei("momente.json").catch(() => null))) || JSON.parse(readFileSync(ort("momente.json"), "utf8"));
  try {
    if (!RIOT_KEY || !RIOT_ID.includes("#")) throw new Error("RIOT_KEY oder RIOT_ID fehlt");
    const { woche: w, runden, neu, frisch } = await hole(alt.runden.runden);
    // Der Rang vom Jahresende bleibt für „Dein Jahr 2026“ stehen, auch wenn Riot im Januar alle zurücksetzt
    const fahne = Date.now() < Date.UTC(2026, 11, 31, 23) ? w.rang?.rang : alt.woche.fahne || alt.woche.rang?.rang;
    if (fahne) w.fahne = fahne;
    // Riot verrät nur den Rang von jetzt. Jede Änderung kommt dazu, daraus wird der Graph „Dein Weg nach oben“.
    const weg = alt.woche.rangverlauf || [], [, letzter, lp] = weg.at(-1) || [];
    w.rangverlauf = w.rang && (w.rang.rang !== letzter || w.rang.lp !== lp) ? [...weg, [Date.now(), w.rang.rang, w.rang.lp]].slice(-400) : weg;
    schreibe("woche.json", w);
    schreibe("runden.json", runden);
    schreibe("momente.json", { stand: runden.stand, momente: waehle([...frisch, ...momente.momente]) });
    console.log(`Neue Aufgaben aus ihren Runden: ${frisch.length}`);
    console.log(`Neu: ${neu} Runden. Diese Woche ${w.spiele}, insgesamt ${runden.runden.filter((r) => !r.weg).length}.`);
    console.log(`Item-Bilder nachgeladen: ${await holeBilder(runden.runden).catch(() => 0)}`);
  } catch (f) {
    console.log(`::warning::Statistik nicht neu geholt: ${f.message}`);
    // Dann bleibt der Stand, der schon online ist. Beides muss zusammenpassen, deshalb nur gemeinsam
    schreibe("woche.json", alt.woche); schreibe("runden.json", alt.runden); schreibe("momente.json", momente);
    console.log("Der bisherige Stand bleibt.");
    await holeBilder(alt.runden.runden).catch(() => 0);
  }
}
