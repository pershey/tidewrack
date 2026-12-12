// The fight screen: foes with their intents, the diver, resonance meters, rig slots, the energy
// counter, the draw and discard piles, the hand, and the route panel. It also records every
// clickable rectangle in `hits` for the input code.
import { CARDS, RESONANCE_AT, SUITS, SUIT_INFO } from '../data/cards.js';
import { RELICS } from '../data/relics.js';
import { cardOptions, flingCost, needsTarget } from '../rules/combat.js';
import { energyMax } from '../rules/energy.js';
import { describeIntent } from '../rules/intents.js';
import { depthName } from '../rules/run.js';
import { drawDiver, drawFoe, drawIcon, drawRelicIcon, INTENT_COLORS } from './art.js';
import { drawCard, drawRigTile } from './drawCard.js';
import { drawRoutePanel } from './drawMap.js';
import { flashOf } from './fx.js';
import { DIVER, DISCARD_PILE, DRAW_PILE, END_TURN, ENERGY_ORB, GROUND_Y, RESONANCE_BOX, RIG_PANEL, ROUTE_PANEL, foeBox, foeSize, foeX, handSlot } from './layout.js';
import { brassStroke, framedPanel, grain, rivet } from './texture.js';
import { button, COLORS, FONT, font, outlined, panel, roundRect } from './theme.js';

/** HP, gold, depth and relics across the top; shared by every screen during a run. */
/** '#rrggbb' to 'rgba(r,g,b,a)'. */
function withAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function medallion(ctx, x, y, r, fill) {
  const ring = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
  ring.addColorStop(0, '#fff0bf');
  ring.addColorStop(0.6, '#b8862c');
  ring.addColorStop(1, '#3e2708');
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.74, 0, Math.PI * 2);
  ctx.fill();
}

/** HP, gold, depth and relics across the top; shared by every screen during a run. */
export function drawTopBar(ctx, run, extra = '') {
  const bar = ctx.createLinearGradient(0, 0, 0, 46);
  bar.addColorStop(0, '#1d2a2e');
  bar.addColorStop(1, '#070d10');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, 1280, 46);
  ctx.fillStyle = ctx.createPattern(grain(), 'repeat');
  ctx.fillRect(0, 0, 1280, 46);
  ctx.beginPath();
  ctx.rect(-4, -4, 1288, 50);
  brassStroke(ctx, 0, 40, 1280, 10, 3);
  for (let x = 14; x < 1280; x += 160) rivet(ctx, x, 41, 2.5);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  medallion(ctx, 24, 22, 15, '#5a0e14');
  drawIcon(ctx, 'heal', 24, 22, 7, '#ff6a6a');
  ctx.font = font(21, '800', FONT.title);
  outlined(ctx, `${run.hp}/${run.maxHp}`, 46, 23, '#ffd9d9', 'rgba(0,0,0,0.8)', 3);
  medallion(ctx, 168, 22, 14, '#6b4a00');
  ctx.fillStyle = '#ffe9a8';
  ctx.font = font(14, '900');
  ctx.textAlign = 'center';
  ctx.fillText('$', 168, 23);
  ctx.textAlign = 'left';
  ctx.font = font(21, '800', FONT.title);
  outlined(ctx, String(run.gold), 189, 23, '#ffe9a8', 'rgba(0,0,0,0.8)', 3);
  ctx.font = font(16, '700', FONT.title);
  const roomNo = run.path.length;
  outlined(ctx, `Depth ${run.depth + 1} · ${depthName(run)} · Room ${roomNo}/8`, 256, 23, '#e8f4f2', 'rgba(0,0,0,0.8)', 3);
  // relics: brass medallions with their initials
  let x = 720;
  for (const id of run.relics) {
    medallion(ctx, x, 22, 16, '#16343d');
    if (!drawRelicIcon(ctx, id, x, 22, 25)) {
      ctx.fillStyle = '#ffd98a';
      ctx.font = font(12, '900', FONT.title);
      ctx.textAlign = 'center';
      ctx.fillText(RELICS[id].name.split(' ').map((w) => w[0]).join(''), x, 23);
    }
    x += 38;
  }
  ctx.textAlign = 'right';
  ctx.font = font(15, '700');
  ctx.fillStyle = '#a9c9cf';
  ctx.fillText(extra || `DECK ${run.deck.length} cards  ·  [D] view deck`, 1266, 23);
}

