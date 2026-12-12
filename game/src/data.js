// TIDEBINDER content tables: every card, relic, foe and event in the game.
// Counts are real data, verified by tools/count-content.mjs outside the game.

export const FAMILIES = {
  riptide: { label: "Riptide", color: "#18b7c4", dark: "#075e6b", icon: "🌊" },
  knotward: { label: "Knotward", color: "#c98a4b", dark: "#6e451d", icon: "🪢" },
  lantern: { label: "Lantern Wake", color: "#f2b63c", dark: "#8a5a08", icon: "🏮" },
  abyssal: { label: "Abyssal Oath", color: "#8b5cf6", dark: "#46237d", icon: "🐙" },
};

// [name, family, rarity, cost, icon, text, effect, tide]
// effect keys: dmg, hits, block, draw, energy, heal, gold, all, exhaust,
//   soaked, barnacled, reef, weak, vulnerable, strength, retain, potion
const CARD_ROWS = [
  ["Riptide", "riptide", "common", 1, "🌊", "Deal 7 damage.", { dmg: 7 }, "flow"],
  ["Coral Lance", "riptide", "common", 1, "🪸", "Deal 6 damage. Apply 1 Reef.", { dmg: 6, reef: 1 }, ""],
  ["Harpoon Cast", "riptide", "common", 1, "🎣", "Deal 8 damage.", { dmg: 8 }, ""],
  ["Breaker Swing", "riptide", "common", 2, "⚓", "Deal 13 damage.", { dmg: 13 }, "flow"],
  ["Salt Spray", "riptide", "common", 1, "🧂", "Deal 4 to ALL. Apply 1 Soaked.", { dmg: 4, all: 1, soaked: 1 }, ""],
  ["Twin Currents", "riptide", "uncommon", 1, "🌀", "Deal 4 damage twice.", { dmg: 4, hits: 2 }, "flow"],
  ["Undertow", "riptide", "uncommon", 1, "🕳️", "Deal 5. Enemy loses 2 Strength.", { dmg: 5, weak: 2 }, "ebb"],
  ["Spear of Shoals", "riptide", "uncommon", 2, "🔱", "Deal 10. Draw 1.", { dmg: 10, draw: 1 }, ""],
  ["Whirlpool Edge", "riptide", "uncommon", 2, "🌪️", "Deal 7 to ALL enemies.", { dmg: 7, all: 1 }, "flow"],
  ["Keelbreaker", "riptide", "rare", 2, "🚢", "Deal 18. Exhaust.", { dmg: 18, exhaust: 1 }, ""],
  ["Maelstrom", "riptide", "rare", 3, "🌀", "Deal 12 to ALL. Apply 2 Soaked.", { dmg: 12, all: 1, soaked: 2 }, "flow"],
  ["Captain's Cutlass", "riptide", "uncommon", 1, "🗡️", "Deal 6. Gain 1 Energy if FLOW.", { dmg: 6, tideEnergy: 1 }, "flow"],
  ["Sharkline", "riptide", "common", 0, "🦈", "Deal 3 damage. Draw 1.", { dmg: 3, draw: 1 }, ""],
  ["Reef Rake", "riptide", "common", 1, "🦀", "Deal 5. Apply 2 Reef.", { dmg: 5, reef: 2 }, "ebb"],
  ["Storm Surge", "riptide", "rare", 2, "⛈️", "Deal 9 twice. Exhaust.", { dmg: 9, hits: 2, exhaust: 1 }, "flow"],
  ["Glass Wave", "riptide", "uncommon", 1, "🪟", "Deal 9. Take 2 damage.", { dmg: 9, self: 2 }, ""],
  ["Drowning Bell", "riptide", "rare", 2, "🔔", "Deal 11. Apply 2 Vulnerable.", { dmg: 11, vulnerable: 2 }, "ebb"],
  ["Foam Dagger", "riptide", "common", 0, "🫧", "Deal 4 damage.", { dmg: 4 }, "flow"],
  ["Knotward", "knotward", "common", 1, "🪢", "Gain 8 Block.", { block: 8 }, "ebb"],
  ["Hull Plating", "knotward", "common", 1, "🛡️", "Gain 7 Block. Draw 1.", { block: 7, draw: 1 }, ""],
  ["Anchor Drop", "knotward", "common", 2, "⚓", "Gain 14 Block.", { block: 14 }, "ebb"],
  ["Rope Trick", "knotward", "common", 0, "🧵", "Gain 4 Block.", { block: 4 }, ""],
  ["Barnacle Shell", "knotward", "uncommon", 1, "🐚", "Gain 6 Block. Apply 2 Barnacled.", { block: 6, barnacled: 2 }, "ebb"],
  ["Tidewall", "knotward", "uncommon", 2, "🧱", "Gain 11 Block. +4 in EBB.", { block: 11, tideBlock: 4 }, "ebb"],
  ["Net Snare", "knotward", "uncommon", 1, "🕸️", "Apply 2 Weak. Gain 5 Block.", { weak: 2, block: 5 }, ""],
  ["Iron Rigging", "knotward", "uncommon", 1, "⛓️", "Gain 9 Block. Retain.", { block: 9, retain: 1 }, ""],
  ["Harbor Aegis", "knotward", "rare", 2, "🏰", "Gain 16 Block. Heal 3.", { block: 16, heal: 3 }, "ebb"],
  ["Shipshape", "knotward", "common", 1, "🧭", "Gain 5 Block. Gain 1 Energy.", { block: 5, energy: 1 }, ""],
  ["Sailcloth Guard", "knotward", "common", 1, "⛵", "Gain 8 Block.", { block: 8 }, "flow"],
  ["Counterweight", "knotward", "uncommon", 1, "⚖️", "Gain Block equal to enemy intent.", { blockIntent: 1 }, ""],
  ["Mooring Lines", "knotward", "rare", 1, "🪝", "Gain 10 Block. Draw 2. Exhaust.", { block: 10, draw: 2, exhaust: 1 }, "ebb"],
  ["Coral Bulwark", "knotward", "uncommon", 2, "🪸", "Gain 12 Block. Apply 1 Reef to ALL.", { block: 12, reef: 1, all: 1 }, ""],
  ["Weather Eye", "knotward", "common", 1, "👁️", "Gain 6 Block. Scry: draw 1.", { block: 6, draw: 1 }, "flow"],
  ["Ballast Shift", "knotward", "rare", 0, "🪨", "Gain 7 Block. Exhaust.", { block: 7, exhaust: 1 }, "ebb"],
  ["Portside Parry", "knotward", "common", 1, "🤺", "Gain 7 Block. Deal 3.", { block: 7, dmg: 3 }, ""],
  ["Lifeline Toss", "knotward", "uncommon", 1, "🛟", "Gain 6 Block. Heal 2. Draw 1.", { block: 6, heal: 2, draw: 1 }, "flow"],
  ["Lantern Wake", "lantern", "common", 1, "🏮", "Draw 2 cards.", { draw: 2 }, "flow"],
  ["Chart the Deep", "lantern", "common", 1, "🗺️", "Draw 1. Gain 1 Energy.", { draw: 1, energy: 1 }, ""],
  ["Storm Sail", "lantern", "uncommon", 1, "⛵", "Gain 2 Energy. Exhaust.", { energy: 2, exhaust: 1 }, "flow"],
  ["Signal Flare", "lantern", "common", 0, "✨", "Apply 1 Vulnerable. Draw 1.", { vulnerable: 1, draw: 1 }, ""],
  ["Navigator's Eye", "lantern", "uncommon", 1, "🧭", "Draw 3. Discard nothing.", { draw: 3 }, "ebb"],
  ["Gull Scout", "lantern", "common", 0, "🕊️", "Draw 1. Gain 4 Gold.", { draw: 1, gold: 4 }, "flow"],
  ["Rum Ration", "lantern", "common", 1, "🍶", "Heal 5. Exhaust.", { heal: 5, exhaust: 1 }, ""],
  ["Brass Compass", "lantern", "uncommon", 1, "🧭", "Gain 1 Energy. Draw 1.", { energy: 1, draw: 1 }, "ebb"],
  ["Lighthouse Beam", "lantern", "rare", 2, "🗼", "Draw 3. Gain 1 Energy.", { draw: 3, energy: 1 }, "flow"],
  ["Tide Table", "lantern", "uncommon", 1, "📜", "Flip the tide. Draw 2.", { flipTide: 1, draw: 2 }, ""],
  ["Message Bottle", "lantern", "common", 1, "🍾", "Draw 2. Gain 6 Gold.", { draw: 2, gold: 6 }, "ebb"],
  ["Crew Shanty", "lantern", "uncommon", 1, "🎵", "Gain 1 Strength. Draw 1.", { strength: 1, draw: 1 }, "flow"],
  ["Oilskin Coat", "lantern", "common", 1, "🧥", "Gain 6 Block. Heal 2.", { block: 6, heal: 2 }, "ebb"],
  ["Star Charts", "lantern", "rare", 1, "⭐", "Draw 4. Exhaust.", { draw: 4, exhaust: 1 }, ""],
  ["Fair Winds", "lantern", "uncommon", 0, "🌬️", "Gain 1 Energy.", { energy: 1 }, "flow"],
  ["Salvage Dive", "lantern", "uncommon", 1, "🤿", "Gain 14 Gold. Draw 1.", { gold: 14, draw: 1 }, "ebb"],
  ["Keeper's Lantern", "lantern", "rare", 2, "🏮", "Heal 8. Draw 2.", { heal: 8, draw: 2 }, ""],
  ["Second Watch", "lantern", "common", 1, "🔭", "Retain hand. Draw 1.", { retain: 1, draw: 1 }, "ebb"],
  ["Abyssal Oath", "abyssal", "rare", 2, "🐙", "Gain 2 Strength. 2 Soaked to ALL.", { strength: 2, soaked: 2, all: 1 }, "ebb"],
  ["Kraken Grasp", "abyssal", "uncommon", 2, "🦑", "Deal 10. Apply 2 Weak.", { dmg: 10, weak: 2 }, "ebb"],
  ["Drowned Psalm", "abyssal", "uncommon", 1, "🎼", "Apply 3 Soaked.", { soaked: 3 }, ""],
  ["Barnacle Curse", "abyssal", "common", 1, "🐚", "Apply 3 Barnacled.", { barnacled: 3 }, "ebb"],
  ["Reefbrand", "abyssal", "common", 1, "🪸", "Apply 3 Reef.", { reef: 3 }, ""],
  ["Salt in Wounds", "abyssal", "uncommon", 1, "🧂", "Deal 4. +2 per status on enemy.", { dmg: 4, statusBonus: 2 }, "flow"],
  ["Pressure Crush", "abyssal", "rare", 3, "🌑", "Deal 22. Exhaust.", { dmg: 22, exhaust: 1 }, "ebb"],
  ["Ghost Net", "abyssal", "uncommon", 1, "👻", "Apply 2 Vulnerable. Gain 4 Block.", { vulnerable: 2, block: 4 }, ""],
  ["Deep Bargain", "abyssal", "rare", 0, "🤝", "Gain 2 Energy. Take 4 damage.", { energy: 2, self: 4 }, "ebb"],
  ["Leviathan Call", "abyssal", "rare", 3, "🐋", "Deal 16 to ALL. Exhaust.", { dmg: 16, all: 1, exhaust: 1 }, "flow"],
  ["Siren Verse", "abyssal", "uncommon", 1, "🧜", "Apply 2 Weak to ALL.", { weak: 2, all: 1 }, ""],
  ["Trench Bloom", "abyssal", "common", 1, "🌺", "Heal 4. Apply 1 Soaked.", { heal: 4, soaked: 1 }, "ebb"],
  ["Black Pearl", "abyssal", "rare", 1, "⚫", "Gain 1 Strength. Draw 2.", { strength: 1, draw: 2 }, ""],
  ["Sinking Feeling", "abyssal", "common", 1, "⬇️", "Deal 6. Apply 1 Soaked.", { dmg: 6, soaked: 1 }, "ebb"],
  ["Eelskin Lash", "abyssal", "common", 1, "⚡", "Deal 3 twice.", { dmg: 3, hits: 2 }, "flow"],
  ["Void Tide", "abyssal", "rare", 2, "🌌", "Flip tide. Deal 10 to ALL.", { flipTide: 1, dmg: 10, all: 1 }, ""],
  ["Mother of Storms", "abyssal", "rare", 3, "👸", "Gain 3 Strength. Exhaust.", { strength: 3, exhaust: 1 }, "flow"],
  ["Last Lantern", "abyssal", "uncommon", 2, "🕯️", "Deal 8. Heal 4.", { dmg: 8, heal: 4 }, "ebb"],
];

