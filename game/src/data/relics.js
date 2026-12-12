// Relics: salvage that stays with the diver for the whole run. Each is read by the rule that cares
// (combat start, turn start, rewards, fling cost), never by a general hook, so their effects are
// easy to find by searching for the id.

export const RELICS = {
  old_helmet: { name: 'Old Helmet', glyph: 'helmet', text: 'Draw 1 extra card on the first turn of each fight.', common: true },
  brass_compass: { name: 'Brass Compass', glyph: 'compass', text: '+1 Energy on the first turn of each fight.', common: true },
  cork_float: { name: 'Cork Float', glyph: 'float', text: 'Heal 5 after each fight.', common: true },
  spare_hull: { name: 'Spare Hull', glyph: 'hull', text: 'Start each fight with 8 Block.', common: true },
  third_clamp: { name: 'Third Clamp', glyph: 'clamp', text: '+1 Rig slot.' },
  tar_gloves: { name: 'Tar Gloves', glyph: 'gloves', text: 'Flinging a Curse costs 0.' },
  tuning_shell: { name: 'Tuning Shell', glyph: 'shell', text: 'Start each fight with 1 pip in every suit.' },
  lucky_lure: { name: 'Lucky Lure', glyph: 'lure', text: 'Card rewards offer 4 cards.' },
  pressure_gauge: { name: 'Pressure Gauge', glyph: 'gauge', text: '+8 max HP when found.', onGain: { maxHp: 8 } },
  bell_shard: { name: 'Bell Shard', glyph: 'bell', text: 'Foes start each fight Brittle 1.' },
};

export const STARTER_RELIC = 'old_helmet';

/** Weights for relic finds: the common ones turn up about four times as often as the rest. */
export function relicWeights(owned) {
  const weights = {};
  for (const id of Object.keys(RELICS)) {
    if (owned.includes(id)) continue;
    weights[id] = RELICS[id].common ? 4 : 1;
  }
  return weights;
}
