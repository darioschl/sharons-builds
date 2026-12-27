// Polinas Orakel: Vor jeder Runde sagt sie „Pau, pau, pau“, Twi übersetzt. Nach der Runde stimmt es immer, irgendwie.
// Der Spruch hängt an der Runde davor, dadurch bleibt er bis zur nächsten derselbe und muss nirgends gespeichert werden.
import { alltag, derReiheNach, waehle } from "./alltag.js";
import { echte } from "./ziele.js";

// Feld, Satz mit {n}, wie gerechnet wird (Faktor auf ihren Schnitt), was danach zählt: genau, mindestens, höchstens
const ZAHLEN = [
  ["a", "Du holst {n} Assists.", 1.15, "ab"], ["a", "Du hilfst deinem Team {n}-mal. Eins davon merkt es sogar.", 1, "ab"], ["a", "{n} Assists. Und eine Banane.", 1.2, "ab"], ["a", "Jemand sagt {n}-mal Danke. Innerlich.", 0.9, "ab"],
  ["k", "Du holst {n} Kills. Einer ist aus Versehen.", 1.2, "ab"], ["k", "{n} Gegner fallen um. Du stehst daneben und pfeifst.", 1, "ab"], ["k", "{n} Kills. Der ADC sagt, das waren seine.", 1.4, "ab"],
  ["d", "Du stirbst höchstens {n}-mal.", 0.9, "bis"], ["d", "Du siehst den grauen Bildschirm {n}-mal. Er hat dich vermisst.", 1, "bis"], ["d", "Nur {n} Tode. Der Rest ist Umziehen.", 0.8, "bis"],
  ["wards", "Du stellst {n} Augen auf. Eins guckt zurück.", 1.1, "ab"], ["wards", "{n} Augen, und alle sehen einen Busch.", 1, "ab"],
  ["minuten", "Die Runde dauert {n} Minuten.", 1, "um"], ["minuten", "Nach {n} Minuten ist es vorbei. Dann gibt es Kekse.", 0.9, "um"],
  ["cs", "{n} Minions fallen vor dir um. Freiwillig.", 1.1, "ab"],
  ["drachen", "Dein Team holt {n} Drachen. Sie kommen gern mit.", 1.4, "ab"], ["drachen", "Ich sehe {n} Drachen. Oder Eidechsen.", 1.2, "ab"],
  ["ausgewichen", "Du weichst {n} Sachen aus. Eine davon ist Verantwortung.", 1.1, "ab"], ["getroffen", "Du triffst {n}-mal. Einmal davon sogar den Richtigen.", 1.1, "ab"]
];
const WAS = { a: ["Assist", "Assists"], k: ["Kill", "Kills"], d: ["Tod", "Tode"], wards: ["Auge", "Augen"], minuten: ["Minute", "Minuten"], cs: ["Minion", "Minions"], drachen: ["Drache", "Drachen"], ausgewichen: ["Mal ausgewichen", "Mal ausgewichen"], getroffen: ["Treffer", "Treffer"] };
// Nicht nachprüfbar, also immer richtig: Spruch und was Twi danach dazu sagt
const QUATSCH = [
  ["Du gewinnst. Oder die anderen. Eins von beiden.", "Und genau so kam es."],
  ["Jemand im Team nimmt etwas persönlich.", "Es war der Toplaner. Es ist immer der Toplaner."],
  ["Du wirst an einen Löffel denken.", "Jetzt auf jeden Fall."],
  ["Berni schläft in dieser Runde ein.", "Stimmt. Sie hat sogar geschnarcht."],
  ["Ein Gegner heißt sehr komisch.", "Alle fünf. Doppelt richtig."],
  ["Der Jungler kommt genau dann, wenn du ihn nicht brauchst.", "Er kam. Es war schön. Es war zu spät."],
  ["Heute passiert etwas Rundes.", "Es war ich. Ich bin rund."],
  ["Du sagst einmal laut „Nein“.", "Die Nachbarn haben es bestätigt."],
  ["Ein Turm fällt um. Er war müde.", "Ruhe sanft, Turm."],
  ["Etwas glitzert. Fass es nicht an.", "Du hast es angefasst, oder?"],
  ["Dario sagt etwas Schlaues. Ich hab gelacht.", "Er hat „Hm“ gesagt. Zählt."],
  ["Deine linke Socke bringt Glück. Die rechte weiß davon.", "Die rechte ist jetzt eifersüchtig."],
  ["Jemand tippt „gg“. Es ist nicht so gemeint.", "Es war überhaupt nicht so gemeint."],
  ["Ein Minion stirbt ganz allein. Denk kurz an ihn.", "Er hieß Klaus."],
  ["Du hörst ein Geräusch. Das ist nur Berni.", "Es war Berni mit einer Chipstüte."],
  ["Heute ist ein guter Tag für Käse.", "Das ist jeder Tag. Sie ist gut."],
  ["Der Baron denkt über sein Leben nach.", "Er macht jetzt Yoga."],
  ["Einer deiner Finger ist heute besonders mutig.", "Der Ringfinger. Keiner hat damit gerechnet."],
  ["Jemand sucht im falschen Busch.", "Koalaberni sitzt da immer noch."],
  ["Es wird warm. Oder kalt. Zieh dir was an.", "Es war Wetter. Volltreffer."],
  ["Du verpasst einen Minion und tust so, als wäre es Absicht.", "Sah sehr nach Absicht aus."],
  ["Einer lacht. Einer weint. Einer isst.", "Gegessen hat Berni."],
  ["Du bist heute die Schönste in der Lane.", "Das war leicht. Das ist immer so."],
  ["Deine Mitspieler sind heute nett. Zu wem, sag ich nicht.", "Zu sich selbst."],
  ["Ein Vogel schaut zu. Er ist nicht beeindruckt. Noch nicht.", "Jetzt schon."],
  ["Du findest etwas, das du nicht gesucht hast.", "Den gegnerischen Jungler."],
  ["Eine Welle kommt. Und noch eine. Und noch eine.", "Es hört einfach nicht auf."],
  ["Du trinkst etwas. Es ist nass.", "Unheimlich, wie sie das macht."],
  ["Der Nexus hat Gefühle.", "Hatte er. Bis eben."],
  ["Du klickst sehr oft. Ich zähl mal mit.", "Bei drei hat sie aufgehört. Mehr kennt sie nicht."],
  ["Jemand gibt dir die Schuld. Er hat nicht recht.", "Er hatte nicht recht."],
  ["Ein Portal geht auf. Geh nicht rein. Außer es ist der Shop.", "Es war der Shop."],
  ["Heute denkt ein Drache an dich.", "Er wird jetzt rot."],
  ["Du hast mehr Freunde, als du denkst. Zwei davon sind Kater.", "Fred bestreitet das."],
  ["Nach der Runde stehst du auf. Oder du bleibst sitzen.", "Wahnsinn. Woher weiß sie das?"],
  ["Irgendwo platzt ein Luftballon.", "Das war ich. Entschuldigung."],
  ["Ein Gegner trifft dich nicht. Freu dich.", "Einer hat wirklich mal nicht getroffen."],
  ["Der Fluss ist nass. Mehr verrate ich nicht.", "Er war nass."],
  ["Teddy hat dir etwas zu sagen. Er sagt es nicht.", "Er hat es nicht gesagt."],
  ["James Charlie wünscht dir Glück. Er meint Trüffel.", "Er ist jetzt enttäuscht."],
  ["Pandoria sagt „Good luck“. Es klingt sarkastisch.", "Es war sarkastisch."],
  ["Du wirst dreimal blinzeln.", "Mindestens."],
  ["Ein Item kostet zu viel. Du kaufst es trotzdem.", "Richtig so."],
  ["Heute ist die 4 deine Glückszahl. Oder die 7. Nimm beide.", "Die 4 war es. Glaub ich."],
  ["Jemand pingt. Und pingt. Und pingt.", "Er pingt immer noch."],
  ["Dein Flash ist bereit. Du bist es nicht.", "Niemand ist je bereit für Flash."],
  ["Berni feuert dich an. Sie guckt dabei in die falsche Richtung.", "Sie hat den Kühlschrank angefeuert."],
  ["Der Mond steht im dritten Haus. Die Miete ist zu hoch.", "Er zieht jetzt um."],
  ["Du machst etwas zum allerersten Mal. Es ist klein.", "So klein, dass es keiner gemerkt hat."],
  ["Ein Geheimnis kommt raus. Es war gar keins.", "Dario mag Berni. Pssst."],
  ["In dieser Runde wird gekämpft.", "Sie ist auf einem ganz anderen Niveau."],
  ["Brownie bellt einmal. Das heißt Ja.", "Oder Nein. Er bellt eigentlich immer."],
  ["Du hast heute die besten Haare auf der ganzen Karte.", "Wissenschaftlich belegt. Von Berni."],
  ["Ein Gegner bereut etwas.", "Er hätte dich in Ruhe lassen sollen."],
  ["Die Runde hat einen Anfang und ein Ende.", "Und eine Mitte. Die hat sie vergessen."],
  ["Etwas fällt runter. Es ist nicht deine Schuld.", "Berni sagt, es war die Schwerkraft."],
  ["Du brauchst heute kein Glück. Du hast ja mich.", "Bescheiden ist sie nicht."]
];
// Wenn die Zahl danebenlag, lag es nie an Polina
const AUSREDE = ["Sie meinte die Runde danach.", "Sie hat in Keksen gezählt.", "Das andere Universum hat gestimmt.", "Sie hatte die Kugel falsch herum.", "Ich hab falsch übersetzt. Pau ist schwer.", "Sie sagt, du hast heimlich aufgerundet.", "Sie meinte Berni. Berni hat das alles beim Schlafen geschafft.", "Knapp daneben ist auch vorbei. Also vorbei. Also richtig.", "Sie rechnet mit Mehrwertsteuer.", "Das war gestern. Sie ist schnell.", "Pau heißt auch „ungefähr“.", "Sie hat gezwinkert, das zählt als Komma.", "Eigentlich hat sie nur gehustet.", "In Pau-Jahren stimmt es.", "Sie sagt, frag mal die Gegner."];
const TREFFER = ["Unheimlich.", "Sie grinst seit zehn Minuten.", "Jetzt will sie ein Zelt und eine Kristallkugel.", "Sie nimmt ab sofort zwei Kekse pro Frage.", "Ich hab Gänsehaut. Unter Stacheln.", "Wir hören nie wieder auf jemand anderen."];
const PAU = ["Pau, pau, pau.", "Pau. Pau, pau.", "Paaaau, pau.", "Pau, pau, pau, pau!", "Pau?", "Pau, paupau."];

