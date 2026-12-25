// Macht aus dem Verlauf einer Runde kleine Aufgaben für den Übungsplatz. Von anderen Spielern kommen nur Champions
// und Plätze auf der Karte vor, keine Namen.
const KARTE = 14870, px = (x) => Math.round((x / KARTE) * 240), py = (y) => Math.round(240 - (y / KARTE) * 240);
const weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), GRUBE = { DRAGON: { x: 9866, y: 4414 }, BARON_NASHOR: { x: 5007, y: 10471 } };
const datum = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
// Riots Antworten auf das eindampfen, was hier gebraucht wird
export function normal(info, verlauf, puuid) {
  return {
    zeit: info.gameStartTimestamp, dauer: info.gameDuration,
    wer: info.participants.map((p) => ({ i: p.participantId, c: p.championName, t: p.teamId, r: p.teamPosition, ich: p.puuid === puuid || undefined })),
    bilder: verlauf.info.frames.map((f) => ({ t: f.timestamp, p: Object.values(f.participantFrames).map((p) => [p.participantId, p.position.x, p.position.y, p.level, p.totalGold, p.currentGold, p.championStats.health, p.championStats.healthMax, p.minionsKilled, p.jungleMinionsKilled]) })),
    er: verlauf.info.frames.flatMap((f) => f.events)
  };
}

