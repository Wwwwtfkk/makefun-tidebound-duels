// Run engine for Ember Bazaar: a five-duel climb through the night market.
// Win a duel, draft one of three cards, heal a little, and walk deeper —
// moth, fox, widow, elite, and at last the Night Keeper himself, who
// enrages at half life. Pure state transitions, no DOM here.

import { STARTER_DECK, cardDef, draftChoices, seededRng, shuffled, RELICS } from './cards.js';

export const MAX_HP = 28;
export const HAND_SIZE = 5;

// The ladder. Each foe has a readable intent cycle; heavy blows are always
// announced a turn ahead (charge -> unleash), so losing is your own fault.
export const FOES = [
  { id: 'moth',    name: 'Lantern Moth',   art: '🦋', hp: 26, tag: 'Drawn to your light',      cycle: ['strike', 'flutter', 'strike', 'guard'] },
  { id: 'fox',     name: 'Coin Fox',       art: '🦊', hp: 34, tag: 'Steals lanterns, grinning', cycle: ['strike', 'steal', 'strike', 'mend'] },
  { id: 'widow',   name: 'Silk Widow',     art: '🕷️', hp: 40, tag: 'Weaves block and venom',   cycle: ['guard', 'strike', 'venom', 'strike'] },
  { id: 'elite',   name: 'Gilded Golem',   art: '🗿', hp: 50, tag: 'ELITE — guards the relic stall', cycle: ['guard', 'charge', 'strike', 'strike'] },
  { id: 'keeper', name: 'The Night Keeper', art: '🦉', hp: 62, tag: 'BOSS — keeper of the dark', cycle: ['strike', 'charge', 'guard', 'strike', 'mend'] },
];

export function newRun(seed = 1) {
  const rng = seededRng(seed * 7919 + 13);
  const state = {
    rng, seed,
    stage: 0,                 // index into FOES
    phase: 'duel',            // duel | draft | relic | over
    score: 0,
    player: { hp: MAX_HP, maxHp: MAX_HP, block: 0, reflect: 0 },
    collection: [...STARTER_DECK],
    relics: [],
    draft: [], relicOffer: [],
    stats: { played: 0, resonances: 0, grands: 0, trades: 0, damageDealt: 0, duelsWon: 0 },
    over: null,
  };
  startDuel(state);
  return state;
}

export function hasRelic(state, id) { return state.relics.includes(id); }

function startDuel(state) {
  const foe = FOES[state.stage];
  state.foe = { ...foe, maxHp: foe.hp, hp: foe.hp, block: 0, burn: 0, soaked: false, hand: 5, enraged: false };
  state.round = 1;
  state.energy = 3 + (hasRelic(state, 'moon-coin') ? 1 : 0);
  state.maxEnergy = state.energy;
  state.deck = shuffled(state.collection, state.rng);
  state.hand = [];
  state.discard = [];
  state.playedThisTurn = [];
  state.tradeUsed = false;
  state.player.block = hasRelic(state, 'paper-crane') ? 8 : 0;
  state.player.reflect = 0;
  state.phase = 'duel';
  drawCards(state, HAND_SIZE);
  state.intent = rollIntent(state);
  state.nextIntent = peekIntent(state);
  state.log = `${foe.art} ${foe.name} — ${foe.tag}. Your move.`;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 7) return;
    if (state.deck.length === 0) {
      state.deck = shuffled(state.discard.splice(0), state.rng);
    }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}

function intentFor(state, round) {
  const foe = state.foe;
  const kind = foe.cycle[(round - 1) % foe.cycle.length];
  const scale = state.stage + Math.floor(round / 3) + (foe.enraged ? 3 : 0);
  const table = {
    strike:  { kind, icon: '⚔️', amount: 7 + scale + state.stage, text: '' },
    flutter: { kind: 'strike', icon: '🦋', amount: 6 + scale, text: '' },
    guard:   { kind, icon: '🛡️', amount: 8 + state.stage * 2, text: '' },
    charge:  { kind, icon: '🌑', amount: 14 + scale + state.stage, text: '' },
    mend:    { kind, icon: '💚', amount: 6 + state.stage, text: '' },
    steal:   { kind, icon: '🦊', amount: 1, text: 'Steals a lantern ⚡' },
    venom:   { kind, icon: '☠️', amount: 4 + state.stage, text: '' },
  };
  const intent = { ...table[kind] };
  if (intent.kind === 'strike') intent.text = `Strikes for ${intent.amount}`;
  if (intent.kind === 'guard') intent.text = `Guards for ${intent.amount} block`;
  if (intent.kind === 'charge') intent.text = `Charges a ${intent.amount} blow!`;
  if (intent.kind === 'mend') intent.text = `Heals ${intent.amount}`;
  if (intent.kind === 'venom') intent.text = `Venom: ${intent.amount} through block`;
  return intent;
}

export function rollIntent(state) { return intentFor(state, state.round); }
function peekIntent(state) {
  if (state.intent.kind === 'charge') {
    return { kind: 'strike', icon: '💥', amount: state.intent.amount, text: `Unleashes ${state.intent.amount}!` };
  }
  return intentFor(state, state.round + 1);
}

