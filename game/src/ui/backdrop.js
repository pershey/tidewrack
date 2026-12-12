// The painted backdrops of the three depths, baked once each into an offscreen canvas: a lit
// water column, far silhouettes, a middle layer of scenery and the seabed the fighters stand on.
// Each frame adds what moves: light shafts, drifting motes, caustic shimmer and a vignette.
import { GROUND_Y } from './layout.js';
import { BACKDROP_NAMES, sprite } from './sprites.js';
import { baked, clouds, grain, vignette } from './texture.js';
import { H, W } from './theme.js';

const TAU = Math.PI * 2;

const PALETTES = [
  { top: '#3aa3b5', mid: '#145a6e', low: '#062733', far: 'rgba(10,60,78,0.85)', near: '#0b3b48', sand: ['#c9b37e', '#6e5f3c'], light: 'rgba(200,250,255,', mote: 'rgba(220,250,255,' },
  { top: '#2c7a66', mid: '#0f3f3a', low: '#03171a', far: 'rgba(8,44,40,0.9)', near: '#0a2b27', sand: ['#6f7a55', '#2b3322'], light: 'rgba(170,255,210,', mote: 'rgba(190,255,220,' },
  { top: '#7a3a22', mid: '#3a1810', low: '#0d0607', far: 'rgba(40,14,10,0.9)', near: '#1f0c08', sand: ['#5c3a28', '#21120c'], light: 'rgba(255,150,80,', mote: 'rgba(255,170,90,' },
];

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function waterColumn(g, p) {
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, p.top);
  sky.addColorStop(0.45, p.mid);
  sky.addColorStop(1, p.low);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  // painted cloudiness in the water
  g.save();
  g.globalAlpha = 0.18;
  g.globalCompositeOperation = 'soft-light';
  g.drawImage(clouds(W / 2, H / 2, 11, 90), 0, 0, W, H);
  g.restore();
  g.save();
  g.globalAlpha = 0.10;
  g.drawImage(clouds(W / 2, H / 4, 5, 50), 0, 0, W, H / 2);
  g.restore();
}

function farRocks(g, p, r, yBase, height, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(0, H);
  let x = 0;
  g.lineTo(0, yBase);
  while (x < W) {
    const w = 40 + r() * 120;
    const peak = yBase - r() * height;
    g.quadraticCurveTo(x + w * 0.3, peak, x + w * 0.5, peak + r() * 20);
    g.quadraticCurveTo(x + w * 0.8, yBase - r() * height * 0.4, x + w, yBase - r() * 20);
    x += w;
  }
  g.lineTo(W, H);
  g.closePath();
  g.fill();
}

function arch(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y - h);
  g.quadraticCurveTo(x + w / 2, y - h - w * 0.6, x + w, y - h);
  g.lineTo(x + w, y);
  g.lineTo(x + w - w * 0.22, y);
  g.lineTo(x + w - w * 0.22, y - h * 0.8);
  g.quadraticCurveTo(x + w / 2, y - h * 0.8 - w * 0.35, x + w * 0.22, y - h * 0.8);
  g.lineTo(x + w * 0.22, y);
  g.closePath();
  g.fill();
}

function kelp(g, x, y, height, sway, color, width) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y);
  g.bezierCurveTo(x + sway, y - height * 0.35, x - sway, y - height * 0.7, x + sway * 0.5, y - height);
  g.stroke();
  g.fillStyle = color;
  for (let i = 1; i < 6; i += 1) {
    const t = i / 6;
    const lx = x + Math.sin(t * 5) * sway * 0.6;
    const ly = y - height * t;
    g.beginPath();
    g.ellipse(lx + (i % 2 ? 10 : -10), ly, 12, 4, i % 2 ? 0.6 : -0.6, 0, TAU);
    g.fill();
  }
}

