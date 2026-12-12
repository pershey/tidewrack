// One card face: glowing cost orb, the name on a ribbon, an arched picture window, a type plate,
// what PLAY does, and (on the brass plate at the bottom) what it does when RIGGED. Curses show
// their harm and their FLING instead. Faces are painted once at twice the size and reused.
import { CARDS, FLING_COST, SUIT_INFO } from '../data/cards.js';
import { drawCardArt, drawIcon } from './art.js';
import { baked, brassStroke, grain, ribbon, rivet, roundPath } from './texture.js';
import { COLORS, FONT, font, outlined, wrapText } from './theme.js';

export const CARD_W = 150;
export const CARD_H = 212;
const RES = 2;

const BODY = {
  attack: ['#6b2a22', '#2c0e0b'],
  skill: ['#1f5450', '#0a201f'],
  curse: ['#43226a', '#150a26'],
};
const NEUTRAL = { name: 'DRIFT', color: '#c8d6dc', dark: '#24343c' };
const RARITY_GEM = { starter: '#8b9499', common: '#b9c3c7', uncommon: '#5ab8ff', rare: '#ffcc4d', curse: '#b07cff' };

export function suitTint(def) {
  if (def.type === 'curse') return { name: 'CURSE', color: COLORS.curse, dark: '#2a1245' };
  return def.suit ? SUIT_INFO[def.suit] : NEUTRAL;
}