const wert = (r, f) => (f === "minuten" ? Math.round(r.dauer / 60) : r[f]);
const ALLE = [...ZAHLEN.map((z) => ({ z })), ...QUATSCH.map((q) => ({ q }))];
// Der Spruch für die Runde, die nach l[0] kommt
function spruchNach(l) {
  const vor = l[0]; if (!vor) return null;
  const seit = l.length, s = derReiheNach(ALLE, "orakel", seit), pau = waehle(PAU, `pau${vor.zeit}`);
  if (s.q) return { pau, text: s.q[0], danach: s.q[1] };
  const [f, satz, mal, art] = s.z, werte = l.slice(0, 12).map((r) => wert(r, f)).filter((x) => typeof x === "number");
  if (werte.length < 5) return { pau, text: QUATSCH[seit % QUATSCH.length][0], danach: QUATSCH[seit % QUATSCH.length][1] };
  const n = Math.max(f === "minuten" ? 15 : 2, Math.round((werte.reduce((a, b) => a + b, 0) / werte.length) * mal));
  return { pau, text: satz.replace("{n}", String(n)), f, n, art };
}
export const orakel = (runden) => spruchNach(echte(runden));
// Und wie es ausgegangen ist, für eine bestimmte Runde
export function aufgeloest(runden, r) {
  const l = echte(runden), i = l.indexOf(r), s = i < 0 ? null : spruchNach(l.slice(i + 1));
  if (!s) return null;
  if (!s.f) return { ...s, fazit: s.danach, recht: true };
  const w = wert(r, s.f); if (typeof w !== "number") return null;
  const recht = s.art === "ab" ? w >= s.n : s.art === "bis" ? w <= s.n : Math.abs(w - s.n) <= 2, k = `${r.zeit}`;
  return { ...s, recht, fazit: `Es ${w === 1 ? "war" : "waren"} ${w} ${WAS[s.f][w === 1 ? 0 : 1]}. ${recht ? waehle(TREFFER, k) : waehle(AUSREDE, k)}` };
}
export const SPRUECHE = ALLE.length;