function coral(g, x, y, s, hue) {
  g.strokeStyle = `hsl(${hue}, 55%, 45%)`;
  g.lineCap = 'round';
  const branch = (bx, by, len, ang, depth) => {
    if (depth === 0) return;
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    g.lineWidth = depth * 2.2 * s;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(ex, ey);
    g.stroke();
    branch(ex, ey, len * 0.72, ang - 0.45, depth - 1);
    branch(ex, ey, len * 0.72, ang + 0.4, depth - 1);
  };
  branch(x, y, 26 * s, -Math.PI / 2, 4);
  g.fillStyle = `hsl(${hue + 20}, 70%, 62%)`;
  for (let i = 0; i < 7; i += 1) {
    g.beginPath();
    g.arc(x - 20 * s + i * 7 * s, y - 50 * s - (i % 3) * 10 * s, 3 * s, 0, TAU);
    g.fill();
  }
}

function chimney(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w * 0.15, y - h);
  g.lineTo(x + w * 0.85, y - h);
  g.lineTo(x + w, y);
  g.closePath();
  g.fill();
  g.fillRect(x + w * 0.05, y - h - 12, w * 0.9, 12);
}

function gearShape(g, x, y, r, teeth, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = (i / (teeth * 2)) * TAU;
    const rr = i % 2 === 0 ? r : r * 0.82;
    g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  g.closePath();
  g.fill();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath();
  g.arc(x, y, r * 0.35, 0, TAU);
  g.fill();
  g.globalCompositeOperation = 'source-over';
}

function hull(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y);
  g.quadraticCurveTo(x + w * 0.1, y - h, x + w * 0.5, y - h * 1.05);
  g.lineTo(x + w, y - h * 0.7);
  g.lineTo(x + w * 0.95, y);
  g.closePath();
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.35)';
  g.lineWidth = 3;
  for (let i = 1; i < 6; i += 1) {
    g.beginPath();
    g.moveTo(x + w * 0.12 * i, y);
    g.lineTo(x + w * 0.12 * i + 10, y - h * 0.9);
    g.stroke();
  }
}

