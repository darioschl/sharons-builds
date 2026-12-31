// Kuschelkarten: Jeder Kill und jeder Assist ist ein Punkt. Bei zufälligen Punkteständen gibt es ein Booster-Pack
// mit drei Karten. Dazu kommt jeden Tag das Pack des Tages mit einer neuen mythischen Karte, und Dario kann welche schenken. Doppelte Karten steigen ein Level auf und bringen Kekse. Alles über die Karten liegt verschlüsselt in
// bilder/karten, siehe schloss.js. Solange in karten.json „an“ auf false steht, sieht Sharon davon nichts.
import { klinge } from "./toene.js";
import { esc } from "./ansicht.js";
import { inhaltVon, neu, oeffne, schliesse, stelle } from "./blatt.js";
import { tonZu } from "./buehne.js";
import { TIERE, tierbild } from "./eier.js";
import { hatCode } from "./dienst.js";
import { figur } from "./figuren.js";
import { requisit } from "./requisiten.js";
import { schautNur, sichere, vonDario } from "./stand.js";
import { holeInhalt, schliesseAuf } from "./schloss.js";
import { probe, vorschau } from "./vorschau.js";
import { zeichen } from "./zeichen.js";
import { echte, tag } from "./ziele.js";
import "./glanz.js";
import "./mythisch.js";

export const HOECHSTES = 3, SAAT = 20261225;
const zeig = String(vorschau || "").startsWith("karten"), ALLE = vorschau === "karten-alle";
let K = null, schild = null;
// Drei Karten im Pack. Legt Dario auf seinem Handy den Schalter um, sind es fünf.
const MEHR = 5, proPack = () => (vonDario().mehr || vorschau === "karten-mehr" ? MEHR : K?.pack.karten || 3);
const ZAHL = ["", "Eine", "Zwei", "Drei", "Vier", "Fünf"];
// Die letzte Stufe ist immer die geheime Karte, alle davor stecken in den Packs
export const geheime = (d) => d.stufen.length - 1;
const G = () => geheime(K);
export function setzeKarten(x) { K = x; }
// Holt die Karten, sobald das Gerät einmal freigeschaltet ist. Mit fragen kommt vorher die Frage nach dem Zugangscode.
export async function holeKarten(x = schild, fragen = false) {
  schild = x;
  if (K || !(x.an || zeig) || !x.schluessel || !(await schliesseAuf(x.schluessel, fragen))) return !!K;
  const inhalt = await holeInhalt(x.inhalt);
  setzeKarten({ ...inhalt, an: x.an, ab: x.ab });
  return true;
}
const SCHLOSSFEHLER = { kein_code: "Ohne Code bleiben sie zu. Tipp nochmal drauf, wenn du ihn hast.", falscher_code: "Der Code stimmt nicht. Tipp nochmal drauf und gib ihn neu ein.", offline: "Dafür brauchst du kurz Internet.", zu_oft: "Das waren zu viele Versuche. Morgen geht es wieder." };
export async function freischalten(b) { // Knopf „Kuschelkarten freischalten“
  const t = b.querySelector("[role=status]"); b.disabled = true;
  try { const auf = await holeKarten(schild, true); if (auf) piep("schloss_auf", 0.6); return auf; } catch (f) { t.textContent = SCHLOSSFEHLER[f?.code] || "Das hat gerade nicht geklappt. Versuch es gleich nochmal."; return false; } finally { b.disabled = false; }
}
// Beim Öffnen der App: Ist das Gerät schon freigeschaltet, geht alles von selbst auf. Sonst kommt die Frage einmal gleich am Anfang.
export async function starteKarten(x) {
  if (await holeKarten(x).catch(() => false)) return;
  if (!(x.an || zeig) || !x.schluessel || hatCode() || !navigator.onLine || document.querySelector("dialog[open]")) return;
  try { if (sessionStorage.getItem("sharon-gefragt")) return; sessionStorage.setItem("sharon-gefragt", "1"); } catch {}
  await holeKarten(x, true).catch(() => {});
}
// Ein Geräusch, das nie etwas aufhält
const piep = (...x) => { klinge(...x)?.catch?.(() => {}); };
const schlossknopf = () => (!K && schild?.schluessel && (schild.an || zeig) ? `<button type="button" class="packknopf" data-seite="schloss">${packbild()}<span><b>Kuschelkarten freischalten</b><small role="status">Gib einmal den Zugangscode ein, dann gehört das Album dir.</small></span></button>` : "");

