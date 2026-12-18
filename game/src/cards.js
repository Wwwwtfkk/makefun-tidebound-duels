// Card catalogue for Ember Bazaar: four suits told apart by colour AND shape.
// Ember ▲ hits hard and burns, Tide ● blocks, draws and soaks, Leaf ◆ heals
// and drains, Star ■ is wild lantern-light that feeds energy and combos.
// Twenty cards across three rarities; you draft new ones between duels, so
// no two runs through the bazaar build the same deck.

export const SUITS = {
  ember: { label: 'EMBER', shape: '▲', icon: '🔥', chip: '#c62f1d' },
  tide:  { label: 'TIDE',  shape: '●', icon: '🌊', chip: '#1756c6' },
  leaf:  { label: 'LEAF',  shape: '◆', icon: '🌿', chip: '#177a3d' },
  star:  { label: 'STAR',  shape: '■', icon: '⭐', chip: '#c78a12' },
};

export const RARITY = {
  common: { label: 'COMMON', gem: '◆', colour: '#cfd8ff' },
  rare:   { label: 'RARE',   gem: '◆◆', colour: '#7ae2ff' },
  epic:   { label: 'EPIC',   gem: '◆◆◆', colour: '#ffb3ff' },
};

// kind: hit, guard, mend, draw, burn, surge, drain, soak (next hit +50%),
// pierce (ignores block), ward (block + draw), feast (heal + energy).
export const CARD_DEFS = [
  { id: 'spark-fan',    name: 'Spark Fan',    suit: 'ember', rarity: 'common', cost: 1, kind: 'hit',    value: 6,  art: '🪭', text: 'Deal 6 damage', flavour: 'Every stall fears a draught.' },
  { id: 'cinder-bell',  name: 'Cinder Bell',  suit: 'ember', rarity: 'common', cost: 2, kind: 'burn',   value: 3,  art: '🔔', text: 'Burn 3: hurts each round', flavour: 'It tolls in embers.' },
  { id: 'firecracker',  name: 'Firecracker',  suit: 'ember', rarity: 'rare',   cost: 1, kind: 'hit',    value: 4,  art: '🧨', text: 'Deal 4, draw 1', flavour: 'Loud. Brief. Effective.', draw: 1 },
  { id: 'dragon-kite',  name: 'Dragon Kite',  suit: 'ember', rarity: 'epic',   cost: 3, kind: 'hit',    value: 14, art: '🐲', text: 'Deal 14 damage', flavour: 'The sky remembers fire.' },
  { id: 'phoenix-ash',  name: 'Phoenix Ash',  suit: 'ember', rarity: 'rare',   cost: 2, kind: 'burn',   value: 5,  art: '🦚', text: 'Burn 5: hurts each round', flavour: 'Ash is just fire, resting.' },
  { id: 'paper-shield', name: 'Paper Shield', suit: 'tide',  rarity: 'common', cost: 1, kind: 'guard',  value: 7,  art: '🛡️', text: 'Gain 7 block', flavour: 'Folded a hundred times.' },
  { id: 'moon-tide',    name: 'Moon Tide',    suit: 'tide',  rarity: 'common', cost: 1, kind: 'draw',   value: 2,  art: '🌙', text: 'Draw 2 cards', flavour: 'The river deals you in.' },
  { id: 'rain-barrel',  name: 'Rain Barrel',  suit: 'tide',  rarity: 'rare',   cost: 1, kind: 'soak',   value: 5,  art: '🛢️', text: 'Deal 5, Soak: next hit +50%', flavour: 'Wet feathers fly poorly.' },
  { id: 'river-gate',   name: 'River Gate',   suit: 'tide',  rarity: 'rare',   cost: 2, kind: 'ward',   value: 11, art: '🌉', text: 'Gain 11 block, draw 1', flavour: 'Nothing crosses unpaid.' },
  { id: 'tidal-serpent',name: 'Tidal Serpent',suit: 'tide',  rarity: 'epic',   cost: 3, kind: 'pierce', value: 12, art: '🐍', text: 'Pierce 12: ignores block', flavour: 'Block is a suggestion.' },
  { id: 'herb-tea',     name: 'Herb Tea',     suit: 'leaf',  rarity: 'common', cost: 1, kind: 'mend',   value: 6,  art: '🍵', text: 'Heal 6 life', flavour: 'Bitter first, kind after.' },
  { id: 'bamboo-dart',  name: 'Bamboo Dart',  suit: 'leaf',  rarity: 'common', cost: 1, kind: 'drain',  value: 4,  art: '🎋', text: 'Deal 4, heal 4', flavour: 'A fair trade of sap.' },
  { id: 'thorn-hedge',  name: 'Thorn Hedge',  suit: 'leaf',  rarity: 'rare',   cost: 2, kind: 'guard',  value: 9,  art: '🌵', text: 'Gain 9 block, reflect 3', flavour: 'Touch it and learn.', reflect: 3 },
  { id: 'old-pine',     name: 'Old Pine',     suit: 'leaf',  rarity: 'rare',   cost: 2, kind: 'mend',   value: 11, art: '🌲', text: 'Heal 11 life', flavour: 'Older than the bazaar.' },
  { id: 'world-tree',   name: 'World Tree',   suit: 'leaf',  rarity: 'epic',   cost: 3, kind: 'feast',  value: 9,  art: '🌳', text: 'Heal 9, gain ⚡⚡', flavour: 'Roots in every stall.' },
  { id: 'wish-lamp',    name: 'Wish Lamp',    suit: 'star',  rarity: 'common', cost: 0, kind: 'surge',  value: 1,  art: '🏮', text: 'Gain ⚡, draw 1', flavour: 'One wish, small print.' },
  { id: 'comet-string', name: 'Comet String', suit: 'star',  rarity: 'common', cost: 2, kind: 'hit',    value: 9,  art: '☄️', text: 'Deal 9 damage', flavour: 'Tied to a falling star.' },
  { id: 'mirror-lantern',name:'Mirror Lantern',suit: 'star',  rarity: 'rare',   cost: 1, kind: 'draw',   value: 3,  art: '🪞', text: 'Draw 3 cards', flavour: 'See your next three moves.' },
  { id: 'dawn-chorus',  name: 'Dawn Chorus',  suit: 'star',  rarity: 'rare',   cost: 3, kind: 'drain',  value: 8,  art: '🌅', text: 'Deal 8, heal 8', flavour: 'Every bird, one note.' },
  { id: 'grand-finale', name: 'Grand Finale', suit: 'star',  rarity: 'epic',   cost: 3, kind: 'hit',    value: 16, art: '🎆', text: 'Deal 16 damage', flavour: 'The whole sky applauds.' },
];

