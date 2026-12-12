// One fight, turn by turn: the diver plays, rigs or flings cards with energy, then every foe does
// what its intent said. Everything here is plain data and pure rules (no drawing, no timers), so
// the same code runs the game in the browser and the soak test in Node.
//
// Each change worth showing is pushed onto fight.fx ({ k, ... }) for the screen to animate.
import { randInt } from '../core/rng.js';
import { CARDS, FLING_COST, FLING_DAMAGE, RESONANCE_AT, SUIT_INFO } from '../data/cards.js';
import { ENEMIES } from '../data/enemies.js';
import { HAND_SIZE, countCurses, discardHand, drawCards, makePiles, removeFromDeck, settlePlayed } from './deck.js';
import { canSpend, gainEnergy, refillEnergy, spendEnergy } from './energy.js';
import { advanceIntent, currentIntent, hitDamage } from './intents.js';

export const MIGHT_CAP = 12;
export const STATUS_CAP = 9;

/** Starts a fight against the foes named in `group` (kind: fight, elite or boss). */
export function startFight(run, group, kind) {
  const piles = makePiles(run.rng, run.deck);
  const foes = group.map((id, index) => {
    const def = ENEMIES[id];
    const hp = randInt(run.rng, def.hp[0], def.hp[1]);
    return {
      uid: index, id, name: def.name, plan: def.plan, hue: def.hue, pattern: def.pattern,
      boss: !!def.boss, elite: !!def.elite, freezeProof: !!def.freezeProof,
      hp, maxHp: hp, block: 0, might: 0, weak: 0, brittle: run.relics.includes('bell_shard') ? 1 : 0, freeze: 0, scald: 0,
      step: def.boss ? 0 : randInt(run.rng, 0, def.pattern.length - 1),
    };
  });
  const fight = {
    kind, foes, ...piles,
    diver: { block: run.relics.includes('spare_hull') ? 8 : 0, might: 0, weak: 0, brittle: 0, keepBlock: false },
    rig: new Array(run.relics.includes('third_clamp') ? 3 : 2).fill(null),
    energy: 0, turn: 0, over: null,
    resonance: { tide: 0, ember: 0, iron: 0 },
    fx: [],
  };
  if (run.relics.includes('tuning_shell')) fight.resonance = { tide: 1, ember: 1, iron: 1 };
  startTurn(run, fight);
  return fight;
}

function alive(fight) {
  return fight.foes.filter((foe) => foe.hp > 0);
}

function weakestFoe(fight) {
  let best = null;
  for (const foe of fight.foes) if (foe.hp > 0 && (best === null || foe.hp < best.hp)) best = foe;
  return best;
}

function rigMods(fight) {
  const mods = { keepBlock: false, flingBonus: 0 };
  for (const entry of fight.rig) {
    const rig = entry && CARDS[entry.id].rig;
    if (rig && rig.mod) {
      if (rig.mod.keepBlock) mods.keepBlock = true;
      if (rig.mod.flingBonus) mods.flingBonus += rig.mod.flingBonus;
    }
  }
  return mods;
}

/** Deals one hit from `attacker` to `defender` (the diver or a foe); returns the HP lost. */
function strike(run, fight, attacker, defender, base) {
  const amount = hitDamage(base, attacker, defender);
  const blocked = Math.min(defender.block, amount);
  defender.block -= blocked;
  const lost = amount - blocked;
  if (defender === fight.diver) {
    run.hp = Math.max(0, run.hp - lost);
    fight.fx.push({ k: 'hurt', who: 'diver', n: lost, blocked });
  } else {
    defender.hp = Math.max(0, defender.hp - lost);
    run.stats.damage += lost;
    fight.fx.push({ k: 'hurt', who: defender.uid, n: lost, blocked });
    if (defender.hp === 0) {
      run.stats.kills += 1;
      fight.fx.push({ k: 'fall', who: defender.uid });
    }
  }
  return lost;
}

