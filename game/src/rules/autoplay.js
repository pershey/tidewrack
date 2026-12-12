// A simple pilot that plays whole runs with the real rules: the soak test uses it to prove every
// run ends, and the screenshot scenes use it to reach real game states. It is not clever: it
// rigs engine cards early, blocks what it can see coming, throws its curses, then attacks.
import { CARDS } from '../data/cards.js';
import { EVENTS } from '../data/events.js';
import { cardOptions, endTurn, flingCurse, needsTarget, playCard, rigCard } from './combat.js';
import { currentIntent, incomingDamage } from './intents.js';
import { buyCard, buyRelic, buyScour } from './shop.js';
import { chooseEvent, enterRoom, eventChoiceAllowed, leaveEvent, leaveReward, leaveShop, nextRooms, restHeal, restScour, settleFight, takeRewardCard } from './run.js';

const RIG_FIRST = ['undercurrent', 'kindle', 'bulwark', 'maelstrom', 'pyre_lance', 'wreck_diver', 'brine_alchemy', 'tidecall', 'frost_net', 'pearl_ward', 'plate_up', 'boiler_burst', 'smoke_veil', 'flare'];
const PICK_ORDER = ['undercurrent', 'kindle', 'maelstrom', 'boiler_burst', 'shrapnel_shell', 'plate_up', 'pearl_ward', 'cinder_volley', 'rivet_gun', 'searing_hook', 'pyre_lance', 'bulwark', 'still_water', 'frost_net', 'smoke_veil', 'anchor_swing', 'brine_alchemy', 'counterweight', 'riptide', 'flashpoint', 'tidecall', 'wreck_diver', 'iron_lung', 'deep_breath', 'salvage'];

function blockOf(id) {
  let total = 0;
  for (const [op, n] of CARDS[id].play) if (op === 'block') total += n;
  return total;
}

function damageOf(id) {
  let total = 0;
  for (const [op, n, times] of CARDS[id].play) {
    if (op === 'hit' || op === 'hitAll') total += n;
    if (op === 'hits') total += n * times;
  }
  return total;
}

function weakestUid(fight) {
  let best = null;
  for (const foe of fight.foes) if (foe.hp > 0 && (best === null || foe.hp < best.hp)) best = foe;
  return best ? best.uid : null;
}

/** Takes one action in the fight; returns false when it has nothing left to do this turn. */
export function pilotStep(run, fight) {
  const hand = fight.hand;
  const target = weakestUid(fight);
  const options = hand.map((_, index) => cardOptions(fight, index, run));
  // 1. free cards that draw or give energy
  for (let i = 0; i < hand.length; i += 1) {
    const def = CARDS[hand[i].id];
    if (options[i].play && def.cost === 0 && def.play.some(([op]) => op === 'draw' || op === 'energy' || op === 'might')) {
      if (def.id === 'kindle' && options[i].rig && fight.turn <= 2) return rigCard(run, fight, i);
      return playCard(run, fight, i, target);
    }
  }
  // 2. rig an engine card while a slot is free (early in a fight)
  if (fight.turn <= 3) {
    for (const id of RIG_FIRST) {
      const i = hand.findIndex((entry) => entry.id === id);
      if (i >= 0 && options[i].rig && (fight.energy - CARDS[id].cost >= 1 || fight.turn === 1)) return rigCard(run, fight, i);
    }
  }
  // 3. block the hits that are coming
  const incoming = incomingDamage(fight, fight.diver) - fight.diver.block;
  if (incoming > 4) {
    let best = -1;
    for (let i = 0; i < hand.length; i += 1) if (options[i].play && blockOf(hand[i].id) > 0 && (best < 0 || blockOf(hand[i].id) > blockOf(hand[best].id))) best = i;
    if (best >= 0) return playCard(run, fight, best, target);
  }
  // 4. throw curses
  for (let i = 0; i < hand.length; i += 1) if (options[i].fling) return flingCurse(run, fight, i, target);
  // 5. attacks, biggest first; then anything else that is playable
  let best = -1;
  for (let i = 0; i < hand.length; i += 1) if (options[i].play && damageOf(hand[i].id) > 0 && (best < 0 || damageOf(hand[i].id) > damageOf(hand[best].id))) best = i;
  if (best >= 0) return playCard(run, fight, best, target);
  for (let i = 0; i < hand.length; i += 1) if (options[i].play) return playCard(run, fight, i, target);
  return false;
}

/** Plays the current turn out and ends it. */
export function pilotTurn(run, fight) {
  let guard = 0;
  while (!fight.over && guard < 40 && pilotStep(run, fight)) guard += 1;
  if (!fight.over) endTurn(run, fight);
}

function pickRoom(run) {
  const rooms = nextRooms(run).map((id) => run.map.nodes[id]);
  const low = run.hp < run.maxHp * 0.45;
  const score = (node) => {
    if (node.kind === 'rest') return low ? 5 : 1;
    if (node.kind === 'elite') return low ? -2 : 3;
    if (node.kind === 'shop') return run.gold >= 100 ? 4 : 0;
    if (node.kind === 'event') return 2;
    return 2.5;
  };
  rooms.sort((a, b) => score(b) - score(a) || a.x - b.x);
  return rooms[0].id;
}

/**
 * Takes one decision anywhere in the run (a whole fight turn counts as one). Returns false once the
 * run is over or won.
 */
export function pilotRun(run) {
  switch (run.screen) {
    case 'map': enterRoom(run, pickRoom(run)); return true;
    case 'fight': pilotTurn(run, run.fight); settleFight(run); return true;
    case 'reward': {
      const cards = run.reward.cards;
      let pickIndex = -1;
      for (const id of PICK_ORDER) { pickIndex = cards.indexOf(id); if (pickIndex >= 0) break; }
      if (pickIndex >= 0) takeRewardCard(run, pickIndex);
      leaveReward(run);
      return true;
    }
    case 'shop': {
      buyScour(run);
      for (let i = 0; i < run.shop.cards.length; i += 1) if (PICK_ORDER.indexOf(run.shop.cards[i].id) < 8) buyCard(run, i);
      buyRelic(run);
      leaveShop(run);
      return true;
    }
    case 'rest': if (run.hp < run.maxHp * 0.7) restHeal(run); else restScour(run); return true;
    case 'event': {
      const event = EVENTS.find((e) => e.id === run.event.id);
      let index = 0;
      while (index < event.choices.length - 1 && !eventChoiceAllowed(run, event.choices[index])) index += 1;
      chooseEvent(run, event, index);
      leaveEvent(run);
      return true;
    }
    default: return false;
  }
}

export { currentIntent };
