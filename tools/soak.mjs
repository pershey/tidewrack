// Soak test: plays many whole runs with the autopilot and the real rules, and counts anything wrong.
//   node tools/soak.mjs [runs]
// Fails (exit 1) if a run never ends, a number goes bad (NaN, negative HP, energy out of range),
// a card disappears from the piles, or a fight runs past 60 turns.
import { CARDS } from '../game/src/data/cards.js';
import { pilotRun } from '../game/src/rules/autoplay.js';
import { newRun } from '../game/src/rules/run.js';

const runs = Number(process.argv[2] || 200);
const problems = [];
const tally = { won: 0, lost: 0, depth: [0, 0, 0], rooms: 0, rigged: 0, flung: 0, resonances: 0, turns: 0, fights: 0, maxFightTurns: 0, deck: 0 };

function check(run, seed, step) {
  const bad = (what) => problems.push(`seed ${seed} step ${step}: ${what}`);
  if (!Number.isFinite(run.hp) || run.hp < 0 || run.hp > run.maxHp) bad(`hp ${run.hp}/${run.maxHp}`);
  if (!Number.isFinite(run.gold) || run.gold < 0) bad(`gold ${run.gold}`);
  for (const entry of run.deck) if (!CARDS[entry.id]) bad(`unknown card ${entry.id}`);
  const fight = run.fight;
  if (run.screen === 'fight' && fight) {
    if (fight.energy < 0 || fight.energy > 9 || !Number.isFinite(fight.energy)) bad(`energy ${fight.energy}`);
    for (const foe of fight.foes) if (!Number.isFinite(foe.hp) || foe.hp < 0 || foe.hp > foe.maxHp) bad(`foe hp ${foe.hp}`);
    const inFight = fight.draw.length + fight.hand.length + fight.discard.length + fight.exhaust.length + fight.rig.filter(Boolean).length;
    if (inFight > run.deck.length + 1 || inFight < run.deck.length - 12) bad(`piles ${inFight} vs deck ${run.deck.length}`);
    if (fight.turn > 60) bad(`fight past 60 turns`);
  }
}

for (let seed = 1; seed <= runs; seed += 1) {
  const run = newRun(seed);
  let step = 0;
  let fightTurns = 0;
  while (pilotRun(run)) {
    step += 1;
    if (run.fight) fightTurns = Math.max(fightTurns, run.fight.turn);
    check(run, seed, step);
    if (step > 3000) { problems.push(`seed ${seed}: run did not end in 3000 steps`); break; }
    if (problems.length > 20) break;
  }
  if (run.screen === 'won') tally.won += 1; else tally.lost += 1;
  tally.depth[run.depth] += 1;
  tally.rooms += run.depth * 8 + run.path.length;
  tally.rigged += run.stats.rigged;
  tally.flung += run.stats.flung;
  tally.resonances += run.stats.resonances;
  tally.turns += run.stats.turns;
  tally.deck += run.deck.length;
  tally.maxFightTurns = Math.max(tally.maxFightTurns, fightTurns);
}

const per = (n) => (n / runs).toFixed(1);
console.log(`runs ${runs}: won ${tally.won}, lost ${tally.lost}; ended in depth 1/2/3: ${tally.depth.join(' / ')}`);
console.log(`per run: rooms ${per(tally.rooms)}, rigged ${per(tally.rigged)}, flung ${per(tally.flung)}, resonances ${per(tally.resonances)}, turns ${per(tally.turns)}, final deck ${per(tally.deck)}; longest fight ${tally.maxFightTurns} turns`);
console.log(`problems: ${problems.length}`);
for (const line of problems.slice(0, 20)) console.log('  ' + line);
process.exitCode = problems.length === 0 ? 0 : 1;
