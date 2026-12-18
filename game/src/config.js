// STORMGLASS FUSION — card pool, elements, bosses and fusion recipes.
// 60 cards: 5 elements x (9 beasts + 3 spells). Every element is a colour
// AND a shape AND a keyword, so a card reads at thumbnail size:
//   Ember (red triangle)    BLAST  - burns for 1 when it enters
//   Tide  (blue drop)       FLOW   - draws a card when it enters
//   Gale  (green swirl)     SWIFT  - can attack the turn it enters
//   Stone (amber diamond)   GUARD  - enemies must attack it first
//   Void  (violet star)     DRAIN  - heals your hero when it deals damage
// The signature system is FUSION: pick any two beasts in hand and fuse them
// into one chimera that keeps both keywords, at a discounted cost.

export const ELEMENTS = [
  { id: 'ember', name: 'Ember', shape: 'triangle', color: '#ff5a3c', dark: '#7a1d10', keyword: 'BLAST', blurb: 'Burns for 1 on entry' },
  { id: 'tide', name: 'Tide', shape: 'drop', color: '#38b6ff', dark: '#0d3d63', keyword: 'FLOW', blurb: 'Draws a card on entry' },
  { id: 'gale', name: 'Gale', shape: 'swirl', color: '#4fe07a', dark: '#14532a', keyword: 'SWIFT', blurb: 'Attacks the turn it enters' },
  { id: 'stone', name: 'Stone', shape: 'diamond', color: '#ffb43c', dark: '#6b4210', keyword: 'GUARD', blurb: 'Enemies must attack it first' },
  { id: 'void', name: 'Void', shape: 'star', color: '#c07bff', dark: '#3d1a63', keyword: 'DRAIN', blurb: 'Heals your hero as it bites' },
];

const BEAST_NAMES = {
  ember: ['Cinder Imp', 'Magma Hound', 'Ashwing Bat', 'Pyre Fox', 'Lava Golem', 'Ember Roc', 'Flame Djinn', 'Cinder Dragon', 'Worldpyre Titan'],
  tide: ['Puddle Sprite', 'Reef Crab', 'Mist Serpent', 'Tidecaller', 'Kelp Knight', 'Storm Eel', 'Abyss Kraken', 'Glacier Leviathan', 'Oceanmother'],
  gale: ['Zephyr Moth', 'Gust Hound', 'Sky Dancer', 'Cyclone Cat', 'Thunder Roc', 'Mistral Knight', 'Tempest Wyvern', 'Hurricane Djinn', 'Skyfather'],
  stone: ['Pebble Pup', 'Quartz Boar', 'Boulder Ram', 'Granite Knight', 'Crystal Stag', 'Mountain Troll', 'Obsidian Golem', 'Earthshaker', 'Worldroot Titan'],
  void: ['Shade Wisp', 'Gloom Bat', 'Star Eater', 'Nightmare Mare', 'Void Reaper', 'Eclipse Serpent', 'Gravity Horror', 'Eventide Dragon', 'The Hollow Star'],
};

// Attack/health curve by cost 1..9, then each element bends it:
// Ember hits harder, Stone lasts longer, Gale is lean, Tide balanced, Void hungry.
const CURVE = [[2,1],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[10,11]];
const BEND = { ember: [1,-1], tide: [0,1], gale: [1,0], stone: [-1,3], void: [2,-1] };

const SPELLS = {
  ember: [
    { name: 'Spark Bolt', cost: 2, kind: 'damage', amount: 3, text: 'Deal 3 damage to any beast or hero.' },
    { name: 'Wildfire', cost: 4, kind: 'aoe', amount: 2, text: 'Deal 2 damage to every enemy beast.' },
    { name: 'Phoenix Heart', cost: 3, kind: 'revive', amount: 4, text: 'Heal your hero 4 and draw a card.' },
  ],
  tide: [
    { name: 'Undertow', cost: 2, kind: 'damage', amount: 2, text: 'Deal 2 damage and draw a card.' },
    { name: 'Tidal Surge', cost: 5, kind: 'aoe', amount: 3, text: 'Deal 3 damage to every enemy beast.' },
    { name: 'Deep Insight', cost: 3, kind: 'draw', amount: 3, text: 'Draw 3 cards.' },
  ],
  gale: [
    { name: 'Tailwind', cost: 2, kind: 'buff', amount: 2, text: 'Give a friendly beast +2/+2 and SWIFT.' },
    { name: 'Lightning Arc', cost: 3, kind: 'damage', amount: 4, text: 'Deal 4 damage to any beast or hero.' },
    { name: 'Second Wind', cost: 4, kind: 'refresh', amount: 0, text: 'Ready all your beasts; they can attack again.' },
  ],
  stone: [
    { name: 'Rockslide', cost: 3, kind: 'aoe', amount: 2, text: 'Deal 2 damage to every enemy beast.' },
    { name: 'Stone Skin', cost: 2, kind: 'buff', amount: 3, text: 'Give a friendly beast +0/+4 and GUARD.' },
    { name: 'Mountain Heart', cost: 4, kind: 'heal', amount: 8, text: 'Heal your hero 8.' },
  ],
  void: [
    { name: 'Soul Rend', cost: 3, kind: 'damage', amount: 4, text: 'Deal 4 damage; heal your hero 2.' },
    { name: 'Starfall', cost: 6, kind: 'aoe', amount: 4, text: 'Deal 4 damage to every enemy beast.' },
    { name: 'Dark Bargain', cost: 2, kind: 'draw', amount: 2, text: 'Draw 2 cards. Take 2 damage.' },
  ],
};

