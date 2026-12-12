// The piles of one fight: draw pile, hand, discard, exhausted. The run's own deck (run.deck) holds
// { uid, id } entries; a fight works on those same entries, so a card flung away can be removed
// from the run by its uid.
import { shuffle } from '../core/rng.js';
import { CARDS } from '../data/cards.js';

export const HAND_SIZE = 5;
export const HAND_LIMIT = 10;

/** Fresh piles for a fight: the whole deck shuffled into the draw pile. */
export function makePiles(rng, deck) {
  return { draw: shuffle(rng, deck.map((entry) => ({ ...entry }))), hand: [], discard: [], exhaust: [] };
}

/** Moves the discard pile, shuffled, under the draw pile. */
export function reshuffleDiscard(rng, piles) {
  piles.draw.push(...shuffle(rng, piles.discard.splice(0)));
}

/**
 * Draws up to `count` cards into the hand (stopping at the hand limit or when both piles are dry)
 * and returns the entries drawn, so the caller can run their on-draw effects.
 */
export function drawCards(rng, piles, count) {
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    if (piles.hand.length >= HAND_LIMIT) break;
    if (piles.draw.length === 0) {
      if (piles.discard.length === 0) break;
      reshuffleDiscard(rng, piles);
    }
    const entry = piles.draw.pop();
    piles.hand.push(entry);
    drawn.push(entry);
  }
  return drawn;
}

/** Sends a played card to discard, or to the exhaust pile when the card says Exhaust. */
export function settlePlayed(piles, entry) {
  if (CARDS[entry.id].exhaust) piles.exhaust.push(entry);
  else piles.discard.push(entry);
}

export function discardHand(piles) {
  piles.discard.push(...piles.hand.splice(0));
}

export function countCurses(deck) {
  let n = 0;
  for (const entry of deck) if (CARDS[entry.id].type === 'curse') n += 1;
  return n;
}

/** Adds a card to the run's deck with a fresh uid and returns the entry. */
export function addToDeck(run, id) {
  const entry = { uid: run.nextUid, id };
  run.nextUid += 1;
  run.deck.push(entry);
  return entry;
}

export function removeFromDeck(run, uid) {
  const at = run.deck.findIndex((entry) => entry.uid === uid);
  if (at >= 0) run.deck.splice(at, 1);
  return at >= 0;
}
