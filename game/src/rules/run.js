// A whole run: three depths, each a map of rooms ending in a boss. The run is one plain object
// (seeded random state included), so it can be saved, loaded and replayed exactly.
//
// run.screen says what the player is looking at: map, fight, reward, shop, rest, event, over, won.
import { makeRng, pick } from '../core/rng.js';
import { CARDS, STARTER_DECK } from '../data/cards.js';
import { ENCOUNTERS } from '../data/enemies.js';
import { EVENTS } from '../data/events.js';
import { STARTER_RELIC } from '../data/relics.js';
import { startFight } from './combat.js';
import { addToDeck, removeFromDeck } from './deck.js';
import { generateMap, reachableRooms } from './map.js';
import { gainRelic, makeReward, rollCardChoices, rollRelic } from './rewards.js';
import { makeShop, scourTarget } from './shop.js';

export const DEPTHS = 3;
export const START_HP = 72;
export const REST_HEAL = 0.3;

export function newRun(seed) {
  const run = {
    seed, rng: makeRng(seed), depth: 0, map: null, room: null, path: [],
    hp: START_HP, maxHp: START_HP, gold: 99, deck: [], nextUid: 1, relics: [],
    screen: 'map', fight: null, reward: null, shop: null, event: null, seenEvents: [],
    stats: { rooms: 0, kills: 0, damage: 0, played: 0, rigged: 0, flung: 0, resonances: 0, turns: 0 },
  };
  for (const id of STARTER_DECK) addToDeck(run, id);
  gainRelic(run, STARTER_RELIC);
  run.map = generateMap(run.rng, 0);
  return run;
}

export function depthName(run) {
  return ENCOUNTERS[run.depth].name;
}

export function nextRooms(run) {
  return run.screen === 'map' ? reachableRooms(run.map, run.room) : [];
}

function groupFor(run, kind) {
  const table = ENCOUNTERS[run.depth];
  if (kind === 'boss') return table.boss;
  if (kind === 'elite') return pick(run.rng, table.elites);
  const row = run.room === null ? 0 : run.map.nodes[run.room].row;
  return pick(run.rng, row < 2 ? table.easy : table.fights);
}

/** Enters room `id` (one of nextRooms) and sets up its screen. */
export function enterRoom(run, id) {
  if (!nextRooms(run).includes(id)) return false;
  run.room = id;
  run.path.push(id);
  run.stats.rooms += 1;
  const kind = run.map.nodes[id].kind;
  if (kind === 'fight' || kind === 'elite' || kind === 'boss') {
    run.fight = startFight(run, groupFor(run, kind), kind);
    run.screen = 'fight';
  } else if (kind === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
  } else if (kind === 'rest') {
    run.screen = 'rest';
  } else {
    const unseen = EVENTS.filter((event) => !run.seenEvents.includes(event.id));
    const event = pick(run.rng, unseen.length > 0 ? unseen : EVENTS);
    run.seenEvents.push(event.id);
    run.event = { id: event.id, done: null };
    run.screen = 'event';
  }
  return true;
}

/** Called after every fight action: moves on to the reward or the end of the run. */
export function settleFight(run) {
  const fight = run.fight;
  if (!fight || !fight.over) return;
  run.stats.turns += fight.turn;
  if (fight.over === 'lose') {
    run.screen = 'over';
    return;
  }
  if (run.relics.includes('cork_float')) run.hp = Math.min(run.maxHp, run.hp + 5);
  if (fight.kind === 'boss' && run.depth === DEPTHS - 1) {
    run.screen = 'won';
    return;
  }
  run.reward = makeReward(run, fight.kind);
  run.gold += run.reward.gold;
  run.screen = 'reward';
}

export function takeRewardCard(run, index) {
  const reward = run.reward;
  if (!reward || reward.taken || !reward.cards[index]) return false;
  addToDeck(run, reward.cards[index]);
  reward.taken = true;
  return true;
}

/** Leaves the reward screen (taking its relic) for the map, or the next depth after a boss. */
export function leaveReward(run) {
  const reward = run.reward;
  if (reward && reward.relic) gainRelic(run, reward.relic);
  run.reward = null;
  run.fight = null;
  if (reward && reward.kind === 'boss') {
    run.depth += 1;
    run.map = generateMap(run.rng, run.depth);
    run.room = null;
    run.path = [];
    run.hp = Math.min(run.maxHp, run.hp + Math.round((run.maxHp - run.hp) * 0.5));
  }
  run.screen = 'map';
}

export function restHeal(run) {
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * REST_HEAL));
  run.screen = 'map';
}

export function restScour(run) {
  const target = scourTarget(run);
  if (target) removeFromDeck(run, target.uid);
  run.screen = 'map';
}

export function leaveShop(run) {
  run.shop = null;
  run.screen = 'map';
}

export function eventChoiceAllowed(run, choice) {
  return !(choice.needsGold && run.gold < choice.needsGold);
}

/** Applies event choice `index` and returns a line saying what happened. */
export function chooseEvent(run, event, index) {
  const choice = event.choices[index];
  if (!choice || !eventChoiceAllowed(run, choice)) return false;
  for (const [op, value] of choice.outcome) {
    if (op === 'gold') run.gold = Math.max(0, run.gold + value);
    if (op === 'hp') run.hp = Math.max(1, Math.min(run.maxHp, run.hp + value));
    if (op === 'maxHp') { run.maxHp = Math.max(10, run.maxHp + value); run.hp = Math.max(1, Math.min(run.maxHp, run.hp + Math.max(0, value))); }
    if (op === 'card' || op === 'curse') addToDeck(run, value);
    if (op === 'randomCard') addToDeck(run, rollCardChoices(run, 1)[0]);
    if (op === 'relic') gainRelic(run, rollRelic(run));
    if (op === 'removeCurse') {
      const curse = run.deck.find((entry) => CARDS[entry.id].type === 'curse');
      if (curse) removeFromDeck(run, curse.uid);
    }
  }
  run.event.done = choice.note;
  return true;
}

export function leaveEvent(run) {
  run.event = null;
  run.screen = 'map';
}

/** The run's final tally, for the end screen. */
export function runSummary(run) {
  const roomsTotal = run.depth * 8 + run.path.length;
  return { won: run.screen === 'won', depth: run.depth + 1, rooms: roomsTotal, ...run.stats, deckSize: run.deck.length, relics: run.relics.length };
}