// ---------- Wann das nächste Pack kommt ----------
// Fest ausgewürfelt, damit sich der Punktestand beim Neuladen nicht ändert.
export function wuerfel(saat) { let a = saat >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// So viele Punkte braucht das n-te Pack. Die ersten (pack.frei) sind ein Geschenk.
export function grenze(n, p = K.pack) { let s = 0; for (let i = p.frei || 1; i <= n; i++) s += p.von + Math.floor(wuerfel(SAAT + i * 7919)() * (p.bis - p.von + 1)); return s; }

// ---------- Was sie hat ----------
// auf: alle geöffneten Packs. gast: wie viele davon nicht erspielt waren, gesch: davon von Dario. heute: an welchem Tag das letzte
// Pack des Tages aufging. log: die letzten Packs, damit Dario sehen kann, was sie gezogen hat.
const LEER = { auf: 0, hab: {}, kekse: 0, ohne: 0, stern: {}, neu: [], gast: 0, gesch: 0, heute: "", log: [] };
let S = structuredClone(LEER);
try { const alt = !probe && JSON.parse(localStorage.getItem("sharon-karten")); if (alt && typeof alt === "object") S = { ...S, ...alt }; } catch {}
const merke = () => sichere("sharon-karten", S);
export const levelVon = (n) => Math.min(HOECHSTES, n || 0);
const level = (k) => levelVon(S.hab[k.id]), sammelbar = () => K.karten.filter((k) => k.stufe < G() && !k.wunsch);
// Neujahrswünsche stecken nicht in Packs. Im Album stehen sie erst, wenn sie aufgegangen sind.
const imAlbumDa = (k) => !k.wunsch || !!S.hab[k.id];

// Gibt der Karte ein Exemplar dazu und sagt, was sich dadurch geändert hat
export function nimm(z, k, stufen) {
  const vorher = z.hab[k.id] || 0;
  z.hab[k.id] = vorher + 1;
  if (!vorher) { z.neu = [...new Set([...z.neu, k.id])]; return { id: k.id, neu: true, level: 1, kekse: 0 }; }
  z.kekse += stufen[k.stufe].kekse;
  return { id: k.id, neu: false, level: levelVon(vorher + 1), auf: levelVon(vorher + 1) > levelVon(vorher), kekse: stufen[k.stufe].kekse };
}
// Zieht ein Pack: nach Chancen, nie zweimal dieselbe Karte, die letzte ist mindestens selten. Bewegt ist höchstens eine.
// mythisch: Eine davon ist sicher eine mythische, und zwar eine, die ihr noch fehlt, solange es die gibt.
// Ausgelost wird erst beim Aufreißen und sofort gespeichert, neu laden bringt also nichts
const echterZufall = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
export function ziehe(z, daten, w = echterZufall, anzahl = daten.pack.karten, mythisch = false) {
  const g = geheime(daten), l = daten.karten.filter((k) => k.stufe < g && !k.wunsch), st = daten.stufen, zug = [];
  if (mythisch && g > 4) { const alle = l.filter((k) => k.stufe === 4), fehlt = alle.filter((k) => !z.hab[k.id]), aus = fehlt.length ? fehlt : alle; zug.push(aus[Math.floor(w() * aus.length)]); }
  for (let i = zug.length; i < anzahl; i++) {
    const letzte = i === anzahl - 1 && !mythisch, voll = 100 - (g > 4 && zug.some((k) => k.stufe === 4) ? st[4].chance : 0);
    let r = letzte ? st[0].chance + w() * (voll - st[0].chance) : w() * voll, stufe = 3;
    for (let j = 0, a = 0; j < g; j++) { a += st[j].chance; if (r < a) { stufe = j; break; } }
    if (letzte && z.ohne >= daten.pack.sicher - 1 && !zug.some((k) => k.stufe >= 3)) stufe = Math.max(3, stufe);
    const frei = l.filter((k) => k.stufe === stufe && !zug.includes(k));
    zug.push(frei[Math.floor(w() * frei.length)]);
  }
  z.auf++; z.ohne = zug.some((k) => k.stufe >= 3) ? 0 : z.ohne + 1;
  return zug.sort((a, b) => a.stufe - b.stufe).map((k) => nimm(z, k, st));
}
// Das Familienfoto gibt es nur, wenn alle anderen da sind
const bonus = () => { const b = K.karten.find((k) => k.stufe === G()); if (S.hab[b.id] || !sammelbar().every((k) => S.hab[k.id])) return null; return nimm(S, b, K.stufen); };

export function kartenstand(runden) {
  if (!K || !(K.an || zeig)) return null;
  if (ALLE && !S.kekse) { S.kekse = 40; for (const [i, k] of K.karten.entries()) S.hab[k.id] = k.stufe < G() && !k.wunsch ? 1 + (i % 3) : 1; }
  const ab = Date.parse(K.ab) || 0, punkte = zeig ? (vorschau === "karten-viele" ? grenze(60) + 12 : 0) : echte(runden).filter((r) => r.zeit >= ab).reduce((s, r) => s + (r.k || 0) + (r.a || 0), 0);
  const offen = S.auf - S.gast, geschenkt = zeig ? (vorschau === "karten-geschenk" ? 2 : 0) : Math.max(0, (vonDario().p || 0) - S.gesch), tages = G() > 4 && S.heute !== tag(Date.now());
  let n = offen; while (grenze(n) <= punkte) n++;
  const letzte = grenze(Math.max(0, n - 1)), l = echte(runden).slice(0, 20), schnitt = l.reduce((s, r) => s + (r.k || 0) + (r.a || 0), 0) / (l.length || 1);
  return { punkte: punkte - letzte, brauch: grenze(n) - letzte, fehlt: grenze(n) - punkte, rest: Math.max(1, Math.round((grenze(n) - punkte) / (schnitt || 10))), packs: n - offen + geschenkt + tages, geschenkt, tages, mythisch: K.karten.filter((k) => k.stufe === 4 && G() > 4 && S.hab[k.id]).length, heute: S.heute === tag(Date.now()), log: S.log, da: K.karten.filter((k) => S.hab[k.id]).length, von: K.karten.filter(imAlbumDa).length, kekse: S.kekse, neu: S.neu.length };
}

// Verschlüsselte Bilder von Menschen und Katern für die Filme der Zeitung. Ohne Zugangscode gibt es sie nicht.
export const extraBilder = () => K?.extra || null;
// Für die Sticker: wie viele Karten sie hat
export function kartenzahlen() {
  if (!K || !(K.an || zeig)) return {};
  const da = K.karten.filter((k) => S.hab[k.id]), n = (f) => da.filter(f).length;
  return { karten: da.length, legendaer: n((k) => k.stufe === 3), mythisch: G() > 4 ? n((k) => k.stufe === 4) : 0, voll: n((k) => k.stufe < G() && level(k) >= HOECHSTES), packs: S.auf };
}
// Dario, Sharon und die Kater für Gericht und Comics. Ist das Schloss zu, gibt es eine Strichzeichnung.
export const darstellerBild = (wer) => (K?.extra?.[wer] ? `<geheim-bild sofort n="${K.extra[wer]}"></geheim-bild>` : "");

// Die zwei großen Tage im Jahr und ihre Filme. Sie stehen nicht offen im Netz.
export const tageImJahr = () => K?.tage || {};
export const tagesfilm = (id) => K?.tagesfilme?.[id] || "";

// ---------- Eine Karte ----------
const sterne = (n, plus) => `<span class="k-sterne" role="img" aria-label="${n} von 5" style="--w:${n}">${plus ? "<i></i>" : ""}</span>`;
const BANDE = ["twi", "berni", "polina"];
// Karten aus der Kluft: Die Champions sind Riots Originalbilder. Sie liegen erst hier über dem gemalten Bild, Platz und Größe stehen in der Karte.
const champs = (k, art) => (k.champs || []).map((c) => `<img class="k-champ ${c.f}" src="bilder/champs/${c.b}.webp" alt="" style="left:${c[art][0]}%;top:${c[art][1]}%;width:${c[art][2]}%${c.r ? `;rotate:${c.r}deg` : ""}">`).join("");
// Mythische Karten bewegen sich: Über dem Standbild läuft der Film, die Karte zeigt davon denselben Ausschnitt
const film = (k, gross) => (k.film ? `<mythos-film film="${k.film}"${gross ? " gross" : ` style="--oben:${(-(k.oben || 0) * 144.87).toFixed(2)}%"`}></mythos-film>` : "");
function bild(k, klein) {
  if (k.bild) { const f = `<geheim-bild class="k-foto" n="${klein ? k.klein : k.bild}"></geheim-bild>`; return `${k.champs || (k.film && !klein) ? `<span class="k-rahmen${klein ? " klein" : ""}"><span class="k-lage">${f}${k.film ? film(k) : champs(k, klein ? "m" : "k")}</span></span>` : f}${klein ? "" : '<i class="k-lupe"></i>'}`; }
  if (k.figur === "alle") return `<span class="k-alle">${BANDE.map((f) => figur(f, [])).join("")}${TIERE.slice(0, 4).map((t) => tierbild(t)).join("")}</span>`;
  return `<span class="k-figur ${k.figur}">${BANDE.includes(k.figur) ? figur(k.figur, k.an) : tierbild(TIERE.find((t) => t.id === k.figur))}</span>${k.ding ? `<span class="k-ding">${requisit(k.ding)}</span>` : ""}`;
}
const nummer = (k) => { const l = K.karten.filter((x) => !x.wunsch); return k.wunsch ? `Wunsch ${k.wunsch} von 50` : `${String(l.indexOf(k) + 1).padStart(2, "0")} von ${l.length}`; }, punkte = (n) => `<i class="k-punkte" aria-hidden="true">${"<b></b>".repeat(n)}</i>`;
export function karte(k, l = Math.max(1, level(k))) {
  const f = K.figuren[k.figur], st = K.stufen[k.stufe], en = k.englisch || f?.englisch ? ' lang="en"' : "", w = { ...k.werte }, plus = S.stern[k.id];
  if (plus && l >= HOECHSTES) w[plus] = Math.min(5, w[plus] + 1);
  return `<article class="karte s-${st.id} l${l}${k.sonder ? " sonder" : ""}"><div class="k-innen"><h3${en}${k.titel.length > 20 ? ' class="lang"' : ""}>${esc(k.titel)}</h3><div class="k-bild">${bild(k)}<i class="k-glanz"></i>${k.sonder && !k.film ? `<b class="k-sonder">${k.kluft ? "Aus der Kluft" : "Sonderedition"}</b>` : ""}</div>
    <p class="k-stufe"><b>${st.name}</b>${punkte(k.stufe + 1)}</p>
    <dl>${Object.entries(K.werte).map(([id, name]) => `<div><dt>${name}</dt><dd>${sterne(w[id], plus === id && l >= HOECHSTES)}</dd></div>`).join("")}</dl>
    <p class="k-text"${en}><b>${esc(k.faehigkeit)}${/[.!?]$/.test(k.faehigkeit) ? "" : "."}</b> ${esc(k.text)}</p>
    <p class="k-fuss"><span>${nummer(k)}</span>${k.stufe < G() ? `<span>Level ${l}</span>` : ""}</p></div></article>`;
}
const ruecken = (st) => `<div class="karte ruecken s-${st.id}"><div class="k-innen">${zeichen("herz")}<b>Kuschelkarten</b></div></div>`;
const mini = (k) => { const hat = level(k), l = hat || (spicken && schautNur() ? 1 : 0), st = K.stufen[k.stufe]; return `<button type="button" class="mini s-${st.id} l${l}${k.sonder ? " sonder" : ""}${l ? "" : " fehlt"}${l && !hat ? " gespickt" : ""}" data-karte="${k.id}" aria-label="${l ? `${esc(k.titel)}, ${st.name}, Level ${l}` : `Fehlt noch: ${k.sonder ? "Sonderedition, " : ""}${st.name}`}"><span class="k-bild">${l ? bild(k, true) : "<b>?</b>"}</span>${l && k.stufe < G() ? punkte(l) : ""}${S.neu.includes(k.id) ? "<mark>Neu</mark>" : ""}</button>`; };

// ---------- Das Pack ----------
// Drei Sorten: das Pack des Tages, eins von Dario und die erspielten. Sie kommen in dieser Reihenfolge dran.
const SORTE = {
  tages: { name: "Pack des Tages", kurz: "Gratis, jeden Tag eins", titel: "Dein Pack des Tages!", text: "Eine mythische ist heute sicher dabei." },
  dario: { name: "Von Dario", kurz: "Mit Liebe verpackt", titel: "Ein Pack von Dario!", text: "Eine mythische ist sicher dabei. Berni hat nicht reingeguckt. Nur kurz." },
  punkte: { name: "Kuschelkarten", titel: "Ein Booster-Pack!", text: "Tipp drauf und reiß es auf." } };
const sorteVon = (s) => (s?.tages ? "tages" : s?.geschenkt ? "dario" : "punkte");
export const packbild = (art = "punkte") => `<span class="pack p-${art}" aria-hidden="true"><i class="p-oben"></i><span class="p-vorn"><b>${SORTE[art].name}</b><span class="p-figuren">${BANDE.map((f) => figur(f, [])).join("")}</span><small>${proPack()} Karten</small></span>${art === "dario" ? '<i class="p-band"></i><i class="p-schleife"></i>' : ""}</span>`;
// Wie weit es noch bis zum nächsten Pack ist
const nochPunkte = (s) => `Noch ${s.fehlt} ${s.fehlt === 1 ? "Punkt" : "Punkte"}`;
const rundenRest = (s) => (s.rest === 1 ? "Das schaffst du in etwa einer Runde." : `Das schaffst du in etwa ${["", "", "zwei", "drei", "vier"][s.rest] || s.rest} Runden.`);
const weg = (s) => `<i class="k-weg" aria-hidden="true"><i style="width:${Math.max(3, Math.round((s.punkte / s.brauch) * 100))}%"></i></i>`;
// Im Album selbst ist die Anzeige kein Knopf, dort führt sie nirgendwohin
const packzahl = (n) => (n === 1 ? "Ein Pack" : `${n} Packs`);
export function packknopf(s, art = 'button type="button"') {
  if (!s) return schlossknopf();
  if (!s.packs) return `<${art} class="packknopf warten" data-seite="karten">${packbild()}<span><b>${nochPunkte(s)}</b>bis zum nächsten Booster-Pack. ${rundenRest(s)} Morgen gibt es wieder dein Pack des Tages.${weg(s)}</span></${art.split(" ")[0]}>`;
  const x = sorteVon(s), rest = s.packs - 1;
  if (schautNur()) return `<div class="packknopf warten">${packbild(x)}<span><b>${packzahl(s.packs)} zum Aufreißen</b>Das darf nur Sharon.</span></div>`;
  return `<button type="button" class="packknopf" data-seite="pack">${packbild(x)}<span><b>${SORTE[x].titel}</b>${SORTE[x].text}${rest ? ` Danach ${rest === 1 ? "wartet noch eins" : `warten noch ${rest}`}.` : ""}</span></button>`;
}

// Das ganze Bild ohne Kartenrahmen
function grossesBild(k) {
  const d = document.createElement("dialog"); d.className = "k-gross"; d.setAttribute("aria-label", k.titel);
  d.innerHTML = `<button type="button" aria-label="Schließen"><span class="k-ganz"><geheim-bild sofort n="${k.gross}" alt="${esc(k.titel)}"></geheim-bild>${champs(k, "g")}${film(k, true)}</span><b>${esc(k.titel)}</b></button>`;
  piep("schwupp", 0.4); d.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal();
}
const WERTFRAGE = (k) => `<div class="k-wahl"><p><b>Level ${HOECHSTES}!</b> Such dir einen Extra-Stern aus:</p><div>${Object.entries(K.werte).filter(([id]) => k.werte[id] < 5).map(([id, n]) => `<button type="button" class="pille" data-stern="${id}">${n}</button>`).join("")}</div></div>`;
const brauchtStern = (k) => !schautNur() && level(k) >= HOECHSTES && !S.stern[k.id] && Object.keys(K.werte).some((id) => k.werte[id] < 5);
const finde = (id) => K.karten.find((k) => k.id === id);

export function packSeite(runden, { ruhig, fertig }) {
  let zug = null, i = 0, offen = false, dreht = false;
  const pack = () => kartenstand(runden).packs, sorte = () => sorteVon(kartenstand(runden));
  const satz = (z, k) => (z.neu ? "<b>Neu!</b> Die kommt direkt ins Album." : z.auf ? `<b>Doppelt, also Level ${z.level}!</b> ${z.level === 2 ? "Sie glitzert jetzt." : "Sie hat jetzt einen goldenen Rand."}` : "<b>Doppelt!</b> Mehr Level geht nicht, aber Kekse gehen immer.") + (z.kekse ? ` Dazu gibt es ${z.kekse} ${z.kekse === 1 ? "Keks" : "Kekse"}.` : "") + (k.stufe === G() ? " Du hast alle zusammen!" : "");
  const male = () => {
    if (!zug) return `<button type="button" class="p-gross" data-p="auf" aria-label="Pack aufreißen">${packbild(sorte())}</button><p class="mitte"><b>${sorte() === "punkte" ? "Tipp auf das Pack!" : SORTE[sorte()].titel}</b> ${ZAHL[proPack()]} Karten sind drin, eine davon ist ${sorte() === "punkte" ? "mindestens selten" : "sicher mythisch"}.</p>`;
    if (i >= zug.length) { const n = pack(); return `<div class="k-fertig">${zug.map((z) => mini(finde(z.id))).join("")}</div><p class="mitte">${zug.some((z) => z.neu) ? `Du hast jetzt <b>${kartenstand(runden).da} von ${kartenstand(runden).von}</b> Karten.` : `Alles doppelt? Dafür hast du jetzt <b>${S.kekse} Kekse</b>.`}</p>${n ? `<button type="button" class="haupt" data-p="noch">${n === 1 ? "Noch ein Pack" : `Noch ${n} Packs`}</button>` : `<p class="mitte k-danach"><b>${nochPunkte(kartenstand(runden))}</b> bis zum nächsten Pack.${weg(kartenstand(runden))}</p>`}<button type="button" class="${n ? "leise" : "haupt"}" data-p="album">Zum Album</button>`; }
    const z = zug[i], k = finde(z.id), st = K.stufen[k.stufe];
    return `<div class="k-zug s-${st.id}${offen ? " offen" : ""}">${k.stufe > 1 ? '<i class="k-strahl"></i>' : ""}<button type="button" class="k-dreh" data-p="dreh" aria-label="${offen ? esc(k.titel) : "Karte umdrehen"}"><span class="k-hinten">${ruecken(st)}</span><span class="k-vorn">${offen ? karte(k, z.level) : ""}</span></button></div>
      <p class="mitte k-satz" role="status">${offen ? satz(z, k) : `Karte ${i + 1} von ${zug.length}. Tipp zum Umdrehen.`}</p>${offen ? `${z.auf && z.level === HOECHSTES && brauchtStern(k) ? WERTFRAGE(k) : ""}<button type="button" class="haupt" data-p="weiter">${i + 1 < zug.length ? "Nächste Karte" : "Fertig"}</button>` : ""}`;
  };
  return { titel: "Booster-Pack", farbe: "lila", zu: fertig, da: (el) => tonZu(el.firstElementChild).ton("tuete", 0.35, 120), male, klick: async (b) => {
    const p = b?.dataset.p, el = inhaltVon();
    if (b?.dataset.stern) { const k = finde(zug[i].id); S.stern[k.id] = b.dataset.stern; merke(); piep("glitzer3", 0.5); return neu(); }
    if (b?.dataset.karte) return oeffne(kartenSeite(finde(b.dataset.karte), runden, { ruhig, fertig }));
    if (p === "auf" && !zug && pack()) {
      const art = sorte(); zug = ziehe(S, K, undefined, proPack(), art !== "punkte");
      if (art !== "punkte") S.gast++; if (art === "dario") S.gesch++; if (art === "tages") S.heute = tag(Date.now());
      S.log = [{ z: Date.now(), a: art, k: zug.map((y) => y.id) }, ...S.log].slice(0, 12);
      const x = bonus(); if (x) zug.push(x); merke(); // gleich sichern, dann geht beim Neuladen nichts verloren
      tonZu(b).folge([[0, art === "dario" ? "gummi" : "tuete", 0.5], [180, "ritsch", 0.85], [660, art === "punkte" ? "glitzer" : "glitzer2", 0.45]]); if (!ruhig.matches) { b.classList.add("reisst"); await new Promise((r) => setTimeout(r, 900)); if (!el.contains(b)) return; }
      i = 0; offen = false; return neu(false);
    }
    if (p === "dreh" && offen && finde(zug[i].id).gross) return grossesBild(finde(zug[i].id));
    if (p === "dreh" && !offen) {
      if (dreht) return;
      const z = zug[i], stufe = finde(z.id).stufe, danach = z.auf ? ["stufe", 0.55, z.level === HOECHSTES ? 1.15 : 1] : z.neu ? (stufe < 3 ? ["pling", 0.35] : null) : ["knusper", 0.45]; // Level hoch, neu, oder nur Kekse
      if (!ruhig.matches && stufe > 1) { dreht = true; await spannung(el.querySelector(".k-zug"), stufe); dreht = false; if (!el.contains(b)) return; }
      offen = true; neu();
      return ruhig.matches ? piep(stufe > 2 ? "tada" : "umdrehen", 0.7) : enthuelle(el.querySelector(".k-zug"), stufe, danach);
    }
    if (p === "weiter") { i++; piep(i < zug.length ? "karte" : "mischen", i < zug.length ? 0.8 : 0.45); offen = false; return neu(false); }
    if (p === "noch") { piep("kiste", 0.4); zug = null; i = 0; return neu(false); }
    if (p === "album") oeffne(albumSeite(runden, { ruhig, fertig }));
  } };
}
// Je seltener, desto größer der Auftritt: gewöhnlich klappt um, selten glitzert, episch zittert erst, bei legendär geht das Licht aus.
const brumm = (l) => { try { navigator.vibrate?.(l); } catch {} };
async function spannung(z, stufe) {
  const d = z.querySelector(".k-dreh"), n = stufe > 2 ? 16 : 8;
  z.classList.add("spannung"); if (stufe > 2) z.closest("dialog")?.classList.add("dunkel");
  // Legendär steigt es an, ab mythisch gibt es einen Trommelwirbel bis zum Umdrehen
  tonZu(z).folge(stufe > 3 ? [[0, "trommel", 0.55]] : stufe > 2 ? [[1150, "steig", 0.7]] : [[100, "huschs", 0.5], [560, "schwupp", 0.35, 1.15]]); brumm(stufe > 2 ? [20, 60, 20, 50, 30, 40, 40, 30, 90] : [20, 50, 40]);
  await d.animate(Array.from({ length: n + 1 }, (_, i) => { const w = (i / n) * (stufe > 2 ? 7 : 4) * (i % 2 ? 1 : -1); return { transform: `translateX(${(w * 0.9).toFixed(1)}px) rotate(${(w * 0.55).toFixed(2)}deg) scale(${(1 - (i / n) * 0.09).toFixed(3)})` }; }), { duration: stufe > 2 ? 1150 : 560, easing: "linear" }).finished.catch(() => {});
}
function enthuelle(z, stufe, danach) {
  const d = z.querySelector(".k-dreh"), runden = [0, 0, 1, 2, 3][stufe] ?? 2, dauer = [520, 640, 900, 1300, 1700][stufe] ?? 1300, blatt = z.closest("dialog"), hoer = tonZu(z);
  z.classList.add("dreht"); hoer.ton("umdrehen", 0.85, 0, 1 - stufe * 0.04); if (stufe > 1) hoer.ton("dreh", 0.5, 120, 1.1 - stufe * 0.08); if (danach) hoer.ton(danach[0], danach[1], dauer + (stufe > 2 ? 900 : 120), danach[2]);
  d.animate([{ transform: `rotateY(${180 + runden * 360}deg) scale(${stufe > 1 ? 0.8 : 0.92})` }, { transform: `rotateY(0) scale(${1.03 + stufe * 0.02})`, offset: 0.8 }, { transform: "none" }], { duration: dauer, easing: "cubic-bezier(.22,.75,.3,1)" }).onfinish = () => { z.classList.remove("dreht"); blatt?.classList.remove("dunkel"); };
  if (!stufe) return;
  setTimeout(() => {
    if (!z.isConnected) return; hoer.folge([[], [[0, "glitzer", 0.7]], [[0, "zauber", 0.55]], [[0, "tada", 0.75], [450, "glitzer3", 0.35]], [[0, "tada", 0.8], [250, "feuerwerk", 0.45]], [[0, "jingle_sieg", 0.7], [600, "feuerwerk", 0.5]]][stufe] || [[0, "glitzer", 0.7]]);
    const ring = document.createElement("i"); ring.className = "k-ring"; z.append(ring);
    ring.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(-50%,-50%) scale(${1.5 + stufe * 0.5})`, opacity: 0 }], { duration: 700 + stufe * 120, easing: "ease-out", fill: "both" }).onfinish = () => ring.remove();
    funkel(z, [0, 10, 26, 54, 90][stufe] ?? 54);
    if (stufe > 2 && stufe < G()) {
      brumm(120);
      const w = document.createElement("b"); w.className = "k-ruf"; w.textContent = `${K.stufen[stufe].name}!`; z.append(w);
      w.animate([{ transform: "translate(-50%,0) rotate(-6deg) scale(2.4)", opacity: 0 }, { transform: "translate(-50%,0) rotate(-6deg) scale(.94)", opacity: 1, offset: 0.25 }, { transform: "translate(-50%,0) rotate(-6deg)", opacity: 1, offset: 0.8 }, { transform: "translate(-50%,-14px) rotate(-6deg)", opacity: 0 }], { duration: 1900, easing: "ease-out", fill: "both" }).onfinish = () => w.remove();
    }
  }, dauer * 0.62);
}
function funkel(el, n) {
  for (let j = 0; j < n; j++) {
    const s = document.createElement("i"), w = Math.random() * 6.283, r = 130 + Math.random() * 130;
    s.className = "k-funke"; s.style.setProperty("--f", ["#ffd257", "#ff9cc0", "#fff", "#c9b5ff"][j % 4]); el.append(s);
    s.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.cos(w) * r).toFixed()}px),calc(-50% + ${(Math.sin(w) * r).toFixed()}px)) scale(${(0.7 + Math.random()).toFixed(2)}) rotate(160deg)`, opacity: 0 }], { duration: 800 + Math.random() * 600, delay: 260, easing: "cubic-bezier(.1,.7,.3,1)", fill: "both" }).onfinish = () => s.remove();
  }
}

