// Legendäre, mythische und geheime Karten schimmern dort, wo der Finger sie berührt, und kippen ein kleines Stück mit.
import { klinge } from "./toene.js";
const EDEL = ".karte.s-legendaer,.karte.s-mythisch,.karte.s-geheim";
let dran = null, funkelte = 0;
const los = () => { if (!dran) return; dran.classList.remove("beruehrt"); dran.style.removeProperty("--kx"); dran.style.removeProperty("--ky"); dran = null; };
function beruehrt(e) {
  const k = e.target.closest?.(EDEL); if (k !== dran) los(); if (!k || k.classList.contains("ruecken")) return;
  if (!k.querySelector(".k-schimmer")) k.querySelector(".k-innen").insertAdjacentHTML("beforeend", '<i class="k-schimmer"></i>');
  const r = k.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
  k.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`); k.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`); k.style.setProperty("--kx", `${((0.5 - y) * 13).toFixed(1)}deg`); k.style.setProperty("--ky", `${((x - 0.5) * 15).toFixed(1)}deg`); k.classList.add("beruehrt"); dran = k;
  if (e.type === "pointerdown" && e.timeStamp - funkelte > 1500) { funkelte = e.timeStamp; klinge("glitzer", 0.3, 1.1)?.catch?.(() => {}); }
}
if (globalThis.document?.documentElement) { for (const a of ["pointerdown", "pointermove"]) document.addEventListener(a, beruehrt, { passive: true }); for (const a of ["pointerup", "pointercancel"]) document.addEventListener(a, (e) => { if (e.pointerType !== "mouse") setTimeout(los, 260); }); document.addEventListener("pointerleave", los); }
