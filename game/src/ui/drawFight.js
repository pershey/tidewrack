// The fight screen: foes with their intents, the diver, resonance meters, rig slots, the energy
// counter, the draw and discard piles, the hand, and the route panel. It also records every
// clickable rectangle in `hits` for the input code.
import { CARDS, RESONANCE_AT, SUITS, SUIT_INFO } from '../data/cards.js';
import { RELICS } from '../data/relics.js';
import { cardOptions, flingCost, needsTarget } from '../rules/combat.js';
import { energyMax } from '../rules/energy.js';
import { describeIntent } from '../rules/intents.js';
import { depthName } from '../rules/run.js';
import { drawDiver, drawFoe, drawIcon, drawSeabed, INTENT_COLORS } from './art.js';
import { drawCard, drawRigTile } from './drawCard.js';
import { drawRoutePanel } from './drawMap.js';
import { flashOf } from './fx.js';
import { DIVER, DISCARD_PILE, DRAW_PILE, END_TURN, ENERGY_ORB, GROUND_Y, RESONANCE_BOX, RIG_PANEL, ROUTE_PANEL, foeBox, foeSize, foeX, handSlot } from './layout.js';
import { button, COLORS, font, outlined, panel, roundRect } from './theme.js';

/** HP, gold, depth and relics across the top; shared by every screen during a run. */
export function drawTopBar(ctx, run, extra = '') {
  ctx.fillStyle = 'rgba(3, 12, 18, 0.82)';
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = COLORS.panelEdge;
  ctx.fillRect(0, 44, 1280, 2);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  drawIcon(ctx, 'heal', 24, 22, 10, COLORS.hp);
  ctx.font = font(20, '800');
  ctx.fillStyle = '#ffd9d9';
  ctx.fillText(`${run.hp}/${run.maxHp}`, 42, 23);
  ctx.fillStyle = COLORS.energy;
  ctx.beginPath();
  ctx.arc(160, 22, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3200';
  ctx.font = font(13, '900');
  ctx.textAlign = 'center';
  ctx.fillText('$', 160, 23);
  ctx.textAlign = 'left';
  ctx.font = font(20, '800');
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(String(run.gold), 178, 23);
  ctx.font = font(16, '700');
  ctx.fillStyle = COLORS.foam;
  const roomNo = run.path.length;
  ctx.fillText(`DEPTH ${run.depth + 1} · ${depthName(run).toUpperCase()} · ROOM ${roomNo}/8`, 250, 23);
  // relics
  let x = 720;
  for (const id of run.relics) {
    ctx.fillStyle = '#1b3946';
    ctx.beginPath();
    ctx.arc(x, 22, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = COLORS.brass;
    ctx.font = font(13, '900');
    ctx.textAlign = 'center';
    ctx.fillText(RELICS[id].name.split(' ').map((w) => w[0]).join(''), x, 23);
    x += 36;
  }
  ctx.textAlign = 'right';
  ctx.font = font(15, '700');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(extra || `DECK ${run.deck.length} cards  ·  [D] view deck`, 1266, 23);
}

function hpBar(ctx, x, y, w, hp, maxHp, block) {
  roundRect(ctx, x, y, w, 18, 9);
  ctx.fillStyle = '#2a0b0e';
  ctx.fill();
  if (hp > 0) {
    roundRect(ctx, x, y, Math.max(18, w * hp / maxHp), 18, 9);
    ctx.fillStyle = block > 0 ? '#4a90d9' : COLORS.hp;
    ctx.fill();
  }
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x, y, w, 18, 9);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(14, '800');
  outlined(ctx, `${hp}/${maxHp}`, x + w / 2, y + 10, '#ffffff', 'rgba(0,0,0,0.8)', 3);
  if (block > 0) {
    drawIcon(ctx, 'block', x - 4, y + 9, 15, '#6fb6ff');
    ctx.font = font(14, '900');
    outlined(ctx, String(block), x - 4, y + 10, '#ffffff', '#0a2a50', 3);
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
  ctx.font = font(30, '900');
  const w = Math.max(96, ctx.measureText(label).width + 66);
  roundRect(ctx, x - w / 2, y - 26, w, 52, 14);
  ctx.fillStyle = foe.freeze > 0 ? 'rgba(40,80,100,0.92)' : 'rgba(8, 16, 22, 0.9)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.stroke();
  drawIcon(ctx, intent.icon, x - w / 2 + 26, y, 15, color);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(30, '900');
  outlined(ctx, label, x - w / 2 + 48, y + 2, '#ffffff', 'rgba(0,0,0,0.9)', 4);
  ctx.textAlign = 'center';
  ctx.font = font(12, '800');
  outlined(ctx, foe.freeze > 0 ? 'FROZEN: SKIPS' : intent.word, x, y + 38, color, 'rgba(0,0,0,0.9)', 3);
}

function drawResonance(ctx, fight) {
  SUITS.forEach((suit, i) => {
    const info = SUIT_INFO[suit];
    const x = RESONANCE_BOX.x + i * (RESONANCE_BOX.w + RESONANCE_BOX.gap);
    const y = RESONANCE_BOX.y;
    roundRect(ctx, x, y, RESONANCE_BOX.w, RESONANCE_BOX.h, 10);
    ctx.fillStyle = 'rgba(4, 14, 20, 0.82)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = info.color;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = font(14, '900');
    ctx.fillStyle = info.color;
    ctx.fillText(info.name, x + 10, y + 14);
    for (let p = 0; p < RESONANCE_AT; p += 1) {
      ctx.beginPath();
      ctx.arc(x + 76 + p * 20, y + 14, 7, 0, Math.PI * 2);
      ctx.fillStyle = p < fight.resonance[suit] ? info.color : 'rgba(255,255,255,0.12)';
      ctx.fill();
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
  const g = ctx.createRadialGradient(x - 14, y - 16, 6, x, y, r);
  g.addColorStop(0, '#fff7c2');
  g.addColorStop(0.45, '#ffc93d');
  g.addColorStop(1, '#8a4b00');
  ctx.fillStyle = 'rgba(255,210,80,0.18)';
  ctx.beginPath();
  ctx.arc(x, y, r + 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = fight.energy > 0 ? g : '#3a3020';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#3a2200';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(40, '900');
  outlined(ctx, `${fight.energy}/${energyMax(run)}`, x, y - 4, '#ffffff', '#4a2a00', 6);
  ctx.font = font(13, '900');
  outlined(ctx, 'ENERGY', x, y + 30, '#fff2c0', '#4a2a00', 4);
}

function drawPile(ctx, box, label, count, color, hint) {
  panel(ctx, box.x, box.y, box.w, box.h, 10);
  for (let i = 2; i >= 0; i -= 1) {
    roundRect(ctx, box.x + 12 + i * 4, box.y + 8 - i * 3, 30, 40, 5);
    ctx.fillStyle = i === 0 ? color : 'rgba(255,255,255,0.18)';
    ctx.fill();
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(22, '900');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(`${label} ${count}`, box.x + 58, box.y + 20);
  ctx.font = font(11, '700');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(hint, box.x + 58, box.y + 40);
}

/** The whole fight screen. `ui`: { selected, target, hover }, `hits` collects click targets. */
export function drawFight(ctx, run, fight, ui, fx, t, hits) {
  drawSeabed(ctx, GROUND_Y + 8, run.depth);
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