// ---------- Für Dario: was sie zuletzt gezogen hat, und das ganze Album zum Spicken ----------
let spicken = false;
export const spickt = () => spicken;
export function schalteSpicken() { spicken = schautNur() && !spicken; }
const wann = (z) => { const d = new Date(z), t = tag(z), h = t === tag(Date.now()) ? "Heute" : t === tag(Date.now() - 864e5) ? "Gestern" : d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Berlin" }); return `${h}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr`; };
export const letztePacks = (n = 3) => (!K ? "" : S.log.slice(0, n).map((p) => `<li><b>${wann(p.z)}</b><span>${SORTE[p.a]?.name === "Kuschelkarten" ? "Booster-Pack" : SORTE[p.a]?.name || "Pack"}</span><div class="k-fertig">${p.k.map(finde).filter(Boolean).map(mini).join("")}</div></li>`).join(""));

// ---------- Album ----------
let teil = "unsere"; // Reiter im Album: unsere, sonder, kluft oder mythisch
const teilVon = (k) => (k.film ? "mythisch" : k.kluft ? "kluft" : k.sonder ? "sonder" : "unsere");
export function albumSeite(runden, ctx) {
  const s = kartenstand(runden), chancen = K.stufen.slice(0, G()), extra = K.karten.some((k) => k.sonder), proz = (n) => `${String(n).replace(".", ",")}\u00a0%`;
  const TEILE = [["unsere", "Unsere"], ["sonder", "Sonder"], ["kluft", "Kluft"], ["mythisch", "Mythisch"]].filter(([id]) => K.karten.some((k) => teilVon(k) === id));
  const da = (x) => { const l = K.karten.filter((k) => teilVon(k) === x && imAlbumDa(k)); return `${l.filter((k) => S.hab[k.id]).length} von ${l.length} gesammelt`; };
  return { titel: "Kartenalbum", farbe: "lila", da: (el) => tonZu(el.firstElementChild).ton("blatt", 0.4), zu: () => { S.neu = []; merke(); ctx.fertig(); },
    male: () => `${packknopf(s, "div")}<div class="k-konto"><p><b>${s.da}/${s.von}</b>Karten</p><p><b>${S.kekse}</b>${S.kekse === 1 ? "Keks" : "Kekse"}</p></div>${schautNur() ? `<button type="button" class="u-schalter" role="switch" aria-checked="${spicken}" data-spicken data-fokus="spicken"><span><b>Spicken</b>${spicken ? "Du siehst alle Karten, auch die, die ihr noch fehlen." : "Zeigt dir auch die Karten, die ihr noch fehlen."}</span><i></i></button>` : ""}${s.packs ? `<p class="k-danach"><b>${nochPunkte(s)}</b> bis zum nächsten Pack danach.${weg(s)}</p>` : ""}
      ${extra ? `<div class="schalter albumteil" style="--n:${TEILE.length};--i:${Math.max(0, TEILE.findIndex(([id]) => id === teil))}" role="group" aria-label="Welche Karten">${TEILE.map(([id, n]) => `<button type="button" data-teil="${id}" data-fokus="teil-${id}" aria-pressed="${id === teil}">${n}${id !== teil && S.neu.some((x) => finde(x) && teilVon(finde(x)) === id) ? "<i></i>" : ""}</button>`).join("")}</div><p class="mitte klein">${da(teil)}</p>` : ""}
      ${teil === "mythisch" ? wunschReihe() : ""}${extra && teil !== "unsere" ? chancen.map((x, i) => [x, K.karten.filter((k) => teilVon(k) === teil && k.stufe === i && !k.wunsch)]).filter(([, l]) => l.length).reverse().map(([x, l]) => `<section class="k-reihe"><h3>${x.name}</h3><p>${l.filter((k) => S.hab[k.id]).length} von ${l.length}</p><div>${l.map(mini).join("")}</div></section>`).join("") : ""}${Object.entries(K.figuren).filter(([id]) => !extra || (id !== "sonder" && teil === "unsere")).map(([id, f]) => `<section class="k-reihe"><h3>${esc(f.name)}</h3><p>${esc(f.art)}</p><div>${K.karten.filter((k) => k.figur === id).map(mini).join("")}</div></section>`).join("")}
      ${teil === "mythisch" ? `<p class="mitte klein">Mythische Karten leben. Mach eine auf und schau ihr zu.</p>` : ""}${extra && teil !== "unsere" ? "" : `<section class="k-reihe geheim"><h3>Geheime Karte</h3><p>Die gibt es nur, wenn alle anderen im Album sind.</p><div>${K.karten.filter((k) => k.stufe === G()).map(mini).join("")}</div></section>`}
      <h3>So geht's</h3><ul class="k-regeln"><li>Jeder Kill und jeder Assist ist ein Punkt. Alle ${K.pack.von} bis ${K.pack.bis} Punkte gibt es ein Booster-Pack, der Abstand ist jedes Mal anders.</li>${G() > 4 ? "<li>Jeden Tag wartet dein Pack des Tages. Darin steckt immer eine mythische Karte, und zwar eine, die dir noch fehlt. Geöffnet wird es am selben Tag, ansammeln lässt es sich nicht.</li>" : ""}<li>Neue Runden zählen, sobald die App sie geholt hat. Das dauert meistens etwa eine Stunde.</li><li>Eine doppelte Karte steigt ein Level auf, bis Level ${HOECHSTES}. Dazu gibt es Kekse.</li><li>Mit Keksen holst du dir eine Karte, die dir fehlt, oder fütterst eine hoch.</li><li>So oft sind sie im Pack: ${chancen.map((x) => `${x.name} ${proz(x.chance)}`).join(", ")}. Welche Sorte es wird, entscheidet der Zufall. Eine Karte je Pack ist mindestens selten, spätestens im ${K.pack.sicher}. Pack ist eine legendäre dabei.${G() > 4 ? " Mythisch ist höchstens eine pro Pack." : ""}</li></ul>`,
    klick: (b) => { if (b?.dataset.spicken !== undefined) { schalteSpicken(); neu(); } else if (b?.dataset.teil) { teil = b.dataset.teil; neu(); } else if (b?.dataset.karte) { imAlbum = stelle(); oeffne(kartenSeite(finde(b.dataset.karte), runden, ctx)); } else if (b?.dataset.seite === "pack" && !schautNur()) oeffne(packSeite(runden, ctx)); } };
}
// Zurück ins Album genau dorthin, wo die Karte lag. Aus dem Pack heraus springt es zu ihrem Platz.
let imAlbum = null;
function zumAlbum(k, runden, ctx) {
  oeffne(albumSeite(runden, ctx), imAlbum || 0);
  const m = inhaltVon().querySelector(`[data-karte="${CSS.escape(k.id)}"]`);
  m?.focus({ preventScroll: true }); m?.scrollIntoView({ block: imAlbum === null ? "center" : "nearest" }); imAlbum = null;
}
export const zeigeKarte = (id, runden, ctx) => { const k = finde(id); if (k) { imAlbum = null; oeffne(kartenSeite(k, runden, ctx)); } };
function kartenSeite(k, runden, ctx) {
  const st = K.stufen[k.stufe], f = K.figuren[k.figur];
  S.neu = S.neu.filter((x) => x !== k.id); merke();
  teil = teilVon(k);
  const male = () => {
    const l = level(k) || (spicken && schautNur() ? 1 : 0), kann = st.preis && l < HOECHSTES && !schautNur(), genug = S.kekse >= st.preis;
    return `${l && k.gross ? `<button type="button" class="k-einzeln" data-k="gross" aria-label="${esc(k.titel)}: ganzes Bild ansehen">${karte(k)}</button>` : `<div class="k-einzeln">${l ? karte(k) : ruecken(st)}</div>`}${l ? "" : `<p class="mitte"><b>${k.stufe === G() ? "Die geheime Karte." : `${esc(f.name)}, ${st.name.toLowerCase()}.`}</b> ${k.stufe === G() ? "Sammel alle anderen, dann kommt sie von selbst." : "Diese Karte fehlt dir noch."}</p>`}
      ${l && !level(k) ? '<p class="mitte"><b>Die hat Sharon noch nicht.</b> Nicht verraten!</p>' : ""}${l && brauchtStern(k) ? WERTFRAGE(k) : ""}${l && kann ? `<p class="mitte">Noch ${HOECHSTES - l === 1 ? "eine doppelte" : `${HOECHSTES - l} doppelte`} bis Level ${HOECHSTES}.</p>` : ""}
      ${kann ? `<button type="button" class="haupt" data-k="keks" ${genug ? "" : "disabled"}>${genug ? `${l ? "Füttern" : "Holen"} für ${st.preis} Kekse` : `${l ? "Füttern" : "Holen"} kostet ${st.preis} Kekse, du hast ${S.kekse}`}</button>` : ""}<button type="button" class="leise" data-k="album">Zum Album</button>`;
  };
  return { titel: level(k) || (spicken && schautNur()) ? k.titel : "Fehlt noch", farbe: "lila", zu: ctx.fertig, da: (el) => { if (!k.film) tonZu(el.firstElementChild).ton("karte", 0.45); }, male, klick: (b) => {
    if (b?.dataset.stern) { S.stern[k.id] = b.dataset.stern; merke(); piep("glitzer3", 0.5); return neu(); }
    if (b?.dataset.k === "gross") return grossesBild(k);
    if (b?.dataset.k === "album") return zumAlbum(k, runden, ctx);
    if (b?.dataset.k === "keks" && S.kekse >= st.preis && level(k) < HOECHSTES) {
      const hatte = level(k); S.kekse -= st.preis; const war = S.kekse; nimm(S, k, K.stufen); S.kekse = war; bonus(); merke(); oeffne(kartenSeite(k, runden, ctx)); tonZu(inhaltVon().firstElementChild).folge([[150, "knusper", 0.55], [620, hatte ? "stufe" : "tada", 0.55, hatte + 1 >= HOECHSTES ? 1.15 : 1]]);
      if (!ctx.ruhig.matches) { const el = inhaltVon().querySelector(".k-einzeln"); el.animate([{ transform: "scale(.8) rotate(-4deg)" }, { transform: "scale(1.06) rotate(2deg)" }, { transform: "none" }], { duration: 480 }); funkel(el, 14); }
    }
  } };
}

// ---------- Neujahrswünsche ----------
// An Silvester 2026 geht ab 14 Uhr alle halbe Stunde etwas auf, das letzte um Mitternacht. Wann, steht bei jeder Karte in „ab“.
// Was sie verpasst, wartet. Auf Darios Handy geht nichts auf, sonst wäre es bei ihr schon weg. Er sieht sie im Album beim Spicken.
const WUNSCH = vorschau === "karten-wunsch", ENDE = Date.parse("2027-01-01T00:00:00+01:00"), HALB = 1800000;
const wuensche = () => (K ? K.karten.filter((k) => k.wunsch).sort((a, b) => a.wunsch - b.wunsch) : []);
export const faelligeWuensche = (jetzt = Date.now()) => (schautNur() ? [] : wuensche().filter((k) => !S.hab[k.id] && (WUNSCH || Date.parse(k.ab) <= jetzt)));
const uhrzeit = (z) => (z === ENDE ? "um Mitternacht" : `um ${new Date(z).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr`);
export function naechsterWunsch(jetzt = Date.now()) { const z = Math.max(ENDE - 20 * HALB, (Math.floor(jetzt / HALB) + 1) * HALB); return z > ENDE ? "" : z === ENDE ? "Um Mitternacht kommt das große Finale." : `Der nächste kommt ${uhrzeit(z)}.`; }
function wunschReihe() {
  const alle = wuensche(), da = alle.filter((k) => S.hab[k.id]), l = spicken && schautNur() ? alle : da;
  return l.length ? `<section class="k-reihe wuensche"><h3>Wünsche für 2027</h3><p>${da.length} von 50</p><div>${l.map(mini).join("")}</div></section>` : "";
}
const wunschRuecken = () => `<div class="karte ruecken s-mythisch wunschruecken"><div class="k-innen"><span class="w-mitte"><small>Ein Wunsch für</small><strong>2027</strong><small>von uns, für dich</small></span></div></div>`;
export function wunschSeite(runden, { ruhig, fertig }) {
  const l = faelligeWuensche(), finale = l.some((k) => Date.parse(k.ab) >= ENDE); let i = 0, offen = false, dreht = false;
  return { titel: finale ? "Frohes neues Jahr!" : "Neujahrswünsche", farbe: "lila", zu: fertig, da: (el) => tonZu(el.firstElementChild).folge([[0, "jingle_froh", 0.5], [500, "glitzer2", 0.45]]),
    male: () => {
      if (i >= l.length) return `<div class="k-fertig">${l.map(mini).join("")}</div><p class="mitte"><b>${l.length === 1 ? "Der gehört" : "Die gehören"} jetzt dir.</b> ${naechsterWunsch() || "Das waren alle. Frohes neues Jahr!"}</p><button type="button" class="haupt" data-w="zu">Bis gleich!</button><button type="button" class="leise" data-w="album">Zum Album</button>`;
      const k = l[i];
      return `<div class="k-zug s-mythisch${offen ? " offen" : ""}"><i class="k-strahl"></i><button type="button" class="k-dreh" data-w="dreh" aria-label="${offen ? esc(k.titel) : "Wunsch öffnen"}"><span class="k-hinten">${wunschRuecken()}</span><span class="k-vorn">${offen ? karte(k, 1) : ""}</span></button></div>
        <p class="mitte k-satz" role="status">${offen ? "Tipp auf die Karte, dann siehst du den ganzen Film." : l.length > 1 ? `<b>Post von uns!</b> Wunsch ${i + 1} von ${l.length}. Tipp drauf.` : "<b>Post von uns!</b> Tipp drauf."}</p>${offen ? `<button type="button" class="haupt" data-w="weiter">${i + 1 < l.length ? "Nächster Wunsch" : "Fertig"}</button>` : ""}`;
    },
    klick: async (b) => {
      const w = b?.dataset.w, el = inhaltVon();
      if (b?.dataset.karte) return oeffne(kartenSeite(finde(b.dataset.karte), runden, { ruhig, fertig }));
      if (w === "dreh" && offen) return grossesBild(l[i]);
      if (w === "dreh") {
        if (dreht) return;
        if (!ruhig.matches) { dreht = true; await spannung(el.querySelector(".k-zug"), 4); dreht = false; if (!el.contains(b)) return; }
        nimm(S, l[i], K.stufen); merke(); // erst beim Umdrehen, vorher weggelegte kommen wieder
        offen = true; neu();
        return ruhig.matches ? piep("tada", 0.7) : enthuelle(el.querySelector(".k-zug"), 4);
      }
      if (w === "weiter") { i++; offen = false; piep(i < l.length ? "karte" : "jingle_sieg", 0.6); return neu(false); }
      if (w === "zu") return schliesse();
      if (w === "album") { teil = "mythisch"; oeffne(albumSeite(runden, { ruhig, fertig })); }
    } };
}
// Ploppt auf, sobald etwas da ist und kein anderes Fenster offen ist. Weggelegt kommt es wieder, wenn sie die App neu öffnet oder der nächste Wunsch da ist.
let gezeigt = "";
export function zeigeWuensche(runden, ctx, neuDa = false) {
  if (neuDa) gezeigt = "";
  const l = faelligeWuensche(), was = l.map((k) => k.id).join();
  if (!l.length || was === gezeigt || document.hidden || document.querySelector("dialog[open]")) return false;
  gezeigt = was; oeffne(wunschSeite(runden, ctx)); return true;
}
