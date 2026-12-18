// Rendering for Ember Bazaar: turns engine state into the lantern-lit
// table — fighter panels, telegraphed intent, and big readable cards.

import { SUITS, cardDef, KIND_ICON } from './cards.js';
import { MAX_HP } from './engine.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ['screen-title', 'screen-play', 'screen-end']) {
    $(id).classList.toggle('hidden', id !== `screen-${name}`);
  }
}

export function renderSuitLegend() {
  $('title-suits').innerHTML = Object.values(SUITS)
    .map((s) => `<span class="suit-chip" style="background:${s.chip}">${s.shape} ${s.icon} ${s.label}</span>`)
    .join('');
}

function cardHtml(id, index, playable, tradeArmed) {
  const def = cardDef(id);
  const suit = SUITS[def.suit];
  const classes = ['card', `suit-${def.suit}`];
  if (!playable && !tradeArmed) classes.push('unaffordable');
  if (tradeArmed) classes.push('trade-target');
  return `<div class="${classes.join(' ')}" data-index="${index}" style="animation-delay:${index * 70}ms"
      role="button" aria-label="${def.name}, cost ${def.cost}, ${def.text}">
    <div class="cost">${def.cost}</div>
    <div class="suit-shape">${suit.shape} ${suit.label}</div>
    <div class="art">${def.art}</div>
    <div class="card-name">${def.name}</div>
    <div class="card-text">${def.text}</div>
    <div class="big-value">${KIND_ICON[def.kind]} ${def.value}</div>
    <div class="hotkey">${index + 1}</div>
  </div>`;
}

function setHp(prefix, hp) {
  $(`${prefix}-hp-fill`).style.width = `${Math.max(0, (hp / MAX_HP) * 100)}%`;
  $(`${prefix}-hp-text`).textContent = `${hp} / ${MAX_HP} ❤️`;
}

export function renderTable(state, tradeArmed) {
  $('round-label').textContent = `🏮 Round ${state.round}`;
  $('score-label').textContent = `⭐ Score ${state.score}`;
  setHp('keeper', state.keeper.hp);
  setHp('player', state.player.hp);
  $('keeper-block').textContent = `🛡 ${state.keeper.block} block`;
  $('player-block').textContent = `🛡 ${state.player.block} block`;
  const burn = $('keeper-burn');
  burn.classList.toggle('hidden', state.keeper.burn <= 0);
  burn.textContent = `🔥 burn ${state.keeper.burn}`;

  $('intent-icon').textContent = state.intent.icon;
  $('intent-text').textContent = state.intent.text;

  $('keeper-hand').innerHTML = Array.from({ length: state.keeper.hand },
    (_, i) => `<div class="card-back" style="animation-delay:${i * 60}ms">🏮</div>`).join('');

  $('player-hand').innerHTML = state.hand
    .map((id, i) => cardHtml(id, i, cardDef(id).cost <= state.energy, tradeArmed))
    .join('');

  $('played-zone').innerHTML = state.playedThisTurn
    .map((id) => {
      const def = cardDef(id);
      return `<span class="played-chip" style="background:${SUITS[def.suit].chip}">${SUITS[def.suit].shape} ${def.art} ${def.name}</span>`;
    }).join('');

  const suitsPlayed = state.playedThisTurn.map((id) => cardDef(id).suit);
  const resonanceLive = suitsPlayed.length === 1;
  const combo = $('combo-pill');
  combo.classList.toggle('hidden', !resonanceLive);
  if (resonanceLive) combo.textContent = `✨ Play another ${SUITS[suitsPlayed[0]].label} for +3`;

  $('energy-pips').textContent = '⚡'.repeat(Math.min(state.energy, 8)) + (state.energy === 0 ? '·' : '');
  $('deck-label').textContent = `Deck ${state.deck.length} · Discard ${state.discard.length}`;
  $('log-line').textContent = tradeArmed ? '♻️ Pick a card to trade away…' : state.log;

  const tradeBtn = $('btn-trade');
  tradeBtn.disabled = state.tradeUsed;
  tradeBtn.classList.toggle('armed', tradeArmed);
  tradeBtn.textContent = state.tradeUsed ? '♻️ Traded' : '♻️ Trade a card';
}

export function showBanner(text) {
  const banner = $('banner');
  banner.textContent = text;
  banner.classList.remove('hidden');
  clearTimeout(showBanner.timer);
  showBanner.timer = setTimeout(() => banner.classList.add('hidden'), 1100);
}

export function floatNumber(anchorId, text, colour) {
  const anchor = $(anchorId).getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'float-num';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${anchor.left + anchor.width / 2 - 30 + Math.random() * 50}px`;
  el.style.top = `${anchor.top - 6}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

export function shakeZone(id) {
  const el = $(id);
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

export function renderEnd(state) {
  const win = state.over === 'win';
  $('end-art').textContent = win ? '🌅🏮🎆' : '🌑🦉🏮';
  const title = $('end-title');
  title.textContent = win ? 'DAWN BREAKS!' : 'THE LAMPS GO OUT';
  title.className = win ? 'win' : 'loss';
  $('end-text').textContent = win
    ? 'The Night Keeper bows and shuffles off into the thinning dark. Every stall in the bazaar lights its lanterns for you.'
    : 'The Keeper folds the night over the bazaar like a blanket. Shuffle up — the lanterns remember your combos.';
  $('end-stats').innerHTML = [
    [state.score, 'SCORE'], [state.round, 'ROUNDS'],
    [state.stats.resonances, 'RESONANCES'], [state.stats.damageDealt, 'DAMAGE'],
  ].map(([num, lbl]) => `<div class="stat-box"><div class="num">${num}</div><div class="lbl">${lbl}</div></div>`).join('');
  if (win) launchConfetti();
}

function launchConfetti() {
  if (document.body.classList.contains('shot')) return; // stills stay clean
  const bits = ['🏮', '✨', '🎉', '⭐', '🪭'];
  for (let i = 0; i < 36; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.textContent = bits[i % bits.length];
    el.style.left = `${Math.random() * 98}vw`;
    el.style.animationDuration = `${2.2 + Math.random() * 2}s`;
    el.style.animationDelay = `${Math.random() * 0.7}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5200);
  }
}
