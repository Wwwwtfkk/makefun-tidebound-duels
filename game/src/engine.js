// Duel engine: pure state transitions for Ember Bazaar, no DOM here.
// The player spends lanterns (energy) on cards; the Night Keeper then acts
// on the intent he telegraphed, so every turn is read-and-counter.

import { buildDeck, cardDef, seededRng } from './cards.js';

export const MAX_HP = 30;
export const HAND_SIZE = 5;
export const RESONANCE_BONUS = 3;

export function newGame(seed = 1) {
  const rng = seededRng(seed * 7919 + 13);
  const state = {
    rng,
    round: 1,
    score: 0,
    player: { hp: MAX_HP, block: 0 },
    keeper: { hp: MAX_HP, block: 0, burn: 0, hand: 5 },
    energy: 3,
    maxEnergy: 3,
    deck: buildDeck(rng),
    hand: [],
    discard: [],
    playedThisTurn: [],
    tradeUsed: false,
    intent: null,
    log: 'Your move — pick a card.',
    over: null, // 'win' | 'loss'
    stats: { played: 0, resonances: 0, trades: 0, damageDealt: 0 },
  };
  drawCards(state, HAND_SIZE);
  state.intent = rollIntent(state);
  return state;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 7) return;
    if (state.deck.length === 0) {
      state.deck = state.discard.splice(0);
      for (let k = state.deck.length - 1; k > 0; k--) {
        const j = Math.floor(state.rng() * (k + 1));
        [state.deck[k], state.deck[j]] = [state.deck[j], state.deck[k]];
      }
    }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}

// The Keeper cycles readable moods; heavy blows are always announced a
// turn ahead, and guarding turns invite you to set up instead of attacking.
export function rollIntent(state) {
  const r = state.round;
  const heavy = 10 + Math.floor(r / 2);
  const table = [
    { kind: 'strike', icon: '⚔️', amount: 6 + Math.floor(r / 3), text: '' },
    { kind: 'guard', icon: '🛡️', amount: 8, text: 'Guards for 8 block' },
    { kind: 'strike', icon: '⚔️', amount: 7 + Math.floor(r / 3), text: '' },
    { kind: 'charge', icon: '🌑', amount: heavy, text: `Charges a ${heavy} blow!` },
    { kind: 'strike', icon: '⚔️', amount: heavy, text: '' },
    { kind: 'mend', icon: '🦉', amount: 6, text: 'Preens: heals 6' },
  ];
  const intent = { ...table[(r - 1 + Math.floor(state.rng() * 2)) % table.length] };
  if (intent.kind === 'strike') intent.text = `Strikes for ${intent.amount}`;
  return intent;
}

function damageKeeper(state, amount, events) {
  const soaked = Math.min(state.keeper.block, amount);
  state.keeper.block -= soaked;
  const dealt = amount - soaked;
  state.keeper.hp = Math.max(0, state.keeper.hp - dealt);
  state.stats.damageDealt += dealt;
  state.score += dealt * 10;
  events.push({ type: 'keeper-hit', amount: dealt, soaked });
  if (state.keeper.hp <= 0) state.over = 'win';
}

function healPlayer(state, amount, events) {
  const healed = Math.min(MAX_HP - state.player.hp, amount);
  state.player.hp += healed;
  events.push({ type: 'player-heal', amount: healed });
}

// Resonance: the second card of a suit in one turn flares — attacks and
// drains hit harder, guards and heals swell. Returns the bonus applied.
function resonanceBonus(state, def) {
  const sameSuit = state.playedThisTurn.filter((id) => cardDef(id).suit === def.suit).length;
  return sameSuit === 1 ? RESONANCE_BONUS : 0;
}

export function canPlay(state, handIndex) {
  const def = cardDef(state.hand[handIndex]);
  return !!def && !state.over && def.cost <= state.energy;
}