/** Applies a card's (or rig's, or resonance's) effects with `target` as the chosen foe. */
export function applyEffects(run, fight, effects, target) {
  const diver = fight.diver;
  for (const effect of effects) {
    if (fight.over) return;
    const [op, n, times] = effect;
    const foe = target && target.hp > 0 ? target : weakestFoe(fight);
    switch (op) {
      case 'hit': if (foe) strike(run, fight, diver, foe, n); break;
      case 'hits': for (let i = 0; i < times; i += 1) { const f = target && target.hp > 0 ? target : weakestFoe(fight); if (f) strike(run, fight, diver, f, n); } break;
      case 'hitWeakest': { const f = weakestFoe(fight); if (f) strike(run, fight, diver, f, n); break; }
      case 'hitAll': for (const f of alive(fight)) strike(run, fight, diver, f, n); break;
      case 'blockHit': if (foe) strike(run, fight, diver, foe, diver.block); break;
      case 'wreck': if (foe) strike(run, fight, diver, foe, n + 4 * countCurses(run.deck)); break;
      case 'wreckWeakest': { const f = weakestFoe(fight); const c = countCurses(run.deck); if (f && c > 0) strike(run, fight, diver, f, n * c); break; }
      case 'block': diver.block = Math.min(999, diver.block + n); fight.fx.push({ k: 'guard', who: 'diver', n }); break;
      case 'blockPerFoe': { const b = n * alive(fight).length; diver.block += b; fight.fx.push({ k: 'guard', who: 'diver', n: b }); break; }
      case 'loseBlock': diver.block = Math.max(0, diver.block - n); break;
      case 'keepBlock': diver.keepBlock = true; break;
      case 'draw': drawInto(run, fight, n); break;
      case 'energy': gainEnergy(fight, n); fight.fx.push({ k: 'energy', n }); break;
      case 'might': diver.might = Math.min(MIGHT_CAP, diver.might + n); fight.fx.push({ k: 'status', who: 'diver', word: `+${n} MIGHT` }); break;
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + n); fight.fx.push({ k: 'heal', who: 'diver', n }); break;
      case 'loseHp': run.hp = Math.max(0, run.hp - n); fight.fx.push({ k: 'hurt', who: 'diver', n, blocked: 0 }); break;
      case 'weak': if (foe) addStatus(fight, foe, 'weak', n); break;
      case 'weakAll': for (const f of alive(fight)) addStatus(fight, f, 'weak', n); break;
      case 'brittle': if (foe) addStatus(fight, foe, 'brittle', n); break;
      case 'brittleWeakest': { const f = weakestFoe(fight); if (f) addStatus(fight, f, 'brittle', n); break; }
      case 'scald': if (foe) addStatus(fight, foe, 'scald', n); break;
      case 'scaldWeakest': { const f = weakestFoe(fight); if (f) addStatus(fight, f, 'scald', n); break; }
      case 'freeze': if (foe) freezeFoe(fight, foe); break;
      case 'freezeAll': for (const f of alive(fight)) freezeFoe(fight, f); break;
      case 'flingHand': flingHand(run, fight); break;
      default: break;
    }
    checkEnd(run, fight);
  }
}

function addStatus(fight, foe, key, n) {
  foe[key] = Math.min(STATUS_CAP, foe[key] + n);
  fight.fx.push({ k: 'status', who: foe.uid, word: `${key.toUpperCase()} ${n}` });
}

/** Bosses shrug off Freeze: no fight can be locked down for good. */
function freezeFoe(fight, foe) {
  if (foe.freezeProof) {
    fight.fx.push({ k: 'status', who: foe.uid, word: 'RESISTS FREEZE' });
    return;
  }
  foe.freeze = 1;
  fight.fx.push({ k: 'status', who: foe.uid, word: 'FROZEN' });
}

function drawInto(run, fight, count) {
  const drawn = drawCards(run.rng, fight, count);
  for (const entry of drawn) {
    const def = CARDS[entry.id];
    if (def.onDraw) {
      fight.fx.push({ k: 'status', who: 'diver', word: `${def.name.toUpperCase()}!` });
      applyEffects(run, fight, def.onDraw, null);
    }
  }
  if (drawn.length > 0) fight.fx.push({ k: 'draw', n: drawn.length });
}

function checkEnd(run, fight) {
  if (fight.over) return;
  if (run.hp <= 0) fight.over = 'lose';
  else if (alive(fight).length === 0) fight.over = 'win';
}

