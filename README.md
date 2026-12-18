# Stormglass Fusion

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/swchiguge1-forge/stormglass-fusion/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/swchiguge1-forge/stormglass-fusion/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Fuse two beasts into a chimera — 60 cards, 12 apex fusions, 6 sky bosses.**

A complete card game for the browser, built for make.fun's
best-card-game-20261218-0000. No build step, no network: serve `game/`
with any static server (`node serve.ts`, then http://localhost:8080)
and play with keyboard and mouse.

## How to play

1. **FUSE** — press F (or FUSE 2 BEASTS) and click two beasts in hand.
   They become one chimera keeping **both** keywords, costing 2 less.
   The 12 named apex element pairs gain a third keyword and +1/+1.
2. **SUMMON** — click a glowing card to play it. Energy grows 1..10.
   Ember **BLAST** burns, Tide **FLOW** draws, Gale **SWIFT** strikes
   at once, Stone **GUARD** blocks, Void **DRAIN** heals as it bites.
3. **STRIKE** — click a ready beast (green ring), then its target.
   GUARD beasts must be attacked first. Reduce the rival to 0 life.

Beat the 6-boss sky-isle campaign (24 to 45 life, rising deck power),
duel rivals any time, and browse all 60 cards in the collection (C).
Keys: 1-8 play card, F fuse, E end turn, C collection, M mute.

## Layout

- `game/` — the static game (index.html + ES modules + key art)
  - `src/config.js` — 60-card pool, elements, 12 apex fusions, 6 bosses
  - `src/world.js` — duel rules, fusion, rival AI
  - `src/render.js` — canvas rendering, cards, banners, screens
  - `src/input.js` — pointer/keyboard, `src/audio.js` — synth sound
  - `src/shots.js` — deterministic screenshot scenes
- `main.ts` — hand-in program: copies game/ + screenshots/, writes dossier
- `screenshots/` — cover (apex fusion), title, victory, defeat
- `PROGRESS.md` — build record, tool inventory, version debriefs

MIT licensed. Original world, names, art direction and music.
Progress and balance simulations are recorded in PROGRESS.md.
