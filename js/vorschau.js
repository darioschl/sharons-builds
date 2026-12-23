// Zum Ausprobieren: Mit ?vorschau in der Adresse gehen die Geschenke sofort auf, mit ?vorschau=60 sind schon 60 Drachen da.
// Gespeichert wird dabei nichts, beim Neuladen ist alles wieder zu.
export const vorschau = new URLSearchParams(globalThis.location?.search || "").get("vorschau");
export const probe = vorschau !== null;
