// Ember Bazaar entry point: wires input (mouse + keyboard) to the run
// engine, plays event feedback, and supports ?shot=title|play|draft|win
// presets so screenshots show each screen at its fullest.

import {
  newRun, playCard, tradeCard, endTurn, canPlay,
  chooseDraft, skipDraft, chooseRelic, FOES,
} from './engine.js';
import {
  showScreen, renderTitle, renderTable, renderDraft, renderEnd,
  showBanner, floatNumber, shakeZone,
} from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
let state = newRun(seed);
let tradeArmed = false;
let busy = false;

function refresh() { renderTable(state, tradeArmed); }

function reactTo(events) {
  for (const ev of events) {
    if (ev.type === 'foe-hit' && ev.amount > 0) {
      floatNumber('foe-zone', `-${ev.amount} ❤️`, '#ff9a8a');
      shakeZone('foe-zone');
    }
    if (ev.type === 'player-hit' && ev.amount > 0) {
      floatNumber('player-zone', `-${ev.amount} ❤️`, '#ff6b6b');
      shakeZone('player-zone');
    }
    if (ev.type === 'player-heal' && ev.amount > 0) floatNumber('player-zone', `+${ev.amount} 💚`, '#8dff6e');
    if (ev.type === 'played' && ev.grand) showBanner('🎆 GRAND RESONANCE 🎆');
    else if (ev.type === 'played' && ev.bonus) showBanner(`✨ RESONANCE +${ev.bonus} ✨`);
    if (ev.type === 'burn-tick') floatNumber('foe-zone', `🔥 -${ev.amount}`, '#ffb347');
    if (ev.type === 'soak-pop') floatNumber('foe-zone', `💧 +${ev.amount} soaked!`, '#7ae2ff');
    if (ev.type === 'enrage') showBanner('💢 THE KEEPER ENRAGES 💢');
    if (ev.type === 'reflect') floatNumber('foe-zone', `🌵 -${ev.amount} thorns`, '#8dff6e');
  }
}

// After any action the run may have moved to draft / relic / over.
function advance(events) {
  reactTo(events);
  if (state.phase === 'draft' || state.phase === 'relic') {
    setTimeout(() => { renderDraft(state); showScreen('draft'); }, 750);
  } else if (state.phase === 'over') {
    setTimeout(() => { renderEnd(state); showScreen('end'); }, 850);
  }
}

function onCardChosen(index) {
  if (busy || state.phase !== 'duel') return;
  if (tradeArmed) {
    tradeArmed = false;
    reactTo(tradeCard(state, index));
    refresh();
    return;
  }
  if (!canPlay(state, index)) {
    showBanner('⚡ Not enough lanterns');
    return;
  }
  const events = playCard(state, index);
  refresh();
  advance(events);
}

function onEndTurn() {
  if (busy || state.phase !== 'duel') return;
  busy = true;
  tradeArmed = false;
  const events = endTurn(state);
  refresh();
  advance(events);
  setTimeout(() => { busy = false; if (state.phase === 'duel') refresh(); }, 420);
}

function onDraftChosen(index) {
  if (state.phase === 'relic') chooseRelic(state, index);
  else chooseDraft(state, index);
  if (state.phase === 'draft') { renderDraft(state); return; }
  showScreen('play');
  refresh();
  showBanner(`${FOES[state.stage].art} Duel ${state.stage + 1} — ${FOES[state.stage].name}`);
}

function startGame() {
  state = newRun(seed + Math.floor(Math.random() * 1000));
  tradeArmed = false;
  showScreen('play');
  refresh();
  showBanner(`🦋 Duel 1 — ${FOES[0].name}`);
}

// --- screenshot presets: title, a boss duel, the draft stall, dawn ---
function applyShotPreset(shot) {
  if (shot === 'title') { showScreen('title'); return; }
  state = newRun(seed);
  if (shot === 'play') {
    state.stage = 4;
    state.relics = ['brass-bell', 'jade-teapot'];
    state.collection.push('dragon-kite', 'tidal-serpent', 'mirror-lantern', 'grand-finale');
    state.score = 1240;
    state.round = 4;
    state.player = { hp: 19, maxHp: 28, block: 7, reflect: 0 };
    state.foe = { ...FOES[4], maxHp: 62, hp: 24, block: 4, burn: 3, soaked: true, hand: 5, enraged: true };
    state.energy = 4;
    state.maxEnergy = 4;
    state.hand = ['dragon-kite', 'rain-barrel', 'wish-lamp', 'grand-finale', 'herb-tea'];
    state.playedThisTurn = ['spark-fan', 'firecracker'];
    state.intent = { kind: 'strike', icon: '💥', amount: 14, text: 'Unleashes 14!' };
    state.nextIntent = { kind: 'guard', icon: '🛡️', amount: 11, text: 'Guards for 11 block' };
    state.log = '🎆 One more EMBER card = GRAND RESONANCE. The Keeper is soaked and enraged!';
    showScreen('play');
    refresh();
  } else if (shot === 'draft') {
    state.stage = 1;
    state.score = 430;
    state.phase = 'draft';
    state.draft = ['dragon-kite', 'mirror-lantern', 'thorn-hedge'];
    renderDraft(state);
    showScreen('draft');
  } else if (shot === 'win' || shot === 'loss') {
    state.phase = 'over';
    state.over = shot;
    state.stage = shot === 'win' ? 4 : 3;
    state.score = shot === 'win' ? 1985 : 940;
    state.relics = ['brass-bell'];
    state.collection.push('dragon-kite', 'mirror-lantern', 'rain-barrel', 'grand-finale');
    state.stats = { played: 41, resonances: 9, grands: 2, trades: 5, damageDealt: 132, duelsWon: shot === 'win' ? 5 : 3 };
    renderEnd(state);
    showScreen('end');
  }
}

// --- input wiring ---
document.getElementById('btn-start').addEventListener('click', startGame);
document.getElementById('btn-again').addEventListener('click', startGame);
document.getElementById('btn-end').addEventListener('click', onEndTurn);
document.getElementById('btn-trade').addEventListener('click', () => {
  if (!state.tradeUsed) { tradeArmed = !tradeArmed; refresh(); }
});
document.getElementById('btn-skip').addEventListener('click', () => {
  skipDraft(state);
  showScreen('play');
  refresh();
});
document.getElementById('player-hand').addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (card) onCardChosen(Number(card.dataset.index));
});
document.getElementById('draft-choices').addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (card) onDraftChosen(Number(card.dataset.index));
});
document.addEventListener('keydown', (event) => {
  const visible = (id) => !document.getElementById(id).classList.contains('hidden');
  if (visible('screen-title') || visible('screen-end')) {
    if (event.key === 'Enter' || event.key === ' ') startGame();
    return;
  }
  if (visible('screen-draft')) {
    if (event.key >= '1' && event.key <= '3') onDraftChosen(Number(event.key) - 1);
    else if (event.key.toLowerCase() === 's' && state.phase === 'draft') {
      skipDraft(state); showScreen('play'); refresh();
    }
    return;
  }
  if (event.key >= '1' && event.key <= '7') onCardChosen(Number(event.key) - 1);
  else if (event.key === 'Enter') onEndTurn();
  else if (event.key.toLowerCase() === 'x' && !state.tradeUsed) {
    tradeArmed = !tradeArmed;
    refresh();
  }
});

renderTitle();
const shot = params.get('shot');
if (shot) { document.body.classList.add('shot'); applyShotPreset(shot); }
else showScreen('title');