function startTurn(run, fight) {
  fight.turn += 1;
  const mods = rigMods(fight);
  if (!fight.diver.keepBlock && !mods.keepBlock && !(fight.turn === 1)) fight.diver.block = 0;
  fight.diver.keepBlock = false;
  refillEnergy(run, fight);
  for (const entry of fight.rig) {
    const rig = entry && CARDS[entry.id].rig;
    if (rig && rig.turnStart.length > 0) {
      fight.fx.push({ k: 'rigFire', uid: entry.uid });
      applyEffects(run, fight, rig.turnStart, null);
    }
  }
  const extra = fight.turn === 1 && run.relics.includes('old_helmet') ? 1 : 0;
  drawInto(run, fight, HAND_SIZE + extra);
  fight.fx.push({ k: 'turn', n: fight.turn });
}

/** What a card in hand can do right now: { play, rig, fling } each true or false. */
export function cardOptions(fight, handIndex, run) {
  const entry = fight.hand[handIndex];
  if (!entry || fight.over) return { play: false, rig: false, fling: false };
  const def = CARDS[entry.id];
  if (def.type === 'curse') return { play: false, rig: false, fling: canSpend(fight, flingCost(run)) };
  const freeSlot = fight.rig.some((slot) => slot === null);
  return { play: canSpend(fight, def.cost), rig: !!def.rig && freeSlot && canSpend(fight, def.cost), fling: false };
}

export function needsTarget(id) {
  const def = CARDS[id];
  if (def.type === 'curse') return true;
  return def.play.some(([op]) => op === 'hit' || op === 'hits' || op === 'weak' || op === 'brittle' || op === 'scald' || op === 'freeze' || op === 'blockHit' || op === 'wreck');
}

function resonate(run, fight, suit) {
  if (!suit) return;
  fight.resonance[suit] += 1;
  if (fight.resonance[suit] >= RESONANCE_AT) {
    fight.resonance[suit] = 0;
    run.stats.resonances += 1;
    fight.fx.push({ k: 'resonance', suit });
    applyEffects(run, fight, SUIT_INFO[suit].effects, null);
  }
}

/** Plays the card at `handIndex` on foe `targetUid` (or its default target). Returns true if played. */
export function playCard(run, fight, handIndex, targetUid) {
  if (!cardOptions(fight, handIndex, run).play) return false;
  const entry = fight.hand[handIndex];
  const def = CARDS[entry.id];
  spendEnergy(fight, def.cost);
  fight.hand.splice(handIndex, 1);
  run.stats.played += 1;
  fight.fx.push({ k: 'play', uid: entry.uid, id: entry.id });
  const target = fight.foes.find((foe) => foe.uid === targetUid && foe.hp > 0) || null;
  applyEffects(run, fight, def.play, target);
  settlePlayed(fight, entry);
  if (!fight.over) resonate(run, fight, def.suit);
  return true;
}

/** Rigs the card at `handIndex` into a free gear slot: it costs the same as playing it. */
export function rigCard(run, fight, handIndex) {
  if (!cardOptions(fight, handIndex, run).rig) return false;
  const entry = fight.hand[handIndex];
  const def = CARDS[entry.id];
  const slot = fight.rig.indexOf(null);
  spendEnergy(fight, def.cost);
  fight.hand.splice(handIndex, 1);
  fight.rig[slot] = entry;
  run.stats.rigged += 1;
  fight.fx.push({ k: 'rig', uid: entry.uid, slot });
  return true;
}

export function flingCost(run) {
  return run.relics.includes('tar_gloves') ? 0 : FLING_COST;
}

function flingEntry(run, fight, entry, target) {
  const def = CARDS[entry.id];
  const foe = target && target.hp > 0 ? target : weakestFoe(fight);
  if (!foe) return;
  removeFromDeck(run, entry.uid);
  run.stats.flung += 1;
  fight.fx.push({ k: 'fling', uid: entry.uid, id: entry.id, who: foe.uid });
  strike(run, fight, fight.diver, foe, FLING_DAMAGE + rigMods(fight).flingBonus);
  checkEnd(run, fight);
  applyEffects(run, fight, def.fling, foe);
}

