// The screens between fights: title, card reward, salvage shop, rest, event, the end of a run and
// the deck viewer. Each draws itself and pushes its buttons onto `hits`.
import { CARDS } from '../data/cards.js';
import { EVENTS } from '../data/events.js';
import { RELICS } from '../data/relics.js';
import { REST_HEAL, eventChoiceAllowed, runSummary } from '../rules/run.js';
import { RELIC_PRICE, SCOUR_PRICE, scourTarget } from '../rules/shop.js';
import { drawDiver, drawRelicIcon, drawRoomGlyph } from './art.js';
import { CARD_H, CARD_W, drawCard } from './drawCard.js';
import { drawTopBar } from './drawFight.js';
import { button, COLORS, font, outlined, panel, wrapText } from './theme.js';

function hotOf(hover, k, index) {
  return !!(hover && hover.action && hover.action.k === k && (index === undefined || hover.action.index === index));
}

function title(ctx, text, y, color = '#ffe7a8', size = 40) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(size, '700', '"Georgia", serif');
  outlined(ctx, text, 640, y, color, 'rgba(0,0,0,0.9)', 6);
}

function relicBadge(ctx, id, x, y) {
  panel(ctx, x, y, 420, 64, 12);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = font(13, '900');
  const pad = drawRelicIcon(ctx, id, x + 34, y + 32, 50) ? 64 : 16;
  ctx.fillStyle = COLORS.brass;
  ctx.fillText('RELIC', x + pad, y + 18);
  ctx.font = font(18, '800');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(RELICS[id].name, x + pad + 54, y + 18);
  ctx.font = font(14, '600');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(RELICS[id].text, x + pad, y + 44);
}

export function drawTitle(ctx, t, hits, hover, saved, best) {
  title(ctx, 'TIDEWRACK', 170, '#ffe7a8', 92);
  ctx.font = font(22, '600');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText('A salvage diver\'s deckbuilder: three depths, one deck, no way back up.', 640, 250);
  drawDiver(ctx, 640, 560, t);
  hits.push({ ...button(ctx, 470, 620, 340, 60, 'NEW DIVE', { hot: hotOf(hover, 'new'), hint: '[Enter]', size: 24 }), action: { k: 'new' } });
  if (saved) hits.push({ ...button(ctx, 470, 692, 340, 52, 'CONTINUE', { hot: hotOf(hover, 'continue'), hint: '[C]', size: 20 }), action: { k: 'continue' } });
  ctx.textAlign = 'left';
  ctx.font = font(16, '600');
  ctx.fillStyle = COLORS.dim;
  const lines = [
    'PLAY a card for its effect, or RIG it into a gear slot:',
    'a rigged card fires every turn but leaves your hand.',
    'Curses clog your hand. FLING one at a foe to hurt it',
    'and drop the curse from your deck for good.',
    'Play 3 cards of one suit in a fight to RESONATE.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 60, 330 + i * 26));
  const keys = ['Mouse: click a card, then a foe', '1-9 pick a card · ←/→ target', 'Enter play · R rig · F fling', 'E end turn · D deck · M mute'];
  ctx.textAlign = 'right';
  keys.forEach((line, i) => ctx.fillText(line, 1220, 330 + i * 26));
  if (best.runs > 0) {
    ctx.textAlign = 'center';
    ctx.fillText(`Your dives: ${best.runs} · surfaced with the prize: ${best.wins} · deepest: room ${best.deepest} of 24`, 640, 780);
  }
}

export function drawReward(ctx, run, t, hits, hover) {
  drawTopBar(ctx, run);
  const reward = run.reward;
  title(ctx, reward.kind === 'boss' ? 'THE DEPTH IS CLEARED' : reward.kind === 'elite' ? 'ELITE DEFEATED' : 'VICTORY', 92);
  ctx.font = font(20, '700');
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`+${reward.gold} gold`, 640, 140);
  const n = reward.cards.length;
  const scale = 1.3;
  const w = CARD_W * scale;
  const gap = 40;
  const left = 640 - (n * w + (n - 1) * gap) / 2;
  ctx.font = font(18, '700');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(reward.taken ? 'Card taken.' : 'Choose a card to add to your deck', 640, 182);
  reward.cards.forEach((id, i) => {
    const x = left + i * (w + gap);
    const hot = hotOf(hover, 'pick', i);
    const y = 210 - (hot ? 12 : 0);
    drawCard(ctx, id, x, y, scale, 0, { selected: hot, dim: reward.taken });
    ctx.textAlign = 'center';
    ctx.font = font(16, '800');
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(`[${i + 1}] ${CARDS[id].rarity}`, x + w / 2, 210 + CARD_H * scale + 22);
    if (!reward.taken) hits.push({ x, y, w, h: CARD_H * scale, action: { k: 'pick', index: i } });
  });
  if (reward.relic) relicBadge(ctx, reward.relic, 430, 538);
  hits.push({ ...button(ctx, 540, 640, 200, 54, reward.taken ? 'CONTINUE' : 'SKIP', { hot: hotOf(hover, 'leave'), hint: '[S]' }), action: { k: 'leave' } });
}

