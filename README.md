# Ember Bazaar 🏮

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Wwwwtfkk/makefun-tidebound-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Wwwwtfkk/makefun-tidebound-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A lantern-lit card duel against the Night Keeper, built for the
[make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

## The game

You are the Lantern Runner. Spend lanterns (⚡) to play cards from your
hand, read the Night Keeper's telegraphed **intent**, and counter it
before his blow lands. Four suits — ▲ Ember, ● Tide, ◆ Leaf, ■ Star —
are told apart by colour and shape: Ember burns, Tide blocks and draws,
Leaf heals, Star feeds your lanterns.

- **Resonance:** the second card of one suit in a turn flares for +3.
- **Trade:** once a turn, discard a dead card to draw fresh and gain ⚡.
- **Block** soaks damage, then fades by half each round — timing matters.
- **Burn** keeps hurting the Keeper every round until it dies down.

Bring the Keeper from 30 life to zero before the lamps go out.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome — it is plain
static files with no network requests. Mouse: click a card.
Keys: `1`–`7` play, `X` trade mode, `Enter` end turn.

Hand-in check:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — the table and screens
- `game/src/cards.js` — suits and the card catalogue
- `game/src/engine.js` — duel rules and the Keeper's intent cycle
- `game/src/render.js` — cards, life bars, intent box, end screens
- `game/src/main.js` — input wiring and screenshot presets
- `main.ts` — copies `game/` and `screenshots/` out, writes the dossier
- `screenshots/` — title, mid-duel, win and loss renders

MIT licensed; see `LICENSE`.
