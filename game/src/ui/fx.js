// Effects that make a hit land: floating numbers, flashes, a short shake, banners for resonance and
// turns, and ghost cards that fly from the hand. They read fight.fx (written by the rules), space
// the enemy turn's events out in time, and never change the game itself.
import { SUIT_INFO } from '../data/cards.js';
import { DIVER, foeX, GROUND_Y, foeSize } from './layout.js';

export function makeFx() {
  return { floats: [], flash: {}, shake: 0, banners: [], ghosts: [], rigGlow: {}, queue: [], clock: 0 };
}

function whereIs(fight, who) {
  if (who === 'diver') return { x: DIVER.x, y: DIVER.y - 150 };
  const index = fight.foes.findIndex((foe) => foe.uid === who);
  if (index < 0) return { x: 640, y: 300 };
  return { x: foeX(fight, index), y: GROUND_Y - foeSize(fight.foes[index]) * 0.8 };
}

/** Moves the rules' new events into the timed queue (the enemy turn's are spaced 0.32 s apart). */
export function takeEvents(fx, fight, audio) {
  let delay = 0;
  let enemyPhase = false;
  for (const event of fight.fx.splice(0)) {
    if (event.k === 'act') enemyPhase = true;
    if (event.k === 'turn') enemyPhase = false;
    if (enemyPhase && event.k === 'act') delay += 0.32;
    fx.queue.push({ at: fx.clock + delay, event });
    if (event.k === 'turn' && delay > 0) delay += 0.2;
  }
  void audio;
}

function show(fx, fight, event, audio) {
  const at = event.who !== undefined ? whereIs(fight, event.who) : null;
  const float = (text, color, size = 34) => fx.floats.push({ x: at.x + (Math.random() - 0.5) * 30, y: at.y, text, color, size, age: 0, life: 1.1 });
  switch (event.k) {
    case 'hurt':
      if (event.n > 0) {
        float(`-${event.n}`, event.scald ? '#ffb347' : '#ff5a5a', event.n >= 15 ? 46 : 36);
        fx.flash[event.who] = 1;
        fx.shake = Math.min(14, 4 + event.n * 0.5);
        audio.play(event.who === 'diver' ? 'hurt' : 'hit');
      } else if (event.blocked > 0) {
        float('BLOCKED', '#8fc8ff', 24);
        audio.play('clank');
      }
      break;
    case 'guard': float(`+${event.n} BLOCK`, '#8fc8ff', 24); audio.play('clank'); break;
    case 'heal': float(`+${event.n}`, '#6ee39a', 32); audio.play('chime'); break;
    case 'status': float(event.word, '#e7d2ff', 22); break;
    case 'fall': fx.flash[event.who] = 1.6; audio.play('fall'); break;
    case 'curse': float('CURSE!', '#c58bff', 26); fx.banners.push({ text: `Curse added to your deck: ${event.id.toUpperCase()}`, color: '#c58bff', age: 0, life: 1.6 }); audio.play('curse'); break;
    case 'fling': audio.play('fling'); fx.banners.push({ text: 'CURSE FLUNG — gone from your deck', color: '#c58bff', age: 0, life: 1.3 }); break;
    case 'resonance': fx.banners.push({ text: `${SUIT_INFO[event.suit].name} RESONANCE: ${SUIT_INFO[event.suit].resonance}`, color: SUIT_INFO[event.suit].color, age: 0, life: 1.8 }); audio.play('resonance'); break;
    case 'rigFire': fx.rigGlow[event.uid] = 1; audio.play('gear'); break;
    case 'rig': audio.play('gear'); break;
    case 'play': audio.play('card'); break;
    case 'turn': if (event.n > 1) { fx.banners.push({ text: `TURN ${event.n}`, color: '#ffe7a8', age: 0, life: 1.0 }); audio.play('turn'); } break;
    default: break;
  }
}

/** Advances every effect by `dt` seconds. */
export function stepFx(fx, fight, dt, audio) {
  fx.clock += dt;
  while (fx.queue.length > 0 && fx.queue[0].at <= fx.clock) {
    const { event } = fx.queue.shift();
    if (fight) show(fx, fight, event, audio);
  }
  for (const f of fx.floats) { f.age += dt; f.y -= dt * 40; }
  fx.floats = fx.floats.filter((f) => f.age < f.life);
  for (const key of Object.keys(fx.flash)) fx.flash[key] = Math.max(0, fx.flash[key] - dt * 3);
  for (const key of Object.keys(fx.rigGlow)) fx.rigGlow[key] = Math.max(0, fx.rigGlow[key] - dt * 1.5);
  fx.shake = Math.max(0, fx.shake - dt * 40);
  for (const b of fx.banners) b.age += dt;
  fx.banners = fx.banners.filter((b) => b.age < b.life);
  for (const g of fx.ghosts) g.age += dt;
  fx.ghosts = fx.ghosts.filter((g) => g.age < 0.35);
}

/** Whether foe or diver `who` is still in the hurt flash. */
export function flashOf(fx, who) {
  return fx.flash[who] || 0;
}
