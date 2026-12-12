// The salvage trader: five cards, one relic, and a scour (remove a card) for gold.
import { CARDS } from '../data/cards.js';
import { addToDeck, removeFromDeck } from './deck.js';
import { gainRelic, rollCardChoices, rollRelic } from './rewards.js';

const PRICES = { common: 45, uncommon: 72, rare: 125 };
export const RELIC_PRICE = 140;
export const SCOUR_PRICE = 60;

export function makeShop(run) {
  return {
    cards: rollCardChoices(run, 5).map((id) => ({ id, price: PRICES[CARDS[id].rarity], sold: false })),
    relic: rollRelic(run),
    relicSold: false,
    scoured: false,
  };
}

export function buyCard(run, index) {
  const offer = run.shop.cards[index];
  if (!offer || offer.sold || run.gold < offer.price) return false;
  run.gold -= offer.price;
  offer.sold = true;
  addToDeck(run, offer.id);
  return true;
}

export function buyRelic(run) {
  const shop = run.shop;
  if (!shop.relic || shop.relicSold || run.gold < RELIC_PRICE) return false;
  run.gold -= RELIC_PRICE;
  shop.relicSold = true;
  gainRelic(run, shop.relic);
  return true;
}

/** The card a scour removes: a curse if there is one, else the weakest starter. */
export function scourTarget(run) {
  const order = ['leak', 'undertow', 'rust', 'barnacle', 'harpoon', 'brace'];
  for (const id of order) {
    const entry = run.deck.find((e) => e.id === id);
    if (entry) return entry;
  }
  return null;
}

export function buyScour(run) {
  const shop = run.shop;
  const target = scourTarget(run);
  if (shop.scoured || !target || run.gold < SCOUR_PRICE) return false;
  run.gold -= SCOUR_PRICE;
  shop.scoured = true;
  removeFromDeck(run, target.uid);
  return true;
}
