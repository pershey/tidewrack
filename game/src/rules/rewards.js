// What a won fight pays: gold, a choice of cards (take one or skip), and a relic from elites.
// Card odds: commons about 6 in 10, uncommons 3 in 10, rares a long tail that grows with depth.
import { pick, pickWeighted, randInt } from '../core/rng.js';
import { CARDS, REWARD_POOL } from '../data/cards.js';
import { RELICS, relicWeights } from '../data/relics.js';

const RARITY_WEIGHTS = [
  { common: 64, uncommon: 31, rare: 5 },
  { common: 56, uncommon: 34, rare: 10 },
  { common: 48, uncommon: 36, rare: 16 },
];

/** `count` different reward cards for depth `depth`. */
export function rollCardChoices(run, count) {
  const weights = RARITY_WEIGHTS[Math.min(run.depth, 2)];
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard < 200) {
    guard += 1;
    const rarity = pickWeighted(run.rng, weights);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !chosen.includes(id));
    if (pool.length > 0) chosen.push(pick(run.rng, pool));
  }
  return chosen;
}

export function rollRelic(run) {
  const weights = relicWeights(run.relics);
  if (Object.keys(weights).length === 0) return null;
  return pickWeighted(run.rng, weights);
}

/** Gains a relic, applying its one-time effect. */
export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  const once = RELICS[id].onGain;
  if (once && once.maxHp) {
    run.maxHp += once.maxHp;
    run.hp += once.maxHp;
  }
}

/** The reward screen's contents after a fight of `kind` (fight, elite or boss). */
export function makeReward(run, kind) {
  const gold = kind === 'boss' ? randInt(run.rng, 60, 80) : kind === 'elite' ? randInt(run.rng, 28, 38) : randInt(run.rng, 12, 22);
  const count = run.relics.includes('lucky_lure') ? 4 : 3;
  return {
    kind,
    gold,
    cards: rollCardChoices(run, count),
    relic: kind === 'elite' || kind === 'boss' ? rollRelic(run) : null,
    taken: false,
  };
}
