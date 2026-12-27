// Macht aus Riots langer Antwort zu einer Runde das, was die App braucht. Genutzt von GitHub (werkzeug/statistik.mjs)
// und vom Dienst bei Cloudflare (worker.js), damit eine Runde überall gleich aussieht.
const MODUS = { 420: "Rangliste", 440: "Flex", 400: "Normal", 430: "Normal", 480: "Normal", 490: "Normal", 700: "Clash" };
export const ROLLE = { TOP: "top", JUNGLE: "jungle", MIDDLE: "mid", BOTTOM: "adc", UTILITY: "support" };
const REIHE = Object.values(ROLLE);
const rund = (x, stellen = 0) => (typeof x === "number" && Number.isFinite(x) ? Math.round(x * 10 ** stellen) / 10 ** stellen : undefined);

// Alles, was die App über eine Runde wissen will. Von anderen Spielern kommen nur die Champions mit, keine Namen.
// duo: Darios Accounts, einer oder mehrere. Spielt er in ihrem Team, kommen sein Champion und seine Zahlen dazu.
// name: macht aus einem Spieler den Namen seines Champions
export function kurz(nr, info, puuid, duo, name) {
  const s = info.participants.find((p) => p.puuid === puuid);
  // Nur Runden auf der Kluft der Beschwörer (Karte 11). Eigene Spiele (Modus 0) darf man laut Riot nicht öffentlich zeigen
  if (!s || info.mapId !== 11 || info.queueId === 0) return { nr, weg: true };
  const c = s.challenges || {}, mein = info.participants.filter((p) => p.teamId === s.teamId), andere = info.participants.filter((p) => p.teamId !== s.teamId);
  const liste = (l) => [...l].sort((x, y) => REIHE.indexOf(ROLLE[x.teamPosition]) - REIHE.indexOf(ROLLE[y.teamPosition])).map((p) => name(p));
  const kills = (l) => l.reduce((n, p) => n + p.kills, 0), er = duo && mein.find((p) => [].concat(duo).includes(p.puuid));
  return {
    ...(er ? { duo: { champion: name(er), rolle: ROLLE[er.teamPosition] || "", k: er.kills, d: er.deaths, a: er.assists } } : {}),
    nr, zeit: info.gameStartTimestamp, modus: MODUS[info.queueId] || "Andere", champion: name(s), rolle: ROLLE[s.teamPosition] || "", sieg: s.win, abgebrochen: !!s.gameEndedInEarlySurrender, dauer: info.gameDuration,
    k: s.kills, d: s.deaths, a: s.assists, beteiligung: rund(c.killParticipation, 2), mehr: s.largestMultiKill, mehrfach: s.doubleKills + s.tripleKills + s.quadraKills + s.pentaKills,
    items: [s.item0, s.item1, s.item2, s.item3, s.item4, s.item5].filter((i) => i > 0), stand: [kills(mein), kills(andere)],
    team: liste(mein), gegner: liste(andere),
    cs: s.totalMinionsKilled + s.neutralMinionsKilled, sicht: s.visionScore, wards: s.wardsPlaced, kontroll: s.detectorWardsPlaced, wardsWeg: s.wardsKilled,
    schaden: rund(c.teamDamagePercentage, 2), cc: s.timeCCingOthers, fest: rund(c.enemyChampionImmobilizations), schutz: rund((s.totalDamageShieldedOnTeammates || 0) + (s.totalHealsOnTeammates || 0)),
    gerettet: rund(c.saveAllyFromDeath), ausgewichen: rund(c.skillshotsDodged), getroffen: rund(c.skillshotsHit), drachen: rund(c.dragonTakedowns), tuerme: rund(c.turretTakedowns), lebt: s.longestTimeSpentLiving, knapp: rund(c.survivedSingleDigitHpCount)
  };
}
