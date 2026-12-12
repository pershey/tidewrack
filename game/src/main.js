// Tidewrack: boots the game, owns the frame loop, and turns clicks and keys into rule calls.
// The rules (rules/) never touch the screen; the screens (ui/) never change the rules' state.
import { endTurn, flingCurse, needsTarget, playCard, rigCard } from './rules/combat.js';
import { buyCard, buyRelic, buyScour } from './rules/shop.js';
import { chooseEvent, enterRoom, leaveEvent, leaveReward, leaveShop, newRun, nextRooms, restHeal, restScour, runSummary, settleFight, takeRewardCard } from './rules/run.js';
import { clearRun, loadBest, loadRun, recordResult, saveRun } from './rules/save.js';
import { CARDS } from './data/cards.js';
import { EVENTS } from './data/events.js';
import { drawSea } from './ui/backdrop.js';
import { drawFight, drawFxLayer, drawTopBar } from './ui/drawFight.js';
import { drawMapScreen } from './ui/drawMap.js';
import { drawDeckView, drawEnd, drawEvent, drawRest, drawReward, drawShop, drawTitle } from './ui/drawScreens.js';
import { makeFx, stepFx, takeEvents } from './ui/fx.js';
import { makeAudio } from './ui/audio.js';
import { hitAt, wireInput } from './ui/input.js';
import { DRAW_PILE } from './ui/layout.js';
import { H, W } from './ui/theme.js';
import { shotSelection, stageShot } from './shots.js';
import { loadSprites } from './ui/sprites.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const audio = makeAudio();
const game = {
  run: null,
  title: true,
  best: loadBest(),
  fx: makeFx(),
  ui: { selected: null, target: null, hover: null, deck: false, animate: !shot, cardPos: null },
  hits: [],
  t: 0,
  settleAt: null,
  view: { scale: 1, ox: 0, oy: 0 },
};

// Cards glide from where they were toward their slot in the hand; new ones rise from the draw pile.
const positions = new Map();
game.ui.cardPos = (uid, slot) => {
  let p = positions.get(uid);
  if (!p) {
    p = { x: DRAW_PILE.x, y: DRAW_PILE.y - 40, rot: -0.3, scale: 0.4 };
    positions.set(uid, p);
  }
  const k = Math.min(1, game.dt * 14);
  p.x += (slot.x - p.x) * k;
  p.y += (slot.y - p.y) * k;
  p.rot += (slot.rot - p.rot) * k;
  p.scale += (slot.scale - p.scale) * k;
  return p;
};

function say(text) {
  if (status) status.textContent = text;
}

function fight() {
  return game.run && game.run.screen === 'fight' ? game.run.fight : null;
}

function firstFoe(f) {
  const foe = f.foes.find((x) => x.hp > 0);
  return foe ? foe.uid : null;
}

/** After any rule call: animate its events, settle a finished fight, save, keep the selection sane. */
function afterAction() {
  const run = game.run;
  if (run.fight) takeEvents(game.fx, run.fight, audio);
  // a finished fight lingers a moment so the last blow lands before the reward or the end screen
  if (run.screen === 'fight' && run.fight.over && game.settleAt === null) game.settleAt = game.t + (shot ? 0 : 1.1);
  const f = fight();
  if (f) {
    if (game.ui.selected !== null && game.ui.selected >= f.hand.length) game.ui.selected = null;
    if (game.ui.target === null || !f.foes.some((foe) => foe.uid === game.ui.target && foe.hp > 0)) game.ui.target = firstFoe(f);
  } else game.ui.selected = null;
  if (run.screen === 'over' || run.screen === 'won') {
    if (!run.recorded) {
      run.recorded = true;
      game.best = recordResult(runSummary(run));
    }
    clearRun();
  } else saveRun(run);
  say(`${run.screen}: HP ${run.hp} of ${run.maxHp}`);
}

function startRun(seed) {
  game.run = newRun(seed);
  game.title = false;
  game.fx = makeFx();
  positions.clear();
  afterAction();
}