function archPath(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 16);
  ctx.quadraticCurveTo(x, y, x + 16, y);
  ctx.lineTo(x + w - 16, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 16);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function paintFace(ctx, def, cost) {
  const tint = suitTint(def);
  const w = CARD_W;
  const h = CARD_H;
  // body
  roundPath(ctx, 0, 0, w, h, 12);
  const [top, bottom] = BODY[def.type];
  const body = ctx.createLinearGradient(0, 0, w * 0.3, h);
  body.addColorStop(0, top);
  body.addColorStop(1, bottom);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = ctx.createPattern(grain(128, 0.14, 4), 'repeat');
  ctx.fillRect(0, 0, w, h);
  const sheen = ctx.createRadialGradient(w * 0.3, h * 0.15, 4, w * 0.5, h * 0.4, h * 0.8);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  // frame: suit-coloured rim inside a brass edge
  roundPath(ctx, 3, 3, w - 6, h - 6, 10);
  ctx.lineWidth = 3;
  ctx.strokeStyle = tint.color;
  ctx.stroke();
  roundPath(ctx, 0.5, 0.5, w - 1, h - 1, 12);
  brassStroke(ctx, 0, 0, w, h, 2.5);

  // picture window
  archPath(ctx, 12, 30, w - 24, 66);
  ctx.save();
  ctx.clip();
  drawCardArt(ctx, def, 12, 30, w - 24, 66, tint);
  ctx.restore();
  archPath(ctx, 12, 30, w - 24, 66);
  brassStroke(ctx, 12, 30, w - 24, 66, 2.5);

  // name ribbon over the top of the window
  ribbon(ctx, w / 2, 24, w - 34, 22, tint.dark === '#24343c' ? '#4b5d66' : tint.color, tint.dark);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 15;
  ctx.font = font(size, '800', FONT.title);
  while (ctx.measureText(def.name).width > 94 && size > 10) {
    size -= 0.5;
    ctx.font = font(size, '800', FONT.title);
  }
  outlined(ctx, def.name, w / 2 + 11, 24, '#fff7e6', 'rgba(0,0,0,0.75)', 3);

  // type plate
  const plate = `${def.type.toUpperCase()} · ${tint.name}`;
  ctx.font = font(9.5, '800');
  const pw = ctx.measureText(plate).width + 16;
  roundPath(ctx, w / 2 - pw / 2, 97, pw, 15, 7);
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = tint.color;
  ctx.stroke();
  ctx.fillStyle = tint.color;
  ctx.fillText(plate, w / 2, 105);

  // what playing it does
  ctx.font = font(13, '700');
  if (ctx.measureText(def.text).width > (w - 14) * 2) ctx.font = font(12, '700');
  ctx.fillStyle = '#f4efe2';
  const lines = wrapText(ctx, def.text, w - 14).slice(0, 3);
  const textTop = 132 - (lines.length - 1) * 7;
  lines.forEach((line, i) => ctx.fillText(line, w / 2, textTop + i * 15));

  // bottom plate: RIG (brass) or FLING (violet)
  const py = 160;
  roundPath(ctx, 7, py, w - 14, h - py - 8, 7);
  const pg = ctx.createLinearGradient(0, py, 0, h - 8);
  if (def.type === 'curse') {
    pg.addColorStop(0, '#5b3394');
    pg.addColorStop(1, '#231040');
  } else {
    pg.addColorStop(0, '#6e5323');
    pg.addColorStop(1, '#2c1f0a');
  }
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = ctx.createPattern(grain(128, 0.12, 6), 'repeat');
  ctx.fillRect(7, py, w - 14, h - py);
  ctx.restore();
  roundPath(ctx, 7, py, w - 14, h - py - 8, 7);
  if (def.type === 'curse') {
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#c9a2ff';
    ctx.stroke();
  } else brassStroke(ctx, 7, py, w - 14, h - py - 8, 1.6);
  rivet(ctx, 13, py + 6, 2);
  rivet(ctx, w - 13, py + 6, 2);
  ctx.textAlign = 'left';
  ctx.font = font(10, '900');
  if (def.type === 'curse') {
    ctx.fillStyle = '#e4d0ff';
    ctx.fillText(`FLING ${FLING_COST}`, 20, py + 10);
    drawIcon(ctx, 'energy', 70, py + 10, 6, COLORS.energy);
  } else {
    drawIcon(ctx, 'gear', 25, py + 10, 6, '#ffd98a');
    ctx.fillStyle = '#ffd98a';
    ctx.fillText('RIG', 35, py + 10);
  }
  ctx.font = font(11, '700');
  ctx.fillStyle = '#fbf1d8';
  const stripText = def.type === 'curse' ? def.flingText.replace('Fling: ', '') : def.rig.text;
  wrapText(ctx, stripText, w - 26).slice(0, 2).forEach((line, i) => ctx.fillText(line, 14, py + 24 + i * 12));

  // rarity gem
  ctx.fillStyle = RARITY_GEM[def.rarity];
  ctx.beginPath();
  ctx.moveTo(w / 2, h - 7);
  ctx.lineTo(w / 2 + 5, h - 2);
  ctx.lineTo(w / 2, h + 3);
  ctx.lineTo(w / 2 - 5, h - 2);
  ctx.closePath();
  ctx.fill();

  // cost orb (curses have none: they cannot be played)
  if (def.type !== 'curse') {
    const ring = ctx.createRadialGradient(13, 13, 2, 17, 17, 21);
    ring.addColorStop(0, '#fff2c0');
    ring.addColorStop(0.6, '#b8862c');
    ring.addColorStop(1, '#3e2708');
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(17, 18, 19, 0, Math.PI * 2);
    ctx.fill();
    const orb = ctx.createRadialGradient(12, 12, 1, 17, 18, 15);
    orb.addColorStop(0, '#fffbe0');
    orb.addColorStop(0.35, '#ffd34d');
    orb.addColorStop(1, '#c25a00');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(17, 18, 14.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.font = font(21, '900', FONT.title);
    outlined(ctx, String(cost), 17, 19, '#ffffff', '#5a2a00', 4);
  }
}

/**
 * Draws card `id` with its top-left at (x, y), scaled by `scale`, rotated by `rot` around its centre.
 * `state`: { selected, dim, cost } (cost: the cost to show, for discounts).
 */
export function drawCard(ctx, id, x, y, scale = 1, rot = 0, state = {}) {
  const def = CARDS[id];
  const cost = state.cost ?? def.cost;
  const face = baked(`card:${id}:${cost}`, CARD_W * RES, CARD_H * RES, (g) => {
    g.scale(RES, RES);
    paintFace(g, def, cost);
  });
  const w = CARD_W;
  const h = CARD_H;
  ctx.save();
  ctx.translate(x + (w * scale) / 2, y + (h * scale) / 2);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = state.selected ? 'rgba(255,236,160,0.95)' : 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = state.selected ? 30 : 14;
  ctx.shadowOffsetY = state.selected ? 0 : 6;
  ctx.drawImage(face, 0, 0, w, h);
  ctx.shadowColor = 'transparent';
  if (state.selected) {
    roundPath(ctx, -2, -2, w + 4, h + 4, 13);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff3b0';
    ctx.stroke();
  }
  if (state.dim) {
    roundPath(ctx, 0, 0, w, h, 12);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
  }
  ctx.restore();
}

/** A small brass tile for a rigged card: gear, name and the rig line. */
export function drawRigTile(ctx, id, x, y, w, h, glow = 0) {
  const def = CARDS[id];
  const tint = suitTint(def);
  ctx.save();
  if (glow > 0) {
    ctx.shadowColor = `rgba(255,230,150,${glow})`;
    ctx.shadowBlur = 24 * glow;
  }
  roundPath(ctx, x, y, w, h, 8);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#5e4720');
  g.addColorStop(1, '#22180a');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundPath(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.fillStyle = ctx.createPattern(grain(128, 0.12, 6), 'repeat');
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = tint.color;
  ctx.fillRect(x, y, 5, h);
  ctx.restore();
  roundPath(ctx, x, y, w, h, 8);
  brassStroke(ctx, x, y, w, h, glow > 0 ? 3 : 2);
  drawIcon(ctx, 'gear', x + 20, y + h / 2, 10, '#ffd98a');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(14, '800', FONT.title);
  outlined(ctx, def.name, x + 36, y + 14, '#fff4d6', 'rgba(0,0,0,0.7)', 3);
  ctx.font = font(11, '700');
  ctx.fillStyle = '#f1e6cf';
  ctx.fillText(wrapText(ctx, def.rig.text, w - 42)[0], x + 36, y + h - 12);
}
