// Ein Spielstand für alle Geräte: Sharons Handy schreibt, alle anderen lesen. Der Dienst fügt nur zusammen und hebt auf.
// Jedes Fach { w: Inhalt, z: wann zuletzt geändert }. Je Fach gilt der neuere, bei den Karten nie einer mit weniger geöffneten Packs.
// ganz: Dieser Stand soll den alten ersetzen, das hat jemand in der App ausdrücklich so gewählt.
export const MAX_STAND = 300000;
function leseStand(roh, jetzt) {
  const aus = {};
  for (const [k, x] of Object.entries(roh && typeof roh === "object" ? roh : {}).slice(0, 20)) if (/^sharon-[a-z]{2,20}$/.test(k) && typeof x?.w === "string" && Number(x.z) > 0) aus[k] = { w: x.w, z: Math.min(Math.floor(x.z), jetzt + 60000) };
  return aus;
}
const geoeffnet = (x) => { try { return JSON.parse(x.w).auf || 0; } catch { return 0; } };
export function vereine(alt = {}, neu, ganz) {
  if (ganz) return { ...neu };
  const aus = { ...alt };
  for (const [k, x] of Object.entries(neu)) {
    const a = alt[k];
    if (a && (a.w === x.w || x.z <= a.z)) continue;
    aus[k] = a && k === "sharon-karten" && geoeffnet(x) < geoeffnet(a) ? { w: a.w, z: x.z + 1 } : x;
  }
  return aus;
}
export async function spielstand(env, { stand, ganz }, tag) {
  const alt = await env.ZAEHLER.get("stand", "json"), jetzt = Date.now();
  if (!stand) return { stand: alt?.stand || {}, zeit: alt?.zeit || 0 };
  const neu = vereine(alt?.stand, leseStand(stand, jetzt), ganz === true);
  if (JSON.stringify(neu) === JSON.stringify(alt?.stand)) return { stand: neu, zeit: alt.zeit };
  // Von jedem Tag bleibt der letzte Stand einen Monat liegen, vor dem Ersetzen auch der von gerade eben
  if (alt && (ganz || alt.tag !== tag)) await env.ZAEHLER.put(`stand-${ganz ? jetzt : alt.tag}`, JSON.stringify(alt), { expirationTtl: 2678400 });
  await env.ZAEHLER.put("stand", JSON.stringify({ stand: neu, zeit: jetzt, tag }));
  return { stand: neu, zeit: jetzt };
}