/** Flings the curse at `handIndex` at a foe: it hurts the foe and leaves the deck for good. */
export function flingCurse(run, fight, handIndex, targetUid) {
  if (!cardOptions(fight, handIndex, run).fling) return false;
  const entry = fight.hand[handIndex];
  spendEnergy(fight, flingCost(run));
  fight.hand.splice(handIndex, 1);
  flingEntry(run, fight, entry, fight.foes.find((foe) => foe.uid === targetUid) || null);
  return true;
}

function flingHand(run, fight) {
  const curses = fight.hand.filter((entry) => CARDS[entry.id].type === 'curse');
  fight.hand = fight.hand.filter((entry) => CARDS[entry.id].type !== 'curse');
  for (const entry of curses) if (!fight.over) flingEntry(run, fight, entry, null);
}

function foeAct(run, fight, foe) {
  foe.block = 0;
  const intent = currentIntent(foe);
  if (foe.freeze > 0) {
    foe.freeze = 0;
    fight.fx.push({ k: 'status', who: foe.uid, word: 'THAWS' });
  } else {
    fight.fx.push({ k: 'act', who: foe.uid, intent: intent.k });
    const diver = fight.diver;
    switch (intent.k) {
      case 'atk': for (let i = 0; i < intent.x && run.hp > 0; i += 1) strike(run, fight, foe, diver, intent.n); break;
      case 'atkBlock': strike(run, fight, foe, diver, intent.n); foe.block += intent.b; break;
      case 'block': foe.block += intent.n; fight.fx.push({ k: 'guard', who: foe.uid, n: intent.n }); break;
      case 'might': foe.might = Math.min(MIGHT_CAP, foe.might + intent.n); fight.fx.push({ k: 'status', who: foe.uid, word: `+${intent.n} MIGHT` }); break;
      // +1: the diver's statuses tick down at the end of this enemy turn, so n turns remain after it.
      case 'weak': diver.weak = Math.min(STATUS_CAP, diver.weak + intent.n + 1); fight.fx.push({ k: 'status', who: 'diver', word: `WEAK ${intent.n}` }); break;
      case 'brittle': diver.brittle = Math.min(STATUS_CAP, diver.brittle + intent.n + 1); fight.fx.push({ k: 'status', who: 'diver', word: `BRITTLE ${intent.n}` }); break;
      case 'curse': fight.discard.push({ uid: run.nextUid, id: intent.card }); run.deck.push({ uid: run.nextUid, id: intent.card }); run.nextUid += 1; fight.fx.push({ k: 'curse', who: foe.uid, id: intent.card }); break;
      case 'heal': foe.hp = Math.min(foe.maxHp, foe.hp + intent.n); fight.fx.push({ k: 'heal', who: foe.uid, n: intent.n }); break;
      default: break;
    }
  }
  if (foe.scald > 0 && foe.hp > 0) {
    const lost = Math.min(foe.hp, foe.scald);
    foe.hp -= lost;
    run.stats.damage += lost;
    fight.fx.push({ k: 'hurt', who: foe.uid, n: lost, blocked: 0, scald: true });
    if (foe.hp === 0) { run.stats.kills += 1; fight.fx.push({ k: 'fall', who: foe.uid }); }
    foe.scald -= 1;
  }
  if (foe.weak > 0) foe.weak -= 1;
  if (foe.brittle > 0) foe.brittle -= 1;
  advanceIntent(foe);
}

/** Ends the diver's turn: curses in hand bite, the hand is discarded, every foe acts, a new turn starts. */
export function endTurn(run, fight) {
  if (fight.over) return;
  for (const entry of fight.hand) {
    const def = CARDS[entry.id];
    if (def.inHandEnd) {
      fight.fx.push({ k: 'status', who: 'diver', word: `${def.name.toUpperCase()}!` });
      applyEffects(run, fight, def.inHandEnd, null);
    }
  }
  discardHand(fight);
  checkEnd(run, fight);
  for (const foe of fight.foes) {
    if (fight.over) break;
    if (foe.hp > 0) foeAct(run, fight, foe);
    checkEnd(run, fight);
  }
  const diver = fight.diver;
  if (diver.weak > 0) diver.weak -= 1;
  if (diver.brittle > 0) diver.brittle -= 1;
  if (!fight.over) startTurn(run, fight);
}