export function momenteAus(r, champion = (n) => n) {
  const ich = r.wer.find((p) => p.ich); if (!ich) return [];
  const name = Object.fromEntries(r.wer.map((p) => [p.i, champion(p.c)])), team = Object.fromEntries(r.wer.map((p) => [p.i, p.t])), mein = (i) => team[i] === ich.t;
  const kills = r.er.filter((e) => e.type === "CHAMPION_KILL" && e.position && e.killerId), kopf = (a, t) => ({ a, t: Math.round(t / 1000), tag: datum.format(r.zeit), c: name[ich.i], s: ich.t === 200 ? 1 : 0 });
  const leute = (f) => f.p.filter((p) => p[6] > 0).map(([i, x, y, lvl, gold, , hp, max]) => ({ i, x, y, lvl, gold, hp: hp / max })), bildVor = (t, h) => { const f = r.bilder.findLast((b) => b.t <= t); return f && t - f.t <= h ? f : null; };
  const ort = (l, wir) => l.filter((p) => mein(p.i) === wir).map((p) => [name[p.i], px(p.x), py(p.y)]);
  const aus = [], letzte = {}, nimm = (m, abstand = 120) => { if (letzte[m.a] !== undefined && m.t - letzte[m.a] < abstand) return; letzte[m.a] = m.t; aus.push(m); };

  // Wo ist der Jungler? Er ist gerade nicht zu sehen, aber man weiß, wo er vorher war.
  const jg = r.wer.find((p) => p.t !== ich.t && p.r === "JUNGLE");
  if (jg) for (let k = 4; k < Math.min(18, r.bilder.length); k++) {
    const wo = (n) => leute(r.bilder[n]).find((p) => p.i === jg.i), jetzt = wo(k), spur = [k - 3, k - 2, k - 1].map(wo), l = leute(r.bilder[k]);
    if (!jetzt || spur.some((x) => !x) || l.length < 9) continue;
    const basis = ich.t === 100 ? { x: KARTE, y: KARTE } : { x: 0, y: 0 }, sieht = (p) => l.some((q) => mein(q.i) && weit(p, q) < 1500);
    if (sieht(jetzt) || weit(jetzt, basis) < 4000 || weit(jetzt, spur[2]) < 1800) continue;
    nimm({ ...kopf("jagd", r.bilder[k].t), wer: name[jg.i], da: [px(jetzt.x), py(jetzt.y)], spur: spur.map((p) => [px(p.x), py(p.y)]), w: ort(l, true), g: ort(l.filter((p) => p.i !== jg.i && sieht(p)), false) }, 170);
  }
  // Kämpfe: Kills kurz hintereinander am selben Ort
  const kaempfe = [];
  for (const e of kills) { const k = kaempfe.at(-1); if (k && e.timestamp - k.ende < 13e3 && weit(e.position, k.mitte) < 3800) { k.l.push(e); k.ende = e.timestamp; } else kaempfe.push({ l: [e], start: e.timestamp, ende: e.timestamp, mitte: e.position }); }
  for (const k of kaempfe) {
    const f = bildVor(k.start - 1, 45e3); if (!f) continue;
    const l = leute(f), m = { x: k.l.reduce((s, e) => s + e.position.x, 0) / k.l.length, y: k.l.reduce((s, e) => s + e.position.y, 0) / k.l.length };
    // Gleich knallt es: Wo beginnt der nächste Kampf?
    if (k.l.length >= 2 && k.start - f.t > 9e3 && l.length >= 9 && f.t > 2.5 * 60e3) nimm({ ...kopf("knall", f.t), in: Math.round((k.start - f.t) / 1000), da: [px(m.x), py(m.y)], w: ort(l, true), g: ort(l, false), n: k.l.length }, 200);
    if (k.l.length < 3) continue;
    // Wer gewinnt den Kampf, und wer fällt zuerst?
    const dabei = new Set(k.l.flatMap((e) => [e.killerId, e.victimId, ...(e.assistingParticipantIds || [])])), wir = k.l.filter((e) => !mein(e.victimId)).length, sie = k.l.length - wir;
    const zeile = (i) => { const p = f.p.find((q) => q[0] === i); return [name[i], p[3], Math.round(p[4] / 100) / 10]; }, seite = (x) => [...dabei].filter((i) => mein(i) === x).map(zeile).sort((p, q) => q[2] - p[2]);
    if (Math.abs(wir - sie) >= 2 && seite(true).length > 1 && seite(false).length > 1) nimm({ ...kopf("kampf", k.start), da: [px(m.x), py(m.y)], w: seite(true), g: seite(false), stand: [wir, sie], erster: name[k.l[0].victimId] }, 240);
  }
  // Wer holt den Drachen oder den Baron?
  for (const e of r.er.filter((x) => x.type === "ELITE_MONSTER_KILL" && GRUBE[x.monsterType])) {
    const f = bildVor(e.timestamp, 50e3); if (!f || e.timestamp - f.t < 6e3) continue;
    const l = leute(f), nah = (x) => l.filter((p) => mein(p.i) === x && weit(p, GRUBE[e.monsterType]) < 4300).length;
    if (l.length < 6 || !(nah(true) || nah(false)) || !e.killerTeamId) continue;
    nimm({ ...kopf("ziel", f.t), was: e.monsterType === "DRAGON" ? (e.monsterSubType === "ELDER_DRAGON" ? "ahnen" : "drache") : "baron", in: Math.round((e.timestamp - f.t) / 1000), w: ort(l, true), g: ort(l, false), nah: [nah(true), nah(false)], sieg: e.killerTeamId === ich.t ? 1 : 0 }, 200);
  }
  // Detektiv: Was hat den Ausschlag gegeben? Eigene Tode und Kills, an denen sie beteiligt war
  for (const e of kills) {
    const tod = e.victimId === ich.i, half = !mein(e.victimId) && (e.killerId === ich.i || (e.assistingParticipantIds || []).includes(ich.i));
    if (!tod && !half) continue;
    const f = bildVor(e.timestamp, 22e3); if (!f) continue;
    const l = leute(f).filter((p) => p.i !== e.victimId), opfer = leute(f).find((p) => p.i === e.victimId), taeter = [...new Set([e.killerId, ...(e.assistingParticipantIds || [])])], freunde = l.filter((p) => team[p.i] === team[e.victimId] && weit(p, e.position) < 2300).length;
    if (!opfer || opfer.hp < 0.05) continue;
    const s = e.position.x + e.position.y, tief = team[e.victimId] === 100 ? s > 17200 : s < 12500, turm = (e.victimDamageReceived || []).some((d) => (d.y || d.type) === "TOWER");
    const fakt = { allein: freunde === 0, zahl: taeter.length > freunde + 1, tief, wund: opfer.hp < 0.5, turm };
    if (!Object.values(fakt).some(Boolean)) continue;
    const pl = (p) => [name[p.i], px(p.x), py(p.y)];
    nimm({ ...kopf(tod ? "spur" : "fang", e.timestamp), wer: name[e.victimId], da: [px(e.position.x), py(e.position.y)], hp: Math.round(opfer.hp * 100), taeter: taeter.map((i) => name[i]), w: l.filter((p) => mein(p.i)).map(pl), g: l.filter((p) => !mein(p.i)).map(pl), fakt: Object.keys(fakt).filter((k) => fakt[k]) }, 300);
  }
  // Tab lesen: Wer von den Gegnern ist am stärksten?
  for (const min of [11, 17, 23]) {
    const f = r.bilder[min]; if (!f || f.p.length < 10) continue;
    const bis = kills.filter((e) => e.timestamp <= f.t), z = f.p.filter(([i]) => !mein(i)).map(([i, , , lvl, gold, , , , cs, wald]) => [name[i], bis.filter((e) => e.killerId === i).length, bis.filter((e) => e.victimId === i).length, bis.filter((e) => (e.assistingParticipantIds || []).includes(i)).length, cs + wald, lvl, gold]);
    const g = z.map((x) => x[6]).sort((a, b) => b - a);
    if (g.slice(1).every((x, i) => g[i] - x > 250)) nimm({ ...kopf("tab", f.t), g: z.map((x) => [...x.slice(0, 6), Math.round(x[6] / 100) / 10]) });
  }
  return aus;
}

// Von jeder Art die neuesten, nie mehr als zwei aus derselben Runde
export const JE_ART = 45;
export function waehle(alle) {
  const je = {}, runde = {};
  return [...alle].sort((a, b) => (b.tag > a.tag ? 1 : b.tag < a.tag ? -1 : 0)).filter((m) => { const k = `${m.a}|${m.nr}`; if ((runde[k] = (runde[k] || 0) + 1) > 2) return false; return (je[m.a] = (je[m.a] || 0) + 1) <= JE_ART; });
}