export function playCard(state, handIndex) {
  const events = [];
  if (!canPlay(state, handIndex)) return events;
  const [id] = state.hand.splice(handIndex, 1);
  const def = cardDef(id);
  state.energy -= def.cost;
  const bonus = resonanceBonus(state, def);
  if (bonus) { state.stats.resonances++; state.score += 25; }
  const value = def.value + bonus;
  state.playedThisTurn.push(id);
  state.discard.push(id);
  state.stats.played++;
  events.push({ type: 'played', def, bonus });

  if (def.kind === 'hit') damageKeeper(state, value, events);
  else if (def.kind === 'drain') { damageKeeper(state, value, events); healPlayer(state, value, events); }
  else if (def.kind === 'guard') { state.player.block += value; events.push({ type: 'player-block', amount: value }); }
  else if (def.kind === 'mend') healPlayer(state, value, events);
  else if (def.kind === 'burn') { state.keeper.burn += value; events.push({ type: 'keeper-burn', amount: value }); }
  else if (def.kind === 'draw') drawCards(state, value);
  else if (def.kind === 'surge') { state.energy += value; drawCards(state, 1); }

  state.log = bonus
    ? `✨ Resonance! ${def.name} flares for +${bonus}.`
    : `${def.art} ${def.name} — ${def.text.toLowerCase()}.`;
  return events;
}

// Trade: once a turn, swap a dead card for a fresh draw and a lantern.
export function tradeCard(state, handIndex) {
  const events = [];
  if (state.over || state.tradeUsed || !state.hand[handIndex]) return events;
  const [id] = state.hand.splice(handIndex, 1);
  state.discard.push(id);
  state.tradeUsed = true;
  state.stats.trades++;
  state.energy += 1;
  drawCards(state, 1);
  state.log = `♻️ Traded ${cardDef(id).name} for a fresh card and ⚡.`;
  events.push({ type: 'traded', def: cardDef(id) });
  return events;
}

export function endTurn(state) {
  const events = [];
  if (state.over) return events;
  const intent = state.intent;

  if (state.keeper.burn > 0) {
    events.push({ type: 'burn-tick', amount: state.keeper.burn });
    damageKeeper(state, state.keeper.burn, events);
    state.keeper.burn = Math.max(0, state.keeper.burn - 1);
    if (state.over) return events;
  }

  if (intent.kind === 'strike') {
    const soaked = Math.min(state.player.block, intent.amount);
    state.player.block -= soaked;
    const dealt = intent.amount - soaked;
    state.player.hp = Math.max(0, state.player.hp - dealt);
    events.push({ type: 'player-hit', amount: dealt, soaked });
    state.log = dealt === 0
      ? `🛡️ Your block swallowed the Keeper's ${intent.amount} blow whole!`
      : `🦉 The Keeper strikes for ${dealt}${soaked ? ` (${soaked} blocked)` : ''}.`;
    if (state.player.hp <= 0) { state.over = 'loss'; return events; }
  } else if (intent.kind === 'guard') {
    state.keeper.block += intent.amount;
    state.log = '🛡️ The Keeper folds his wings: +8 block. Set up, or burn through it.';
    events.push({ type: 'keeper-block', amount: intent.amount });
  } else if (intent.kind === 'charge') {
    state.log = `🌑 The Keeper gathers darkness… next blow lands for ${intent.amount}. Block now!`;
    events.push({ type: 'keeper-charge', amount: intent.amount });
    state.intent = { kind: 'strike', icon: '💥', amount: intent.amount, text: `Unleashes ${intent.amount}!` };
    startNextRound(state, true);
    return events;
  } else if (intent.kind === 'mend') {
    state.keeper.hp = Math.min(MAX_HP, state.keeper.hp + intent.amount);
    state.log = '🦉 The Keeper preens and heals 6. Keep the pressure on.';
    events.push({ type: 'keeper-heal', amount: intent.amount });
  }

  startNextRound(state, false);
  return events;
}

function startNextRound(state, keepIntent) {
  state.round++;
  state.score += 15;
  state.maxEnergy = Math.min(5, 3 + Math.floor((state.round - 1) / 3));
  state.energy = state.maxEnergy;
  state.player.block = Math.floor(state.player.block / 2); // block fades, not vanishes
  state.playedThisTurn = [];
  state.tradeUsed = false;
  state.keeper.hand = 4 + (state.round % 3);
  drawCards(state, HAND_SIZE - state.hand.length > 0 ? HAND_SIZE - state.hand.length : 1);
  if (!keepIntent) state.intent = rollIntent(state);
}
