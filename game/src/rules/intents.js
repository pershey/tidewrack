// Enemy intents: what each foe will do on its next turn, shown over its head before it happens.
// The number shown is the real one: it already counts the foe's Might and Weak and the diver's
// Brittle, so what you read is what lands.

export function currentIntent(foe) {
  return foe.pattern[foe.step % foe.pattern.length];
}

export function advanceIntent(foe) {
  foe.step += 1;
}

/** Damage of one hit after Might, Weak (x0.75) and the target's Brittle (x1.5). */
export function hitDamage(base, attacker, defender) {
  let amount = base + (attacker.might || 0);
  if (attacker.weak > 0) amount = Math.floor(amount * 0.75);
  if (defender.brittle > 0) amount = Math.floor(amount * 1.5);
  return Math.max(0, amount);
}

/** The intent as the screen shows it: an icon key, a number (or null), a times count and a word. */
export function describeIntent(foe, diver) {
  const intent = currentIntent(foe);
  switch (intent.k) {
    case 'atk':
      return { icon: 'attack', n: hitDamage(intent.n, foe, diver), x: intent.x, word: 'ATTACK' };
    case 'atkBlock':
      return { icon: 'attack', n: hitDamage(intent.n, foe, diver), x: 1, word: `ATTACK + BLOCK ${intent.b}` };
    case 'block':
      return { icon: 'block', n: intent.n, x: 1, word: 'DEFEND' };
    case 'might':
      return { icon: 'buff', n: intent.n, x: 1, word: 'GROW MIGHT' };
    case 'weak':
      return { icon: 'debuff', n: intent.n, x: 1, word: 'WEAKEN YOU' };
    case 'brittle':
      return { icon: 'debuff', n: intent.n, x: 1, word: 'CRACK ARMOR' };
    case 'curse':
      return { icon: 'curse', n: null, x: 1, word: 'CURSE: ' + intent.card.toUpperCase() };
    case 'heal':
      return { icon: 'heal', n: intent.n, x: 1, word: 'MEND' };
    default:
      return { icon: 'unknown', n: null, x: 1, word: '?' };
  }
}

/** Total damage the diver will take from attacks this enemy turn if nothing changes. */
export function incomingDamage(fight, diver) {
  let total = 0;
  for (const foe of fight.foes) {
    if (foe.hp <= 0 || foe.freeze > 0) continue;
    const intent = currentIntent(foe);
    if (intent.k === 'atk') total += hitDamage(intent.n, foe, diver) * intent.x;
    if (intent.k === 'atkBlock') total += hitDamage(intent.n, foe, diver);
  }
  return total;
}
