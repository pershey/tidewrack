// The route: a small always-on panel during fights, and the full map between rooms. Rooms are
// glyphs joined by paths; the path taken glows, the rooms you can enter next pulse.
import { ROOM_KINDS } from '../rules/map.js';
import { nextRooms, DEPTHS } from '../rules/run.js';
import { ENCOUNTERS } from '../data/enemies.js';
import { drawRoomGlyph } from './art.js';
import { COLORS, font, outlined, panel } from './theme.js';

function project(node, box) {
  const rows = 8;
  const y = box.y + box.h - 22 - (node.row / (rows - 0.0)) * (box.h - 60);
  return { x: box.x + 24 + node.x * (box.w - 48), y };
}

function drawRoute(ctx, run, box, r, t, hits) {
  const map = run.map;
  const open = nextRooms(run);
  const taken = new Set(run.path);
  // links
  for (const node of map.nodes) {
    const a = project(node, box);
    for (const id of node.next) {
      const b = project(map.nodes[id], box);
      const lit = taken.has(node.id) && (taken.has(id) || open.includes(id));
      ctx.strokeStyle = lit ? 'rgba(255,226,150,0.95)' : 'rgba(150,200,210,0.28)';
      ctx.lineWidth = lit ? Math.max(2.5, r * 0.3) : Math.max(1.5, r * 0.16);
      ctx.setLineDash(lit ? [] : [r * 0.5, r * 0.5]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  // rooms
  for (const node of map.nodes) {
    const p = project(node, box);
    const isOpen = open.includes(node.id);
    const isHere = node.id === run.room;
    const size = node.kind === 'boss' ? r * 1.7 : r;
    if (isOpen) {
      ctx.fillStyle = `rgba(255,236,160,${0.25 + 0.2 * Math.sin(t * 5)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 1.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = taken.has(node.id) || isOpen || node.kind === 'boss' ? 1 : node.row < (run.room === null ? 0 : map.nodes[run.room].row) ? 0.35 : 0.8;
    drawRoomGlyph(ctx, node.kind, p.x, p.y, size);
    ctx.globalAlpha = 1;
    if (isHere) {
      ctx.strokeStyle = '#fff3b0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size * 1.45, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (hits && isOpen) hits.push({ x: p.x - size * 1.5, y: p.y - size * 1.5, w: size * 3, h: size * 3, action: { k: 'room', id: node.id } });
  }
}

/** The small route panel in the corner of the fight screen. */
export function drawRoutePanel(ctx, run, box, t) {
  panel(ctx, box.x, box.y, box.w, box.h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(13, '800');
  ctx.fillStyle = COLORS.brass;
  ctx.fillText(`ROUTE · DEPTH ${run.depth + 1}/${DEPTHS}`, box.x + box.w / 2, box.y + 16);
  drawRoute(ctx, run, { x: box.x, y: box.y + 20, w: box.w, h: box.h - 26 }, 10, t, null);
}

/** A sounding chart under the route: a faint grid, depth contours and a compass rose. */
function drawChartLines(ctx, box) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.w, box.h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(150,210,220,0.07)';
  ctx.lineWidth = 1;
  for (let x = box.x; x < box.x + box.w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, box.y);
    ctx.lineTo(x, box.y + box.h);
    ctx.stroke();
  }
  for (let y = box.y; y < box.y + box.h; y += 40) {
    ctx.beginPath();
    ctx.moveTo(box.x, y);
    ctx.lineTo(box.x + box.w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(224,181,90,0.10)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 7; i += 1) {
    ctx.beginPath();
    for (let x = 0; x <= box.w; x += 20) {
      const y = box.y + i * 100 + Math.sin(x * 0.012 + i * 1.3) * 26 + Math.sin(x * 0.031 + i) * 8;
      if (x === 0) ctx.moveTo(box.x + x, y);
      else ctx.lineTo(box.x + x, y);
    }
    ctx.stroke();
  }
  // compass rose in the corner
  const cx = box.x + box.w - 60;
  const cy = box.y + box.h - 60;
  ctx.fillStyle = 'rgba(224,181,90,0.22)';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? 42 : 24;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a + 0.35) * 8, cy + Math.sin(a + 0.35) * 8);
    ctx.lineTo(cx + Math.cos(a - 0.35) * 8, cy + Math.sin(a - 0.35) * 8);
    ctx.fill();
  }
  ctx.restore();
}

/** The full map screen: pick the next room. */
export function drawMapScreen(ctx, run, t, hits, hover) {
  const box = { x: 300, y: 70, w: 680, h: 710 };
  panel(ctx, box.x - 10, box.y - 10, box.w + 20, box.h + 20, 18);
  drawChartLines(ctx, box);
  drawRoute(ctx, run, box, 21, t, hits);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(30, '700', '"Georgia", serif');
  ctx.textAlign = 'left';
  outlined(ctx, 'Choose a room', 30, 92, '#ffe7a8');
  // depth ladder on the left
  ctx.textAlign = 'left';
  for (let d = 0; d < DEPTHS; d += 1) {
    const y = 150 + d * 70;
    const here = d === run.depth;
    panel(ctx, 30, y - 26, 240, 52, 10);
    ctx.font = font(here ? 18 : 15, '800');
    ctx.fillStyle = d < run.depth ? '#6ee39a' : here ? '#ffe7a8' : COLORS.dim;
    ctx.fillText(`${d + 1}. ${ENCOUNTERS[d].name}`, 46, y - 4);
    ctx.font = font(12, '600');
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(d < run.depth ? 'cleared' : here ? '7 rooms, then the boss' : 'below', 46, y + 15);
  }
  // legend
  const kinds = ['fight', 'elite', 'event', 'shop', 'rest', 'boss'];
  panel(ctx, 30, 380, 240, 250, 10);
  ctx.font = font(15, '800');
  ctx.fillStyle = COLORS.brass;
  ctx.fillText('ROOMS', 46, 404);
  kinds.forEach((kind, i) => {
    drawRoomGlyph(ctx, kind, 60, 440 + i * 31, 12);
    ctx.font = font(15, '600');
    ctx.fillStyle = COLORS.foam;
    ctx.fillText(ROOM_KINDS[kind].name, 84, 441 + i * 31);
  });
  ctx.font = font(15, '600');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('Click a glowing room', 30, 664);
  ctx.fillText('or press 1-4 to pick it.', 30, 686);
  if (hover && hover.action && hover.action.k === 'room') {
    const node = run.map.nodes[hover.action.id];
    ctx.textAlign = 'center';
    ctx.font = font(18, '800');
    outlined(ctx, ROOM_KINDS[node.kind].name.toUpperCase(), hover.x + hover.w / 2, hover.y - 10, '#fff3b0');
  }
}
