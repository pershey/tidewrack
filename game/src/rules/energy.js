// Energy: 3 a turn, refilled at the start of every turn, spent to play, rig or fling a card.
export const BASE_ENERGY = 3;
export const ENERGY_CAP = 9;

export function energyMax(run) {
  return BASE_ENERGY;
}

/** Refills the fight's energy at the start of a turn (the Brass Compass adds 1 on the first). */
export function refillEnergy(run, fight) {
  fight.energy = energyMax(run) + (fight.turn === 1 && run.relics.includes('brass_compass') ? 1 : 0);
}

export function canSpend(fight, cost) {
  return cost <= fight.energy;
}

export function spendEnergy(fight, cost) {
  if (cost > fight.energy) return false;
  fight.energy -= cost;
  return true;
}

export function gainEnergy(fight, amount) {
  fight.energy = Math.max(0, Math.min(ENERGY_CAP, fight.energy + amount));
}
