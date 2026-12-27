// Holt erst den gemeinsamen Spielstand und startet dann die App.
import { bereit } from "./stand.js";
await bereit();
await import("./app.js");