export function drawShop(ctx, run, t, hits, hover) {
  drawTopBar(ctx, run);
  title(ctx, 'THE SALVAGE TRADER', 84);
  const shop = run.shop;
  shop.cards.forEach((offer, i) => {
    const x = 120 + i * 210;
    const hot = hotOf(hover, 'buy', i);
    drawCard(ctx, offer.id, x, 130 - (hot ? 10 : 0), 1.05, 0, { selected: hot, dim: offer.sold || run.gold < offer.price });
    ctx.textAlign = 'center';
    ctx.font = font(20, '900');
    ctx.fillStyle = offer.sold ? COLORS.dim : run.gold >= offer.price ? '#ffe9a8' : '#ff8a8a';
    ctx.fillText(offer.sold ? 'SOLD' : `${offer.price} gold`, x + 79, 370);
    if (!offer.sold) hits.push({ x, y: 130, w: CARD_W * 1.05, h: CARD_H * 1.05, action: { k: 'buy', index: i } });
  });
  if (shop.relic && !shop.relicSold) {
    relicBadge(ctx, shop.relic, 120, 420);
    hits.push({ ...button(ctx, 560, 426, 190, 52, `BUY ${RELIC_PRICE}`, { hot: hotOf(hover, 'buyRelic'), enabled: run.gold >= RELIC_PRICE }), action: { k: 'buyRelic' } });
  }
  const target = scourTarget(run);
  panel(ctx, 120, 510, 630, 64, 12);
  ctx.textAlign = 'left';
  ctx.font = font(17, '800');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText(shop.scoured ? 'Scoured.' : target ? `Scour: remove ${CARDS[target.id].name} from your deck` : 'Nothing to scour', 140, 542);
  if (!shop.scoured && target) hits.push({ ...button(ctx, 560, 516, 190, 52, `SCOUR ${SCOUR_PRICE}`, { hot: hotOf(hover, 'scour'), enabled: run.gold >= SCOUR_PRICE }), action: { k: 'scour' } });
  hits.push({ ...button(ctx, 540, 640, 200, 54, 'LEAVE', { hot: hotOf(hover, 'leave'), hint: '[S]' }), action: { k: 'leave' } });
  drawDiver(ctx, 1000, 640, t);
}

export function drawRest(ctx, run, t, hits, hover) {
  drawTopBar(ctx, run);
  title(ctx, 'AN AIR POCKET', 110);
  ctx.font = font(20, '600');
  ctx.fillStyle = COLORS.foam;
  ctx.fillText('A bubble of old air under a hull. You can breathe here, for a while.', 640, 160);
  drawRoomGlyph(ctx, 'rest', 640, 300, 70);
  const heal = Math.min(run.maxHp - run.hp, Math.round(run.maxHp * REST_HEAL));
  const target = scourTarget(run);
  hits.push({ ...button(ctx, 330, 440, 290, 80, `REST: HEAL ${heal}`, { hot: hotOf(hover, 'heal'), hint: '[1]', size: 22 }), action: { k: 'heal' } });
  hits.push({ ...button(ctx, 660, 440, 290, 80, target ? `SCOUR: ${CARDS[target.id].name}` : 'SCOUR', { hot: hotOf(hover, 'scourRest'), enabled: !!target, hint: '[2] remove it from your deck', size: 22 }), action: { k: 'scourRest' } });
}

