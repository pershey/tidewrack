// Painted sprites under game/assets/. They load once at start; until an image is ready (or if one
// fails), the procedural drawing in art.js and backdrop.js is used instead, so the game never blocks on art.

const FOES = [
  'lantern_jelly', 'shell_scuttler', 'bilge_eel', 'reef_urchin',
  'gulper', 'ink_wraith', 'coral_knight', 'kelp_widow',
  'slag_ray', 'forge_mite', 'boiler_eel',
  'drowned_bellringer', 'chain_moray', 'furnace_warden',
  'barnacle_regent', 'lantern_mother', 'kiln_leviathan',
];
const CARD_ART = [
  'harpoon', 'brace', 'tidecall', 'riptide', 'frost_net', 'undercurrent', 'pearl_ward', 'maelstrom',
  'deep_breath', 'still_water', 'flare', 'cinder_volley', 'boiler_burst', 'kindle', 'searing_hook', 'flashpoint',
  'pyre_lance', 'smoke_veil', 'plate_up', 'anchor_swing', 'bulwark', 'rivet_gun', 'counterweight', 'shrapnel_shell',
  'iron_lung', 'salvage', 'brine_alchemy', 'wreck_diver', 'leak', 'barnacle', 'undertow', 'rust',
];
const PROPS = ['chest', 'lantern', 'gold'];
const BACKDROPS = ['shallows', 'kelp', 'forge'];
const RELIC_ICONS = ['old_helmet', 'brass_compass', 'cork_float', 'spare_hull', 'third_clamp', 'tar_gloves', 'tuning_shell', 'lucky_lure', 'pressure_gauge', 'bell_shard'];
const ROOM_ICONS = ['fight', 'elite', 'event', 'shop', 'rest', 'boss'];

const images = new Map();

function file(name) {
  return new URL(`../../assets/${name}.webp`, import.meta.url).href;
}

/** Start loading every sprite; resolves when all have loaded or failed. */
export function loadSprites() {
  if (typeof Image === 'undefined') return Promise.resolve();
  const names = [
    'diver',
    ...FOES.map((n) => `foe-${n}`),
    ...PROPS.map((n) => `foe-${n}`),
    ...CARD_ART.map((n) => `card-${n}`),
    ...BACKDROPS.map((n) => `bg-${n}`),
    ...RELIC_ICONS.map((n) => `relic-${n}`),
    ...ROOM_ICONS.map((n) => `room-${n}`),
  ];
  return Promise.all(names.map((name) => new Promise((done) => {
    const img = new Image();
    img.onload = () => { images.set(name, img); done(); };
    img.onerror = () => done();
    img.src = file(name);
  })));
}

/** A loaded sprite by name ('diver', 'foe-gulper', 'card-harpoon', 'bg-kelp'), or null. */
export function sprite(name) {
  return images.get(name) || null;
}

export const BACKDROP_NAMES = BACKDROPS;
