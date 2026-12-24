// Eigene gezeichnete Symbole als Ersatz, falls ein Originalbild fehlt.
const BOOT='M16 8h12v18l12 6v7H14V20z';
export const SYMBOLE = {
"Celestial Opposition":'M24 15a9 9 0 1 0 .1 0zM24 4v5M24 39v5M4 24h5M39 24h5M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4',
"Zaz'Zak's Realmspike":'M24 4l8 20-8 20-8-20zM16 24h16M7 14l4 6M41 14l-4 6',
"Hextech Rocketbelt":'M24 4c7 6 9 14 7 24H17C15 18 17 10 24 4zM17 22l-7 8v6l8-5M31 22l7 8v6l-8-5M24 14a3 3 0 1 0 .1 0zM20 34l-2 8M28 34l2 8M24 34v10',
"Ionian Boots of Lucidity":BOOT+'M8 14h5M6 20h7M9 26h4',
"Sorcerer's Shoes":BOOT+'M36 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z',
"Mercury's Treads":BOOT+'M38 5l-5 9h7l-5 9',
"Plated Steelcaps":BOOT+'M16 14h12M16 20h12M24 32l-10 1M31 28l-3 11',
"Stormsurge":'M14 24a8 8 0 0 1 1-16c4-6 15-5 17 2 9 0 10 13 1 14M26 18l-8 13h9l-5 13',
"Shadowflame":'M24 4c3 9 13 13 13 25a13 13 0 0 1-26 0c0-6 4-9 5-14 3 2 4 4 4 7 4-5 5-11 4-18zM24 28c3 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8z',
"Rabadon's Deathcap":'M4 38c12 5 28 5 40 0-3-3-7-4-10-5-1-11-3-19 3-25-12-3-19 4-23 25-3 1-7 2-10 5zM14 31c6 2 13 2 20 0',
"Void Staff":'M10 44l18-22M31 5a11 11 0 1 0 .1 0zM31 11a5 5 0 1 0 .1 0z',
"Luden's Echo":'M24 20a4 4 0 1 0 .1 0zM14 14a14 14 0 0 0 0 20M34 14a14 14 0 0 1 0 20M8 8a22 22 0 0 0 0 32M40 8a22 22 0 0 1 0 32',
"Liandry's Torment":'M24 5c9 6 15 13 15 22a15 15 0 0 1-30 0c0-9 6-16 15-22zM17 24h5M26 24h5M20 34h8',
"Blackfire Torch":'M20 44h8l3-20H17zM24 4c2 6 8 8 8 14a8 8 0 0 1-16 0c0-5 3-7 3-10 3 1 5-1 5-4z',
"Rylai's Crystal Scepter":'M12 44l16-22M31 5l9 9-9 12-9-9zM22 17l18-3',
"Imperial Mandate":'M24 5l5 9 10 2-7 8 1 11-9-4-9 4 1-11-7-8 10-2zM24 31v12M17 43h14',
"Zeke's Convergence":'M24 5c-14 8-14 30 0 38 14-8 14-30 0-38zM5 24c8-14 30-14 38 0-8 14-30 14-38 0z',
"Locket of the Iron Solari":'M10 4c0 9 6 13 14 13S38 13 38 4M24 17l12 9-5 16H17l-5-16zM24 25v9M20 29h8',
"Knight's Vow":'M24 4l17 6c0 17-6 27-17 34C13 37 7 27 7 10zM24 17a6 6 0 1 0 .1 0z',
"Thornmail":'M14 8l5 4h10l5-4 6 9-5 5v20H13V22l-5-5zM24 18v5M24 29v5M18 26h-3M33 26h-3M8 32l-4 3M40 32l4 3',
"Arcane Comet":'M32 28a9 9 0 1 0 .1 0zM25 31L6 12M31 27L20 6M23 38L5 27',
"Electrocute":'M28 4L10 27h13l-4 17 19-24H25z',
"Aftershock":'M5 32h9l4-8 6 14 6-20 4 14h9M12 14l4 4M24 6v6M36 14l-4 4',
"Manaflow Band":'M24 6c8 11 13 17 13 24a13 13 0 0 1-26 0c0-7 5-13 13-24z',
"Transcendence":'M10 22l14-14 14 14M10 34l14-14 14 14',
"Scorch":'M24 5c3 9 13 13 13 25a13 13 0 0 1-26 0c0-9 9-13 13-25z',
"Biscuit Delivery":'M24 7a17 17 0 1 0 .1 0zM18 18v.1M30 17v.1M17 30v.1M31 30v.1M24 24v.1',
"Cosmic Insight":'M24 5l5 14 14 5-14 5-5 14-5-14-14-5 14-5z',
"Taste of Blood":'M10 8h28M15 8l4 18 4-18M25 8l4 18 4-18M24 34c4 5 4 9 0 9s-4-4 0-9z',
"Grisly Mementos":'M24 6c10 0 16 6 16 15 0 6-3 9-6 11v8H14v-8c-3-2-6-5-6-11C8 12 14 6 24 6zM17 20v3M31 20v3M21 40v-5M27 40v-5',
"Ultimate Hunter":'M24 9a15 15 0 1 0 .1 0zM24 3v12M24 33v12M3 24h12M33 24h12',
"Font of Life":'M24 42C10 32 5 25 5 17c0-10 14-13 19-3 5-10 19-7 19 3 0 8-5 15-19 25zM24 19v12M18 25h12',
"Bone Plating":'M24 4l17 6c0 17-6 27-17 34C13 37 7 27 7 10zM15 18h18M16 26h16',
"Unflinching":'M4 40l14-26 7 12 5-8 14 22zM18 14l0-8h8l-3 3 3 3h-8',
"Cheap Shot":'M38 6L20 28M10 24l14 14M17 31L7 41M38 6l-3 14-11 12M38 6l-14 3-9 13'
};