export const CARDS = CARD_ROWS.map((r, i) => ({
  id: "c" + i, name: r[0], family: r[1], rarity: r[2], cost: r[3],
  icon: r[4], text: r[5], fx: r[6], tide: r[7],
}));
export const cardById = (id) => CARDS.find((c) => c.id === id);

// [name, icon, rarity, text, hook]
const RELIC_ROWS = [
  ["Brass Astrolabe", "🧭", "starter", "Start each combat with +1 Energy.", "startEnergy"],
  ["Tideglass Lens", "🔍", "common", "FLOW attacks deal +1 damage.", "flowDmg"],
  ["Ebbstone Charm", "🪨", "common", "Gain 3 Block when tide turns EBB.", "ebbBlock"],
  ["Gullfeather Quill", "🪶", "common", "Draw 1 extra card on turn 1.", "firstDraw"],
  ["Salted Pork", "🥓", "common", "Heal 6 after each combat.", "healAfter"],
  ["Golden Sextant", "📐", "common", "Gain 25% more gold.", "goldBonus"],
  ["Coral Heart", "🪸", "uncommon", "+12 Max HP. Heal 12 now.", "maxHp"],
  ["Storm in a Bottle", "🍾", "uncommon", "Start combat: apply 2 Soaked to ALL.", "startSoaked"],
  ["Kraken Tooth", "🦷", "uncommon", "Your attacks apply 1 Reef.", "attackReef"],
  ["Barnacle Crown", "👑", "uncommon", "Barnacled enemies take +2 from Reef.", "reefBonus"],
  ["Lantern Oil", "🛢️", "uncommon", "Lantern Wake cards cost 1 less (min 0).", "lanternCheap"],
  ["Rope of Bells", "🔔", "uncommon", "Every 3rd card each turn: draw 1.", "thirdDraw"],
  ["Drowned Coin", "🪙", "rare", "Shops give 20% discount.", "shopDiscount"],
  ["Pearl of Pressure", "⚪", "rare", "Gain 1 Strength at combat start.", "startStrength"],
  ["Map to Nowhere", "🗺️", "rare", "Events always offer a third choice.", "eventThird"],
  ["Anchor of Dawn", "⚓", "rare", "Rest sites heal +50% more.", "restBonus"],
  ["Siren's Comb", "🪮", "rare", "Enemies start with 1 Weak.", "startWeak"],
  ["Leviathan Scale", "🐋", "boss", "Gain 4 Block at each turn start.", "turnBlock"],
  ["Heart of the Maelstrom", "🌀", "boss", "+1 Energy every turn. Take 2 at combat start.", "energyEvery"],
  ["Crown of Low Water", "🌊", "boss", "EBB cards draw 1 when played.", "ebbDraw"],
  ["Compass Rose", "🧭", "uncommon", "Choose from 4 cards after combat.", "draft4"],
  ["Bilge Rat Friend", "🐀", "common", "Potions are 50% stronger.", "potionBonus"],
  ["Figurehead's Eye", "👁️", "uncommon", "See elite rewards before choosing route.", "elitePeek"],
  ["Last Bottle of Rum", "🍾", "rare", "Survive death once at 1 HP.", "deathSave"],
];
export const RELICS = RELIC_ROWS.map((r, i) => ({
  id: "r" + i, name: r[0], icon: r[1], rarity: r[2], text: r[3], hook: r[4],
}));

