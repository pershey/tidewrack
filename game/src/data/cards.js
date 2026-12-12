// Every card in Tidewrack. A card can be PLAYED (its `play` effects, once) or RIGGED into a gear
// slot (its `rig` effect every turn for the rest of the fight, and the card is out of the cycle).
// Curses cannot be played or rigged: they clog the hand until you FLING them at a foe, which hurts
// the foe and removes the curse from your deck for good.
//
// Effects are small arrays the combat rules read: ['hit', n], ['hitAll', n], ['hits', n, times],
// ['block', n], ['draw', n], ['energy', n], ['weak', n], ['weakAll', n], ['brittle', n],
// ['freeze'], ['freezeAll'], ['scald', n], ['might', n], ['heal', n], ['loseHp', n],
// ['blockHit'] (deal your Block), ['flingHand'] (fling every curse in hand for free),
// ['wreck', n] (deal n, +4 per curse in deck).

export const SUITS = ['tide', 'ember', 'iron'];

export const SUIT_INFO = {
  tide: { name: 'TIDE', color: '#4fc3e8', dark: '#123a52', resonance: 'Draw 2, +1 Energy', effects: [['draw', 2], ['energy', 1]] },
  ember: { name: 'EMBER', color: '#ff8a3d', dark: '#4a2010', resonance: 'Deal 8 to all foes', effects: [['hitAll', 8]] },
  iron: { name: 'IRON', color: '#d9b56a', dark: '#3d3018', resonance: 'Gain 10 Block', effects: [['block', 10]] },
};

/** Plays of the same suit needed in one fight to set off its resonance. */
export const RESONANCE_AT = 3;

const C = (id, name, type, suit, cost, rarity, text, play, rig, extra = {}) => ({ id, name, type, suit, cost, rarity, text, play, rig, ...extra });
const R = (text, turnStart, mod = null) => ({ text, turnStart, mod });

