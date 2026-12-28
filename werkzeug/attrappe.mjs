// Damit sich die Teile der App auch ohne Browser prüfen lassen: eine leere Seite und ein leerer Speicher. Muss vor allem anderen geladen werden.
const attrappe = { addEventListener() {}, querySelector: () => ({}), dataset: {} };
globalThis.document ??= { getElementById: () => attrappe, addEventListener() {}, createElement: () => ({}) }; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