// [name, act, hp, attack, icon, color, shape, pattern, boss]
const FOE_ROWS = [
  ["Reef Crab", 1, 28, 7, "🦀", "#e4572e", "crab", "claw", 0],
  ["Lantern Jelly", 1, 24, 6, "🪼", "#37e0c8", "jelly", "sting", 0],
  ["Moray Eel", 1, 30, 9, "🐍", "#2ea86b", "eel", "bite", 0],
  ["Bilge Rat King", 1, 34, 8, "🐀", "#9c7a4d", "rat", "swarm", 0],
  ["Drowned Sailor", 1, 32, 8, "🧟", "#5b8a72", "sailor", "slash", 0],
  ["Spine Urchin", 1, 26, 5, "🦔", "#7c4dbd", "urchin", "spikes", 0],
  ["Gull Marauder", 1, 25, 10, "🕊️", "#d9e6ec", "gull", "dive", 0],
  ["Captain Brinejaw", 1, 88, 12, "🏴‍☠️", "#b03a2e", "captain", "boss1", 1],
  ["Coral Golem", 2, 46, 9, "🪸", "#ff7f6b", "golem", "slam", 0],
  ["Tide Witch", 2, 38, 10, "🧙", "#8b5cf6", "witch", "hex", 0],
  ["Armored Nautilus", 2, 52, 7, "🐚", "#d9a441", "nautilus", "shell", 0],
  ["Storm Serpent", 2, 44, 12, "🐉", "#2e9be6", "serpent", "bolt", 0],
  ["Kelp Horror", 2, 49, 9, "🌿", "#3f7d3a", "kelp", "grasp", 0],
  ["Powder Monkey", 2, 34, 11, "🐒", "#a9713f", "monkey", "bomb", 0],
  ["Siren of Shoals", 2, 40, 10, "🧜", "#e66ba8", "siren", "song", 0],
  ["The Sunken Admiral", 2, 128, 14, "⚓", "#31556e", "admiral", "boss2", 1],
  ["Abyssal Angler", 3, 56, 12, "🐟", "#274156", "angler", "lure", 0],
  ["Void Squid", 3, 52, 13, "🦑", "#6d28d9", "squid", "ink", 0],
  ["Trench Leviathan Pup", 3, 72, 14, "🐋", "#1f6f8b", "leviathan", "crush", 0],
  ["Drowned Choir", 3, 48, 11, "🎼", "#9fb7c9", "choir", "hymn", 0],
  ["Pressure Wraith", 3, 46, 15, "👻", "#b8c7d9", "wraith", "phase", 0],
  ["Mother Barnacle", 3, 78, 10, "🐚", "#c96f4a", "mother", "spawn", 0],
  ["Star-Eater Eel", 3, 60, 16, "✨", "#43307a", "stareel", "devour", 0],
  ["TIDEMOTHER, Last Wave", 3, 190, 17, "🌊", "#0e7c86", "tidemother", "boss3", 1],
];
export const FOES = FOE_ROWS.map((r, i) => ({
  id: "f" + i, name: r[0], act: r[1], hp: r[2], atk: r[3], icon: r[4],
  color: r[5], shape: r[6], pattern: r[7], boss: !!r[8],
}));