export const CARDS = {
  // neutral starters
  harpoon: C('harpoon', 'Harpoon', 'attack', null, 1, 'starter', 'Deal 6.', [['hit', 6]], R('Turn start: deal 3.', [['hitWeakest', 3]])),
  brace: C('brace', 'Brace', 'skill', null, 1, 'starter', 'Gain 5 Block.', [['block', 5]], R('Turn start: gain 3 Block.', [['block', 3]])),

  // TIDE: draw, energy, freeze
  tidecall: C('tidecall', 'Tidecall', 'skill', 'tide', 1, 'common', 'Draw 2.', [['draw', 2]], R('Turn start: draw 1.', [['draw', 1]])),
  riptide: C('riptide', 'Riptide', 'attack', 'tide', 1, 'common', 'Deal 5. Draw 1.', [['hit', 5], ['draw', 1]], R('Turn start: deal 2.', [['hitWeakest', 2]])),
  frost_net: C('frost_net', 'Frost Net', 'skill', 'tide', 2, 'uncommon', 'Freeze a foe: it skips its next action.', [['freeze']], R('Turn start: Weak 1 on all foes.', [['weakAll', 1]])),
  undercurrent: C('undercurrent', 'Undercurrent', 'skill', 'tide', 0, 'uncommon', '+1 Energy. Draw 1.', [['energy', 1], ['draw', 1]], R('Turn start: +1 Energy.', [['energy', 1]])),
  pearl_ward: C('pearl_ward', 'Pearl Ward', 'skill', 'tide', 1, 'common', 'Gain 7 Block. Draw 1.', [['block', 7], ['draw', 1]], R('Turn start: gain 4 Block.', [['block', 4]])),
  maelstrom: C('maelstrom', 'Maelstrom', 'attack', 'tide', 2, 'uncommon', 'Deal 5 to all foes twice.', [['hitAll', 5], ['hitAll', 5]], R('Turn start: deal 2 to all foes.', [['hitAll', 2]])),
  deep_breath: C('deep_breath', 'Deep Breath', 'skill', 'tide', 1, 'common', 'Draw 3. Lose 2 HP.', [['draw', 3], ['loseHp', 2]], R('Turn start: draw 1, lose 1 HP.', [['draw', 1], ['loseHp', 1]])),
  still_water: C('still_water', 'Still Water', 'skill', 'tide', 2, 'rare', 'Freeze all foes. Exhaust.', [['freezeAll']], R('Turn start: gain 3 Block per foe.', [['blockPerFoe', 3]]), { exhaust: true }),

  // EMBER: damage, scald, might
  flare: C('flare', 'Flare', 'attack', 'ember', 1, 'starter', 'Deal 4. Scald 3.', [['hit', 4], ['scald', 3]], R('Turn start: Scald 2 on the weakest foe.', [['scaldWeakest', 2]])),
  cinder_volley: C('cinder_volley', 'Cinder Volley', 'attack', 'ember', 1, 'common', 'Deal 4 twice.', [['hits', 4, 2]], R('Turn start: deal 2 twice.', [['hitWeakest', 2], ['hitWeakest', 2]])),
  boiler_burst: C('boiler_burst', 'Boiler Burst', 'attack', 'ember', 2, 'common', 'Deal 15.', [['hit', 15]], R('Turn start: deal 5.', [['hitWeakest', 5]])),
  kindle: C('kindle', 'Kindle', 'skill', 'ember', 0, 'uncommon', 'Gain 1 Might (+1 damage per hit).', [['might', 1]], R('Turn start: gain 1 Might.', [['might', 1]])),
  searing_hook: C('searing_hook', 'Searing Hook', 'attack', 'ember', 1, 'common', 'Deal 7. Brittle 1.', [['hit', 7], ['brittle', 1]], R('Turn start: Brittle 1 on the weakest foe.', [['brittleWeakest', 1]])),
  flashpoint: C('flashpoint', 'Flashpoint', 'attack', 'ember', 0, 'common', 'Deal 6. Exhaust.', [['hit', 6]], R('Turn start: deal 3.', [['hitWeakest', 3]]), { exhaust: true }),
  pyre_lance: C('pyre_lance', 'Pyre Lance', 'attack', 'ember', 3, 'rare', 'Deal 28.', [['hit', 28]], R('Turn start: deal 8.', [['hitWeakest', 8]])),
  smoke_veil: C('smoke_veil', 'Smoke Veil', 'skill', 'ember', 1, 'uncommon', 'Weak 2 on all foes.', [['weakAll', 2]], R('Turn start: Weak 1 on all foes.', [['weakAll', 1]])),

  // IRON: block, block into damage
  plate_up: C('plate_up', 'Plate Up', 'skill', 'iron', 2, 'common', 'Gain 13 Block.', [['block', 13]], R('Turn start: gain 5 Block.', [['block', 5]])),
  anchor_swing: C('anchor_swing', 'Anchor Swing', 'attack', 'iron', 1, 'uncommon', 'Deal damage equal to your Block.', [['blockHit']], R('Turn start: deal 4.', [['hitWeakest', 4]])),
  bulwark: C('bulwark', 'Bulwark', 'skill', 'iron', 1, 'rare', 'Gain 6 Block. Block stays next turn.', [['block', 6], ['keepBlock']], R('Your Block no longer fades.', [], { keepBlock: true })),
  rivet_gun: C('rivet_gun', 'Rivet Gun', 'attack', 'iron', 1, 'common', 'Deal 3 three times.', [['hits', 3, 3]], R('Turn start: deal 3.', [['hitWeakest', 3]])),
  counterweight: C('counterweight', 'Counterweight', 'skill', 'iron', 1, 'common', 'Gain 5 Block. Gain 1 Might.', [['block', 5], ['might', 1]], R('Turn start: gain 2 Block.', [['block', 2]])),
  shrapnel_shell: C('shrapnel_shell', 'Shrapnel Shell', 'attack', 'iron', 1, 'common', 'Deal 6 to all foes.', [['hitAll', 6]], R('Turn start: deal 2 to all foes.', [['hitAll', 2]])),
  iron_lung: C('iron_lung', 'Iron Lung', 'skill', 'iron', 1, 'uncommon', 'Heal 5. Gain 5 Block. Exhaust.', [['heal', 5], ['block', 5]], R('Turn start: heal 1.', [['heal', 1]]), { exhaust: true }),
  salvage: C('salvage', 'Salvage', 'skill', 'iron', 0, 'common', 'Draw 2. Exhaust.', [['draw', 2]], R('Turn start: draw 1.', [['draw', 1]]), { exhaust: true }),

  // neutral rares that feed on curses
  brine_alchemy: C('brine_alchemy', 'Brine Alchemy', 'skill', null, 1, 'rare', 'Fling every Curse in hand for free.', [['flingHand']], R('Flung Curses deal +6.', [], { flingBonus: 6 })),
  wreck_diver: C('wreck_diver', 'Wreck Diver', 'attack', null, 1, 'uncommon', 'Deal 6, +4 per Curse in your deck.', [['wreck', 6]], R('Turn start: deal 2 per Curse in deck.', [['wreckWeakest', 2]])),

  // CURSES: unplayable. FLING (1 Energy): deal 6 plus the curse's own harm, then it leaves your deck.
  leak: C('leak', 'Leak', 'curse', null, -1, 'curse', 'End of turn in hand: lose 2 HP.', [], null, { fling: [['scald', 4]], flingText: 'Fling: deal 6, Scald 4.', inHandEnd: [['loseHp', 2]] }),
  barnacle: C('barnacle', 'Barnacle', 'curse', null, -1, 'curse', 'Clogs your hand.', [], null, { fling: [['hit', 6]], flingText: 'Fling: deal 12.' }),
  undertow: C('undertow', 'Undertow', 'curse', null, -1, 'curse', 'When drawn: lose 1 Energy.', [], null, { fling: [['freeze']], flingText: 'Fling: deal 6, Freeze.', onDraw: [['energy', -1]] }),
  rust: C('rust', 'Rust', 'curse', null, -1, 'curse', 'End of turn in hand: lose 3 Block.', [], null, { fling: [['brittle', 2]], flingText: 'Fling: deal 6, Brittle 2.', inHandEnd: [['loseBlock', 3]] }),
};

export const FLING_COST = 1;
export const FLING_DAMAGE = 6;

export const STARTER_DECK = ['harpoon', 'harpoon', 'harpoon', 'harpoon', 'brace', 'brace', 'brace', 'brace', 'tidecall', 'flare', 'plate_up', 'leak'];

/** Cards that can be offered as rewards and in the shop (no starters, no curses). */
export const REWARD_POOL = Object.values(CARDS).filter((card) => card.rarity !== 'starter' && card.rarity !== 'curse').map((card) => card.id);

export const CURSES = ['leak', 'barnacle', 'undertow', 'rust'];

export function card(id) {
  return CARDS[id];
}
