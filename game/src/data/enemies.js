// The foes of the three depths. Each foe shows its next action (its intent) over its head before it
// acts: its `pattern` is walked in order from a random starting step, so a fight can be planned.
// Intent kinds: atk (n damage, x times), block (n), atkBlock (n damage and b block), might (+n
// damage per hit), weak / brittle (n turns on the diver), curse (shuffles a curse card into the
// diver's discard), heal (n), freezeProof marks foes that shrug off Freeze (every boss).
// `plan` names the body the renderer draws; `hue` tints it.

const A = (n, x = 1) => ({ k: 'atk', n, x });
const B = (n) => ({ k: 'block', n });
const AB = (n, b) => ({ k: 'atkBlock', n, b });
const M = (n) => ({ k: 'might', n });
const W = (n) => ({ k: 'weak', n });
const BR = (n) => ({ k: 'brittle', n });
const CU = (card) => ({ k: 'curse', card });
const H = (n) => ({ k: 'heal', n });

export const ENEMIES = {
  // depth 1: the Shallows
  lantern_jelly: { name: 'Lantern Jelly', plan: 'jelly', hue: 48, hp: [17, 21], pattern: [A(6), W(1), A(8)] },
  shell_scuttler: { name: 'Shell Scuttler', plan: 'crab', hue: 12, hp: [22, 26], pattern: [AB(5, 6), A(9), B(9)] },
  bilge_eel: { name: 'Bilge Eel', plan: 'eel', hue: 140, hp: [16, 19], pattern: [A(4, 2), A(7), BR(1)] },
  reef_urchin: { name: 'Reef Urchin', plan: 'urchin', hue: 285, hp: [26, 30], pattern: [B(8), A(10), M(2)] },
  // depth 2: the Kelp Vaults
  gulper: { name: 'Gulper', plan: 'angler', hue: 200, hp: [38, 44], pattern: [A(13), B(10), A(6, 2)] },
  ink_wraith: { name: 'Ink Wraith', plan: 'squid', hue: 265, hp: [32, 36], pattern: [W(2), A(5, 3), CU('undertow')] },
  coral_knight: { name: 'Coral Knight', plan: 'crab', hue: 345, hp: [44, 50], pattern: [AB(9, 9), M(3), A(12)] },
  kelp_widow: { name: 'Kelp Widow', plan: 'jelly', hue: 110, hp: [30, 34], pattern: [A(8), H(8), BR(2), A(10)] },
  // depth 3: the Drowned Forge
  slag_ray: { name: 'Slag Ray', plan: 'ray', hue: 22, hp: [52, 58], pattern: [A(15), A(7, 2), B(14)] },
  forge_mite: { name: 'Forge Mite', plan: 'urchin', hue: 30, hp: [34, 38], pattern: [A(6, 2), CU('rust'), A(11)] },
  boiler_eel: { name: 'Boiler Eel', plan: 'eel', hue: 8, hp: [48, 54], pattern: [M(3), A(9, 2), AB(12, 10)] },
  // elites
  drowned_bellringer: { name: 'Drowned Bellringer', plan: 'diver', hue: 190, hp: [62, 68], elite: true, pattern: [A(11), CU('barnacle'), A(5, 3), M(2)] },
  chain_moray: { name: 'Chain Moray', plan: 'eel', hue: 60, hp: [88, 96], elite: true, pattern: [A(7, 2), BR(2), A(18), B(15)] },
  furnace_warden: { name: 'Furnace Warden', plan: 'diver', hue: 18, hp: [118, 126], elite: true, pattern: [AB(14, 12), A(6, 4), M(3), CU('leak')] },
  // bosses (one per depth; they end the depth, and the last one ends the run)
  barnacle_regent: { name: 'The Barnacle Regent', plan: 'crab', hue: 30, hp: [110, 110], boss: true, freezeProof: true, pattern: [B(12), A(8, 2), CU('barnacle'), A(17), M(2)] },
  lantern_mother: { name: 'Mother of Lanterns', plan: 'jelly', hue: 300, hp: [170, 170], boss: true, freezeProof: true, pattern: [W(2), A(6, 3), H(14), A(22), CU('undertow')] },
  kiln_leviathan: { name: 'The Kiln Leviathan', plan: 'eel', hue: 15, hp: [260, 260], boss: true, freezeProof: true, pattern: [M(3), A(12, 2), AB(20, 15), CU('leak'), A(30)] },
};

/** Who you meet in each depth: groups of foes for plain fights, elites and the boss. */
export const ENCOUNTERS = [
  {
    name: 'The Shallows',
    easy: [['lantern_jelly'], ['shell_scuttler'], ['bilge_eel', 'bilge_eel']],
    fights: [['lantern_jelly', 'bilge_eel'], ['reef_urchin'], ['shell_scuttler', 'lantern_jelly'], ['bilge_eel', 'reef_urchin']],
    elites: [['drowned_bellringer']],
    boss: ['barnacle_regent'],
  },
  {
    name: 'The Kelp Vaults',
    easy: [['gulper'], ['ink_wraith'], ['kelp_widow']],
    fights: [['gulper', 'ink_wraith'], ['coral_knight'], ['kelp_widow', 'ink_wraith'], ['coral_knight', 'kelp_widow']],
    elites: [['chain_moray'], ['drowned_bellringer', 'ink_wraith']],
    boss: ['lantern_mother'],
  },
  {
    name: 'The Drowned Forge',
    easy: [['slag_ray'], ['boiler_eel'], ['forge_mite', 'forge_mite']],
    fights: [['slag_ray', 'forge_mite'], ['boiler_eel', 'forge_mite'], ['slag_ray', 'boiler_eel']],
    elites: [['furnace_warden'], ['chain_moray', 'forge_mite']],
    boss: ['kiln_leviathan'],
  },
];
