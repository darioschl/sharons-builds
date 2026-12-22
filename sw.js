// Macht die App offline nutzbar. Eigene Dateien kommen immer frisch aus dem Netz,
// ohne Netz aus dem Speicher.
const SPEICHER = "sharons-builds-13";
const DATEIEN = [
  "./", "stil.css", "konfig.js", "daten.json", "spieler.json", "woche.json", "runden.json", "manifest.json", "js/ansicht.js", "js/app.js",
  "js/auftrag.js", "js/bilder.js", "js/champions.js", "js/dienst.js", "js/foto.js", "js/live.js", "js/logik.js", "js/portraits.js",
  "js/runden.js", "js/symbole.js", "js/woche.js", "bilder/portraits.json", "bilder/berni.webp", "bilder/twi.webp", "bilder/polina.webp", "bilder/icon-192.png", "schrift/gabarito.woff2",
  "bilder/riot/aftershock.webp", "bilder/riot/arcanecomet.webp", "bilder/riot/biscuitdelivery.webp",
  "bilder/riot/boneplating.webp", "bilder/riot/celestialopposition.webp", "bilder/riot/champions.webp",
  "bilder/riot/cheapshot.webp", "bilder/riot/cosmicinsight.webp", "bilder/riot/electrocute.webp",
  "bilder/riot/fontoflife.webp", "bilder/riot/grislymementos.webp", "bilder/riot/gross-amumu.webp",
  "bilder/riot/gross-neeko.webp", "bilder/riot/gross-vex.webp", "bilder/riot/hextechrocketbelt.webp",
  "bilder/riot/ionianbootsoflucidity.webp", "bilder/riot/knightsvow.webp", "bilder/riot/locketoftheironsolari.webp",
  "bilder/riot/ludensecho.webp", "bilder/riot/manaflowband.webp", "bilder/riot/mercurystreads.webp",
  "bilder/riot/platedsteelcaps.webp", "bilder/riot/rabadonsdeathcap.webp", "bilder/riot/scorch.webp",
  "bilder/riot/shadowflame.webp", "bilder/riot/sorcerersshoes.webp", "bilder/riot/stormsurge.webp",
  "bilder/riot/tasteofblood.webp", "bilder/riot/thornmail.webp", "bilder/riot/transcendence.webp",
  "bilder/riot/ultimatehunter.webp", "bilder/riot/unflinching.webp", "bilder/riot/voidstaff.webp",
  "bilder/riot/zazzaksrealmspike.webp", "bilder/riot/zekesconvergence.webp"
];

self.addEventListener("install", (e) => e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== SPEICHER).map((n) => caches.delete(n)))).then(() => self.clients.claim())));

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const ausNetz = async () => {
    const r = await fetch(request, { cache: "no-cache" });
    if (r.ok) { const kopie = r.clone(); e.waitUntil(caches.open(SPEICHER).then((c) => c.put(request, kopie))); }
    return r;
  };
  e.respondWith(ausNetz().catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()));
});