function selectCard(index) {
  const f = fight();
  if (!f || index < 0 || index >= f.hand.length) return;
  if (game.ui.selected === index) {
    if (!needsTarget(f.hand[index].id)) act({ k: 'play' });
    return;
  }
  game.ui.selected = index;
  audio.play('click');
}

/** Runs one action from a click or a key. */
function act(action) {
  const run = game.run;
  audio.unlock();
  if (game.ui.deck) { game.ui.deck = false; return; }
  if (game.title || !run) {
    if (action.k === 'new') startRun((Date.now() % 1000000) + 1);
    if (action.k === 'continue') {
      const saved = loadRun();
      if (saved) { game.run = saved; game.title = false; positions.clear(); afterAction(); }
    }
    return;
  }
  const f = fight();
  const ui = game.ui;
  switch (action.k) {
    case 'new': startRun((Date.now() % 1000000) + 1); return;
    case 'room': enterRoom(run, action.id); break;
    case 'card': selectCard(action.index); return;
    case 'foe':
      if (!f) return;
      ui.target = action.uid;
      if (ui.selected !== null && needsTarget(f.hand[ui.selected].id)) {
        if (CARDS[f.hand[ui.selected].id].type === 'curse') flingCurse(run, f, ui.selected, ui.target);
        else playCard(run, f, ui.selected, ui.target);
        ui.selected = null;
      }
      break;
    case 'play':
      if (!f || ui.selected === null) return;
      if (CARDS[f.hand[ui.selected].id].type === 'curse') flingCurse(run, f, ui.selected, ui.target);
      else playCard(run, f, ui.selected, ui.target);
      ui.selected = null;
      break;
    case 'rig': if (f && ui.selected !== null && rigCard(run, f, ui.selected)) ui.selected = null; break;
    case 'fling': if (f && ui.selected !== null && flingCurse(run, f, ui.selected, ui.target)) ui.selected = null; break;
    case 'end': if (f) { ui.selected = null; endTurn(run, f); } break;
    case 'pick': takeRewardCard(run, action.index); audio.play('card'); break;
    case 'leave':
      if (run.screen === 'reward') leaveReward(run);
      else if (run.screen === 'shop') leaveShop(run);
      else if (run.screen === 'event') leaveEvent(run);
      break;
    case 'buy': if (buyCard(run, action.index)) audio.play('chime'); break;
    case 'buyRelic': if (buyRelic(run)) audio.play('chime'); break;
    case 'scour': if (buyScour(run)) audio.play('chime'); break;
    case 'heal': restHeal(run); audio.play('chime'); break;
    case 'scourRest': restScour(run); break;
    case 'choose': chooseEvent(run, EVENTS.find((e) => e.id === run.event.id), action.index); break;
    case 'closeDeck': ui.deck = false; return;
    default: return;
  }
  afterAction();
}

function onKey(key) {
  const run = game.run;
  const lower = key.length === 1 ? key.toLowerCase() : key;
  if (lower === 'm') { audio.toggle(); return; }
  if (game.ui.deck) { game.ui.deck = false; return; }
  if (game.title || !run) {
    if (key === 'Enter' || key === ' ') act({ k: 'new' });
    if (lower === 'c') act({ k: 'continue' });
    return;
  }
  if (lower === 'd') { game.ui.deck = true; return; }
  const digit = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
  switch (run.screen) {
    case 'map': { const rooms = nextRooms(run); if (digit >= 0 && digit < rooms.length) act({ k: 'room', id: rooms[digit] }); break; }
    case 'fight': {
      const f = run.fight;
      if (digit >= 0) selectCard(digit);
      else if (key === 'ArrowLeft' || key === 'ArrowRight') {
        const alive = f.foes.filter((foe) => foe.hp > 0);
        const at = alive.findIndex((foe) => foe.uid === game.ui.target);
        const next = alive[(at + (key === 'ArrowRight' ? 1 : alive.length - 1)) % alive.length];
        if (next) game.ui.target = next.uid;
      } else if (key === 'Enter' || key === ' ') act({ k: 'play' });
      else if (lower === 'r') act({ k: 'rig' });
      else if (lower === 'f') act({ k: 'fling' });
      else if (lower === 'e') act({ k: 'end' });
      else if (key === 'Escape') game.ui.selected = null;
      break;
    }
    case 'reward': if (digit >= 0) act({ k: 'pick', index: digit }); else if (lower === 's' || key === 'Enter') act({ k: 'leave' }); break;
    case 'shop': if (digit >= 0) act({ k: 'buy', index: digit }); else if (lower === 's' || key === 'Enter') act({ k: 'leave' }); break;
    case 'rest': if (digit === 0) act({ k: 'heal' }); if (digit === 1) act({ k: 'scourRest' }); break;
    case 'event': if (run.event.done) { if (key === 'Enter' || key === ' ') act({ k: 'leave' }); } else if (digit >= 0) act({ k: 'choose', index: digit }); break;
    case 'over': case 'won': if (key === 'Enter') act({ k: 'new' }); break;
    default: break;
  }
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const scale = Math.min(w / W, h / H);
  game.view = { scale, ox: (w - W * scale) / 2, oy: (h - H * scale) / 2, dpr };
}

