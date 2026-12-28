// Ist heute ein Quatsch-Feiertag? node werkzeug/zeitung/festtag.mjs [JJJJ-MM-TT]
import "./stummel.mjs";
const { FESTE, festAm } = await import("../../js/festtag.js"), { heute } = await import("../../js/kurier.js"), tag = process.argv[2] || heute(), id = festAm(tag);
console.log(id ? `${FESTE[id].name}. In der App steht: ${FESTE[id].gruss.map((x) => x.join(" ")).join(" / ")}` : "Heute ist kein Feiertag.");