/** The name and effect of the top-bar relic under the pointer, in a panel just below it. */
export function drawRelicTip(ctx, run, mx, my) {
  if (mx === undefined || my < 4 || my > 40) return;
  const i = Math.round((mx - 720) / 38);
  const id = run.relics[i];
  if (!id || Math.abs(mx - (720 + i * 38)) > 17) return;
  const def = RELICS[id];
  ctx.save();
  ctx.font = font(14, '600');
  const w = Math.max(220, ctx.measureText(def.text).width + 32);
  const x = Math.min(1270 - w, Math.max(10, 720 + i * 38 - w / 2));
  panel(ctx, x, 46, w, 60, 10);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(16, '800');
  ctx.fillStyle = COLORS.brass;
  ctx.fillText(def.name, x + 16, 66);
  ctx.font = font(14, '600');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(def.text, x + 16, 88);
  ctx.restore();
}

function hpBar(ctx, x, y, w, hp, maxHp, block) {
  const h = 20;
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 11);
  ctx.fillStyle = '#1a1008';
  ctx.fill();
  brassStroke(ctx, x - 3, y - 3, w + 6, h + 6, 2);
  roundRect(ctx, x, y, w, h, 9);
  ctx.fillStyle = '#2a070a';
  ctx.fill();
  if (hp > 0) {
    roundRect(ctx, x, y, Math.max(18, w * hp / maxHp), h, 9);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (block > 0) {
      g.addColorStop(0, '#9fd2ff');
      g.addColorStop(0.5, '#3d7fd0');
      g.addColorStop(1, '#1d3f78');
    } else {
      g.addColorStop(0, '#ff8f8f');
      g.addColorStop(0.5, '#d32f37');
      g.addColorStop(1, '#6e0f16');
    }
    ctx.fillStyle = g;
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(14, '900');
  outlined(ctx, `${hp}/${maxHp}`, x + w / 2, y + h / 2 + 1, '#ffffff', 'rgba(0,0,0,0.85)', 3);
  if (block > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(110,180,255,0.8)';
    ctx.shadowBlur = 10;
    drawIcon(ctx, 'block', x - 8, y + h / 2, 17, '#7fc0ff');
    ctx.restore();
    ctx.font = font(15, '900');
    outlined(ctx, String(block), x - 8, y + h / 2 + 1, '#ffffff', '#0a2a50', 3);
  }
}

function statusChips(ctx, unit, x, y) {
  const chips = [];
  if (unit.might > 0) chips.push([`MIGHT ${unit.might}`, '#ffb347']);
  if (unit.weak > 0) chips.push([`WEAK ${unit.weak}`, '#b48cff']);
  if (unit.brittle > 0) chips.push([`BRITTLE ${unit.brittle}`, '#ff8cb4']);
  if (unit.scald > 0) chips.push([`SCALD ${unit.scald}`, '#ff8a3d']);
  if (unit.freeze > 0) chips.push(['FROZEN', '#9be7ff']);
  ctx.font = font(12, '800');
  let cx = x;
  for (const [text, color] of chips) {
    const w = ctx.measureText(text).width + 12;
    roundRect(ctx, cx, y, w, 18, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(text, cx + 6, y + 10);
    cx += w + 4;
  }
}

/** The intent bubble over a foe: icon, the number that will land, and a word. */
function drawIntent(ctx, foe, diver, x, y) {
  const intent = describeIntent(foe, diver);
  const color = INTENT_COLORS[intent.icon];
  const label = intent.n === null ? '' : intent.x > 1 ? `${intent.n}×${intent.x}` : String(intent.n);
  ctx.font = font(30, '900', FONT.title);
  const w = Math.max(96, ctx.measureText(label).width + 72);
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  roundRect(ctx, x - w / 2, y - 26, w, 52, 14);
  const g = ctx.createLinearGradient(0, y - 26, 0, y + 26);
  g.addColorStop(0, foe.freeze > 0 ? '#2f6a80' : '#1c2a30');
  g.addColorStop(1, foe.freeze > 0 ? '#123040' : '#05090b');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x - w / 2, y - 26, w, 52, 14);
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.stroke();
  // a small tail pointing down at the foe
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 26);
  ctx.lineTo(x, y + 34);
  ctx.lineTo(x + 8, y + 26);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  drawIcon(ctx, intent.icon, x - w / 2 + 28, y, 16, color);
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(30, '900', FONT.title);
  outlined(ctx, label, x - w / 2 + 52, y + 2, '#ffffff', 'rgba(0,0,0,0.9)', 5);
  ctx.textAlign = 'center';
  ctx.font = font(12, '800');
  outlined(ctx, foe.freeze > 0 ? 'FROZEN: SKIPS' : intent.word, x, y + 44, color, 'rgba(0,0,0,0.9)', 3);
}

