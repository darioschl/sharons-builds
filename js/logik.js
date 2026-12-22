// Reine Regeln ohne Oberfläche: Schuhe, nächstes Item, Gefahr, wem Sharon hilft.
// erzeugeLogik(daten) bekommt den Inhalt von daten.json.
export const SCHUHE = ["Ionian Boots of Lucidity", "Sorcerer's Shoes", "Plated Steelcaps", "Mercury's Treads"];

export function erzeugeLogik(D) {
  const [, , STAHL, MERKUR] = SCHUHE;
  const norm = (n) => String(n || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  const M = {};
  for (const k of ["magisch", "physisch", "gemischt", "zaeh", "supports", "mids", "carries"])
    M[k] = new Set(D[k].split(",").map(norm));
  const zahl = (x) => Math.max(0, Math.min(99, Math.round(Number(x)) || 0));
  const finde = (obj, name) => { const n = norm(name), k = Object.keys(obj).find((x) => norm(x) === n); return k && obj[k]; };

  // Anteil physischer Schaden eines Champions: 1, 0 oder 0,5
  function physisch(s) {
    const n = norm(s.champion);
    if (M.physisch.has(n)) return 1;
    if (M.magisch.has(n) || n === "leblanc") return 0;
    if (M.gemischt.has(n)) return 0.5;
    return s.schaden === "physisch" ? 1 : s.schaden === "magisch" ? 0 : 0.5;
  }

  // Die Schuhe bleiben, solange sie etwas bringen. Gewechselt wird nur, wenn mindestens vier Gegner
  // dieselbe Schadensart haben. Bei Schadensbuilds müssen außerdem drei davon zäh sein:
  // Gegen Squishies ist Magiedurchdringung immer besser.
  function schuhe(setup, gegner) {
    const std = { item: setup.schuhe, grund: "" };
    if (!gegner || gegner.length < 4) return std;
    const phys = gegner.reduce((n, s) => n + physisch(s), 0), mag = gegner.length - phys;
    const zaeh = gegner.filter((s) => M.zaeh.has(norm(s.champion))).length;
    if (!setup.tank && zaeh < 3) return std;
    const viele = (n) => `${Math.floor(n)} von ${gegner.length} Gegnern machen`, rest = setup.tank ? "." : ", und die meisten sind zäh.";
    if (phys >= 4 && setup.schuhe !== STAHL) return { item: STAHL, grund: `${viele(phys)} physischen Schaden${rest}` };
    if (mag >= 4) return { item: MERKUR, grund: `${viele(mag)} Magieschaden${rest}` };
    return std;
  }

  // "@" im Weg steht für die Schuhe
  const weg = (setup, schuh) => setup.weg.map((n) => (n === "@" ? schuh : n));
  // Das Support-Item wächst von allein mit und wird nie als Kauf vorgeschlagen
  const istQuest = (setup, name) => setup.rolle === "support" && name === setup.weg[0];
  const naechstes = (setup, liste, hat) => liste.find((n) => !hat.includes(n) && !istQuest(setup, n)) || null;

  function gegenueber(setup, gegner) {
    const passt = gegner.find((g) => g.rolle === setup.rolle);
    if (passt) return passt.champion;
    const m = setup.rolle === "support" ? M.supports : M.mids;
    const alle = gegner.filter((g) => !g.rolle && m.has(norm(g.champion)));
    return alle.length === 1 ? alle[0].champion : null; // bei mehreren lieber nicht raten
  }

  // Gewichteter Schnitt einer Matchup-Liste, als Nulllinie für die zweite Quelle
  const mittel = (l) => { let s = 0, n = 0; for (const [w, g] of Object.values(l)) { s += w * g; n += g; } return n ? s / n : 50; };

  // Urteil nur, wenn der Abstand zum Schnitt mindestens 2 Punkte beträgt und größer ist als
  // der Zufall bei dieser Spielzahl. Widerspricht die zweite Quelle, sagt die App nichts.
  function duell(setup, name) {
    const w = finde(setup.duelle, name);
    if (!w) return "";
    const diff = w[0] - setup.schnitt;
    if (Math.abs(diff) < Math.max(2, 82 / Math.sqrt(w[1]))) return "";
    const z = setup.gegenprobe && finde(setup.gegenprobe, name);
    if (z && (z[0] - mittel(setup.gegenprobe)) * diff < 0) return "";
    return diff < 0 ? "wird schwer" : "liegt dir";
  }

  const kda = (s) => `${zahl(s.k)}/${zahl(s.d)}/${zahl(s.a)}`;
  const staerke = (s) => zahl(s.k) + 0.4 * zahl(s.a) - 0.6 * zahl(s.d);

  function gefahr(gegner) {
    const s = [...gegner].sort((a, b) => staerke(b) - staerke(a) || zahl(b.k) - zahl(a.k))[0];
    return s && zahl(s.k) >= 4 && staerke(s) >= 3 ? s : null;
  }

  function helfen(team, ich) {
    const n = norm(ich), wert = (s) => staerke(s) + (M.carries.has(norm(s.champion)) ? 2 : 0);
    const s = team.filter((x) => norm(x.champion) !== n).sort((a, b) => wert(b) - wert(a))[0];
    return s && zahl(s.k) >= 2 && wert(s) >= 2 ? s : null;
  }

  // Hinweise für die Sprechblase: [{ titel, text }]
  function hinweiseAuswahl(setup, gegner) {
    const g = gegenueber(setup, gegner), sch = schuhe(setup, gegner), h = [];
    if (g) {
      const d = duell(setup, g), tipp = finde(D.tipps, g);
      if (d || tipp) h.push({ wer: g, titel: d ? `${g} ${d}` : `Gegen ${g}`, text: tipp || "" });
    }
    if (sch.grund) h.push({ item: sch.item, titel: D.namen[sch.item], text: sch.grund });
    return h.length ? h : [{ titel: "Bau ganz normal", text: "Bei den Gegnern ist nichts Besonderes dabei." }];
  }

  // Wer gerade nicht zu sehen ist, hat im Tab ein Fragezeichen. Dann nennt die App die Rolle.
  const ROLLEN = { top: "der Toplaner", jungle: "der Jungler", mid: "der Midlaner", adc: "der ADC", support: "der Support" };
  const name = (s) => s.champion || ROLLEN[s.rolle] || "ein Gegner";

  // alle: die Gegner mit Namen, auch die aus einem früheren Foto. Danach richten sich die Schuhe.
  function hinweiseSpiel(setup, team, gegner, schuheDran, alle = gegner) {
    const g = gefahr(gegner), hilf = helfen(team, setup.champion), sch = schuhe(setup, alle);
    const h = [
      g ? { wer: g.champion, titel: `Achtung, ${name(g)}`, wert: kda(g) }
        : gegner.length < 3 ? { titel: "Gegner nicht erkannt", text: "Mach nochmal ein Foto." } : { titel: "Alles offen", text: "Noch ist keiner weit vorn." },
      hilf ? { wer: hilf.champion, titel: `Halt dich an ${hilf.champion}`, wert: kda(hilf) } : { titel: "Bleibt als Team zusammen", text: "" }
    ];
    if (schuheDran && sch.grund) h.push({ item: sch.item, titel: D.namen[sch.item], text: sch.grund });
    return h;
  }

  // Antwort der Foto-Auswertung säubern. Alles Unerwartete fliegt raus.
  function pruefe(roh) {
    const wort = (x) => String(x ?? "").replace(/[^\p{L}\p{N} .'’&-]/gu, "").replace(/’/g, "'").trim().slice(0, 40);
    const rollen = ["top", "jungle", "mid", "adc", "support"];
    const spieler = (s) => ({
      champion: wort(s?.champion), rolle: rollen.includes(s?.rolle) ? s.rolle : "",
      schaden: ["physisch", "magisch", "gemischt"].includes(s?.schaden) ? s.schaden : "",
      k: zahl(s?.k), d: zahl(s?.d), a: zahl(s?.a)
    });
    const liste = (l, ohneNamen) => (Array.isArray(l) ? l : []).slice(0, 5).map(spieler)
      .map((s) => (/^(unbekannt|unknown|null|undefined)$/i.test(s.champion) ? { ...s, champion: "" } : s)).filter((s) => s.champion || ohneNamen);
    return {
      // Vom Ladebildschirm kommt dasselbe wie aus der Champ Select: wer gegen wen spielt
      art: roh?.bild,
      bild: roh?.bild === "laden" ? "champselect" : ["champselect", "tab"].includes(roh?.bild) ? roh.bild : "anderes",
      // Spielzeit in Sekunden und das Gold, das sie gerade hat. null und 0 heißen: nicht zu lesen
      uhr: /^\d{1,2}:[0-5]\d$/.test(roh?.uhr) ? roh.uhr.split(":").reduce((m, x) => m * 60 + Number(x), 0) : null,
      gold: Math.max(0, Math.min(9999, Math.round(Number(roh?.gold)) || 0)),
      ich: { champion: wort(roh?.ich?.champion), rolle: rollen.includes(roh?.ich?.rolle) ? roh.ich.rolle : "" },
      items: (Array.isArray(roh?.ich?.items) ? roh.ich.items : []).slice(0, 8).map(wort).filter(Boolean),
      team: liste(roh?.team), gegner: liste(roh?.gegner, roh?.bild === "tab")
    };
  }

  // Wer ist sie, und welches Team ist ihres? Im Ladebildschirm ist niemand hervorgehoben,
  // dann zählt, wo einer ihrer Champions steht. In der Champ Select ist ihr Team immer links.
  const BEKANNT = [...new Set(Object.values(D.setups).map((s) => s.champion))];
  function spielerin(e, champion) {
    const steht = (l, n) => l.some((s) => norm(s.champion) === norm(n)), links = e.art === "champselect";
    const da = (n) => steht(e.team, n) || (!links && steht(e.gegner, n));
    let ich = e.ich.champion;
    if (ich && !da(ich) && e.team.length === 5) ich = "";
    ich ||= [champion, ...BEKANNT].find(da) || "";
    const tausch = ich && !links && !steht(e.team, ich) && steht(e.gegner, ich);
    return { ...e, ich: { ...e.ich, champion: ich }, team: tausch ? e.gegner : e.team, gegner: tausch ? e.team : e.gegner };
  }

  // Namen, die die App selbst an den Porträts erkannt hat (portraits.js), in die gelesenen Zeilen eintragen.
  // Beide Listen gehen von oben nach unten. Die Porträts sind genauer als das Ablesen und gehen vor.
  function verbinde(roh, gesehen) {
    if (roh?.bild !== "tab" || !gesehen) return roh;
    const zeilen = (l) => (Array.isArray(l) ? l : []).slice(0, 5), gleichName = (s, n) => !!n && norm(s?.champion) === norm(n);
    const treffer = (l, namen) => l.filter((s) => namen.some((n) => gleichName(s, n))).length;
    let team = zeilen(roh.team), gegner = zeilen(roh.gegner);
    if (treffer(team, gesehen.gegner) + treffer(gegner, gesehen.team) > treffer(team, gesehen.team) + treffer(gegner, gesehen.gegner)) [team, gegner] = [gegner, team];
    const setze = (l, namen) => {
      const verrutscht = l.some((s, k) => namen.some((n, i) => i !== k && gleichName(s, n)));
      if (l.length !== 5 || verrutscht) return l;
      return l.map((s, k) => (namen[k] && !gleichName(s, namen[k]) ? { ...s, champion: namen[k], schaden: "" } : s));
    };
    return { ...roh, team: setze(team, gesehen.team), gegner: setze(gegner, gesehen.gegner) };
  }

  // Tab-Foto mit dem verbinden, was aus derselben Runde schon bekannt ist. Gibt die Zeilen der Gegner
  // zurück und dazu alle Gegner, deren Namen feststehen.
  function ergaenze(e, bekannt) {
    const benannt = e.gegner.filter((s) => s.champion);
    const treffer = (a, b) => a.filter((s) => b.some((x) => norm(x.champion) === norm(s.champion))).length;
    const passt = bekannt.gegner.length >= 3 && (e.team.length < 3 || bekannt.team.length < 3 || treffer(e.team, bekannt.team) >= 3)
      && treffer(benannt, bekannt.gegner) >= 2 * (benannt.length - treffer(benannt, bekannt.gegner));
    if (!passt) return { gegner: e.gegner, alle: benannt };
    const rest = bekannt.gegner.filter((x) => !treffer([x], benannt)), offen = e.gegner.length - benannt.length;
    // Bleibt genau eine Zeile und genau ein Name übrig, gehören sie zusammen
    const gegner = offen === 1 && rest.length === 1 && benannt.length === 4 ? e.gegner.map((s) => (s.champion ? s : { ...s, champion: rest[0].champion })) : e.gegner;
    return { gegner, alle: [...benannt, ...rest].slice(0, 5) };
  }

  // Passendes Setup zum erkannten Champion, sonst null
  function setupFuer(ich, aktuell) {
    const treffer = Object.keys(D.setups).filter((k) => norm(D.setups[k].champion) === norm(ich.champion));
    if (!treffer.length) return null;
    return treffer.find((k) => D.setups[k].rolle === ich.rolle) || (treffer.includes(aktuell) ? aktuell : treffer[0]);
  }

  const kurzItem = (n) => norm(n).replace("oflucidity", "").replace("oftheironsolari", "");
  const gleich = (a, b) => kurzItem(a) === kurzItem(b) || norm(D.namen[a]) === norm(b);

  return { schuhe, weg, naechstes, istQuest, gegenueber, duell, gefahr, helfen, kda, hinweiseAuswahl, hinweiseSpiel, pruefe, verbinde, spielerin, ergaenze, name, setupFuer, gleich };
}
