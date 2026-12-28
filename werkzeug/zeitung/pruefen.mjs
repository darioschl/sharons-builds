// Regeln für eine Ausgabe der Tageszeitung. Gibt eine Liste mit allem zurück, was nicht stimmt.
import "./stummel.mjs";
const F = await import("../../js/filmbau.js"), { baueFilm, pruefeDrehbuch } = F, { pruefeFilm } = await import("../karten-pruefen.mjs"), { BILDER } = await import("../../js/stickerbilder.js"), { HUETE, NAMEN, PUPPEN } = await import("../../js/puppen.js"), { ARM, BEIN, GESTEN } = await import("../../js/mythisch.js"), { DINGE } = await import("../../js/requisiten.js");
export const NAMEN_FILM = { Kulissen: F.KULISSEN, Kuscheltiere: PUPPEN, "Champions und ihre Bilder": F.CHAMPS, "Nur mit Zugangscode zu sehen": [...Object.keys(F.LEUTE), ...F.KATER], "Bilder von sharon": Object.keys(F.BILD_SHARON), "Bilder von dario": Object.keys(F.BILD_DARIO), Augen: F.AUGEN, Münder: F.MUENDER, Gesten: [...Object.keys(GESTEN), "dreh"], Hüte: HUETE, "Arme der Champions": Object.keys(ARM), "Beine der Champions": Object.keys(BEIN), "Effekte mit von und bis": F.EFFEKTE, "Effekte mit bei": F.KNALLE, Dinge: [...new Set([...DINGE, ...Object.keys(BILDER)])] };
export function pruefeAusgabe(a, pfad = "") {
  const f = [], sag = (t) => f.push(t), text = (wo, t, bis, pflicht) => { if (!t) return pflicht && sag(`${wo} fehlt`); if (typeof t !== "string") return sag(`${wo} muss Text sein`); if (t.length > bis) sag(`${wo} ist zu lang (${t.length} Zeichen, höchstens ${bis})`); if (/https?:|www\.|[<>]|\S+@\S+/.test(t)) sag(`${wo}: keine Links, Adressen oder spitzen Klammern`); if (/#\w{2,5}\b/.test(t)) sag(`${wo}: keine Spielernamen mit Raute`); };
  if (!/^\d{4}-\d\d-\d\d$/.test(a.tag || "")) sag("tag fehlt"); if (pfad && !pfad.endsWith(`${a.tag}.json`)) sag("Dateiname und tag passen nicht zusammen");
  text("titel", a.titel, 64, true); if (!Object.values(NAMEN).includes(a.von)) sag(`von: „${a.von}“ gehört nicht zur Bande`);
  if (!Array.isArray(a.text) || !a.text.length || a.text.length > 3) sag("text: ein bis drei Absätze"); else { a.text.forEach((t, i) => text(`text ${i + 1}`, t, 340, true)); if (a.text.join("").length > 700) sag("text ist insgesamt zu lang, höchstens 700 Zeichen"); }
  text("bildtext", a.bildtext, 90, true); text("preis", a.preis, 26, true); text("wetter", a.wetter, 130, true); text("polina", a.polina, 130, true); if (a.polina && !/pau/i.test(a.polina)) sag("polina ohne Pau");
  for (const n of ["koala", "brownie", "james"]) text(n, a[n], 130); if (["koala", "brownie", "james"].filter((n) => a[n]).length > 2) sag("Höchstens zwei von koala, brownie und james, sonst wird es voll");
  const h = Object.entries(a.horoskop || {}); if (h.length < 1 || h.length > 2) sag("horoskop: ein oder zwei Champions"); for (const [c, t] of h) { if (!["Neeko", "Vex", "Amumu", "Morgana"].includes(c)) sag(`horoskop: ${c}`); text(`horoskop ${c}`, t, 120, true); }
  if (a.teddy && !BILDER[a.teddy]) sag(`teddy: Bild „${a.teddy}“ gibt es nicht. Teddy spricht nie, leer lassen geht auch`);
  if (!Array.isArray(a.anzeigen) || a.anzeigen.length < 3 || a.anzeigen.length > 5) sag("anzeigen: drei bis fünf"); else for (const x of a.anzeigen) { if (!Array.isArray(x) || x.length !== 2) sag("anzeigen: immer [Anfang, Rest]"); else text(`Anzeige „${x[0]}“`, x.join(" "), 110, true); }
  if ((a.extra || []).length > 1) sag("extra: höchstens eins"); for (const e of a.extra || []) { text("extra titel", e.titel, 40, true); text("extra text", e.text, 240, true); }
  text("tipp", a.tipp, 170);
  const film = pruefeDrehbuch(a.film); film.forEach((x) => sag(`Film: ${x}`));
  if (!film.length) for (const extra of [null, new Proxy({}, { get: (_, n) => String(n) })]) try { pruefeFilm(baueFilm(a.film, extra), "Film"); } catch (x) { sag(`Film: ${x.message}`); }
  if (JSON.stringify(a).length > 14000) sag("Die Ausgabe ist zu groß");
  return f;
}