const BY_ID = new Map(CARD_DEFS.map((d) => [d.id, d]));
export function cardDef(id) { return BY_ID.get(id); }

// The starter deck: twelve cards, three per suit, so Resonance hunting
// works from the first duel; drafts add the rarer spice on top.
export const STARTER_DECK = [
  'spark-fan', 'spark-fan', 'cinder-bell',
  'paper-shield', 'paper-shield', 'moon-tide',
  'herb-tea', 'bamboo-dart', 'bamboo-dart',
  'wish-lamp', 'comet-string', 'wish-lamp',
];

// Draft pool weighted by rarity: epics are a treat, not a staple.
export function draftChoices(rng, count = 3) {
  const pool = [];
  for (const def of CARD_DEFS) {
    const copies = def.rarity === 'epic' ? 1 : def.rarity === 'rare' ? 2 : 3;
    for (let i = 0; i < copies; i++) pool.push(def.id);
  }
  const picks = [];
  while (picks.length < count && pool.length) {
    const id = pool.splice(Math.floor(rng() * pool.length), 1)[0];
    if (!picks.includes(id)) picks.push(id);
    pool.splice(0, pool.length, ...pool.filter((x) => x !== id));
  }
  return picks;
}

export function shuffled(ids, rng) {
  const deck = [...ids];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Deterministic RNG so ?seed= screenshots and replays are stable.
export function seededRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const KIND_ICON = {
  hit: '⚔️', guard: '🛡️', mend: '💚', draw: '🃏', burn: '🔥',
  surge: '⚡', drain: '🌗', soak: '💧', pierce: '🗡️', ward: '🌉', feast: '🌳',
};

// Relics: one is offered after the elite duel; each bends a core rule.
export const RELICS = [
  { id: 'brass-bell',   art: '🔔', name: 'Brass Bell',   text: 'Resonance flares for +5 instead of +3' },
  { id: 'jade-teapot',  art: '🫖', name: 'Jade Teapot',  text: 'Heal 4 life at the start of every round' },
  { id: 'silk-purse',   art: '👛', name: 'Silk Purse',   text: 'Trading draws 2 cards instead of 1' },
  { id: 'ember-heart',  art: '❤️‍🔥', name: 'Ember Heart', text: 'Burn never fades and ticks +1 harder' },
  { id: 'paper-crane',  art: '🦢', name: 'Paper Crane',  text: 'Start every duel with 8 block' },
  { id: 'moon-coin',    art: '🪙', name: 'Moon Coin',    text: '+1 lantern every round' },
];
