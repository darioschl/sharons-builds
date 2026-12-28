// Die beweglichen Teile der Kuscheltiere, in Malreihenfolge. Raster je Tier 1000 breit wie in puppen.js.
// l: Lage und Größe des Bildes, p: Drehpunkt, an: hängt an einem anderen Teil. Entsteht beim Zerlegen der Zeichnungen.
export const GELENKE = {
  berni: { h: 1332, t: [{ n:  "kopf", l:  [366, -16, 523, 502], p:  [590, 385] }, { n:  "arml", l:  [-16, 275, 473, 264], p:  [372, 432] }, { n:  "armr", l:  [714, 407, 302, 289], p:  [790, 520] }, { n:  "bein", l:  [598, 1012, 279, 336], p:  [735, 1085] }, { n:  "rumpf", l:  [177, 309, 696, 1014] }] },
  polina: { h: 1145, t: [{ n:  "armr", l:  [555, 602, 380, 312], p:  [655, 770] }, { n:  "rumpf", l:  [21, 205, 777, 914] }, { n:  "kopf", l:  [543, 21, 436, 471], p:  [655, 400] }] },
  pandoria: { h: 1214, t: [{ n:  "armr", l:  [505, 588, 320, 302], p:  [610, 735] }, { n:  "rumpf", l:  [175, 407, 541, 786] }, { n:  "kopf", l:  [214, 141, 457, 498], p:  [455, 600] }] },
  teddy: { h: 1512, t: [{ n:  "rumpf", l:  [-16, 518, 1032, 1011] }, { n:  "kopf", l:  [146, -16, 768, 725], p:  [540, 650] }] },
  jamescharlie: { h: 1418, t: [{ n:  "arml", l:  [93, 580, 262, 479], p:  [255, 690] }, { n:  "rumpf", l:  [73, 518, 914, 916] }, { n:  "kopf", l:  [-16, -16, 891, 780], p:  [500, 690] }, { n:  "armr", l:  [734, 755, 282, 441], p:  [800, 850] }] },
  koalaberni: { h: 964, t: [{ n:  "rumpf", l:  [145, 348, 718, 632] }, { n:  "kopf", l:  [204, 21, 612, 538], p:  [505, 520] }, { n:  "ohrl", l:  [-16, -16, 341, 439], p:  [262, 240], an:  "kopf" }, { n:  "ohrr", l:  [721, -16, 295, 439], p:  [770, 250], an:  "kopf" }] },
  brownie: { h: 823, t: [{ n:  "schwanz", l:  [825, 266, 184, 214], p:  [905, 375] }, { n:  "beinvr", l:  [361, 584, 255, 236], p:  [480, 655] }, { n:  "beinhl", l:  [604, 595, 254, 234], p:  [740, 660] }, { n:  "rumpf", l:  [130, 59, 886, 779] }, { n:  "kopf", l:  [-16, -16, 546, 536], p:  [400, 330] }, { n:  "beinvl", l:  [130, 500, 348, 339], p:  [375, 590] }, { n:  "beinhr", l:  [718, 468, 298, 341], p:  [830, 560] }] },
  twi: { h: 1016, t: [{ n:  "rumpf", l:  [21, 25, 957, 968] }] }
};
