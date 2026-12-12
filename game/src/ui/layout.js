// Where things sit on the 1280 x 800 fight screen. One place, so the renderer, the input and the
// effects agree on every position.
import { CARD_H, CARD_W } from './drawCard.js';

export const GROUND_Y = 430;
export const DIVER = { x: 175, y: GROUND_Y };
export const RESONANCE_BOX = { x: 236, y: 52, w: 262, h: 42, gap: 10 };
export const RIG_PANEL = { x: 12, y: 478, w: 214, slotH: 46 };
export const ENERGY_ORB = { x: 118, y: 672, r: 52 };
export const DRAW_PILE = { x: 14, y: 736, w: 206, h: 52 };
export const DISCARD_PILE = { x: 1058, y: 736, w: 208, h: 52 };
export const END_TURN = { x: 1058, y: 660, w: 208, h: 62 };
export const ROUTE_PANEL = { x: 1046, y: 52, w: 226, h: 424 };
export const HAND_AREA = { left: 236, right: 1040, y: 572 };

export function foeSize(foe) {
  return foe.boss ? 250 : foe.elite ? 190 : 150;
}

/** Centre-x of each foe across the right half of the battlefield. */
export function foeX(fight, index) {
  const n = fight.foes.length;
  if (n === 1) return 760;
  if (n === 2) return [610, 880][index];
  return [520, 730, 940][index] ?? 760;
}

/** Hit box of a foe (for clicks and the target ring). */
export function foeBox(fight, index) {
  const foe = fight.foes[index];
  const s = foeSize(foe);
  const x = foeX(fight, index);
  return { x: x - s * 0.5, y: GROUND_Y - s * 1.02, w: s, h: s * 1.06 };
}

/** Where card `i` of `n` rests in the hand; `raised` lifts it (hovered or selected). */
export function handSlot(i, n, raised) {
  const width = HAND_AREA.right - HAND_AREA.left;
  const step = Math.min(CARD_W + 8, (width - CARD_W) / Math.max(1, n - 1));
  const total = step * (n - 1) + CARD_W;
  const left = HAND_AREA.left + (width - total) / 2;
  const mid = (n - 1) / 2;
  const off = i - mid;
  return {
    x: left + i * step,
    y: HAND_AREA.y + Math.abs(off) * Math.abs(off) * 3 - (raised ? 46 : 0),
    rot: raised ? 0 : off * 0.035,
    scale: raised ? 1.06 : 1,
  };
}

export const CARD_SIZE = { w: CARD_W, h: CARD_H };