function damageFoe(state, amount, events, pierce = false) {
  let dealt = amount;
  if (state.foe.soaked && amount > 0) {
    dealt = Math.round(amount * 1.5);
    state.foe.soaked = false;
    events.push({ type: 'soak-pop', amount: dealt - amount });
  }
  const soakedBlock = pierce ? 0 : Math.min(state.foe.block, dealt);
  state.foe.block -= soakedBlock;
  dealt -= soakedBlock;
  state.foe.hp = Math.max(0, state.foe.hp - dealt);
  state.stats.damageDealt += dealt;
  state.score += dealt * 10;
  events.push({ type: 'foe-hit', amount: dealt, soaked: soakedBlock });
  if (state.foe.id === 'keeper' && !state.foe.enraged && state.foe.hp > 0 && state.foe.hp <= state.foe.maxHp / 2) {
    state.foe.enraged = true;
    events.push({ type: 'enrage' });
    state.log = '🦉 The Keeper ENRAGES — his blows land harder now!';
  }
  if (state.foe.hp <= 0) winDuel(state, events);
}

function healPlayer(state, amount, events) {
  const healed = Math.min(state.player.maxHp - state.player.hp, amount);
  state.player.hp += healed;
  if (healed > 0) events.push({ type: 'player-heal', amount: healed });
}

// Resonance: 2nd card of a suit flares +3 (relic: +5); a 3rd is a Grand
// Resonance — double flare and draw a card. Sequencing is the whole game.
function resonanceBonus(state, def) {
  const same = state.playedThisTurn.filter((id) => cardDef(id).suit === def.suit).length;
  const base = hasRelic(state, 'brass-bell') ? 5 : 3;
  if (same === 1) return { bonus: base, grand: false };
  if (same === 2) return { bonus: base * 2, grand: true };
  return { bonus: 0, grand: false };
}

export function canPlay(state, handIndex) {
  const def = cardDef(state.hand[handIndex]);
  return !!def && state.phase === 'duel' && def.cost <= state.energy;
}

export function playCard(state, handIndex) {
  const events = [];
  if (!canPlay(state, handIndex)) return events;
  const [id] = state.hand.splice(handIndex, 1);
  const def = cardDef(id);
  state.energy -= def.cost;
  const { bonus, grand } = resonanceBonus(state, def);
  if (bonus) {
    state.stats.resonances++;
    state.score += grand ? 75 : 25;
    if (grand) { state.stats.grands++; drawCards(state, 1); }
  }
  const value = def.value + bonus;
  state.playedThisTurn.push(id);
  state.discard.push(id);
  state.stats.played++;
  events.push({ type: 'played', def, bonus, grand });

  if (def.kind === 'hit') damageFoe(state, value, events);
  else if (def.kind === 'pierce') damageFoe(state, value, events, true);
  else if (def.kind === 'drain') { damageFoe(state, value, events); healPlayer(state, value, events); }
  else if (def.kind === 'soak') { damageFoe(state, value, events); state.foe.soaked = true; events.push({ type: 'soaked' }); }
  else if (def.kind === 'guard') {
    state.player.block += value;
    if (def.reflect) state.player.reflect += def.reflect;
    events.push({ type: 'player-block', amount: value });
  } else if (def.kind === 'ward') { state.player.block += value; drawCards(state, 1); events.push({ type: 'player-block', amount: value }); }
  else if (def.kind === 'mend') healPlayer(state, value, events);
  else if (def.kind === 'feast') { healPlayer(state, value, events); state.energy += 2; }
  else if (def.kind === 'burn') { state.foe.burn += value; events.push({ type: 'foe-burn', amount: value }); }
  else if (def.kind === 'draw') drawCards(state, value);
  else if (def.kind === 'surge') { state.energy += value; drawCards(state, 1); }
  if (def.draw) drawCards(state, def.draw);

  if (state.phase === 'duel') {
    state.log = grand ? `🎆 GRAND RESONANCE! ${def.name} flares for +${bonus} and draws!`
      : bonus ? `✨ Resonance! ${def.name} flares for +${bonus}.`
      : `${def.art} ${def.name} — ${def.text.toLowerCase()}.`;
  }
  return events;
}

// Trade: once a turn, swap a dead card for fresh draws and a lantern.
export function tradeCard(state, handIndex) {
  const events = [];
  if (state.phase !== 'duel' || state.tradeUsed || !state.hand[handIndex]) return events;
  const [id] = state.hand.splice(handIndex, 1);
  state.discard.push(id);
  state.tradeUsed = true;
  state.stats.trades++;
  state.energy += 1;
  drawCards(state, hasRelic(state, 'silk-purse') ? 2 : 1);
  state.log = `♻️ Traded ${cardDef(id).name} for fresh cards and ⚡.`;
  events.push({ type: 'traded', def: cardDef(id) });
  return events;
}

