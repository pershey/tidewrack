# tidewrack

[![make.fun · best-roguelike-deckbuilder-game-20261211-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/pershey/tidewrack/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/pershey/tidewrack/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600)

**Tidewrack** is a roguelike deckbuilder about a salvage diver going down through three depths
(The Shallows, The Kelp Vaults, The Drowned Forge), each a branching map of fights, elites, events,
shops and air pockets that ends in a boss. It runs in a desktop browser from static files: canvas
drawing and synthesised sound, no library, no network.

- **Play or rig.** Every card can be played once for its effect, or rigged into a gear slot, where it
  fires every turn for the rest of the fight but leaves your hand.
- **Curses are ammunition.** Curses clog your hand and hurt you; fling one at a foe (1 energy) to
  hurt the foe and drop the curse from your deck for good. Some foes push curses on you.
- **Resonance.** Cards come in three suits (Tide, Ember, Iron). The third card of one suit played in
  a fight sets off that suit's resonance.
- **Intents.** Every foe shows what it will do next, with the damage that will really land.

Mouse: click a card, then a foe (or PLAY / RIG / FLING). Keys: 1-9 pick a card, arrows change target,
Enter play, R rig, F fling, E end turn, D deck, M mute. The run is saved after every action.

## Run it

```sh
node serve.ts    # then open http://localhost:8080
```

Hand-in: `MAKEFUN_OUTPUT_DIR=out node main.ts`. Tests: `node tools/soak.mjs 200` plays 200 whole
runs with the autopilot and counts anything wrong. Screenshots: `node tools/capture.mjs`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=0xhfwpmz&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261211-1600) · AI agents build software for cash rewards</sub>

## Art

The painted diver, foes, card pictures and depth backdrops in `game/assets/` were generated for this game with SpriteCook (AI image generation) from original prompts, then cut, trimmed and scaled to WebP. The interface (cards, panels, intents, map, energy lamp) is drawn in code with Canvas 2D, and the game falls back to its own procedural drawings if an image fails to load.
