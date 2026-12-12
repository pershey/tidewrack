// The screenshot scenes behind ?shot=<name>&seed=<n>. Each plays real runs forward with the
// autopilot, from seed n upward, until the run reaches the scene asked for, then freezes there.
// Nothing is staged by hand: every frame is a state the game really reaches.
import { CARDS } from './data/cards.js';
import { pilotRun } from './rules/autoplay.js';
import { currentIntent } from './rules/intents.js';
import { newRun } from './rules/run.js';

const SCENES = {
  // the cover: a mid-depth fight with two or more foes, a rigged card, a curse in hand
  fight: (run) => run.screen === 'fight' && run.depth === 1 && run.fight.turn >= 2 && run.fight.foes.filter((f) => f.hp > 0).length >= 2
    && run.fight.rig.some(Boolean) && run.fight.hand.length >= 5 && run.fight.hand.length <= 6
    && run.fight.hand.some((e) => CARDS[e.id].type === 'curse')
    && run.fight.foes.some((f) => f.hp > 0 && currentIntent(f).k === 'atk'),
  map: (run) => run.screen === 'map' && run.depth === 1 && run.path.length === 3,
  reward: (run) => run.screen === 'reward' && run.reward.kind === 'elite' && run.reward.cards.some((id) => CARDS[id].rarity === 'rare'),
  boss: (run) => run.screen === 'fight' && run.fight.kind === 'boss' && run.depth === 2 && run.fight.turn >= 2 && run.fight.rig.filter(Boolean).length >= 2 && run.fight.hand.length >= 5,
  end: (run) => run.screen === 'won',
};

/** Returns { run, seed } at the first state matching scene `name`, trying seeds from `seed` up. */
export function stageShot(name, seed) {
  const want = SCENES[name] || SCENES.fight;
  for (let s = seed; s < seed + 400; s += 1) {
    const run = newRun(s);
    let guard = 0;
    while (guard < 3000) {
      if (want(run)) return { run, seed: s };
      if (!pilotRun(run)) break;
      guard += 1;
    }
    if (want(run)) return { run, seed: s };
  }
  return null;
}

/** For the cover: select the strongest attack in hand and aim it at the first foe still standing. */
export function shotSelection(run) {
  const fight = run.fight;
  if (!fight) return { selected: null, target: null };
  let selected = null;
  let best = -1;
  fight.hand.forEach((entry, i) => {
    const def = CARDS[entry.id];
    if (def.type === 'attack' && def.cost <= fight.energy) {
      const dmg = def.play.reduce((sum, [op, n, times]) => sum + (op === 'hit' ? n : op === 'hits' ? n * times : op === 'hitAll' ? n : 0), 0);
      if (dmg > best) { best = dmg; selected = i; }
    }
  });
  const foe = fight.foes.find((f) => f.hp > 0);
  return { selected, target: foe ? foe.uid : null };
}
