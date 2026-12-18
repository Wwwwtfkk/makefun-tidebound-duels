// Rendering for Ember Bazaar: turns run state into the lantern-lit table —
// stage map, foe panel with intent forecast, fanned hand, draft stall.

import { SUITS, RARITY, RELICS, cardDef, KIND_ICON } from './cards.js';
import { FOES } from './engine.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ['screen-title', 'screen-play', 'screen-draft', 'screen-end']) {
    $(id).classList.toggle('hidden', id !== `screen-${name}`);
  }
}

export function renderTitle() {
  $('title-suits').innerHTML = Object.values(SUITS)
    .map((s) => `<span class="suit-chip" style="background:${s.chip}">${s.shape} ${s.icon} ${s.label}</span>`)
    .join('');
  $('title-ladder').innerHTML = FOES.map((f, i) =>
    `<span class="ladder-node">${f.art}<small>${f.name}</small></span>${i < FOES.length - 1 ? '<span class="ladder-arrow">➜</span>' : ''}`
  ).join('');
  // Drifting lanterns behind everything: pure CSS animation, seeded spots.
  const spots = [[6, 12, 30], [16, 68, 22], [88, 20, 34], [94, 62, 24], [78, 86, 20], [4, 88, 26], [50, 6, 18], [30, 92, 16]];
  $('lanterns').innerHTML = spots.map(([x, y, s], i) =>
    `<span class="drift" style="left:${x}%;top:${y}%;font-size:${s}px;animation-delay:${i * 0.9}s">🏮</span>`).join('');
}

export function cardHtml(id, index, playable, tradeArmed, big = false) {
  const def = cardDef(id);
  const suit = SUITS[def.suit];
  const rarity = RARITY[def.rarity];
  const classes = ['card', `suit-${def.suit}`, `rarity-${def.rarity}`];
  if (big) classes.push('big');
  if (!playable && !tradeArmed && !big) classes.push('unaffordable');
  if (tradeArmed) classes.push('trade-target');
  const tilt = big ? 0 : (index - 2) * 1.6;
  return `<div class="${classes.join(' ')}" data-index="${index}"
      style="animation-delay:${index * 70}ms;--tilt:${tilt}deg"
      role="button" aria-label="${def.name}, cost ${def.cost}, ${def.text}">
    <div class="cost">${def.cost}</div>
    <div class="suit-shape">${suit.shape} ${suit.label}</div>
    <div class="art">${def.art}</div>
    <div class="card-name">${def.name}</div>
    <div class="card-text">${def.text}</div>
    ${big ? `<div class="flavour">“${def.flavour}”</div>` : ''}
    <div class="big-value">${KIND_ICON[def.kind]} ${def.value}</div>
    <div class="rarity-gem" style="color:${rarity.colour}" title="${rarity.label}">${rarity.gem}</div>
    <div class="hotkey">${index + 1}</div>
  </div>`;
}

function setHp(prefix, hp, maxHp) {
  $(`${prefix}-hp-fill`).style.width = `${Math.max(0, (hp / maxHp) * 100)}%`;
  $(`${prefix}-hp-text`).textContent = `${hp} / ${maxHp} ❤️`;
}

export function renderTable(state, tradeArmed) {
  $('round-label').textContent = `🏮 Duel ${state.stage + 1}/5 · Round ${state.round}`;
  $('score-label').textContent = `⭐ Score ${state.score}`;
  $('stage-map').innerHTML = FOES.map((f, i) => {
    const cls = i < state.stage ? 'done' : i === state.stage ? 'current' : 'ahead';
    return `<span class="stage-node ${cls}" title="${f.name}">${i < state.stage ? '✔' : f.art}</span>`;
  }).join('<span class="stage-link"></span>');

  const relicBar = $('relic-bar');
  relicBar.classList.toggle('hidden', state.relics.length === 0);
  relicBar.innerHTML = state.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return `<span class="relic-chip" title="${r.text}">${r.art} ${r.name}</span>`;
  }).join('');

  $('foe-avatar').textContent = state.foe.art;
  $('foe-name').textContent = state.foe.name;
  $('foe-tag').textContent = state.foe.tag;
  setHp('foe', state.foe.hp, state.foe.maxHp);
  setHp('player', state.player.hp, state.player.maxHp);
  $('foe-block').textContent = `🛡 ${state.foe.block} block`;
  $('player-block').textContent = `🛡 ${state.player.block} block`;
  const burn = $('foe-burn');
  burn.classList.toggle('hidden', state.foe.burn <= 0);
  burn.textContent = `🔥 burn ${state.foe.burn}`;
  $('foe-soaked').classList.toggle('hidden', !state.foe.soaked);
  $('foe-enraged').classList.toggle('hidden', !state.foe.enraged);

  $('intent-icon').textContent = state.intent.icon;
  $('intent-text').textContent = state.intent.text;
  $('next-intent').textContent = `then ${state.nextIntent.icon} ${state.nextIntent.text}`;

  $('foe-hand').innerHTML = Array.from({ length: state.foe.hand },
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
  const counts = {};
  for (const s of suitsPlayed) counts[s] = (counts[s] || 0) + 1;
  const hot = Object.entries(counts).find(([, n]) => n === 1 || n === 2);
  const combo = $('combo-pill');
  combo.classList.toggle('hidden', !hot);
  if (hot) {
    combo.textContent = hot[1] === 2
      ? `🎆 One more ${SUITS[hot[0]].label} = GRAND RESONANCE`
      : `✨ Play another ${SUITS[hot[0]].label} for +3`;
  }

  $('energy-pips').textContent = '⚡'.repeat(Math.min(state.energy, 8)) + (state.energy === 0 ? '·' : '');
  $('deck-label').textContent = `Deck ${state.deck.length} · Discard ${state.discard.length} · Collection ${state.collection.length}`;
  $('log-line').textContent = tradeArmed ? '♻️ Pick a card to trade away…' : state.log;

  const tradeBtn = $('btn-trade');
  tradeBtn.disabled = state.tradeUsed;
  tradeBtn.classList.toggle('armed', tradeArmed);
  tradeBtn.textContent = state.tradeUsed ? '♻️ Traded' : '♻️ Trade a card';
}

