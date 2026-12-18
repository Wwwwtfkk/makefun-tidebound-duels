// Ember Bazaar entry point: wires input (mouse + keyboard) to the engine,
// plays event feedback, and supports ?shot=title|play|win|loss&seed=N
// presets so screenshots show each screen at its fullest.

import { newGame, playCard, tradeCard, endTurn, canPlay } from './engine.js';
import {
  showScreen, renderSuitLegend, renderTable, renderEnd,
  showBanner, floatNumber, shakeZone,
} from './render.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 1;
let state = newGame(seed);
let tradeArmed = false;
let busy = false;

function refresh() { renderTable(state, tradeArmed); }

function reactTo(events) {
  for (const ev of events) {
    if (ev.type === 'keeper-hit' && ev.amount > 0) {
      floatNumber('keeper-zone', `-${ev.amount} ❤️`, '#ff9a8a');
      shakeZone('keeper-zone');
    }
    if (ev.type === 'player-hit' && ev.amount > 0) {
      floatNumber('player-zone', `-${ev.amount} ❤️`, '#ff6b6b');
      shakeZone('player-zone');
    }
    if (ev.type === 'player-heal' && ev.amount > 0) floatNumber('player-zone', `+${ev.amount} 💚`, '#8dff6e');
    if (ev.type === 'played' && ev.bonus) showBanner('✨ RESONANCE +3 ✨');
    if (ev.type === 'burn-tick') floatNumber('keeper-zone', `🔥 -${ev.amount}`, '#ffb347');
  }
}

function maybeFinish() {
  if (!state.over) return false;
  setTimeout(() => { renderEnd(state); showScreen('end'); }, 850);
  return true;
}

function onCardChosen(index) {
  if (busy || state.over) return;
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
  reactTo(playCard(state, index));
  refresh();
  maybeFinish();
}

function onEndTurn() {
  if (busy || state.over) return;
  busy = true;
  tradeArmed = false;
  const events = endTurn(state);
  refresh();
  reactTo(events);
  setTimeout(() => { busy = false; refresh(); maybeFinish(); }, 420);
}

function startGame() {
  state = newGame(seed + Math.floor(Math.random() * 1000));
  tradeArmed = false;
  showScreen('play');
  refresh();
  showBanner('🏮 Round 1 — your move');
}

// --- screenshot presets: a mid-duel table, a dawn win, a dark loss ---
function applyShotPreset(shot) {
  if (shot === 'title') { showScreen('title'); return; }
  state = newGame(seed);
  if (shot === 'play') {
    state.round = 4;
    state.score = 340;
    state.player = { hp: 21, block: 7 };
    state.keeper = { hp: 17, block: 4, burn: 3, hand: 5 };
    state.energy = 4;
    state.maxEnergy = 4;
    state.hand = ['dragon-kite', 'paper-shield', 'herb-tea', 'wish-lamp', 'comet-string'];
    state.playedThisTurn = ['spark-fan'];
    state.intent = { kind: 'strike', icon: '⚔️', amount: 9, text: 'Strikes for 9' };
    state.log = '✨ Resonance! Play another EMBER card to flare for +3.';
    showScreen('play');
    refresh();
  } else if (shot === 'win' || shot === 'loss') {
    state.over = shot;
    state.round = shot === 'win' ? 7 : 6;
    state.score = shot === 'win' ? 685 : 310;
    state.stats = { played: 18, resonances: 4, trades: 3, damageDealt: shot === 'win' ? 41 : 23 };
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
document.getElementById('player-hand').addEventListener('click', (event) => {
  const card = event.target.closest('.card');
  if (card) onCardChosen(Number(card.dataset.index));
});
document.addEventListener('keydown', (event) => {
  const playVisible = !document.getElementById('screen-play').classList.contains('hidden');
  if (!playVisible) {
    if (event.key === 'Enter' || event.key === ' ') startGame();
    return;
  }
  if (event.key >= '1' && event.key <= '7') onCardChosen(Number(event.key) - 1);
  else if (event.key === 'Enter') onEndTurn();
  else if (event.key.toLowerCase() === 'x' && !state.tradeUsed) {
    tradeArmed = !tradeArmed;
    refresh();
  }
});

renderSuitLegend();
const shot = params.get('shot');
if (shot) { document.body.classList.add('shot'); applyShotPreset(shot); }
else showScreen('title');