export const POTIONS = [
  ["Tide Draught", "🧪", "Gain 2 Energy."],
  ["Coral Tonic", "🍹", "Heal 12 HP."],
  ["Storm Phial", "⚗️", "Deal 14 damage to ALL."],
  ["Ironbrew", "🍺", "Gain 14 Block."],
  ["Ink Bomb", "💣", "Apply 3 Weak + 3 Vulnerable."],
];

export const EVENTS = [
  ["Wreck of the Gilded Gull", "A tilted hull glitters in the shallows.", ["Dive for gold (+70g, lose 6 HP)", "Salvage a card (draft rare)", "Sail on (heal 5)"]],
  ["The Singing Reef", "The coral hums a tune you almost know.", ["Listen (gain a relic, lose 8 HP)", "Sing back (upgrade a card)", "Plug ears (gain 8 Block next fight)"]],
  ["A Merchant of Tides", "She sells yesterday's weather, bottled.", ["Buy a potion (40g)", "Trade HP for gold (-10 HP, +90g)", "Leave"]],
  ["Shrine of Low Water", "Offerings rust in a dry basin.", ["Offer gold (60g, gain relic)", "Offer blood (-12 HP, +2 Strength relic)", "Pray (heal 10)"]],
  ["The Chart Room Door", "A door stands alone on a sandbar.", ["Open it (random draft of 3)", "Knock (gain 30g)", "Walk away"]],
  ["Becalmed", "No wind. The crew watches you.", ["Row hard (lose 5 HP, skip a floor)", "Tell stories (heal 8)", "Fish (gain potion)"]],
  ["Ghost Light", "A lantern drifts against the current.", ["Follow it (elite fight, double reward)", "Douse it (gain 50g)", "Ignore it"]],
  ["The Kraken's Garden", "Tentacles tend rows of black roses.", ["Pick a rose (rare card, -7 HP)", "Water them (heal 12)", "Burn them (gain Strength relic)"]],
];

export const ACTS = [
  { name: "Act I — The Shallows", sub: "Reefs, wrecks and hungry gulls", hue: "#18b7c4" },
  { name: "Act II — The Sunken Court", sub: "Coral halls of a drowned admiral", hue: "#f2b63c" },
  { name: "Act III — The Trench", sub: "Where the last wave is born", hue: "#8b5cf6" },
];

export const STATUSES = ["Soaked", "Barnacled", "Reef", "Weak", "Vulnerable", "Strength"];
export const CONTENT_COUNTS = {
  cards: CARDS.length, relics: RELICS.length, foes: FOES.length,
  bosses: FOES.filter((f) => f.boss).length, acts: ACTS.length,
  floorsPerAct: 15, statuses: STATUSES.length, events: EVENTS.length,
  potions: POTIONS.length,
};
