// Seeded random numbers kept as plain data ({ s }) so a whole run can be saved, replayed and
// stepped the same way in the browser and in Node. mulberry32: small, fast, good enough for games.

export function makeRng(seed) {
  return { s: (seed >>> 0) || 1 };
}

/** A float in [0, 1). Advances the generator. */
export function rand(rng) {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** An integer in [lo, hi] inclusive. */
export function randInt(rng, lo, hi) {
  return lo + Math.floor(rand(rng) * (hi - lo + 1));
}

export function pick(rng, list) {
  return list[Math.floor(rand(rng) * list.length)];
}

/** One key of `weights` ({ key: weight }), chosen in proportion to its weight. */
export function pickWeighted(rng, weights) {
  const keys = Object.keys(weights);
  let total = 0;
  for (const key of keys) total += weights[key];
  let roll = rand(rng) * total;
  for (const key of keys) {
    roll -= weights[key];
    if (roll < 0) return key;
  }
  return keys[keys.length - 1];
}

/** Fisher–Yates, in place; returns the same array. */
export function shuffle(rng, list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand(rng) * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}
