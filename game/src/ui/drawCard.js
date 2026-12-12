// One card face: cost gem, name, picture, type and suit, what PLAY does, and (in the brass strip at
// the bottom) what it does when RIGGED. Curses show their harm and their FLING instead.
import { CARDS, FLING_COST, SUIT_INFO } from '../data/cards.js';
import { drawCardArt, drawIcon } from './art.js';
import { COLORS, font, roundRect, wrapText } from './theme.js';

export const CARD_W = 150;
export const CARD_H = 212;

const TYPE_FILL = {
  attack: ['#5a2420', '#2a0f0e'],
  skill: ['#1d4a47', '#0b201f'],
  curse: ['#3a1f5a', '#150a24'],
};
const NEUTRAL = { name: 'DRIFT', color: '#c8d6dc', dark: '#24343c' };

export function suitTint(def) {
  if (def.type === 'curse') return { name: 'CURSE', color: COLORS.curse, dark: '#2a1245' };
  return def.suit ? SUIT_INFO[def.suit] : NEUTRAL;
}

/**
 * Draws card `id` with its top-left at (x, y), scaled by `scale`, rotated by `rot` around its centre.
 * `state`: { selected, dim, cost } (cost: the cost to show, for discounts).
 */
export function drawCard(ctx, id, x, y, scale = 1, rot = 0, state = {}) {
  const def = CARDS[id];
  const tint = suitTint(def);
  const w = CARD_W;
  const h = CARD_H;
  ctx.save();
  ctx.translate(x + (w * scale) / 2, y + (h * scale) / 2);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);
  if (state.selected) {
    ctx.shadowColor = '#fff3b0';
    ctx.shadowBlur = 26;
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
  }
  roundRect(ctx, 0, 0, w, h, 12);
  const [top, bottom] = TYPE_FILL[def.type];
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = state.selected ? 5 : 4;
  ctx.strokeStyle = state.selected ? '#fff3b0' : tint.color;
  ctx.stroke();

  // name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(def.name.length > 12 ? 14 : 16, '800', '"Georgia", serif');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(def.name, w / 2 + 10, 19, w - 46);

  drawCardArt(ctx, def, 10, 34, w - 20, 62, tint);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(10, 34, w - 20, 62);

  // type and suit
  ctx.font = font(10, '800');
  ctx.fillStyle = tint.color;
  ctx.fillText(`${def.type.toUpperCase()} · ${tint.name}`, w / 2, 106);

  // what playing it does
  ctx.font = font(13, '600');
  ctx.fillStyle = COLORS.foam;
  const lines = wrapText(ctx, def.text, w - 18).slice(0, 3);
  lines.forEach((line, i) => ctx.fillText(line, w / 2, 124 + i * 15));

  // the bottom strip: RIG for cards, FLING for curses
  const stripY = 164;
  roundRect(ctx, 6, stripY, w - 12, h - stripY - 6, 8);
  ctx.fillStyle = def.type === 'curse' ? 'rgba(155,92,255,0.25)' : 'rgba(224,181,90,0.18)';
  ctx.fill();
  ctx.strokeStyle = def.type === 'curse' ? 'rgba(190,140,255,0.7)' : 'rgba(224,181,90,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = font(10, '800');
  ctx.fillStyle = def.type === 'curse' ? '#d6b8ff' : COLORS.brass;
  if (def.type === 'curse') {
    ctx.fillText(`FLING ${FLING_COST}`, 12, stripY + 11);
    drawIcon(ctx, 'energy', 62, stripY + 11, 6, COLORS.energy);
  } else {
    drawIcon(ctx, 'gear', 17, stripY + 11, 6, COLORS.brass);
    ctx.fillText('RIG', 27, stripY + 11);
  }
  ctx.font = font(11, '600');
  ctx.fillStyle = '#f1e6cf';
  const stripText = def.type === 'curse' ? def.flingText.replace('Fling: ', '') : def.rig.text;
  wrapText(ctx, stripText, w - 22).slice(0, 2).forEach((line, i) => ctx.fillText(line, 12, stripY + 23 + i * 12));

  // cost gem (curses have none: they cannot be played)
  if (def.type !== 'curse') {
    const cost = state.cost ?? def.cost;
    ctx.beginPath();
    ctx.arc(16, 17, 17, 0, Math.PI * 2);
    const cg = ctx.createRadialGradient(11, 11, 2, 16, 17, 17);
    cg.addColorStop(0, '#fff6b8');
    cg.addColorStop(1, '#c98a12');
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3a2606';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = font(20, '900');
    ctx.fillStyle = '#2a1a02';
    ctx.fillText(String(cost), 16, 18);
  }
  if (state.dim) {
    roundRect(ctx, 0, 0, w, h, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
  }
  ctx.restore();
}

/** A small tile for a rigged card: gear, name and the rig line. */
export function drawRigTile(ctx, id, x, y, w, h, glow = 0) {
  const def = CARDS[id];
  const tint = suitTint(def);
  roundRect(ctx, x, y, w, h, 8);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#4a3a1c');
  g.addColorStop(1, '#1f1709');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2 + glow * 2;
  ctx.strokeStyle = glow > 0 ? '#fff0b0' : tint.color;
  ctx.stroke();
  drawIcon(ctx, 'gear', x + 16, y + h / 2, 9, COLORS.brass);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(13, '800');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(def.name, x + 30, y + 13);
  ctx.font = font(11, '600');
  ctx.fillStyle = '#f1e6cf';
  ctx.fillText(wrapText(ctx, def.rig.text, w - 36)[0], x + 30, y + h - 12);
}
