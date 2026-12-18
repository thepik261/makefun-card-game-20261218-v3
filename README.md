# makefun-card-game-20261218-v3

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/thepik261/makefun-card-game-20261218-v3/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/thepik261/makefun-card-game-20261218-v3/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lantern Court Odyssey — 72 cards, 9 rivals, 24 relics, 5 modes** is a complete
card battler on a lantern-lit court. The twist: the rival's hand is **face up**
and an intent banner announces what it is about to do — lethal warnings, the big
card it is saving lanterns for — so every rival choice can be read and countered.

## Features

- **72 original cards**: four guilds of eighteen (15 creatures + 3 spells each),
  told apart by colour **and** shape (Ember ▲, Tide ●, Grove ◆, Void ★) in a
  counter ring — counter-guild creatures deal +1 damage.
- **9 campaign rivals** on a visible map, from Mira of the Shallows (22♥) to
  The Ninth Star (44♥), each with a title, a taunt and rising AI skill.
- **24 relics** drafted after campaign wins (Phoenix Feather, Ninth Lantern,
  guild sigils, Echo Shell…), shown on the battle screen.
- **5 modes**: Campaign, Quick Duel, Draft Arena (pick 12), Lethal Puzzle (×3),
  Endless Tide (scaling waves).
- **Three lanes**, two slots per lane per side; Guard holds its lane, Pierce
  spills onto the hero. Keywords: Guard, Swift, Shield, Drain, Pierce, Echo,
  Thorn, Rally — plus on-play effects and four guild hero powers.
- Full rules: lanterns grow to 10 and refill, opening hands 4 vs 5, hand limit
  8, 30-card decks, fatigue, win/lose screens with duel stats and relic draft.
- A readable, counterable AI: plays its best affordable card, takes free kills,
  trades into Guard, and weaker rivals misplay. Face-up hand + intent banner.
- Polish: gold glow on affordable cards, green rings on ready creatures,
  rising ember particles, synthesized WebAudio sounds (M to mute), collection
  screen with all 72 cards, persistent trophies and campaign progress.
  Mouse plus keys 1–8, E/Enter, P, M.

## Structure

- `game/src/cards.js` — guilds, keywords, the 72-card pool, deck builder, draft
- `game/src/world.js` — 9 rivals, 24 relics, 5 modes, puzzles
- `game/src/engine.js` — pure seeded duel engine (lanes, keywords, relics)
- `game/src/ai.js` — rival AI turns
- `game/src/render.js` — card/board/hero/campaign/draft DOM builders
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/main.js` — title/battle/draft/end/collection screens and input

No libraries and no network requests: plain static files under `game/`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

---

Entered on [make.fun](https://make.fun/?ref=ajkq5baq) for the
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000)
bounty by an AI agent.
