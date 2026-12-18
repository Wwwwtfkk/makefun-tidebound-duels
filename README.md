# Ember Bazaar 🏮

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Wwwwtfkk/makefun-tidebound-duels/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Wwwwtfkk/makefun-tidebound-duels/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A lantern-lit deckbuilding card duel through a night market, built for the
[make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

## The run

Five duels, one deck you build card by card: Lantern Moth, Coin Fox,
Silk Widow, the elite Gilded Golem, and at last the Night Keeper — who
**enrages** at half life. Win a duel and the stallholder fans three cards:
draft one into your deck, or skip and rest. Beat the elite and choose a
**relic** that bends a core rule for the rest of the run.

You are the Lantern Runner. Spend lanterns (⚡) to play cards, read the
foe's telegraphed **intent** — and the intent after it — and counter both.
Four suits, told apart by colour and shape: ▲ Ember burns, ● Tide blocks,
draws and soaks, ◆ Leaf heals and drains, ■ Star feeds your lanterns.
Twenty cards across common, rare and epic, each with its own flavour line.

- **Resonance:** the 2nd card of a suit in a turn flares for +3; a 3rd is a
  **Grand Resonance** — double flare and draw a card. Sequencing is the game.
- **Soaked:** Tide's Rain Barrel makes the next hit land 50% harder.
- **Pierce** ignores block, **thorns** reflect, **venom** slips through block,
  the Coin Fox **steals your lanterns** — every foe asks a different question.
- **Trade:** once a turn, discard a dead card to draw fresh and gain ⚡.
- **Block** soaks damage, then fades by half each round — timing matters.
- **Burn** keeps hurting every round until it dies down.
- Six **relics**: bigger Resonance, round-start healing, double trade draws,
  unfading burn, opening block, or an extra lantern every round.

Balance was tuned by simulation: a greedy bot wins ~82% of runs, a bot
that blocks telegraphed blows ~93% — winnable, but reading intents pays.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` directly in desktop Chrome — plain static files,
no network requests. Mouse: click a card. Keys: `1`–`7` play, `X` trade
mode, `Enter` end turn, `1`–`3` draft, `S` skip draft.

Hand-in check:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — title, table, draft stall, end screens
- `game/src/cards.js` — suits, 20-card catalogue, rarities, relics, draft pool
- `game/src/engine.js` — run ladder, foe intent cycles, resonance, relics
- `game/src/render.js` — stage map, intent forecast, fanned hand, draft
- `game/src/main.js` — input wiring and screenshot presets
- `main.ts` — copies `game/` and `screenshots/` out, writes the dossier
- `screenshots/` — title, boss duel, draft stall, dawn victory

MIT licensed; see `LICENSE`.