export function renderDraft(state) {
  const isRelic = state.phase === 'relic';
  $('draft-art').textContent = isRelic ? '🗿🏮' : '🎉🏮';
  $('draft-title').textContent = isRelic ? 'THE RELIC STALL' : `${FOES[state.stage].name.toUpperCase()} DOWN!`;
  $('draft-text').textContent = isRelic
    ? 'The Golem crumbles. Behind it, a stall of wonders — choose one relic. It bends the rules for the rest of the run.'
    : `Duel ${state.stage + 1} of 5 won, healed 3. The stallholder fans three cards — take one for your deck, or rest and heal 4 more.`;
  $('btn-skip').classList.toggle('hidden', isRelic);
  $('draft-choices').innerHTML = isRelic
    ? state.relicOffer.map((id, i) => {
        const r = RELICS.find((x) => x.id === id);
        return `<div class="card big relic-card" data-index="${i}" role="button" aria-label="${r.name}: ${r.text}">
          <div class="art">${r.art}</div><div class="card-name">${r.name}</div>
          <div class="card-text">${r.text}</div><div class="hotkey">${i + 1}</div></div>`;
      }).join('')
    : state.draft.map((id, i) => cardHtml(id, i, true, false, true)).join('');
}

export function showBanner(text) {
  const banner = $('banner');
  banner.textContent = text;
  banner.classList.remove('hidden');
  clearTimeout(showBanner.timer);
  showBanner.timer = setTimeout(() => banner.classList.add('hidden'), 1200);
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
    ? 'Five duels, one deck you built card by card, and the Night Keeper bowing into the thinning dark. Every stall lights its lanterns for you.'
    : `${FOES[state.stage].name} folds the night over the bazaar. You reached duel ${state.stage + 1} of 5 — shuffle up, the lanterns remember your combos.`;
  $('end-stats').innerHTML = [
    [state.score, 'SCORE'], [`${state.stats.duelsWon}/5`, 'DUELS WON'],
    [state.stats.resonances, 'RESONANCES'], [state.stats.grands, 'GRANDS'],
    [state.stats.damageDealt, 'DAMAGE'],
  ].map(([num, lbl]) => `<div class="stat-box"><div class="num">${num}</div><div class="lbl">${lbl}</div></div>`).join('');
  const counts = {};
  for (const id of state.collection) counts[id] = (counts[id] || 0) + 1;
  $('end-deck').innerHTML = `<div class="end-deck-title">YOUR DECK (${state.collection.length})${state.relics.length ? ' · RELICS: ' + state.relics.map((id) => RELICS.find((r) => r.id === id).art).join(' ') : ''}</div>`
    + Object.entries(counts).map(([id, n]) => {
        const def = cardDef(id);
        return `<span class="played-chip" style="background:${SUITS[def.suit].chip}">${def.art} ${def.name}${n > 1 ? ` ×${n}` : ''}</span>`;
      }).join('');
  if (win) launchConfetti();
}

function launchConfetti() {
  if (document.body.classList.contains('shot')) return; // stills stay clean
  const bits = ['🏮', '✨', '🎉', '⭐', '🪭'];
  for (let i = 0; i < 42; i++) {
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