function seabed(g, p, r) {
  const y = GROUND_Y;
  const floor = g.createLinearGradient(0, y - 30, 0, H);
  floor.addColorStop(0, p.sand[0]);
  floor.addColorStop(0.35, p.sand[1]);
  floor.addColorStop(1, '#050505');
  g.fillStyle = floor;
  g.beginPath();
  g.moveTo(0, H);
  g.lineTo(0, y - 6);
  for (let x = 0; x <= W; x += 32) g.lineTo(x, y - 10 + Math.sin(x * 0.012) * 8 + Math.sin(x * 0.05) * 3);
  g.lineTo(W, H);
  g.closePath();
  g.fill();
  g.save();
  g.clip();
  g.globalAlpha = 0.35;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(clouds(W / 2, 200, 21, 24), 0, y - 20, W, 400);
  g.globalAlpha = 0.5;
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = g.createPattern(grain(256, 0.25, 9), 'repeat');
  g.fillRect(0, y - 20, W, H - y + 20);
  g.restore();
  // ripples of sand and pebbles
  g.strokeStyle = 'rgba(255,255,255,0.10)';
  g.lineWidth = 2;
  for (let i = 0; i < 14; i += 1) {
    const x = r() * W;
    const yy = y + 8 + r() * 60;
    g.beginPath();
    g.ellipse(x, yy, 30 + r() * 40, 3, 0, Math.PI, TAU);
    g.stroke();
  }
  for (let i = 0; i < 40; i += 1) {
    g.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.3})`;
    g.beginPath();
    g.ellipse(r() * W, y + r() * 80, 2 + r() * 7, 1 + r() * 3, 0, 0, TAU);
    g.fill();
  }
}

function paintDepth(g, depth) {
  const p = PALETTES[depth];
  const r = rng(101 + depth * 17);
  waterColumn(g, p);
  if (depth === 0) {
    // the sunlit surface far above
    const surface = g.createLinearGradient(0, 0, 0, 90);
    surface.addColorStop(0, 'rgba(230,255,255,0.55)');
    surface.addColorStop(1, 'rgba(230,255,255,0)');
    g.fillStyle = surface;
    g.fillRect(0, 0, W, 90);
    farRocks(g, p, r, 330, 140, 'rgba(20,80,98,0.55)');
    arch(g, 760, 400, 190, 170, 'rgba(14,62,76,0.8)');
    farRocks(g, p, r, 380, 90, p.far);
    for (let i = 0; i < 9; i += 1) coral(g, 40 + i * 150 + r() * 40, GROUND_Y - 4, 0.7 + r() * 0.6, [340, 20, 300, 10][i % 4]);
  } else if (depth === 1) {
    for (let i = 0; i < 14; i += 1) kelp(g, r() * W, GROUND_Y + 10, 300 + r() * 260, 30 + r() * 30, 'rgba(10,50,40,0.75)', 10);
    arch(g, 140, 400, 240, 240, 'rgba(18,48,44,0.9)');
    arch(g, 600, 395, 260, 260, 'rgba(14,40,38,0.92)');
    arch(g, 980, 400, 220, 220, 'rgba(18,48,44,0.9)');
    farRocks(g, p, r, 390, 70, p.far);
    for (let i = 0; i < 10; i += 1) kelp(g, 30 + i * 130 + r() * 40, GROUND_Y + 6, 140 + r() * 160, 18 + r() * 20, 'rgba(30,110,70,0.9)', 7);
  } else {
    for (let i = 0; i < 6; i += 1) chimney(g, 60 + i * 220 + r() * 60, 360, 70 + r() * 40, 160 + r() * 140, 'rgba(30,12,10,0.85)');
    gearShape(g, 300, 230, 90, 14, 'rgba(45,18,14,0.8)');
    gearShape(g, 1000, 260, 70, 12, 'rgba(45,18,14,0.8)');
    hull(g, 520, 400, 420, 150, 'rgba(36,16,12,0.92)');
    farRocks(g, p, r, 395, 60, p.far);
  }
  seabed(g, p, r);
  if (depth === 2) {
    // glowing vents in the forge floor
    for (let i = 0; i < 5; i += 1) {
      const x = 80 + i * 260 + r() * 60;
      const glow = g.createRadialGradient(x, GROUND_Y + 30, 2, x, GROUND_Y + 30, 90);
      glow.addColorStop(0, 'rgba(255,140,50,0.55)');
      glow.addColorStop(1, 'rgba(255,80,20,0)');
      g.fillStyle = glow;
      g.fillRect(x - 90, GROUND_Y - 60, 180, 180);
    }
  }
}

/** The sea behind every screen, for depth 0-2, with its moving light. */
export function drawSea(ctx, depth, t) {
  const d = Math.min(2, Math.max(0, depth));
  const p = PALETTES[d];
  const painted = sprite(`bg-${BACKDROP_NAMES[d]}`);
  if (painted) {
    ctx.drawImage(painted, 0, 0, W, H);
    // push the painting back so the figures and the interface read in front of it
    ctx.fillStyle = 'rgba(2, 10, 16, 0.32)';
    ctx.fillRect(0, 0, W, H);
  }
  else ctx.drawImage(baked(`depth${d}`, W, H, (g) => paintDepth(g, d)), 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i += 1) {
    const x = 60 + i * 190 + Math.sin(t * 0.25 + i * 1.7) * 40;
    const a = 0.05 + 0.03 * Math.sin(t * 0.6 + i);
    const shaft = ctx.createLinearGradient(x, 0, x + 160, H * 0.7);
    shaft.addColorStop(0, `${p.light}${a.toFixed(3)})`);
    shaft.addColorStop(1, `${p.light}0)`);
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x - 20, 0);
    ctx.lineTo(x + 40 + (i % 3) * 20, 0);
    ctx.lineTo(x + 230, H * 0.72);
    ctx.lineTo(x + 70, H * 0.72);
    ctx.closePath();
    ctx.fill();
  }
  // caustic shimmer on the seabed
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 97.3 + Math.sin(t * 0.8 + i) * 20) % W;
    const y = GROUND_Y + 6 + (i % 4) * 14;
    ctx.fillStyle = `${p.light}${(0.05 + 0.04 * Math.sin(t * 2 + i)).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 4, 0, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 46; i += 1) {
    const px = (i * 331.7 + t * (5 + (i % 5) * 3)) % W;
    const py = H - ((i * 197.3 + t * (12 + (i % 7) * 4)) % H);
    ctx.fillStyle = `${p.mote}${(0.18 + (i % 4) * 0.07).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, 0.8 + (i % 3) * 0.9, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  vignette(ctx, W, H, 0.55);
}