function drawResonance(ctx, fight) {
  SUITS.forEach((suit, i) => {
    const info = SUIT_INFO[suit];
    const x = RESONANCE_BOX.x + i * (RESONANCE_BOX.w + RESONANCE_BOX.gap);
    const y = RESONANCE_BOX.y;
    framedPanel(ctx, x, y, RESONANCE_BOX.w, RESONANCE_BOX.h, { r: 10, tone: withAlpha(info.color, 0.3), rivets: false, rim: 2 });
    ctx.fillStyle = info.color;
    ctx.fillRect(x + 3, y + 6, 4, RESONANCE_BOX.h - 12);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = font(15, '900', FONT.title);
    outlined(ctx, info.name, x + 14, y + 14, info.color, 'rgba(0,0,0,0.85)', 3);
    for (let p = 0; p < RESONANCE_AT; p += 1) {
      const lit = p < fight.resonance[suit];
      const px = x + 100 + p * 22;
      ctx.save();
      if (lit) {
        ctx.shadowColor = info.color;
        ctx.shadowBlur = 12;
      }
      const pg = ctx.createRadialGradient(px - 2, y + 12, 1, px, y + 14, 8);
      pg.addColorStop(0, lit ? '#ffffff' : 'rgba(255,255,255,0.15)');
      pg.addColorStop(1, lit ? info.color : 'rgba(0,0,0,0.5)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(px, y + 5);
      ctx.lineTo(px + 8, y + 14);
      ctx.lineTo(px, y + 23);
      ctx.lineTo(px - 8, y + 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = info.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.font = font(12, '700');
    ctx.fillStyle = COLORS.foam;
    ctx.fillText(`3rd card: ${info.resonance}`, x + 10, y + 32);
  });
}

function drawRigPanel(ctx, fight, fx, ui, hits) {
  const p = RIG_PANEL;
  const h = 30 + fight.rig.length * (p.slotH + 6);
  panel(ctx, p.x, p.y, p.w, h, 10);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(14, '900');
  ctx.fillStyle = COLORS.brass;
  ctx.fillText('RIG SLOTS', p.x + 12, p.y + 15);
  ctx.font = font(11, '700');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('fires every turn', p.x + 104, p.y + 15);
  fight.rig.forEach((entry, i) => {
    const y = p.y + 28 + i * (p.slotH + 6);
    if (entry) drawRigTile(ctx, entry.id, p.x + 8, y, p.w - 16, p.slotH, fx.rigGlow[entry.uid] || 0);
    else {
      roundRect(ctx, p.x + 8, y, p.w - 16, p.slotH, 8);
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = ui.selected !== null ? '#ffe7a8' : 'rgba(224,181,90,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.font = font(12, '700');
      ctx.fillStyle = COLORS.dim;
      ctx.fillText('empty: [R] rigs a card here', p.x + p.w / 2, y + p.slotH / 2);
      hits.push({ x: p.x + 8, y, w: p.w - 16, h: p.slotH, action: { k: 'rig' } });
    }
  });
}

function drawEnergy(ctx, run, fight) {
  const { x, y, r } = ENERGY_ORB;
  const lit = fight.energy > 0;
  // glow, a toothed brass ring, then the lamp glass with a swirl of light inside
  const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r + 30);
  glow.addColorStop(0, lit ? 'rgba(255,200,70,0.45)' : 'rgba(0,0,0,0)');
  glow.addColorStop(1, 'rgba(255,200,70,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - r - 30, y - r - 30, (r + 30) * 2, (r + 30) * 2);
  ctx.beginPath();
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    const rr = i % 2 === 0 ? r + 12 : r + 7;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  const ring = ctx.createRadialGradient(x - r * 0.5, y - r * 0.5, 4, x, y, r + 12);
  ring.addColorStop(0, '#fff0bf');
  ring.addColorStop(0.55, '#b8862c');
  ring.addColorStop(1, '#3e2708');
  ctx.fillStyle = ring;
  ctx.fill();
  const g = ctx.createRadialGradient(x - 16, y - 18, 4, x, y, r);
  g.addColorStop(0, lit ? '#fffbe0' : '#6a5a40');
  g.addColorStop(0.4, lit ? '#ffc93d' : '#3a3020');
  g.addColorStop(1, lit ? '#7a3200' : '#151008');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,240,180,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x, y, r * (0.35 + i * 0.2), i * 2.1, i * 2.1 + 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.5, r * 0.35, r * 0.15, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(40, '900');
  outlined(ctx, `${fight.energy}/${energyMax(run)}`, x, y - 4, '#ffffff', '#4a2a00', 6);
  ctx.font = font(13, '900');
  outlined(ctx, 'ENERGY', x, y + 30, '#fff2c0', '#4a2a00', 4);
}

function drawPile(ctx, box, label, count, color, hint) {
  panel(ctx, box.x, box.y, box.w, box.h, 10);
  // a small stack of card backs
  for (let i = 2; i >= 0; i -= 1) {
    const cx = box.x + 14 + i * 4;
    const cy = box.y + 7 - i * 3;
    roundRect(ctx, cx, cy, 30, 40, 4);
    const g = ctx.createLinearGradient(cx, cy, cx + 30, cy + 40);
    g.addColorStop(0, i === 0 ? color : '#5b6a70');
    g.addColorStop(1, i === 0 ? '#0d2430' : '#1c2427');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#d9b25e';
    ctx.stroke();
  }
  drawIcon(ctx, 'gear', box.x + 29, box.y + 27, 8, 'rgba(255,230,170,0.8)');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(22, '900', FONT.title);
  outlined(ctx, `${label} ${count}`, box.x + 58, box.y + 20, '#fff4d6', 'rgba(0,0,0,0.8)', 3);
  ctx.font = font(11, '700');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(hint, box.x + 58, box.y + 40);
}

/** The whole fight screen. `ui`: { selected, target, hover }, `hits` collects click targets. */
export function drawFight(ctx, run, fight, ui, fx, t, hits) {
  drawTopBar(ctx, run);
  drawResonance(ctx, fight);
  drawRoutePanel(ctx, run, ROUTE_PANEL, t);

  // diver
  drawDiver(ctx, DIVER.x, DIVER.y, t, flashOf(fx, 'diver'));
  hpBar(ctx, DIVER.x - 75, GROUND_Y + 12, 150, run.hp, run.maxHp, fight.diver.block);
  statusChips(ctx, fight.diver, DIVER.x - 75, GROUND_Y - 290);

  // foes
  const selectedEntry = ui.selected !== null ? fight.hand[ui.selected] : null;
  const aiming = selectedEntry && needsTarget(selectedEntry.id);
  fight.foes.forEach((foe, i) => {
    const x = foeX(fight, i);
    const s = foeSize(foe);
    if (foe.hp <= 0) {
      if (flashOf(fx, foe.uid) > 0) {
        ctx.globalAlpha = flashOf(fx, foe.uid) / 1.6;
        drawFoe(ctx, foe, x, GROUND_Y, s, t, 1);
        ctx.globalAlpha = 1;
      }
      return;
    }
    const box = foeBox(fight, i);
    if (aiming && ui.target === foe.uid) {
      ctx.strokeStyle = '#ffe7a8';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.ellipse(x, GROUND_Y + 4, s * 0.55, s * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawFoe(ctx, foe, x, GROUND_Y, s, t, flashOf(fx, foe.uid));
    drawIntent(ctx, foe, fight.diver, x, box.y - 30);
    hpBar(ctx, x - 70, GROUND_Y + 12, 140, foe.hp, foe.maxHp, foe.block);
    ctx.textAlign = 'center';
    ctx.font = font(14, '800');
    outlined(ctx, foe.name, x, GROUND_Y + 44, foe.boss ? '#ffcf70' : foe.elite ? '#ff9db0' : COLORS.foam, 'rgba(0,0,0,0.85)', 3);
    statusChips(ctx, foe, x - 70, GROUND_Y - 16);
    hits.push({ ...box, action: { k: 'foe', uid: foe.uid } });
  });

  drawRigPanel(ctx, fight, fx, ui, hits);
  drawEnergy(ctx, run, fight);
  drawPile(ctx, DRAW_PILE, 'DECK', fight.draw.length, '#4fc3e8', `draw pile · ${run.deck.length} in deck`);
  drawPile(ctx, DISCARD_PILE, 'DISCARD', fight.discard.length, '#9aa7ad', fight.exhaust.length > 0 ? `${fight.exhaust.length} exhausted` : 'reshuffled when deck is empty');
  const endHot = ui.hover && ui.hover.action && ui.hover.action.k === 'end';
  hits.push({ ...button(ctx, END_TURN.x, END_TURN.y, END_TURN.w, END_TURN.h, 'END TURN', { hot: endHot, hint: '[E]', size: 22 }), action: { k: 'end' } });

  // hand
  const n = fight.hand.length;
  const hoverIndex = ui.hover && ui.hover.action && ui.hover.action.k === 'card' ? ui.hover.action.index : -1;
  const order = [...fight.hand.keys()].filter((i) => i !== ui.selected && i !== hoverIndex);
  if (hoverIndex >= 0 && hoverIndex !== ui.selected) order.push(hoverIndex);
  if (ui.selected !== null && ui.selected < n) order.push(ui.selected);
  const slots = fight.hand.map((_, i) => handSlot(i, n, i === ui.selected || i === hoverIndex));
  for (let i = 0; i < n; i += 1) hits.push({ x: slots[i].x, y: slots[i].y, w: 150, h: 212, action: { k: 'card', index: i } });
  for (const i of order) {
    const entry = fight.hand[i];
    const pos = ui.animate ? ui.cardPos(entry.uid, slots[i]) : slots[i];
    const opts = cardOptions(fight, i, run);
    const def = CARDS[entry.id];
    drawCard(ctx, entry.id, pos.x, pos.y, pos.scale, pos.rot, { selected: i === ui.selected, dim: !opts.play && !opts.fling && !opts.rig, cost: def.cost });
  }
  // the selected card's choices: PLAY / RIG, or FLING for a curse
  if (ui.selected !== null && ui.selected < n) {
    const slot = slots[ui.selected];
    const opts = cardOptions(fight, ui.selected, run);
    const def = CARDS[fight.hand[ui.selected].id];
    const y = slot.y - 44;
    if (def.type === 'curse') {
      hits.push({ ...button(ctx, slot.x - 10, y, 170, 38, `FLING (${flingCost(run)})`, { enabled: opts.fling, color: COLORS.curse, hint: aiming ? 'click a foe · [F]' : '[F]', size: 17 }), action: { k: 'fling' } });
    } else {
      hits.push({ ...button(ctx, slot.x - 44, y, 116, 38, 'PLAY', { enabled: opts.play, hint: aiming ? 'click a foe' : '[Enter]', size: 17 }), action: { k: 'play' } });
      hits.push({ ...button(ctx, slot.x + 78, y, 116, 38, 'RIG', { enabled: opts.rig, hint: '[R]', size: 17 }), action: { k: 'rig' } });
    }
  }
  // aim line from the selected card to its target
  if (aiming && ui.target !== null) {
    const index = fight.foes.findIndex((foe) => foe.uid === ui.target && foe.hp > 0);
    if (index >= 0) {
      const slot = slots[ui.selected];
      const box = foeBox(fight, index);
      ctx.strokeStyle = 'rgba(255,231,168,0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(slot.x + 75, slot.y);
      ctx.quadraticCurveTo(slot.x + 75, box.y + box.h * 0.5, box.x + box.w * 0.5, box.y + box.h * 0.55);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/** Floating numbers and banners, drawn last. */
export function drawFxLayer(ctx, fx) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of fx.floats) {
    const a = 1 - f.age / f.life;
    ctx.globalAlpha = Math.min(1, a * 2);
    ctx.font = font(f.size * (f.age < 0.12 ? 1 + (0.12 - f.age) * 4 : 1), '900');
    outlined(ctx, f.text, f.x, f.y, f.color, 'rgba(0,0,0,0.9)', 5);
  }
  ctx.globalAlpha = 1;
  fx.banners.slice(-2).forEach((b, i) => {
    const a = Math.min(1, (b.life - b.age) * 3, b.age * 8);
    ctx.globalAlpha = a;
    panel(ctx, 340, 238 + i * 58, 600, 48, 12);
    ctx.font = font(22, '900');
    outlined(ctx, b.text, 640, 262 + i * 58, b.color, 'rgba(0,0,0,0.9)', 4);
  });
  ctx.globalAlpha = 1;
}
