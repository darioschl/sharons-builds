// Fragen an Twi: über den eigenen Dienst oder direkt in Claude.
import { AN, rufe } from "./dienst.js";
import { rolle } from "./auftrag.js";

export const KANN_FRAGEN = AN || !!window.claude?.use;
export async function frage(text, verlauf, wissen, signal) {
  const nachrichten = [...verlauf.map((n) => ({ role: n.von === "ich" ? "user" : "assistant", content: n.text })), { role: "user", content: text }];
  if (AN) return (await rufe("frage", { signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ nachrichten, wissen }) })).text;
  const sample = await window.claude.use("sample").catch(() => null);
  if (!sample) throw { code: "not_granted" };
  nachrichten[0] = { ...nachrichten[0], content: `${rolle(wissen)}\n\n${nachrichten[0].content}` };
  return (await sample(nachrichten, { signal, cache: false })).text;
}
