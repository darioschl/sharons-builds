// Wer spielt wen, wenn die Bande Sharons Runde nachspielt: Für jeden Champion ein Kostüm aus dem Haushalt, ein Angriff und eigene Sätze.
// Name | Kopf | in der Hand | Angriff | was fliegt | Satz (mehrere mit /) | Pandoria auf Englisch | „Er …“ für alle, die nicht richtig reden
const L = `
Aatrox|hoerner|nudelholz|sprung|stern|Ich hau alles kaputt! Und danach fege ich!/Das ist kein Nudelholz! Das ist mein Schicksal!|This rolling pin has a tragic past.|schimpft mit seinem Nudelholz
Ahri|fuchs|spiegel|zauber|herz|Schau mir in die Augen! Nein, in BEIDE!/Neun Schwänze! Ich hab nur acht gefunden!|Nine tails. Zero patience.|hat sich neun Socken hinten drangeklebt
Akali|maske|gabel|weg|gabel|Ihr seht mich nicht! Ich steh im Nebel!/Ninja! Wusch! Aua, Tischkante!|You can’t see me. Lovely.|ist jetzt ein Ninja und steht im Dampf
Akshan|sonnenbrille|buegel|haken|bumerang|Ich schwinge durch den Raum! Wo ist die Bremse?!/Rache für alle Socken!|I swing in, I look good, I leave.|hängt an der Vorhangstange
Alistar|hoerner|topfdeckel|sprung|stern|Ich bin eine Kuh! Und ich bin sauer!/Muh! Aus dem Weg! Muh!|Moo. This is beneath me.|ist eine sehr wütende Kuh
Ambessa|wolf|kochloeffel|dreh|stern|Strammstehen! Bauch rein! Kekse raus!/Ich bin eure Oma! Und ich bin gefährlich!|I trained armies. And one cat.|kommandiert die Stofftiere herum
Amumu|binde|taschentuch|haken|band|Willst du mein Freund sein? Antworte schnell!/Ich weine, aber mit Schwung!|I am sad. Finally a role I know.|hat sich in Klopapier eingewickelt
Anivia|federn|foen|eis|schnee|Ich bin ein Vogel! Aus Eis! Im Sommer schwierig!/Flatter, flatter! Brrr!|A frozen bird. So, chicken.|sitzt im Gefrierfach und ist ein Vogel
Annie|schleife|kakao|feuer|ball|Hast du meinen Teddy gesehen? Er ist zehn Meter groß!/Feuer! Äh, Vorsicht, heiß!|I’m a little girl. I also burn things.|wirft mit einem Teddy
Aphelios|mond|wasserpistole|geschoss|stern|Ich hab fünf Waffen und keine Anleitung!/Ich rede heute nicht! Ich SCHREIE!|Five weapons. None of them a snack.|sagt nichts und hat fünf Haarbürsten dabei
Ashe|kapuze|buegel|eis|pfeil|Ich schieße mit einem Kleiderbügel! Er friert!/Ein Pfeil! Quer durchs Wohnzimmer!|An arrow. Across the living room.|schießt mit einem Kleiderbügel
Aurelion Sol|sterne|laterne|strahl|stern|Ich hab die Sterne gemacht! Alle! Mit Kleber!/Ich bin riesig! Bitte von unten filmen!|I made the stars. You’re welcome.|hält sich für das ganze Weltall
Aurora|hasenohren|brille|zauber|stern|Hex, hex! Moment, wo ist meine Brille?!/Ich seh Geister! Ach so, das ist der Vorhang!|Bunny ears and anxiety. Accurate.|hat Hasenohren und sieht Gespenster
Azir|federn|besen|welle|sand|Ich bin der Kaiser vom Sandkasten!/Soldaten! Formt eine Burg! Mit Eimer!|Emperor of a sandbox. Impressive.|regiert den Sandkasten
Bard|glocke|glocke|zauber|note|Ding! Dong! Mehr Text hab ich nicht!/Ich mach Löcher in die Wand! Zum Reisen!|I collect bells. Do not ask.|bimmelt und läuft durch die Wand
Bel'Veth|tentakel|staubsauger|biss|ball|Ich fress alles auf! Auch den Teppich!/Ich bin ein Rochen! Glaub ich!|I am a very hungry blanket.|frisst gerade den Teppich
Blitzcrank|antenne|poempel|haken|poempel|Komm her! Ich bin ein Staubsauger!/Hab ich dich! Passt du in die Tüte?|I am a vacuum cleaner now.|hält sich für einen Staubsauger
Brand|feuer|kakao|feuer|flamme|Mir ist so warm! Kann mal jemand lüften?!/Ich brenne! Also im Kopf! Vor Ideen!|I am on fire. Metaphorically, I hope.|hat zu scharf gegessen
Braum|bart|tuer|schild|schnee|Alle hinter mich! Ich hab eine TÜR!/Stark wie ein Schrank! Ich bin der Schrank!|I brought a door. You’re welcome.|versteckt sich hinter einer Schranktür
Briar|zoepfe|erdbeere|biss|herz|Hunger! Hunger! HUNGER! Oh, du riechst nach Keks!/Ich beiß nur, wenn ich wach bin!|I bite. It’s a whole personality.|hat in den Türrahmen gebissen
Caitlyn|zylinder|fernglas|geschoss|ball|Peng! Aus ganz weit weg! Vom Klo!/Halt! Sie haben falsch geparkt!|I aim from the sofa. As one should.|zielt vom Schrank herunter
Camille|klammern|schere|haken|gabel|Meine Beine sind Scheren! Hinsetzen wird schwierig!/Zack! Von der Decke!|Legs like scissors. Mood like Monday.|hat Scheren an den Füßen und kann nicht sitzen
Cassiopeia|krone|handtuch|wolke|gift|Zzzisch! Ich hab gar keine Beine! Wer hat die?!/Nicht umdrehen! Oder doch! Egal!|Half snake. Full attitude.|liegt am Boden und ist eine Schlange
Cho'Gath|hoerner|gabel|biss|knochen|Ich ess und ess und wachse und ESS!/Nom! Der Stuhl war lecker!|I grow when I eat. Same.|hat den Stuhl aufgegessen
Corki|propeller|foen|geschoss|bombe|Achtung, ich lande! Wo ist unten?!/Brumm! Bitte anschnallen!|A tiny man in a loud plane.|fliegt einen Föhn
Darius|topf|nudelholz|dreh|stern|Ich dreh mich und dann BUMM! Meistens BUMM!/Nudelholz! Von oben!|One big swing. Very subtle.|dreht sich mit dem Nudelholz
Diana|mond|sichel|dreh|mond|Der Mond gehört mir! Ich hab ihn zuerst gesehen!/Wusch! Mondschwung!|The moon and I are not talking.|hat sich den Mond aus Käse gebastelt
Draven|sonnenbrille|teller|wurf|teller|Schaut mich an! Ich jongliere mit TELLERN!/Applaus! Lauter! NOCH lauter!|He juggles plates. He drops plates.|wirft Teller und fängt keinen
Dr. Mundo|arztspiegel|spritzkanne|wurf|socke|Mundo … äh … Twi macht, was er will!/Bitte Aaaa sagen! AAAAAA!|I am a doctor. Legally, I am not.|hat sich einen Doktortitel gemalt
Ekko|haar|wecker|weg|wecker|Zurückspulen! Zurück! Zu weit! Jetzt bin ich ein Ei!/Ich war schon da, bevor ich kam!|I rewind time. Still Monday.|hat die Uhr zurückgedreht
Elise|spinne|wolle|falle|netz|Acht Beine! Ich komm mit zweien kaum klar!/Komm in mein Netz! Es ist aus Wolle!|A spider queen. Get me a glass and paper.|hat sich in Wolle verheddert
Evelynn|herzbrille|spiegel|weg|herz|Pssst! Ich bin unsichtbar! HALLO!/Komm näher! Noch näher! AUA, zu nah!|Mysterious, elegant, gone. My dream.|ist unsichtbar, sagt aber Bescheid
Ezreal|nerdbrille|taschenlampe|strahl|ball|Ich hab gezielt! Auf was anderes, aber GEZIELT!/Wusch! Woanders! Wusch! Wieder da!|He misses with confidence.|hat eine Taschenlampe und trifft die Lampe
Fiddlesticks|sack|sichel|wolke|feder|Buh! Ich bin eine Vogelscheuche! WO SIND DIE VÖGEL?!/Ich steh nur hier! Ganz harmlos! HARHAR!|I am the scarecrow. I scare me too.|steht regungslos im Flur und erschreckt alle
Fiora|federn|kochloeffel|schild|gabel|Zum Duell! Mit Kochlöffeln!/Ha! Pariert! Mit dem Gesicht!|A duel. With spoons. At dawn. No.|fordert den Kleiderständer heraus
Fizz|hai|gabel|sprung|fisch|Blubb! Ich bin ein Fisch! Fang mich!/Hopp! Auf die Gabel! Hopp! Runter!|A slippery little fish. Cute. Annoying.|hüpft auf einer Gabel herum
Galio|topf|topfdeckel|sprung|stein|Ich komm von oben! Macht Platz! PLATZ!/Ich bin ein Denkmal! Mit Gefühl!|A statue with feelings. Relatable.|steht im Garten und ist ein Denkmal
Gangplank|pirat|orange|geschoss|fass|Arrr! Wer hat meine Orangen gegessen?!/Kanonen! Feuer! Nein, nicht das Sofa!|Pirate. Scurvy. Oranges. Fine.|sucht seine Orangen
Garen|topf|kochloeffel|dreh|stern|Ich dreh mich, bis mir schlecht wird!/Für … äh … wie hieß das Land?!|Spin to win. Then spin to couch.|dreht sich und dreht sich und dreht sich
Gnar|zahn|bumerang|wurf|bumerang|Klein! Klein! GROSS! KAPUTT! Klein!/Gnarrr! Das ist kein Schimpfwort!|Small and cute. Then not.|war erst klein und wurde dann sehr groß
Gragas|bart|fass|sprung|fass|Vorsicht, rollendes Fass! Ich bin das Fass!/Bauch voran! Wumms!|A barrel with opinions.|rollt als Fass durch den Flur
Graves|cowboy|foen|geschoss|ball|Hände hoch! Pfoten auch!/Peng! Und Rauch! Hust! Wo bin ich?!|Smoke, hat, regret.|hat Rauch gemacht und findet nicht mehr raus
Gwen|zoepfe|schere|dreh|faden|Schnipp! Schnapp! Oh. Das war der Vorhang!/Ich näh dich! Halt still!|Scissors the size of a chair. Wonderful.|hat den Vorhang gekürzt
Hecarim|helm|besen|sprung|hufeisen|Ich bin ein Pferd! Von hinten! Vorne auch!/Galopp! Galopp! KURVE! Aua!|Half horse. All drama.|galoppiert auf einem Besen
Heimerdinger|haar|wecker|geschoss|rakete|Ich hab Türme gebaut! Aus Klopapier!/Eureka! Es raucht! Das ist gut, glaub ich!|A genius. With glue on his face.|hat kleine Türme aus Klorollen gebaut
Hwei|baske|palette|zauber|farbe|Ich male deinen Untergang! Mit Fingerfarbe!/Kunst! Das ist KUNST! Nicht anfassen!|He paints. I judge. Perfect.|hat die Tapete angemalt
Illaoi|tentakel|kugel|wurf|tentakel|Mein Gott hat acht Arme! Meiner ist ein Wischmopp!/Prüfung! Alle durchgefallen!|A mop with a religion.|haut mit einem Wischmopp um sich
Irelia|federn|gabel|dreh|gabel|Meine Messer fliegen! Es sind Gabeln!/Tanz! Zack! Tanz! Zack! Fuß verstaucht!|Dancing with cutlery. Bold.|tanzt mit dem Besteckkasten
Ivern|ast|giesskanne|falle|blatt|Hallo Baum! Hallo Busch! Hallo Garderobe!/Ich hau niemanden! Ich POFLANZE!|I speak to plants. They don’t reply. Bliss.|hat einen Busch adoptiert
Janna|federn|ventilator|wind|wind|Pusteee! Wo sind alle hin?!/Ventilator auf Stufe drei!|I brought a fan. The electric kind.|steht mit dem Ventilator im Flur
Jarvan IV|krone|besen|falle|fahne|Ich hab eine Fahne! Und jetzt einen Zaun!/Keiner kommt hier raus! Ich auch nicht!|Trapped with a prince. Lovely.|hat sich selbst eingezäunt
Jax|kapuze|lampe|dreh|stern|Ich kämpfe mit einer LAMPE! Einer Stehlampe!/Wer hat das Licht ausgemacht? ICH!|He could use a real weapon. He won’t.|haut mit der Stehlampe
Jayce|haar|hammer|strahl|blitz|Erst Hammer! Dann Kanone! Dann Pause!/Ich seh gut aus! Und ich hab Werkzeug!|A handsome toolbox.|hat den Werkzeugkasten ausgekippt
Jhin|maske|mikrofon|geschoss|rose|Vier! Alles viermal! VIER! VIER! VIER!/Das ist kein Krach! Das ist ein Kunstwerk!|He counts to four. Then he stops.|kann nur bis vier zählen
Jinx|zoepfe|klorolle|geschoss|rakete|Rakete! Aus Klopapier! WUUUSCH!/Hihihi! Das war die Vase!|Loud, pink, broken vase.|hat eine Rakete aus Klorollen gebaut
Kai'Sa|stirnband|ventilator|geschoss|ball|Ganz viele kleine Kugeln! PIU PIU PIU!/Ich wohn in der Leere! Neben dem Kühlschrank!|Many tiny missiles. How festive.|wirft mit Murmeln
Kalista|geist|besen|wurf|pfeil|Buuuh! Ich zieh dir die Speere wieder raus!/Hopp! Hopp! Hopp! Mir ist schlecht!|A ghost with a hobby.|hüpft mit dem Besen herum
Karma|knoten|tee|geschoss|ball|Ommm! Ganz ruhig! OMMMMM!!!/Ich bin im Gleichgewicht! Huch!|Inner peace. Outer nonsense.|macht Yoga und fällt um
Karthus|geist|mikrofon|musik|note|Ich sing jetzt! Alle halten still! LAAAA!/Dieses Lied hat drei Sekunden und ist traurig!|He sings. Everyone faints. Fair.|singt so schief, dass alle umfallen
Kassadin|kapuze|laterne|weg|ball|Zack, weg! Zack, da! Zack, im Kühlschrank!/Ich lauf durch Wände! Aua!|Here. There. Annoying everywhere.|steht plötzlich im Kühlschrank
Katarina|narbe|gabel|dreh|gabel|Ich dreh mich mit Gabeln! Alle ducken!/Eins, zwei, viele Gabeln!|Spinning cutlery. Again.|dreht sich mit einer Handvoll Gabeln
Kayle|heiligenschein|kochloeffel|strahl|feder|Ich werde stark! In zwanzig Minuten! Wartet kurz!/Ich fliege! Der Stuhl hilft!|I peak later. Much later.|steht auf einem Stuhl und fliegt
Kayn|maske|sichel|weg|sichel|Meine Sense redet mit mir! Sie will Käse!/Durch die Wand! Rumms! Andere Wand!|He argues with his weapon. And loses.|streitet sich mit einem Schuhlöffel
Kennen|maske|blitz|geschoss|blitz|Bzzz! Ich hab an die Steckdose gedacht!/Ganz klein! Ganz viel Strom!|Tiny. Electric. Go away.|steht vom Teppich noch unter Strom
Kha'Zix|kaefer|gabel|sprung|stachel|Ich bin ein Käfer! Ein cooler Käfer!/Du bist allein! HA! Nein? Mist!|An insect with ambition.|ist ein Käfer und stolz drauf
Kindred|wolf|buegel|geschoss|pfeil|Wir sind zu zweit! Ich rede, der Wolf schnarcht!/Schaf! Wolf! Schaf! Wer bin ich gerade?!|A sheep and a wolf. Couple goals.|ist ein Schaf und sein eigener Wolf
Kled|cowboy|besen|sprung|hufeisen|Runter von meinem Grundstück! Das ist mein Teppich!/Hüa! Lauf! LAUF! Er ist ohne mich los!|An angry man on a coward.|verteidigt den Teppich
Kog'Maw|frosch|giesskanne|geschoss|spucke|Pfft! Pfft! Entschuldigung! Pfft!/Ich sabber! Das ist mein Angriff!|It drools. That’s the attack.|sabbert mit Absicht
K'Sante|stirnband|topfdeckel|schild|stein|Zwei Topfdeckel! Doppelt so laut!/Ich bin eine Wand! Eine schöne Wand!|A very handsome wall.|schlägt zwei Topfdeckel zusammen
LeBlanc|krone|spiegel|klon|ball|Rate, welche ich bin! FALSCH! Auch falsch!/Ich bin ich! Nein, ich bin ich!|Two of her. My nightmare.|hat sich im Spiegel verdoppelt
Lee Sin|binde|gong|sprung|ball|Ich seh nichts! Und TRETE trotzdem!/Hijaaa! War das der Schrank?!|Blind monk. Meets wardrobe.|hat die Augen verbunden und den Schrank getreten
Leona|strahlen|topfdeckel|schild|sonne|Die Sonne geht auf! In deinem Gesicht!/Guten Morgen! GUTEN MORGEN! AUFSTEHEN!|The sun. Indoors. At this hour.|weckt alle mit der Deckenlampe
Lillia|ast|giesskanne|schlaf|blatt|Iiep! Entschuldigung! Schlaf schön! Iiep!/Ich bin ein Reh! Bitte nicht laut sein!|A shy deer. Finally, a friend.|ist ein Reh und furchtbar schüchtern
Lissandra|eis|eiswuerfel|eis|schnee|Brrr! Ich bin böse und kalt! Vor allem kalt!/Alles eingefroren! Auch der Käse!|Cold, bitter, alone. Goals.|hat den Kühlschrank offen gelassen
Locke|kapuze|kerze|geschoss|nagel|Weiche, Geist! Ach so, das ist der Bademantel!/Ich vertreibe Gespenster! Und Staubmäuse!|An exorcist. He started with the laundry.|jagt mit einer Kerze ein Gespenst im Bademantel
Lucian|sonnenbrille|foen|strahl|stern|Zwei Föhne! Peng! Peng! Heiße Luft!/Licht! Mehr Licht! Zu viel Licht!|Two hair dryers. Double drama.|föhnt mit beiden Händen
Lulu|zauberhut|strohhalm|zauber|stern|Zack! Du bist jetzt ein Huhn! Hihihi!/Lila! Alles wird LILA!|Everything is purple. I need water.|hat jemanden in ein Huhn verwandelt
Lux|bluetenkrone|taschenlampe|strahl|licht|Ich bin eine Taschenlampe! Mit GEFÜHLEN!/Licht an! Licht aus! LICHT AN!!!/Lächeln! Gleich wird es HELL!/Batterien sind da! Achtung, Augen zu!|I am a flashlight with a smile.|ist heute eine Taschenlampe
Malphite|topf|stein|sprung|stein|Ich bin ein Stein! Ich komm geflogen! Fragt nicht!/Rumms! Der Stein ist gelandet!|A rock. With one button.|ist ein Stein und hat Anlauf genommen
Malzahar|kapuze|ball|hand|kaefer|Ich halt dich fest! Und meine Käfer kitzeln!/Ich schwebe! Guck, ohne Füße!|He floats. He mumbles. He holds hands.|schwebt und murmelt
Maokai|ast|giesskanne|falle|blatt|Ich bin ein Baum! Ein grantiger Baum!/Setzlinge! Los! Beißt! Oder wachst wenigstens!|A tree with anger issues.|ist ein Baum und will seine Ruhe
Master Yi|nachtsicht|kochloeffel|weg|stern|Schwupps! Ich war hier! Und da! Und Pause!/Ich meditiere! Nicht stören! ICH MEDITIERE!|Too fast. Zero thoughts.|rennt sehr schnell in die falsche Richtung
Mel|krone|spiegel|schild|gold|Alles kommt zurück! Mit Zinsen! In GOLD!/Mein Spiegel sagt Nein!|Return to sender. In gold.|wirft alles zurück, was man ihm hinwirft
Milio|kerze|laterne|feuer|flamme|Fußball! Mit Feuer! Mama hat’s erlaubt!/Kuschelig warm! Zu warm! AUA!|A tiny boy with a campfire. Aw.|spielt Fußball mit einem Lagerfeuer
Miss Fortune|piratin|foen|geschoss|kuss|Ich bin schön UND gefährlich! Und schön!/Alle in einer Reihe aufstellen! Danke! PENG!|Gorgeous. Armed. Late.|hat Lippenstift bis zu den Ohren
Mordekaiser|topf|nudelholz|hand|stein|Komm mit in MEIN Zimmer! Da ist es dunkel!/Ich bin aus Metall! Ich quietsche!|He takes people to his room. To talk.|nimmt jemanden mit in den Kleiderschrank
Morgana|hoerner|lichterkette|falle|kugel|Drei Sekunden still sitzen! EINS! ZWEI! …/Hausarrest! Für alle!|Everyone, sit. I like her.|hat Hausarrest verteilt
Naafiri|wolf|knochen|biss|knochen|Wir sind ein RUDEL! Ich bin alle!/Wau! Wau! Ich bin sehr viele Hunde!|Many dogs. One brain cell.|ist ein ganzes Rudel auf einmal
Nami|meerjungfrau|giesskanne|welle|wasser|Platsch! Ich bin eine Meerjungfrau! Im Flur!/Achtung, Welle! Wer hat die Wanne vergessen?!|A mermaid on carpet. Practical.|hat die Badewanne überlaufen lassen
Nasus|wolf|wecker|geschoss|stern|Ich hab dreihundert Stück gezählt! VIERHUNDERT!/Warte noch! Ich sammle!|He counts. For forty minutes.|haut Minions und führt Strichliste
Nautilus|eimer|anker|haken|anker|Anker frei! Upps! Das war die Gardine!/Blubb! Ich hab dich am Haken!/Wo wollen wir denn hin? HIERGEBLIEBEN!|An anchor. In a living room. Sure.|hat den Anker in die Gardine geworfen
Neeko|blume|blatt|zauber|bluete|Ich bin du! Nein, ich bin die Lampe!/Rate, wer ich bin! Ich weiß es auch nicht!|She is a lamp now. Convincing.|hat sich als Stehlampe verkleidet
Nidalee|katze|besen|wurf|speer|Ich bin eine Katze! Miau! Und jetzt ein Speer!/Von GANZ weit! Zack! Daneben!|Half cat. Fred is offended.|ist zur Hälfte Katze
Nilah|zoepfe|band|dreh|wasser|Juhu! Alles ist toll! JUHU! Und nass!/Freude! FREUDE! LACHT GEFÄLLIGST!|Unlimited joy. My personal hell.|lacht seit einer Stunde
Nocturne|geist|sichel|weg|schatten|Licht aus! Keiner sieht was! Ich auch nicht!/Buh! Ich bin dein Alptraum! Und du mein Kissen!|He turned off the lights. Thank you.|hat das Licht ausgemacht
Nunu & Willump|bommel|eiswuerfel|sprung|schneeball|Schneeball! Er wird größer! ER WIRD GRÖSSER!/Rollen! Rollen! BREMSEN!|A snowball. Indoors. Growing.|rollt einen Schneeball durch die Küche
Olaf|wikinger|nudelholz|wurf|nudelholz|Keiner hält mich auf! Auch keine Tür! AUA!/Nudelholz werfen! Nudelholz holen! Werfen!|He throws it. He fetches it. A dog.|wirft sein Nudelholz und holt es selbst wieder
Orianna|schleife|ball|strahl|ball|Aufziehen, bitte! Klick! Klick! KLICK!/Der Ball macht alles! Ich steh nur schön da!|A wind-up doll. The ball does the work.|muss alle zwei Minuten aufgezogen werden
Ornn|bart|hammer|sprung|flamme|Ich schmiede! Lasst mich! ICH SCHMIEDE!/Mein Hammer! Mein Amboss! Mein Toaster!|He makes things. Leave him alone.|hat den Toaster repariert, seitdem kann der fliegen
Pantheon|topf|besen|sprung|speer|Ich hab Brot gebacken! Und jetzt SPRING ich!/Von oben! Mit Besen!|A baker with a spear.|springt mit dem Besen vom Schrank
Poppy|zoepfe|hammer|schild|stern|Der Hammer ist größer als ich! Hilfe!/Ich such einen Helden! Bist du einer?!|Small girl. Large hammer.|wird von seinem Hammer durchs Zimmer gezogen
Pyke|taucher|gabel|haken|gabel|Ich komm aus dem Wasser! Es war die Badewanne!/Du stehst auf meiner Liste! Unter Milch!|He has a list. Bread, milk, you.|steht auf einmal in der Badewanne
Qiyana|krone|reifen|wind|wasser|Ich bin die Prinzessin! VERBEUGT EUCH!/Wasser! Stein! Busch! Ich bestimme!|A princess with a hula hoop.|verlangt, dass sich alle verbeugen
Quinn|federn|buegel|wind|feder|Mein Vogel sieht alles! Es ist ein Staubwedel!/Flieg, Staubwedel! Flieg!|Her bird is a duster.|hat dem Staubwedel einen Namen gegeben
Rakan|federn|spiegel|musik|feder|Schaut, wie ich glitzer! Und dreh! Und glitzer!/Ich bin so schön, ich brauch keinen Schild!|He is very pretty. He knows.|macht einen Auftritt, den keiner bestellt hat
Rammus|topf|topfdeckel|dreh|stachel|Okay! Okay! OKAY! Mehr sag ich nicht!/Ich roll! Aus dem Weg!|He says one word. I respect that.|rollt und sagt nur ein Wort
Rek'Sai|hai|staubsauger|falle|erde|Ich grab mich durch den Teppich!/Unten! Ich bin unten! Jetzt bin ich oben!|A shark. In the carpet.|gräbt sich durch den Teppich
Rell|helm|magnet|haken|stern|Ich hab ein Pferd aus Töpfen! Hüa!/Alles Metall zu mir! Auch die Löffel!|Every spoon in this house is stuck to her.|hat alle Löffel am Bauch kleben
Renata Glasc|monokel|parfuem|zauber|geld|Unterschreib hier! Und hier! Und dein Eis!/Ich leih dir ein Leben! Mit Zinsen!|She sells hope. With interest.|verkauft allen einen Vertrag
Renekton|krokodil|sichel|biss|zahn|Ich bin ein Krokodil! In der Badewanne!/Schnapp! Schnapp! Das war mein Schwanz!|A crocodile in a towel.|ist ein Krokodil und schlecht gelaunt
Rengar|zoepfe|gabel|sprung|knochen|Ich sitz im Busch! Ihr seht mich nicht! HIER!/Rrroar! Von hinten! Also gleich!|A big cat in a small bush.|sitzt in der Zimmerpflanze
Riven|haar|kochloeffel|dreh|stern|Mein Schwert ist kaputt! Der Löffel tut’s auch!/Hüpf! Hüpf! Hüpf! Und müde!|Broken sword. Broken sleep.|hat einen abgebrochenen Kochlöffel
Rumble|topf|klorolle|feuer|flamme|Mein Roboter ist aus Pappe! NICHT ANZÜNDEN!/Zu heiß! Zu heiß! Motor kocht!|A cardboard robot. On fire.|sitzt in einem Roboter aus Pappkartons
Ryze|kapuze|buch|falle|rune|Ich hab die Rolle! Welche Rolle?! KLOROLLE!/Alle in den Käfig! Ich zaubere!|He carries a scroll. It’s toilet paper.|bewacht eine Rolle Klopapier
Samira|augenklappe|foen|dreh|stern|Zu einfach! Noch eine Drehung! Noch eine! HUI!/Schaut her! Freihändig!|She does it with style. Too much style.|macht alles freihändig und fällt dabei hin
Sejuani|wikinger|wolle|sprung|schnee|Ich reite ein Wildschwein! Es ist James!/Eiskalt! Und ohne Jacke!|She rides a pig. James resigned.|sitzt auf einem Wildschwein aus Stoff
Senna|kapuze|laterne|strahl|schatten|Nebel! Überall Nebel! Wer hat gekocht?!/Meine Kanone ist länger als der Flur!|Her gun has its own postcode.|hat eine Kanone, die nicht durch die Tür passt
Seraphine|headset|mikrofon|musik|note|Laaaa! Alle mitsingen! LAAAAA!/Ich hör eure Herzen! Eins knurrt!/Zugabe! Ich hab noch gar nicht angefangen!|She sings about feelings. All of them.|gibt ein Konzert, das keiner bestellt hat
Sett|wolf|handschuh|hand|stern|Ich bin der Boss! Mama hat’s gesagt!/Komm her! Ich werf dich! Ganz lieb!|A tough guy who calls his mum.|boxt und ruft danach seine Mama an
Shaco|narr|kiste|klon|kiste|Hihihi! Ich bin hinter dir! Vor dir! IN DER KISTE!/Welcher bin ich? Ich weiß es nicht mehr!|A clown. In a box. No.|wohnt jetzt in einer Kiste
Shen|maske|kochloeffel|schild|stern|Ninja! Aber ein ruhiger! PSSST!/Ich beschütze alle! Mit einem Kochlöffel!|A calm ninja. Finally, manners.|sitzt ganz still und ist ein Ninja
Shyvana|drachenbaby|foen|feuer|flamme|Ich bin zur Hälfte Drache! Unten rum!/Fauch! Entschuldigung! Mundgeruch!|Half dragon. Half morning breath.|ist halb Drache und halb müde
Singed|monokel|sprueher|wolke|gift|Lauft mir nicht nach! Sag ich doch!/Es riecht! Das bin ich! Mit ABSICHT!|Do not follow him. Do not smell him.|riecht streng und läuft immer weiter
Sion|topf|nudelholz|sprung|stein|Ich renn! Ich kann nicht lenken! WAND!/Ich bin schon tot! Und trotzdem hier!|He runs. Walls happen.|rennt geradeaus, bis eine Wand kommt
Sivir|krone|reifen|wurf|bumerang|Wirf den Reifen! Er kommt zurück! DUCKEN!/Das kostet extra!|Pay first. Then she ducks.|wirft einen Hula-Hoop und will Geld dafür
Skarner|kaefer|schere|hand|stachel|Ich bin ein Skorpion! Mit Wäscheklammern!/Mitkommen! Du bist aufgespießt!|A scorpion with clothes pegs.|hat Wäscheklammern an den Pfoten
Smolder|drachenbaby|taschentuch|feuer|flamme|Hatschi! Das Sofa brennt! MAMAAA!/Ich bin ein Baby! Mit Feuer!|A baby dragon with a cold.|hat geniest, jetzt ist der Vorhang weg
Sona|zoepfe|gitarre|musik|note|Ich darf nicht reden! Das ist SEHR SCHWER!/Kling! Klang! Alle tanzen! SOFORT!|She doesn’t speak. My favourite.|spielt auf einem Nudelsieb
Soraka|einhorn|banane|wurf|stern|Hier, eine Banane! Und ein Stern! AUF DEN KOPF!/Ich heile euch! Alle! Nur mich nicht!|Healing by banana. Science.|verteilt Bananen gegen alles
Swain|dreispitz|spazierstock|hand|kraehe|Ich hab das geplant! ALLES! Außer das!/Fliegt, meine Krähen! Es sind Staubwedel!|He planned this. He says that a lot.|hat eine Taube und nennt sie General
Sylas|haar|lichterkette|haken|kette|Deine Fähigkeit gehört jetzt MIR! Und dein Keks!/Ketten! Mit Lämpchen dran!|He steals everything. Even lines.|hat sich in der Lichterkette verfangen
Syndra|knoten|ball|wurf|kugel|Fünf Kugeln! Sechs! SIEBEN! Wohin damit?!/Ich bin mächtig! Und ich hab BÄLLE!|So much power. So many balls.|jongliert mit sieben Bällen
Tahm Kench|zylinder|gabel|biss|zunge|Darf ich dich kurz probieren? Danke! HAPS!/Rein in den Mund! Raus aus dem Mund!/Ich sammle Freunde! Im Bauch!|He eats people. Politely.|hat jemanden aus Versehen im Mund
Taliyah|stirnband|stein|wurf|stein|Ich surfe auf dem Teppich! JUHUU!/Steine! Noch mehr Steine! Aua, mein Fuß!|She throws rocks. Fair enough.|surft auf dem Teppich
Talon|kapuze|gabel|weg|gabel|Hopp! Über den Schrank! Hopp! Über Dario!/Ich bin der Schatten! Von einer Gabel!|He jumps over furniture. Rude.|klettert über alle Möbel
Taric|kristallkrone|spiegel|schild|kristall|Ich glitzere! Und ihr dürft gucken!/Edelsteine! Für alle! Umarmung!|He sparkles. I need sunglasses.|glitzert so sehr, dass keiner was sieht
Teemo|pilzhut|pilz|falle|pilz|Hihihi! Da liegt ein Pilz! Da auch! ÜBERALL!/Ich bin süß! Ich bin BÖSE! Ich bin süß!|Cute. Evil. Mushrooms.|hat überall Pilze versteckt
Thresh|laterne|laterne|haken|kette|Klick mal auf die Laterne! KLICK! WARUM KLICKT KEINER?!/Hihi! Hab dich! Mit der Lichterkette!/Kommst du freiwillig? Nein? Schwupp!|Nobody clicks his lantern. I feel that.|wartet, dass jemand auf die Laterne klickt
Tristana|bommel|klorolle|sprung|ball|Hopp! Mit Kanone! HOPP!/Bumm! Ich bin weiter hinten gelandet!|Tiny. Loud. Airborne.|hat sich selbst in die Luft geschossen
Trundle|haar|eiszapfen|biss|eis|Ich bin der König! Der Trolle! Unter der Treppe!/Haps! Schmeckt nach Teppich!|King of under the stairs.|wohnt unter der Treppe und ist König
Tryndamere|wikinger|kochloeffel|dreh|stern|Ich sterb nicht! ICH STERB EINFACH NICHT!/Wut! WUUUT! Und Hunger!|He simply refuses to lie down.|weigert sich, umzufallen
Twisted Fate|cowboy|karten|wurf|karte|Zieh eine Karte! Nein, nicht DIE!/Rot, blau, gelb … GELB! Ha! Sitz!|Pick a card. It’s always the gold one.|hat die Karten gezinkt, aber falsch
Twitch|maus|sprueher|weg|gift|Ich war das nicht! Ich riech nur so!/Pssst! Ich bin unsichtbar und STINKE!|A rat. A smelly one. No.|versteckt sich in der Mülltonne
Udyr|wolf|handschuh|sprung|stern|Bär! Nein, Vogel! Nein, Bär! NEIN, HUNGER!/Roar! Piep! Muh! Ich kann alle!|He is every animal. Badly.|macht Tiergeräusche und verwechselt sie
Urgot|topf|klorolle|haken|stein|Ich hab sechs Beine! Eins ist ein Stuhl!/Komm in den Mixer! Kleiner Scherz!|Half man. Half kitchen appliance.|hat Stuhlbeine angeklebt
Varus|haar|buegel|geschoss|pfeil|Ich ziele … ich ziele … ICH ZIELE NOCH!/Ein GROSSER Pfeil! Da! Vorbei!|He aims for hours. He misses in one.|zielt seit zehn Minuten
Vayne|sonnenbrille|buegel|weg|pfeil|Rolle! Und noch eine Rolle! Mir ist schlecht!/An die Wand mit dir! Und ein Bild dazu!|Sunglasses at night. Of course.|macht Purzelbäume und trägt nachts Sonnenbrille
Veigar|zauberhut|strohhalm|falle|kugel|ICH BIN NICHT KLEIN! ICH BIN WEIT WEG!/Ich bin BÖSE! Böse! Wer lacht da?!/Alle in den Käfig! Und ich bin GROSS!|Tiny hat. Huge ego.|ist sehr böse und sehr klein
Vel'Koz|auge|lampe|strahl|licht|Ich lerne dich! Halt still! ZAPP!/Interessant! Es hat geschrien!|It studies us. One star.|hat ein Auge und sehr viele Fragen
Vex|kapuze|regenwolke|welle|schatten|Alle sollen aufhören zu lächeln! SOFORT!/Freude? Igitt! Ab in den Schatten!|Finally someone who gets it.|hat die Sonne abgeklebt
Vi|haar|handschuh|hand|stern|Klopf, klopf! Ich hab keine Hand frei! RUMMS!/Zwei Topfhandschuhe! Und keine Geduld!|Oven gloves of justice.|boxt mit Topfhandschuhen
Viego|krone|kochloeffel|weg|schatten|Wo ist meine Frau?! BERNI?! Ach, da!/Ich weine! In einem schönen Mantel!|He misses his wife. Loudly.|weint in einen sehr schönen Mantel
Viktor|maske|lampe|strahl|blitz|Ich bau dich um! Aus Alufolie!/Zapp! Verbesserung! Du bist jetzt ein Toaster!|He upgrades people. With foil.|hat sich in Alufolie eingepackt
Vladimir|knoten|erdbeere|wolke|herz|Ich bin eine Pfütze! Aus Tomatensaft!/Rot! Alles rot! Es ist Ketchup!|He is a puddle. With good hair.|liegt als Ketchup-Pfütze auf dem Boden
Volibear|blitz|gong|sprung|blitz|Ich bin ein Bär! Mit GEWITTER!/Donner! Das war mein Magen!|A bear with weather.|ist ein Bär mit eigenem Gewitter
Warwick|wolf|knochen|biss|knochen|Ich riech dich! Du riechst nach Leberwurst!/Awuuu! Ich jag dich! Bis zur Küche!|He smells fear. And sausages.|hat die Leberwurst gefunden
Wukong|affe|spazierstock|klon|banane|Ich bin da! Nein, das ist ein Kissen!/Hihi! Reingelegt! Affenstark!|A monkey and his decoy. The decoy is nicer.|hat ein Kissen als Doppelgänger aufgestellt
Xayah|federn|feder|wurf|feder|Federn hin! Federn ZURÜCK! Pieks!/Ich lieb dich! Nicht dich! IHN!|Throws feathers. Loves one idiot.|zieht überall Federn aus den Kissen
Xerath|knoten|lichterkette|strahl|blitz|Ich sitz GANZ weit hinten! Und SCHIESS!/Aus dem Nachbarzimmer! ZAPP!/Ich komm nicht näher! Ich ZIELE!|He fights from the next room.|schießt aus dem Nachbarzimmer
Xin Zhao|topf|besen|sprung|stern|Eins! Zwei! Drei! Hoch mit dir!/Ich komm angerannt! Mit Besen!|Three pokes. Very rude.|piekst alle dreimal mit dem Besen
Yasuo|knoten|kochloeffel|wind|wind|Ein Sturm! Hier drinnen! Festhalten!/Ich lauf vor! Alle anderen: auch!/Wind! Wand! Windwand!|Zero kills, full confidence.|läuft allein nach vorne und nennt das Plan
Yone|maske|kochloeffel|dreh|wind|Zwei Schwerter! Zwei Löffel! ZWEI Suppen!/Ich bin gleich wieder da! ZACK! Da bin ich!/Mein Bruder hat angefangen!|He left his body. It went for tea.|ist kurz aus sich rausgegangen
Yorick|kapuze|schaufel|falle|geist|Ich buddel! Ich hab lauter kleine Freunde!/Der Zaun bleibt! Ich hab ihn gegossen!|He digs. He mourns. Same, honestly.|gräbt im Blumentopf
Yunara|knoten|kette|geschoss|kugel|Perlen! Überall Perlen! Wer hat die Kette zerrissen?!/Ommm! Und ZACK!|Prayer beads, thrown with love.|hat eine Perlenkette zerrissen
Yuumi|katze|buch|weg|herz|Ich sitz jetzt auf deinem Kopf! Miau!/Ich mach nix! Ich bin eine KATZE!/Trag mich! Danke! Schneller!|She sits. You work. Genius.|klebt an jemandem und macht nichts
Zaahen|hoerner|besen|haken|stern|Ich bin zwei in einem! Wie Shampoo!/Rauf! Runter! Zack! Noch mal!|Two souls. One broom.|streitet mit seinem eigenen Besen
Zac|frosch|wackelpudding|sprung|spucke|Ich bin Wackelpudding! Boing! BOING!/Ich spring vom Balkon! Ist weich!|He is dessert.|ist Wackelpudding und hüpft
Zed|maske|gabel|klon|gabel|Das war mein Schatten! Der hat auch Hunger!/Zack! Ich bin hinter dir! Jetzt vorne!|His shadow does the dishes.|streitet sich mit seinem Schatten
Zeri|haar|wasserpistole|geschoss|blitz|Bzzzt! Ich bin eine Batterie! ANFASSEN VERBOTEN!/Schnell! Schneller! Akku leer!|A battery with legs.|hat zu lange an der Steckdose gestanden
Ziggs|topf|wecker|wurf|bombe|Bumm! Bumm! Hihi! BUMM!/Der Wecker tickt! Alle raus! ALLE RAUS!|He likes bombs. He likes nothing else.|hat zehn Wecker auf einmal gestellt
Zilean|bart|wecker|falle|wecker|Ich kenn die Zukunft! Es gibt Suppe!/Tick! Tack! Wo ist meine Brille?!|He knows the future. It’s soup.|hat die Uhr auf dem Rücken und vergisst alles
Zoe|zoepfe|ball|schlaf|stern|Hihi! Schlaf ein! Eins, zwei, SCHNARCH!/Hopp durchs Loch! Hopp zurück!/Kuchen? KUCHEN! Und ein Stern in dein Gesicht!|A child with a portal. Send her home.|kichert und schmeißt mit Sternen
Zyra|bluetenkrone|giesskanne|falle|bluete|Meine Blumen beißen! Gießen auf eigene Gefahr!/Wachst! Wachst! Nicht SO schnell!|Her plants bite. Mine just die.|hat fleischfressende Topfpflanzen aufgestellt`;
export const ROLLEN = {};
for (const z of L.trim().split("\n")) { const [name, kopf, hand, art, flug, ruf, en, kl] = z.split("|"); ROLLEN[name] = { name, kopf, hand, art, flug, ruf: ruf.split("/"), en: en.split("/"), kl }; }
// Neue Champions, für die es noch keine Rolle gibt
export const rolleVon = (name) => ROLLEN[name] || { name, kopf: "topf", hand: "kochloeffel", art: "geschoss", flug: "stern", ruf: [`Ich bin ${name}! Glaub ich!`, "Ich bin neu hier! Wo ist die Bühne?!"], en: ["New role. Nobody told me the plot."], kl: "hat seine Rolle erst heute bekommen" };