// Farben der Item-Symbole, hell nach dunkel
export const FARBEN = {
  "Zaz'Zak's Realmspike": ["#8a5be0", "#43209a"],
  "Celestial Opposition": ["#4fb0ea", "#1b5da6"],
  "Hextech Rocketbelt": ["#ff7d47", "#b8331f"],
  "Ionian Boots of Lucidity": ["#6f8ff2", "#3044a6"],
  "Sorcerer's Shoes": ["#a46bea", "#5a2aa2"],
  "Mercury's Treads": ["#35b49b", "#12685a"],
  "Plated Steelcaps": ["#8d97a9", "#434c5c"],
  "Stormsurge": ["#3da2ff", "#1545b4"],
  "Shadowflame": ["#e8467f", "#7c144f"],
  "Rabadon's Deathcap": ["#8d60f0", "#3f1d9c"],
  "Void Staff": ["#c353e2", "#5d1486"],
  "Luden's Echo": ["#2dc2df", "#0e6791"],
  "Liandry's Torment": ["#d0508a", "#5e1550"],
  "Blackfire Torch": ["#5a7be8", "#232a7a"],
  "Rylai's Crystal Scepter": ["#58c8e8", "#1c6a96"],
  "Imperial Mandate": ["#e0b04a", "#8a5a12"],
  "Zeke's Convergence": ["#5fa2e4", "#284a98"],
  "Locket of the Iron Solari": ["#f0b63c", "#a5620e"],
  "Knight's Vow": ["#db8c4c", "#883d18"],
  "Thornmail": ["#c65c4b", "#6a1e1b"]
};

// Runenbäume mit ihren Farben aus dem Spiel
export const BAEUME = [
  { name: "Zauberei", farbe: "#5b62d6", runen: ["Arcane Comet", "Manaflow Band", "Transcendence", "Scorch"] },
  { name: "Inspiration", farbe: "#1f8394", runen: ["Biscuit Delivery", "Cosmic Insight"] },
  { name: "Dominanz", farbe: "#c23a44", runen: ["Electrocute", "Taste of Blood", "Grisly Mementos", "Ultimate Hunter", "Cheap Shot"] },
  { name: "Entschlossenheit", farbe: "#2f8a4c", runen: ["Aftershock", "Font of Life", "Bone Plating", "Unflinching"] }
];
