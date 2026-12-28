// Damit sich die Module der App auch ohne Browser laden lassen
globalThis.document ??= { getElementById: () => ({ addEventListener() {}, querySelector: () => ({}), dataset: {} }), addEventListener() {}, createElement: () => ({}) };
globalThis.localStorage ??= { getItem: () => null, setItem() {} }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
