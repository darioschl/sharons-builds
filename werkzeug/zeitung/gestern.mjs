// Fasst zusammen, was am Vortag in der Kluft los war. Läuft bei jedem Hochladen der Seite; die Meldung liest die tägliche Zeitungsaufgabe.
// node werkzeug/zeitung/gestern.mjs [JJJJ-MM-TT]
import { appendFileSync, readFileSync } from "node:fs";
import "./stummel.mjs";
const { gestern, heute } = await import("../../js/kurier.js"), { ort } = { ort: (p) => new URL(`../../${p}`, import.meta.url) };
const d = JSON.parse(readFileSync(ort("runden.json"), "utf8")), tag = process.argv[2] || heute(), g = gestern(d.runden, tag), uhr = (z) => new Date(z).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const runde = (r) => ({ um: uhr(r.zeit), champion: r.champion, rolle: r.rolle, sieg: r.sieg, kda: `${r.k}/${r.d}/${r.a}`, minuten: Math.round(r.dauer / 60), drachen: r.drachen, augen: r.wards, ...(r.duo ? { dario: `${r.duo.champion} ${r.duo.k}/${r.duo.d}/${r.duo.a}` } : {}), team: r.team?.filter((c) => c !== r.champion).join(", "), gegner: r.gegner?.join(", ") });
const x = { ausgabe: tag, zahlenVon: d.stand, runden: g.n, siege: g.s, kills: g.k, tode: g.d, assists: g.a, drachen: g.dr, augen: g.w, nachMitternacht: g.spaet, liste: [...g.l].reverse().map(runde) };
while (JSON.stringify(x).length > 3500 && x.liste.length > 1) { const mit = x.liste.find((r) => r.gegner); if (mit) { delete mit.gegner; delete mit.team; } else x.liste.pop(); }
const text = JSON.stringify(x); console.log(process.env.GITHUB_ACTIONS ? `::notice title=Gestern::${text.replaceAll("%", "%25")}` : text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `Zahlen für die Zeitung\n\n${text}\n`);
