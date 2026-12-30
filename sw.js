// Macht die App offline nutzbar. Eigene Dateien kommen immer frisch aus dem Netz,
// ohne Netz aus dem Speicher.
const SPEICHER = "sharons-builds-74";
const DATEIEN = [
  "./", "stil.css", "bereiche.css", "lernen.css", "ueben.css", "karten.css", "beutel.css", "graphen.css", "kurier.css", "konfig.js", "daten.json", "schule.json", "lektionen.json", "aufgaben.json", "momente.json", "clips.json", "karten.json", "champions.json", "laden.json", "spieler.json",
  "woche.json", "runden.json", "post.json", "manifest.json", "js/alltag.js", "js/beutel.js", "js/fund.js", "js/funde.js", "js/puppen.js", "js/orakel.js", "js/gluecksbringer.js", "js/regal.js", "js/tagebuch.js", "js/tagebuchtexte.js", "js/kritzel.js", "js/buehne.js", "js/koala.js", "js/koalatexte.js", "js/gericht.js", "js/gerichtstexte.js", "js/serie.js", "js/leben.js", "js/serientexte.js", "js/umarmung.js", "js/ansicht.js", "js/app.js", "js/auftrag.js", "js/bilder.js",
  "js/blatt.js", "js/champions.js", "js/clips.js", "js/denkspiele.js", "js/dienst.js", "js/drache.js", "js/eier.js", "js/echt.js", "js/einkauf.js", "js/figuren.js", "js/foto.js", "js/frage.js", "js/frisch.js", "js/geschenke.js", "js/helfer.js", "js/jahr.js", "js/kampf.js", "js/karten.js", "js/requisiten.js", "js/schloss.js", "js/stand.js", "js/start.js", "js/wer.js", "js/graphen.js", "js/karte.js", "js/kombos.js", "js/lernen.js", "js/live.js",
  "js/logik.js", "js/mythisch.js", "js/gelenke.js", "js/mission.js", "js/missionen.js", "js/portraits.js", "js/quiz.js", "js/runden.js", "js/theater.js", "js/klang.js", "js/klangliste.js", "js/toene.js", "js/nachgespielt.js", "js/stueckhilfe.js", "js/stueckanfang2.js", "js/stuecklane2.js", "js/stueckmomente2.js", "js/stueckmomente3.js", "js/stueckende2.js", "js/regie.js", "js/stueckrollen.js", "js/stueckbilder.js", "js/stueckanfang.js", "js/stueckmomente.js", "js/stueckende.js", "js/schule.js", "js/symbole.js", "js/szenen.js", "js/ueben.js", "js/vorschau.js", "js/welle.js", "js/wellenlabor.js", "js/woche.js", "js/wochenzahlen.js", "js/zeichen.js",
  "js/ziele.js", "js/zuhause.js", "js/festtag.js", "js/festfilm.js", "js/mama.js", "js/posen.js", "js/streicheln.js", "js/seitenbesuch.js", "js/glanz.js", "js/filmbau.js", "js/modelle.js", "js/kurier.js", "js/kuriertexte.js", "js/kleider.js", "js/sammelstand.js", "js/stickerbilder.js", "js/stickerliste.js", "bilder/portraits.json", "bilder/berni.webp", "bilder/twi.webp", "bilder/polina.webp", "bilder/pandoria.webp", "bilder/teddy.webp", "bilder/brownie.webp", "bilder/koalaberni.webp", "bilder/jamescharlie.webp",
  "bilder/icon-192.png", "bilder/puppen/berni.webp", "bilder/puppen/twi.webp", "bilder/puppen/polina.webp", "bilder/puppen/pandoria.webp", "bilder/puppen/teddy.webp", "bilder/puppen/jamescharlie.webp", "bilder/puppen/brownie.webp", "bilder/puppen/koalaberni.webp", "schrift/gabarito.woff2", "schrift/schoolbell.woff2", "bilder/faehigkeiten/amumu-e.webp", "bilder/faehigkeiten/amumu-p.webp",
  "bilder/faehigkeiten/amumu-q.webp", "bilder/faehigkeiten/amumu-r.webp", "bilder/faehigkeiten/amumu-w.webp",
  "bilder/faehigkeiten/neeko-e.webp", "bilder/faehigkeiten/neeko-p.webp", "bilder/faehigkeiten/neeko-q.webp",
  "bilder/faehigkeiten/neeko-r.webp", "bilder/faehigkeiten/neeko-w.webp", "bilder/faehigkeiten/vex-e.webp",
  "bilder/faehigkeiten/vex-p.webp", "bilder/faehigkeiten/vex-q.webp", "bilder/faehigkeiten/vex-r.webp",
  "bilder/faehigkeiten/vex-w.webp", "bilder/teile/1001.webp", "bilder/teile/1006.webp", "bilder/teile/1026.webp",
  "bilder/teile/1027.webp", "bilder/teile/1028.webp", "bilder/teile/1029.webp", "bilder/teile/1031.webp", "bilder/teile/1033.webp",
  "bilder/teile/1052.webp", "bilder/teile/1056.webp", "bilder/teile/1058.webp", "bilder/teile/2003.webp", "bilder/teile/2022.webp",
  "bilder/teile/2055.webp", "bilder/teile/3020.webp", "bilder/teile/3047.webp", "bilder/teile/3050.webp", "bilder/teile/3067.webp",
  "bilder/teile/3075.webp", "bilder/teile/3076.webp", "bilder/teile/3089.webp", "bilder/teile/3109.webp", "bilder/teile/3111.webp",
  "bilder/teile/3113.webp", "bilder/teile/3135.webp", "bilder/teile/3145.webp", "bilder/teile/3152.webp", "bilder/teile/3158.webp",
  "bilder/teile/3190.webp", "bilder/teile/3802.webp", "bilder/teile/3865.webp", "bilder/teile/3867.webp", "bilder/teile/3869.webp",
  "bilder/teile/3871.webp", "bilder/teile/4630.webp", "bilder/teile/4645.webp", "bilder/teile/4646.webp", "bilder/teile/6655.webp",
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
  "bilder/faehigkeiten/morgana-e.webp", "bilder/faehigkeiten/morgana-p.webp", "bilder/faehigkeiten/morgana-q.webp", "bilder/faehigkeiten/morgana-r.webp",
  "bilder/faehigkeiten/morgana-w.webp", "bilder/teile/1004.webp", "bilder/teile/1011.webp", "bilder/teile/2503.webp",
  "bilder/teile/2508.webp", "bilder/teile/3116.webp", "bilder/teile/3147.webp", "bilder/teile/4005.webp",
  "bilder/teile/4642.webp", "bilder/teile/6653.webp", "bilder/riot/blackfiretorch.webp", "bilder/riot/gross-morgana.webp",
  "bilder/riot/imperialmandate.webp", "bilder/riot/liandrystorment.webp", "bilder/riot/rylaiscrystalscepter.webp",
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