function render() {
  const { scale, ox, oy, dpr } = game.view;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#02080c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, ox * dpr, oy * dpr);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  const run = game.run;
  const hits = [];
  drawSea(ctx, run ? run.depth : 0, game.t);
  const hover = game.ui.hover;
  if (game.title || !run) drawTitle(ctx, game.t, hits, hover, !!loadRun(), game.best);
  else {
    if (game.fx.shake > 0) ctx.translate((Math.sin(game.t * 90) * game.fx.shake) / 2, (Math.cos(game.t * 70) * game.fx.shake) / 2);
    switch (run.screen) {
      case 'fight': drawFight(ctx, run, run.fight, game.ui, game.fx, game.t, hits); break;
      case 'map': drawTopBar(ctx, run); drawMapScreen(ctx, run, game.t, hits, hover); break;
      case 'reward': drawReward(ctx, run, game.t, hits, hover); break;
      case 'shop': drawShop(ctx, run, game.t, hits, hover); break;
      case 'rest': drawRest(ctx, run, game.t, hits, hover); break;
      case 'event': drawEvent(ctx, run, game.t, hits, hover); break;
      default: drawEnd(ctx, run, game.t, hits, hover, game.best); break;
    }
    if (run.screen === 'fight') drawFxLayer(ctx, game.fx);
    if (game.ui.deck) { hits.length = 0; drawDeckView(ctx, run, hits); }
  }
  ctx.restore();
  game.hits = hits;
}

let last = 0;
function frame(now) {
  game.dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
  last = now;
  game.t += game.dt;
  stepFx(game.fx, game.run ? game.run.fight : null, game.dt, audio);
  if (game.settleAt !== null && game.t >= game.settleAt && game.run) {
    game.settleAt = null;
    settleFight(game.run);
    game.fx = makeFx();
    afterAction();
  }
  render();
  requestAnimationFrame(frame);
}

resize();
window.addEventListener('resize', resize);
wireInput(canvas, () => game.view, {
  move(x, y) { game.ui.hover = hitAt(game.hits, x, y); canvas.style.cursor = game.ui.hover ? 'pointer' : 'default'; },
  click(x, y) { const hit = hitAt(game.hits, x, y); if (hit) act(hit.action); else if (game.ui.selected !== null) game.ui.selected = null; },
  cancel() { game.ui.selected = null; },
  key: onKey,
});

await loadSprites();

if (shot) {
  // A screenshot scene: a real run, played forward by the autopilot and frozen at the scene.
  const staged = stageShot(shot, Number(params.get('seed') || 1));
  if (staged) {
    game.run = staged.run;
    game.title = false;
    if (staged.run.fight) {
      staged.run.fight.fx.length = 0;
      if (shot === 'fight' || shot === 'boss') Object.assign(game.ui, shotSelection(staged.run));
    }
    game.t = 3.2;
    game.dt = 0;
    render();
    document.body.dataset.shotSeed = String(staged.seed);
  }
  document.body.dataset.ready = staged ? 'yes' : 'missing';
} else {
  game.dt = 0.016;
  requestAnimationFrame(frame);
}