export function drawEvent(ctx, run, t, hits, hover) {
  drawTopBar(ctx, run);
  const event = EVENTS.find((e) => e.id === run.event.id);
  title(ctx, event.title, 110);
  panel(ctx, 240, 160, 800, 120, 14);
  ctx.font = font(20, '600');
  ctx.fillStyle = COLORS.foam;
  ctx.textAlign = 'center';
  wrapText(ctx, event.text, 740).forEach((line, i) => ctx.fillText(line, 640, 200 + i * 30));
  if (run.event.done) {
    ctx.font = font(22, '800');
    ctx.fillStyle = '#ffe7a8';
    ctx.fillText(run.event.done, 640, 340);
    hits.push({ ...button(ctx, 540, 420, 200, 54, 'CONTINUE', { hot: hotOf(hover, 'leave'), hint: '[Enter]' }), action: { k: 'leave' } });
    return;
  }
  event.choices.forEach((choice, i) => {
    const ok = eventChoiceAllowed(run, choice);
    hits.push({ ...button(ctx, 340, 320 + i * 86, 600, 70, `[${i + 1}] ${choice.label}`, { hot: hotOf(hover, 'choose', i), enabled: ok, hint: choice.note, size: 21 }), action: { k: 'choose', index: i } });
  });
}

export function drawEnd(ctx, run, t, hits, hover, best) {
  const sum = runSummary(run);
  title(ctx, sum.won ? 'YOU SURFACED WITH THE PRIZE' : 'LOST TO THE DEEP', 110, sum.won ? '#ffe7a8' : '#ff8a8a', 50);
  panel(ctx, 340, 170, 600, 380, 16);
  const rows = [
    ['Reached', `Depth ${sum.depth}, room ${sum.rooms} of 24`],
    ['Foes sunk', String(sum.kills)],
    ['Damage dealt', String(sum.damage)],
    ['Cards played', String(sum.played)],
    ['Cards rigged', String(sum.rigged)],
    ['Curses flung', String(sum.flung)],
    ['Resonances', String(sum.resonances)],
    ['Final deck', `${sum.deckSize} cards, ${sum.relics} relics`],
  ];
  rows.forEach(([k, v], i) => {
    ctx.textAlign = 'left';
    ctx.font = font(20, '700');
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(k, 380, 212 + i * 42);
    ctx.textAlign = 'right';
    ctx.fillStyle = COLORS.foam;
    ctx.fillText(v, 900, 212 + i * 42);
  });
  ctx.textAlign = 'center';
  ctx.font = font(16, '600');
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`All dives: ${best.runs} · prizes: ${best.wins}`, 640, 580);
  hits.push({ ...button(ctx, 520, 620, 240, 60, 'DIVE AGAIN', { hot: hotOf(hover, 'new'), hint: '[Enter]', size: 22 }), action: { k: 'new' } });
}

/** The deck viewer overlay ([D]): every card in the run's deck, sorted by name. */
export function drawDeckView(ctx, run, hits) {
  ctx.fillStyle = 'rgba(2, 8, 12, 0.9)';
  ctx.fillRect(0, 0, 1280, 800);
  title(ctx, `YOUR DECK · ${run.deck.length} CARDS`, 40, '#ffe7a8', 30);
  const ids = run.deck.map((e) => e.id).sort();
  const scale = ids.length > 24 ? 0.55 : 0.7;
  const perRow = Math.floor(1200 / (CARD_W * scale + 8));
  ids.forEach((id, i) => {
    const x = 40 + (i % perRow) * (CARD_W * scale + 8);
    const y = 76 + Math.floor(i / perRow) * (CARD_H * scale + 8);
    drawCard(ctx, id, x, y, scale, 0);
  });
  hits.push({ x: 0, y: 0, w: 1280, h: 800, action: { k: 'closeDeck' } });
}
