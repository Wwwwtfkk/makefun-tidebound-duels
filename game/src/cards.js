// Card catalogue for Ember Bazaar: four suits told apart by colour AND shape.
// Ember ▲ hits hard and burns, Tide ● blocks and draws, Leaf ◆ heals and
// grows, Star ■ is wild lantern-light that feeds energy and combos.

export const SUITS = {
  ember: { label: 'EMBER', shape: '▲', icon: '🔥', chip: '#c62f1d' },
  tide:  { label: 'TIDE',  shape: '●', icon: '🌊', chip: '#1756c6' },
  leaf:  { label: 'LEAF',  shape: '◆', icon: '🌿', chip: '#177a3d' },
  star:  { label: 'STAR',  shape: '■', icon: '⭐', chip: '#c78a12' },
};

// kind: hit (damage), guard (block), mend (heal), draw, burn (damage over
// time), surge (energy), drain (damage + heal). value is the big number.
export const CARD_DEFS = [
  { id: 'spark-fan',    name: 'Spark Fan',    suit: 'ember', cost: 1, kind: 'hit',   value: 6,  art: '🪭', text: 'Deal 6 damage' },
  { id: 'cinder-bell',  name: 'Cinder Bell',  suit: 'ember', cost: 2, kind: 'burn',  value: 3,  art: '🔔', text: 'Burn 3: hurts each round' },
  { id: 'dragon-kite',  name: 'Dragon Kite',  suit: 'ember', cost: 3, kind: 'hit',   value: 13, art: '🐲', text: 'Deal 13 damage' },
  { id: 'paper-shield', name: 'Paper Shield', suit: 'tide',  cost: 1, kind: 'guard', value: 7,  art: '🛡️', text: 'Gain 7 block' },
  { id: 'moon-tide',    name: 'Moon Tide',    suit: 'tide',  cost: 1, kind: 'draw',  value: 2,  art: '🌙', text: 'Draw 2 cards' },
  { id: 'river-gate',   name: 'River Gate',   suit: 'tide',  cost: 2, kind: 'guard', value: 12, art: '🌉', text: 'Gain 12 block' },
  { id: 'herb-tea',     name: 'Herb Tea',     suit: 'leaf',  cost: 1, kind: 'mend',  value: 6,  art: '🍵', text: 'Heal 6 life' },
  { id: 'bamboo-dart',  name: 'Bamboo Dart',  suit: 'leaf',  cost: 1, kind: 'drain', value: 4,  art: '🎋', text: 'Deal 4, heal 4' },
  { id: 'old-pine',     name: 'Old Pine',     suit: 'leaf',  cost: 2, kind: 'mend',  value: 11, art: '🌲', text: 'Heal 11 life' },
  { id: 'wish-lamp',    name: 'Wish Lamp',    suit: 'star',  cost: 0, kind: 'surge', value: 1,  art: '🏮', text: 'Gain ⚡, draw 1' },
  { id: 'comet-string', name: 'Comet String', suit: 'star',  cost: 2, kind: 'hit',   value: 9,  art: '☄️', text: 'Deal 9 damage' },
  { id: 'dawn-chorus',  name: 'Dawn Chorus',  suit: 'star',  cost: 3, kind: 'drain', value: 8,  art: '🌅', text: 'Deal 8, heal 8' },
];

const BY_ID = new Map(CARD_DEFS.map((d) => [d.id, d]));
export function cardDef(id) { return BY_ID.get(id); }

// Two copies of every card make a 24-card deck: enough repeats to hunt
// Resonance pairs, few enough that trading a card really matters.
export function buildDeck(rng) {
  const deck = [];
  for (const def of CARD_DEFS) deck.push(def.id, def.id);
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
  hit: '⚔️', guard: '🛡️', mend: '💚', draw: '🃏',
  burn: '🔥', surge: '⚡', drain: '🌗',
};