function winDuel(state, events) {
  state.stats.duelsWon++;
  state.score += 150 + state.stage * 50;
  events.push({ type: 'duel-won', stage: state.stage });
  if (state.stage >= FOES.length - 1) {
    state.phase = 'over';
    state.over = 'win';
    state.score += state.player.hp * 10;
    return;
  }
  healPlayer(state, 3, events); // a bowl of noodles between stalls
  if (state.stage === 3) { // the elite guards the relic stall
    const pool = RELICS.filter((r) => !state.relics.includes(r.id));
    state.relicOffer = shuffled(pool, state.rng).slice(0, 3).map((r) => r.id);
    state.phase = 'relic';
  } else {
    state.draft = draftChoices(state.rng, 3);
    state.phase = 'draft';
  }
}

export function chooseDraft(state, index) {
  if (state.phase !== 'draft' || !state.draft[index]) return [];
  state.collection.push(state.draft[index]);
  state.score += 20;
  state.stage++;
  startDuel(state);
  return [{ type: 'drafted', id: state.collection[state.collection.length - 1] }];
}

export function skipDraft(state) {
  if (state.phase !== 'draft') return [];
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4);
  state.stage++;
  startDuel(state);
  return [{ type: 'skipped' }];
}

export function chooseRelic(state, index) {
  if (state.phase !== 'relic' || !state.relicOffer[index]) return [];
  state.relics.push(state.relicOffer[index]);
  state.draft = draftChoices(state.rng, 3);
  state.phase = 'draft';
  return [{ type: 'relic', id: state.relics[state.relics.length - 1] }];
}

export function endTurn(state) {
  const events = [];
  if (state.phase !== 'duel') return events;
  const intent = state.intent;

  if (state.foe.burn > 0) {
    const tick = state.foe.burn + (hasRelic(state, 'ember-heart') ? 1 : 0);
    events.push({ type: 'burn-tick', amount: tick });
    damageFoe(state, tick, events);
    if (!hasRelic(state, 'ember-heart')) state.foe.burn = Math.max(0, state.foe.burn - 1);
    if (state.phase !== 'duel') return events;
  }

  if (intent.kind === 'strike' || intent.kind === 'venom') {
    const through = intent.kind === 'venom';
    const soaked = through ? 0 : Math.min(state.player.block, intent.amount);
    state.player.block -= soaked;
    const dealt = intent.amount - soaked;
    state.player.hp = Math.max(0, state.player.hp - dealt);
    events.push({ type: 'player-hit', amount: dealt, soaked });
    state.log = dealt === 0
      ? `🛡️ Your block swallowed the ${intent.amount} blow whole!`
      : `${state.foe.art} ${state.foe.name} hits for ${dealt}${soaked ? ` (${soaked} blocked)` : ''}.`;
    if (state.player.reflect > 0 && dealt > 0) {
      events.push({ type: 'reflect', amount: state.player.reflect });
      damageFoe(state, state.player.reflect, events);
      if (state.phase !== 'duel') return events;
    }
    if (state.player.hp <= 0) { state.phase = 'over'; state.over = 'loss'; return events; }
  } else if (intent.kind === 'guard') {
    state.foe.block += intent.amount;
    state.log = `🛡️ ${state.foe.name} guards: +${intent.amount} block. Pierce, soak, or burn through it.`;
    events.push({ type: 'foe-block', amount: intent.amount });
  } else if (intent.kind === 'charge') {
    state.log = `🌑 ${state.foe.name} gathers darkness… next blow lands for ${intent.amount}. Block now!`;
    events.push({ type: 'foe-charge', amount: intent.amount });
    state.intent = { kind: 'strike', icon: '💥', amount: intent.amount, text: `Unleashes ${intent.amount}!` };
    startNextRound(state, true);
    return events;
  } else if (intent.kind === 'mend') {
    state.foe.hp = Math.min(state.foe.maxHp, state.foe.hp + intent.amount);
    state.log = `💚 ${state.foe.name} heals ${intent.amount}. Keep the pressure on.`;
    events.push({ type: 'foe-heal', amount: intent.amount });
  } else if (intent.kind === 'steal') {
    state.log = '🦊 The Coin Fox snatches a lantern from your string!';
    events.push({ type: 'steal' });
    startNextRound(state, false, 1);
    return events;
  }

  startNextRound(state, false);
  return events;
}

function startNextRound(state, keepIntent, energyTax = 0) {
  state.round++;
  state.score += 10;
  state.maxEnergy = Math.min(6, 3 + Math.floor((state.round - 1) / 3))
    + (hasRelic(state, 'moon-coin') ? 1 : 0);
  state.energy = Math.max(1, state.maxEnergy - energyTax);
  state.player.block = Math.floor(state.player.block / 2); // block fades, not vanishes
  state.player.reflect = 0;
  state.playedThisTurn = [];
  state.tradeUsed = false;
  state.foe.hand = 4 + (state.round % 3);
  if (hasRelic(state, 'jade-teapot')) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 4);
  }
  drawCards(state, Math.max(1, HAND_SIZE - state.hand.length));
  if (!keepIntent) state.intent = rollIntent(state);
  state.nextIntent = peekIntent(state);
}
