// The route through one depth: 7 rows of rooms with branching paths, then the boss. The diver picks
// one room per row from those the last room connects to, so the whole road ahead can be planned.
import { pickWeighted, rand, randInt } from '../core/rng.js';

export const ROWS = 7;
export const ROOM_KINDS = {
  fight: { name: 'Fight', glyph: 'fight' },
  elite: { name: 'Elite', glyph: 'elite' },
  rest: { name: 'Rest', glyph: 'rest' },
  shop: { name: 'Shop', glyph: 'shop' },
  event: { name: 'Event', glyph: 'event' },
  boss: { name: 'Boss', glyph: 'boss' },
};

function kindFor(rng, row) {
  if (row === 0) return 'fight';
  if (row === ROWS - 1) return 'rest';
  if (row === 1) return pickWeighted(rng, { fight: 6, event: 3, shop: 1 });
  return pickWeighted(rng, { fight: 45, event: 20, elite: 14, shop: 10, rest: 11 });
}

/** Builds a depth's map: nodes { id, row, x (0..1), kind, next: [ids] } and the boss's id. */
export function generateMap(rng, depth) {
  const nodes = [];
  const rows = [];
  for (let row = 0; row < ROWS; row += 1) {
    const count = row === 0 ? 3 : randInt(rng, 3, 4);
    const ids = [];
    for (let i = 0; i < count; i += 1) {
      const jitter = (rand(rng) - 0.5) * 0.12;
      const node = { id: nodes.length, row, x: (i + 0.5) / count + jitter, kind: kindFor(rng, row), next: [] };
      nodes.push(node);
      ids.push(node.id);
    }
    rows.push(ids);
  }
  // Each room links to the nearest room above it, and sometimes to a second neighbour; then every
  // room above with no way in takes a link from its nearest room below.
  for (let row = 0; row < ROWS - 1; row += 1) {
    const above = rows[row + 1].map((id) => nodes[id]);
    for (const id of rows[row]) {
      const node = nodes[id];
      const byDistance = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(byDistance[0].id);
      if (rand(rng) < 0.45 && byDistance[1] && Math.abs(byDistance[1].x - node.x) < 0.45) node.next.push(byDistance[1].id);
    }
    for (const target of above) {
      const fed = rows[row].some((id) => nodes[id].next.includes(target.id));
      if (!fed) {
        const nearest = rows[row].map((id) => nodes[id]).sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  // No two elites or shops in a row along a single link: the later one becomes a fight.
  for (const node of nodes) {
    for (const id of node.next) {
      const after = nodes[id];
      if ((after.kind === 'elite' || after.kind === 'shop') && after.kind === node.kind) after.kind = 'fight';
    }
  }
  const boss = { id: nodes.length, row: ROWS, x: 0.5, kind: 'boss', next: [] };
  nodes.push(boss);
  for (const id of rows[ROWS - 1]) nodes[id].next.push(boss.id);
  for (const node of nodes) node.next.sort((a, b) => nodes[a].x - nodes[b].x);
  return { depth, nodes, bossId: boss.id };
}

/** Rooms the diver may enter next: the first row at the start of a depth, else the links of the last room. */
export function reachableRooms(map, currentId) {
  if (currentId === null) return map.nodes.filter((node) => node.row === 0).map((node) => node.id);
  return map.nodes[currentId].next.slice();
}