export const CARDS = [];
for (let e = 0; e < ELEMENTS.length; e++) {
  const el = ELEMENTS[e];
  BEAST_NAMES[el.id].forEach((name, i) => {
    const cost = i + 1;
    const [a, h] = CURVE[i];
    CARDS.push({
      id: CARDS.length, name, element: e, type: 'beast', cost,
      atk: Math.max(1, a + BEND[el.id][0]), hp: Math.max(1, h + BEND[el.id][1]),
      keywords: [el.keyword], rarity: cost >= 8 ? 'legend' : cost >= 5 ? 'rare' : 'common',
      text: el.blurb + '.',
    });
  });
  for (const s of SPELLS[el.id]) {
    CARDS.push({
      id: CARDS.length, name: s.name, element: e, type: 'spell', cost: s.cost,
      atk: 0, hp: 0, keywords: [], rarity: 'rare', kind: s.kind, amount: s.amount, text: s.text,
    });
  }
}

// The 12 named apex fusions. Any two beasts can fuse; these element pairs
// wake a named chimera with a bonus keyword on top of both parents'.
export const APEX_FUSIONS = {
  'ember+tide': { name: 'Steamforge Leviathan', bonus: 'GUARD' },
  'ember+gale': { name: 'Firestorm Roc', bonus: 'FLOW' },
  'ember+stone': { name: 'Magma Worldturtle', bonus: 'DRAIN' },
  'ember+void': { name: 'Hellstar Phoenix', bonus: 'SWIFT' },
  'tide+gale': { name: 'Monsoon Serpent', bonus: 'BLAST' },
  'tide+stone': { name: 'Reefback Titan', bonus: 'DRAIN' },
  'tide+void': { name: 'Abyssal Eclipse', bonus: 'GUARD' },
  'gale+stone': { name: 'Skyfall Colossus', bonus: 'BLAST' },
  'gale+void': { name: 'Nightwind Reaper', bonus: 'FLOW' },
  'stone+void': { name: 'Gravestone Horror', bonus: 'SWIFT' },
  'ember+ember': { name: 'Twin Pyre Dragon', bonus: 'SWIFT' },
  'void+void': { name: 'The Star That Eats Stars', bonus: 'GUARD' },
};

export function apexFor(elA, elB) {
  const a = ELEMENTS[elA].id, b = ELEMENTS[elB].id;
  return APEX_FUSIONS[a + '+' + b] || APEX_FUSIONS[b + '+' + a] || null;
}

export const BOSSES = [
  { name: 'Pippa the Ember Imp', element: 0, hp: 24, power: 0, title: 'Boss 1 of 6 - Cinder Docks', taunt: 'Warm up, duelist. I bite!' },
  { name: 'Captain Brine', element: 1, hp: 28, power: 1, title: 'Boss 2 of 6 - The Sunken Bell', taunt: 'The tide takes the slow.' },
  { name: 'Sister Zephyr', element: 2, hp: 30, power: 2, title: 'Boss 3 of 6 - Gale Spire', taunt: 'Catch me if your cards can.' },
  { name: 'Old Man Mountain', element: 3, hp: 36, power: 3, title: 'Boss 4 of 6 - The Standing Stones', taunt: 'I have not moved in a thousand years.' },
  { name: 'The Hollow Star', element: 4, hp: 38, power: 4, title: 'Boss 5 of 6 - Eclipse Reef', taunt: 'Your light looks... edible.' },
  { name: 'STORMGLASS SOVEREIGN', element: 0, hp: 45, power: 5, title: 'Final Boss - The Shattered Sky', taunt: 'Fuse everything you have. It will not be enough.' },
];

// Duel constants: heroes start at 30 life (bosses scale up from there),
// four beasts a side, eight cards in hand at most.
export const HERO_HP = 30;
export const BOARD_MAX = 4;
export const HAND_MAX = 8;
