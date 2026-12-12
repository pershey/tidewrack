// Everything drawn in Tidewrack is drawn here with canvas paths: no image files. The sea, the
// diver, eight foe bodies (tinted per foe), intent icons, room glyphs and card pictures.
import { litSprite } from './texture.js';
import { sprite } from './sprites.js';
import { COLORS } from './theme.js';

const TAU = Math.PI * 2;

function brassGradient(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
  g.addColorStop(0, '#fff2c0');
  g.addColorStop(0.35, '#e2b25a');
  g.addColorStop(0.75, '#9a6a24');
  g.addColorStop(1, '#4a300e');
  return g;
}

function suitGradient(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, '#5f8f8c');
  g.addColorStop(0.5, '#33605f');
  g.addColorStop(1, '#173233');
  return g;
}

/** The diver's figure: canvas suit, brass corselet and helmet, air tank, harpoon gun. */
function paintDiver(ctx, t) {
  // air tank on the back
  ctx.fillStyle = suitGradient(ctx, -70, -150, -30, -40);
  ctx.beginPath();
  ctx.ellipse(-50, -100, 20, 52, -0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#7d8c8f';
  ctx.fillRect(-58, -158, 16, 10);
  // hose from tank to helmet
  ctx.strokeStyle = '#2e3a3c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-50, -150);
  ctx.bezierCurveTo(-62, -195, -28, -205, -18, -172);
  ctx.stroke();
  ctx.strokeStyle = '#4c5d60';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  // legs and weighted boots
  ctx.fillStyle = suitGradient(ctx, -30, -60, 30, 0);
  ctx.beginPath();
  ctx.roundRect(-34, -58, 28, 54, 8);
  ctx.roundRect(6, -58, 28, 54, 8);
  ctx.fill();
  for (const bx of [-40, 2]) {
    ctx.fillStyle = '#3b2a1a';
    ctx.beginPath();
    ctx.roundRect(bx, -12, 40, 16, 5);
    ctx.fill();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(bx + 2, -12, 36, 4);
  }
  // body
  ctx.fillStyle = suitGradient(ctx, -40, -150, 40, -40);
  ctx.beginPath();
  ctx.ellipse(0, -92, 46, 56, 0, 0, TAU);
  ctx.fill();
  // belt with lead weights
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(-44, -66, 88, 14);
  ctx.fillStyle = '#6b7478';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(-38 + i * 17, -68, 11, 18);
  // brass corselet over the shoulders
  ctx.fillStyle = brassGradient(ctx, -6, -150, 70);
  ctx.beginPath();
  ctx.ellipse(0, -138, 54, 24, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#5a3c12';
  for (let i = 0; i < 8; i += 1) {
    const a = Math.PI + (i / 7) * Math.PI;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 44, -134 + Math.sin(a) * -16, 2.6, 0, TAU);
    ctx.fill();
  }
  // arm and harpoon gun
  ctx.fillStyle = suitGradient(ctx, 20, -130, 70, -80);
  ctx.beginPath();
  ctx.ellipse(40, -100, 16, 34, -0.9, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(62, -92);
  ctx.rotate(-0.12 + Math.sin(t * 1.3) * 0.03);
  ctx.fillStyle = '#4a3420';
  ctx.fillRect(-14, -6, 34, 14);
  ctx.fillStyle = '#9aa3a6';
  ctx.fillRect(14, -4, 70, 7);
  ctx.fillStyle = '#d8dcdc';
  ctx.beginPath();
  ctx.moveTo(84, -9);
  ctx.lineTo(104, -1);
  ctx.lineTo(84, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = brassGradient(ctx, 16, 0, 10);
  ctx.beginPath();
  ctx.arc(16, 0, 7, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#5b4a36';
  ctx.beginPath();
  ctx.arc(58, -86, 11, 0, TAU);
  ctx.fill();
  // helmet
  ctx.fillStyle = brassGradient(ctx, 0, -172, 50);
  ctx.beginPath();
  ctx.arc(4, -172, 44, 0, TAU);
  ctx.fill();
  // front porthole
  ctx.fillStyle = brassGradient(ctx, 18, -172, 30);
  ctx.beginPath();
  ctx.arc(18, -170, 27, 0, TAU);
  ctx.fill();
  const glass = ctx.createRadialGradient(14, -178, 2, 18, -170, 21);
  glass.addColorStop(0, '#5fd4e6');
  glass.addColorStop(0.6, '#0f4250');
  glass.addColorStop(1, '#061a20');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(18, -170, 20, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,24,6,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-2, -170);
  ctx.lineTo(38, -170);
  ctx.moveTo(18, -190);
  ctx.lineTo(18, -150);
  ctx.stroke();
  ctx.fillStyle = 'rgba(230,255,255,0.7)';
  ctx.beginPath();
  ctx.ellipse(10, -180, 6, 3, -0.6, 0, TAU);
  ctx.fill();
  // side porthole and bolts
  ctx.fillStyle = '#0c2a32';
  ctx.beginPath();
  ctx.arc(-24, -176, 8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#5a3c12';
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * TAU;
    ctx.beginPath();
    ctx.arc(18 + Math.cos(a) * 24, -170 + Math.sin(a) * 24, 2, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#7a5520';
  ctx.fillRect(-6, -222, 18, 10);
}

/** The diver, standing on y, with bubbles rising from the helmet's valve. */
export function drawDiver(ctx, x, y, t, flash = 0) {
  const bob = Math.sin(t * 2) * 3;
  const ground = ctx.createRadialGradient(x, y + 2, 4, x, y + 2, 80);
  ground.addColorStop(0, 'rgba(0,0,0,0.5)');
  ground.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 80, 14, 0, 0, TAU);
  ctx.fill();
  const painted = sprite('diver');
  if (painted) {
    const h = 244;
    const w = painted.width * h / painted.height;
    ctx.save();
    ctx.shadowColor = 'rgba(150,240,235,0.7)';
    ctx.shadowBlur = 16;
    ctx.drawImage(painted, x + 22 - w / 2, y + bob - h + 8, w, h);
    ctx.restore();
  } else {
    litSprite(ctx, x, y + bob, { x: -80, y: -230, w: 200, h: 236 }, 'rgba(190,255,250,1)', (g) => paintDiver(g, t));
  }
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(210,250,255,0.55)';
  for (let i = 0; i < 5; i += 1) {
    const by = -226 - ((t * 38 + i * 34) % 170);
    ctx.beginPath();
    ctx.arc(4 + Math.sin(t * 3 + i) * 7, by, 2.5 + (i % 3) * 1.5, 0, TAU);
    ctx.fill();
  }
  if (flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,70,70,${flash * 0.55})`;
    ctx.beginPath();
    ctx.ellipse(10, -110, 70, 118, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function hsl(h, s, l, a = 1) {
  return `hsla(${h}, ${s}%, ${l}%, ${a})`;
}

function eye(ctx, x, y, r, glow) {
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#100808';
  ctx.beginPath();
  ctx.arc(x + r * 0.2, y, r * 0.45, 0, TAU);
  ctx.fill();
}

const PLANS = {
  jelly(ctx, s, h, t) {
    ctx.strokeStyle = hsl(h, 70, 70, 0.7);
    ctx.lineWidth = s * 0.04;
    for (let i = 0; i < 6; i += 1) {
      const x = -s * 0.32 + i * s * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, -s * 0.5);
      for (let k = 1; k <= 6; k += 1) ctx.lineTo(x + Math.sin(t * 2 + i + k) * s * 0.06, -s * 0.5 + k * s * 0.09);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(0, -s * 0.85, s * 0.05, 0, -s * 0.7, s * 0.5);
    g.addColorStop(0, hsl(h, 90, 85, 0.95));
    g.addColorStop(1, hsl(h, 70, 45, 0.85));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.62, s * 0.45, s * 0.38, 0, Math.PI, 0);
    ctx.quadraticCurveTo(0, -s * 0.42, -s * 0.45, -s * 0.62);
    ctx.fill();
    ctx.fillStyle = hsl(h, 100, 90, 0.9);
    ctx.beginPath();
    ctx.arc(0, -s * 0.78, s * 0.09, 0, TAU);
    ctx.fill();
    eye(ctx, -s * 0.15, -s * 0.62, s * 0.05, '#fff6c0');
    eye(ctx, s * 0.15, -s * 0.62, s * 0.05, '#fff6c0');
  },
  crab(ctx, s, h, t) {
    ctx.strokeStyle = hsl(h, 55, 35);
    ctx.lineWidth = s * 0.05;
    for (let i = 0; i < 3; i += 1) {
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * s * 0.2, -s * 0.25);
        ctx.lineTo(side * (s * 0.42 + i * s * 0.06), -s * 0.18 + i * s * 0.02);
        ctx.lineTo(side * (s * 0.48 + i * s * 0.06), 0);
        ctx.stroke();
      }
    }
    const g = ctx.createLinearGradient(0, -s * 0.6, 0, -s * 0.1);
    g.addColorStop(0, hsl(h, 75, 60));
    g.addColorStop(1, hsl(h, 65, 32));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.3, s * 0.42, s * 0.24, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = hsl(h, 60, 75, 0.6);
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(i * s * 0.14, -s * 0.3, s * 0.1, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    const snap = Math.sin(t * 3) * 0.15;
    for (const side of [-1, 1]) {
      ctx.fillStyle = hsl(h, 70, 50);
      ctx.save();
      ctx.translate(side * s * 0.45, -s * 0.5);
      ctx.rotate(side * (0.3 + snap));
      ctx.beginPath();
      ctx.ellipse(0, 0, s * 0.16, s * 0.11, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = hsl(h, 60, 30);
      ctx.beginPath();
      ctx.moveTo(side * s * 0.05, -s * 0.02);
      ctx.lineTo(side * s * 0.2, -s * 0.12);
      ctx.lineTo(side * s * 0.12, s * 0.02);
      ctx.fill();
      ctx.restore();
    }
    eye(ctx, -s * 0.1, -s * 0.55, s * 0.05, '#fff0a0');
    eye(ctx, s * 0.1, -s * 0.55, s * 0.05, '#fff0a0');
  },
  eel(ctx, s, h, t) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the body rises from a coil on the seabed to the head
    const points = [];
    for (let i = 0; i <= 28; i += 1) {
      const u = i / 28;
      const x = -s * 0.6 + u * s * 1.0;
      const lift = u < 0.3 ? -s * 0.04 - Math.sin(u / 0.3 * Math.PI) * s * 0.1 : -s * 0.04 - (u - 0.3) / 0.7 * s * 0.56;
      const y = lift + Math.sin(u * 8 + t * 3) * s * 0.08 * (1 - u * 0.5);
      points.push([x, y, u]);
    }
    const stroke = (color, width, dy = 0) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y + dy) : ctx.lineTo(x, y + dy)));
      ctx.stroke();
    };
    // dorsal spines along the back
    ctx.fillStyle = hsl(h + 15, 70, 38);
    for (let i = 3; i < points.length - 3; i += 2) {
      const [x, y, u] = points[i];
      const len = s * (0.05 + 0.05 * Math.sin(u * Math.PI));
      ctx.beginPath();
      ctx.moveTo(x - s * 0.03, y - s * 0.06);
      ctx.lineTo(x + s * 0.01, y - s * 0.07 - len);
      ctx.lineTo(x + s * 0.04, y - s * 0.05);
      ctx.fill();
    }
    stroke(hsl(h, 55, 24), s * 0.2);
    stroke(hsl(h, 65, 46), s * 0.15);
    stroke(hsl(h + 25, 80, 72, 0.85), s * 0.05, s * 0.04);
    // glowing spots
    ctx.fillStyle = hsl(h + 40, 100, 75, 0.9);
    for (let i = 2; i < points.length - 2; i += 3) {
      const [x, y] = points[i];
      ctx.beginPath();
      ctx.arc(x, y - s * 0.025, s * 0.016, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = hsl(h, 65, 45);
    ctx.beginPath();
    ctx.ellipse(s * 0.42, -s * 0.62, s * 0.16, s * 0.12, -0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(s * 0.46 + i * s * 0.03, -s * 0.56);
      ctx.lineTo(s * 0.475 + i * s * 0.03, -s * 0.52);
      ctx.lineTo(s * 0.49 + i * s * 0.03, -s * 0.56);
      ctx.fill();
    }
    eye(ctx, s * 0.44, -s * 0.68, s * 0.045, '#ffe066');
  },
  urchin(ctx, s, h, t) {
    ctx.strokeStyle = hsl(h, 50, 30);
    ctx.lineWidth = s * 0.025;
    for (let i = 0; i < 28; i += 1) {
      const a = i / 28 * TAU + Math.sin(t + i) * 0.05;
      const len = s * (0.42 + (i % 3) * 0.06);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.2, -s * 0.4 + Math.sin(a) * s * 0.2);
      ctx.lineTo(Math.cos(a) * len, -s * 0.4 + Math.sin(a) * len);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(-s * 0.08, -s * 0.48, 4, 0, -s * 0.4, s * 0.28);
    g.addColorStop(0, hsl(h, 70, 65));
    g.addColorStop(1, hsl(h, 60, 25));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -s * 0.4, s * 0.27, 0, TAU);
    ctx.fill();
    eye(ctx, -s * 0.09, -s * 0.42, s * 0.06, '#ff5d5d');
    eye(ctx, s * 0.09, -s * 0.42, s * 0.06, '#ff5d5d');
  },
  angler(ctx, s, h, t) {
    ctx.strokeStyle = hsl(h, 40, 60);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, -s * 0.72);
    ctx.quadraticCurveTo(-s * 0.2, -s * 1.05, -s * 0.42, -s * 0.9);
    ctx.stroke();
    const glow = ctx.createRadialGradient(-s * 0.42, -s * 0.9, 2, -s * 0.42, -s * 0.9, s * 0.16);
    glow.addColorStop(0, 'rgba(255,250,190,1)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(-s * 0.42, -s * 0.9, s * (0.14 + Math.sin(t * 4) * 0.02), 0, TAU);
    ctx.fill();
    const g = ctx.createLinearGradient(0, -s * 0.8, 0, -s * 0.05);
    g.addColorStop(0, hsl(h, 40, 40));
    g.addColorStop(1, hsl(h, 50, 16));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.4, s * 0.48, s * 0.34, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#12070a';
    ctx.beginPath();
    ctx.ellipse(-s * 0.26, -s * 0.3, s * 0.2, s * 0.13, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f3efe0';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.42 + i * s * 0.06, -s * 0.4);
      ctx.lineTo(-s * 0.39 + i * s * 0.06, -s * 0.3);
      ctx.lineTo(-s * 0.36 + i * s * 0.06, -s * 0.4);
      ctx.fill();
    }
    ctx.fillStyle = hsl(h, 45, 30);
    ctx.beginPath();
    ctx.moveTo(s * 0.44, -s * 0.4);
    ctx.lineTo(s * 0.7, -s * 0.62 + Math.sin(t * 3) * s * 0.05);
    ctx.lineTo(s * 0.7, -s * 0.18 + Math.sin(t * 3) * s * 0.05);
    ctx.fill();
    eye(ctx, -s * 0.12, -s * 0.55, s * 0.07, '#d6ff7a');
  },
  squid(ctx, s, h, t) {
    ctx.strokeStyle = hsl(h, 55, 45);
    ctx.lineCap = 'round';
    ctx.lineWidth = s * 0.05;
    for (let i = 0; i < 7; i += 1) {
      const x0 = -s * 0.2 + i * s * 0.066;
      ctx.beginPath();
      ctx.moveTo(x0, -s * 0.35);
      ctx.quadraticCurveTo(x0 + Math.sin(t * 2 + i) * s * 0.15, -s * 0.15, x0 + Math.sin(t * 2.4 + i * 2) * s * 0.2, 0);
      ctx.stroke();
    }
    const g = ctx.createLinearGradient(0, -s, 0, -s * 0.3);
    g.addColorStop(0, hsl(h, 60, 62));
    g.addColorStop(1, hsl(h, 55, 30));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.0);
    ctx.quadraticCurveTo(s * 0.32, -s * 0.6, s * 0.24, -s * 0.34);
    ctx.lineTo(-s * 0.24, -s * 0.34);
    ctx.quadraticCurveTo(-s * 0.32, -s * 0.6, 0, -s * 1.0);
    ctx.fill();
    eye(ctx, -s * 0.1, -s * 0.48, s * 0.06, '#c9b6ff');
    eye(ctx, s * 0.1, -s * 0.48, s * 0.06, '#c9b6ff');
  },
  ray(ctx, s, h, t) {
    const flap = Math.sin(t * 2.5) * s * 0.12;
    const g = ctx.createLinearGradient(0, -s * 0.7, 0, -s * 0.2);
    g.addColorStop(0, hsl(h, 70, 55));
    g.addColorStop(1, hsl(h, 60, 22));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.7);
    ctx.quadraticCurveTo(s * 0.4, -s * 0.6, s * 0.62, -s * 0.42 + flap);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.3, 0, -s * 0.18);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.3, -s * 0.62, -s * 0.42 + flap);
    ctx.quadraticCurveTo(-s * 0.4, -s * 0.6, 0, -s * 0.7);
    ctx.fill();
    ctx.strokeStyle = hsl(h, 80, 70, 0.8);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.18);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.05, -s * 0.05, s * 0.02);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,190,90,0.8)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.arc(-s * 0.3 + i * s * 0.15, -s * 0.45, s * 0.025, 0, TAU);
      ctx.fill();
    }
    eye(ctx, -s * 0.1, -s * 0.55, s * 0.045, '#ffb347');
    eye(ctx, s * 0.1, -s * 0.55, s * 0.045, '#ffb347');
  },
  diver(ctx, s, h, t) {
    ctx.fillStyle = hsl(h, 25, 22);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.35, s * 0.34, s * 0.38, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = hsl(h, 30, 40);
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.45);
    ctx.lineTo(s * 0.55, -s * 0.2 + Math.sin(t * 2) * s * 0.05);
    ctx.stroke();
    // a hanging bell on a chain
    ctx.strokeStyle = '#8a8a7a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s * 0.55, -s * 0.2);
    ctx.lineTo(s * 0.58, -s * 0.05);
    ctx.stroke();
    ctx.fillStyle = hsl(h + 20, 60, 45);
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.02);
    ctx.quadraticCurveTo(s * 0.58, -s * 0.14, s * 0.66, s * 0.02);
    ctx.fill();
    const g = ctx.createRadialGradient(-s * 0.05, -s * 0.85, 3, 0, -s * 0.78, s * 0.3);
    g.addColorStop(0, hsl(h, 45, 70));
    g.addColorStop(1, hsl(h, 50, 22));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -s * 0.78, s * 0.27, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#071015';
    ctx.beginPath();
    ctx.arc(-s * 0.04, -s * 0.78, s * 0.14, 0, TAU);
    ctx.fill();
    eye(ctx, -s * 0.08, -s * 0.8, s * 0.035, hsl(h, 100, 70));
    eye(ctx, s * 0.02, -s * 0.8, s * 0.035, hsl(h, 100, 70));
  },
};

/** A foe, centred at x, standing on y, `s` pixels tall. Bosses wear a crown of barnacles. */
export function drawFoe(ctx, foe, x, y, s, t, flash = 0) {
  const bob = Math.sin(t * 1.7 + foe.uid) * 4;
  const shadow = ctx.createRadialGradient(x, y + 2, 4, x, y + 2, s * 0.55);
  shadow.addColorStop(0, 'rgba(0,0,0,0.5)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, s * 0.55, s * 0.09, 0, 0, TAU);
  ctx.fill();
  if (foe.boss || foe.elite) {
    // a menacing glow behind elites and bosses
    const aura = ctx.createRadialGradient(x, y - s * 0.5, s * 0.1, x, y - s * 0.5, s * 0.8);
    aura.addColorStop(0, hsl(foe.hue, 90, 55, foe.boss ? 0.35 : 0.22));
    aura.addColorStop(1, hsl(foe.hue, 90, 55, 0));
    ctx.fillStyle = aura;
    ctx.fillRect(x - s, y - s * 1.4, s * 2, s * 1.5);
  }
  const painted = sprite(`foe-${foe.id}`);
  if (painted) {
    const k = Math.min((s * 1.7) / painted.width, (s * 1.02) / painted.height);
    const w = painted.width * k;
    const h = painted.height * k;
    ctx.save();
    ctx.shadowColor = hsl(foe.hue, 90, 65, 0.75);
    ctx.shadowBlur = 16;
    ctx.drawImage(painted, x - w / 2, y + bob - h + s * 0.06, w, h);
    ctx.restore();
    if (flash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = flash * 0.7;
      ctx.drawImage(painted, x - w / 2, y + bob - h + s * 0.06, w, h);
      ctx.restore();
    }
    return;
  }
  litSprite(ctx, x, y + bob, { x: -s * 0.8, y: -s * 1.15, w: s * 1.6, h: s * 1.2 }, hsl(foe.hue, 100, 85, 1), (g) => (PLANS[foe.plan] || PLANS.jelly)(g, s, foe.hue, t));
  ctx.save();
  ctx.translate(x, y + bob);
  if (foe.boss) {
    ctx.fillStyle = COLORS.brass;
    const top = foe.plan === 'squid' ? -s * 1.02 : foe.plan === 'eel' ? -s * 0.8 : -s * 0.98;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.06 - s * 0.03 + (foe.plan === 'eel' ? s * 0.42 : 0), top + s * 0.08);
      ctx.lineTo(i * s * 0.06 + (foe.plan === 'eel' ? s * 0.42 : 0), top - (i % 2 === 0 ? s * 0.1 : s * 0.06));
      ctx.lineTo(i * s * 0.06 + s * 0.03 + (foe.plan === 'eel' ? s * 0.42 : 0), top + s * 0.08);
      ctx.fill();
    }
  }
  if (flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,255,255,${flash * 0.5})`;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.45, s * 0.5, s * 0.5, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Icons used by intents, statuses and buttons. `kind`: attack, block, buff, debuff, curse, heal, energy, deck, discard. */
export function drawIcon(ctx, kind, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (kind) {
    case 'attack': // a harpoon tip
      ctx.rotate(-Math.PI / 4);
      ctx.fillRect(-r * 0.12, -r * 0.2, r * 0.24, r * 1.1);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.0);
      ctx.lineTo(r * 0.45, -r * 0.15);
      ctx.lineTo(-r * 0.45, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      break;
    case 'block':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.85, -r * 0.6);
      ctx.lineTo(r * 0.7, r * 0.3);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.7, r * 0.3);
      ctx.lineTo(-r * 0.85, -r * 0.6);
      ctx.closePath();
      ctx.fill();
      break;
    case 'buff':
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.8, 0);
      ctx.lineTo(r * 0.3, 0);
      ctx.lineTo(r * 0.3, r);
      ctx.lineTo(-r * 0.3, r);
      ctx.lineTo(-r * 0.3, 0);
      ctx.lineTo(-r * 0.8, 0);
      ctx.closePath();
      ctx.fill();
      break;
    case 'debuff':
      ctx.beginPath();
      ctx.moveTo(0, r);
      ctx.lineTo(r * 0.8, 0);
      ctx.lineTo(r * 0.3, 0);
      ctx.lineTo(r * 0.3, -r);
      ctx.lineTo(-r * 0.3, -r);
      ctx.lineTo(-r * 0.3, 0);
      ctx.lineTo(-r * 0.8, 0);
      ctx.closePath();
      ctx.fill();
      break;
    case 'curse': // a skull-ish blot
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r * 0.75, 0, TAU);
      ctx.fill();
      ctx.fillRect(-r * 0.45, r * 0.3, r * 0.9, r * 0.5);
      ctx.fillStyle = '#12061f';
      ctx.beginPath();
      ctx.arc(-r * 0.28, -r * 0.2, r * 0.2, 0, TAU);
      ctx.arc(r * 0.28, -r * 0.2, r * 0.2, 0, TAU);
      ctx.fill();
      break;
    case 'heal':
      ctx.fillRect(-r * 0.25, -r * 0.85, r * 0.5, r * 1.7);
      ctx.fillRect(-r * 0.85, -r * 0.25, r * 1.7, r * 0.5);
      break;
    case 'energy': // a lightning bolt
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r);
      ctx.lineTo(-r * 0.55, r * 0.15);
      ctx.lineTo(-r * 0.05, r * 0.15);
      ctx.lineTo(-r * 0.2, r);
      ctx.lineTo(r * 0.55, -r * 0.15);
      ctx.lineTo(r * 0.05, -r * 0.15);
      ctx.closePath();
      ctx.fill();
      break;
    case 'gear':
      ctx.lineWidth = r * 0.3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 8; i += 1) {
        const a = i / 8 * TAU;
        ctx.fillRect(Math.cos(a) * r * 0.85 - r * 0.15, Math.sin(a) * r * 0.85 - r * 0.15, r * 0.3, r * 0.3);
      }
      break;
    default:
      ctx.font = `700 ${r * 1.6}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 0);
  }
  ctx.restore();
}

export const INTENT_COLORS = { attack: '#ff6b57', block: '#6fb6ff', buff: '#ffb347', debuff: '#b48cff', curse: '#c070ff', heal: '#6ee39a', unknown: '#cccccc' };

/** Room glyph for the map: fight, elite, rest, shop, event, boss. */
export function drawRoomGlyph(ctx, kind, x, y, r) {
  const colors = { fight: '#ff8a6a', elite: '#ff4f6d', rest: '#6ee39a', shop: '#ffd34d', event: '#7fd8ff', boss: '#ff3355' };
  const color = colors[kind] || '#ffffff';
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#081a24';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  const g = r * 0.55;
  if (kind === 'fight') drawIcon(ctx, 'attack', 0, g * 0.1, g, color);
  else if (kind === 'elite') {
    drawIcon(ctx, 'attack', -g * 0.35, g * 0.1, g * 0.8, color);
    drawIcon(ctx, 'attack', g * 0.35, g * 0.1, g * 0.8, color);
  } else if (kind === 'rest') {
    ctx.beginPath();
    ctx.moveTo(0, -g);
    ctx.quadraticCurveTo(g * 0.8, 0, 0, g);
    ctx.quadraticCurveTo(-g * 0.8, 0, 0, -g);
    ctx.fill();
  } else if (kind === 'shop') {
    ctx.beginPath();
    ctx.arc(0, 0, g * 0.8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#081a24';
    ctx.font = `800 ${g * 1.2}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, g * 0.05);
  } else if (kind === 'event') {
    ctx.font = `800 ${g * 1.8}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, g * 0.1);
  } else if (kind === 'boss') drawIcon(ctx, 'curse', 0, 0, g, color);
  ctx.restore();
  return color;
}

/** The picture in a card's art box, chosen by its first effect and suit. */
export function drawCardArt(ctx, def, x, y, w, h, tint) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  // the water behind the motif: suit-tinted depth, a glow, light shafts and bubbles
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, tint.color);
  g.addColorStop(0.25, tint.dark);
  g.addColorStop(1, '#03070a');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const cx = x + w / 2;
  const cy = y + h / 2 + 7;
  const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, h * 0.75);
  halo.addColorStop(0, tint.color);
  halo.addColorStop(0.35, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = sprite(`card-${def.id}`) ? 0 : 0.16;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * 40, y);
    ctx.lineTo(x + 26 + i * 40, y);
    ctx.lineTo(x + 50 + i * 40, y + h);
    ctx.lineTo(x + 34 + i * 40, y + h);
    ctx.fill();
  }
  ctx.globalAlpha = 0.5;
  let seed = 0;
  for (const ch of def.id) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
  for (let i = 0; i < 6; i += 1) {
    const bx = x + ((seed * (i + 3) * 17) % w);
    const by = y + ((seed * (i + 7) * 13) % h);
    ctx.strokeStyle = 'rgba(220,250,255,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(bx, by, 1.5 + (i % 3), 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const r = Math.min(w, h) * 0.42;
  ctx.shadowColor = tint.color;
  ctx.shadowBlur = 16;
  const painted = sprite(`card-${def.id}`);
  if (painted) {
    const k = Math.min((w * 0.9) / painted.width, (h * 0.96) / painted.height);
    ctx.shadowBlur = 10;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.drawImage(painted, cx - painted.width * k / 2, y + h / 2 - painted.height * k / 2 + 3, painted.width * k, painted.height * k);
  } else {
    paintMotif(ctx, def, cx, cy, r, tint);
  }
  ctx.restore();
  // a thin dark inner edge so the picture sits behind the frame
  ctx.save();
  const edge = ctx.createRadialGradient(cx, cy, h * 0.3, cx, cy, w * 0.7);
  edge.addColorStop(0, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = edge;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function metal(ctx, x0, y0, x1, y1, light, dark) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, light);
  g.addColorStop(0.5, dark);
  g.addColorStop(1, light);
  return g;
}

/** The motif in a card's picture: what the card does, drawn as an object. */
function paintMotif(ctx, def, cx, cy, r, tint) {
  const ops = def.play.map((e) => e[0]);
  const has = (op) => ops.includes(op);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (def.type === 'curse') {
    if (def.id === 'leak') {
      for (let i = 0; i < 3; i += 1) {
        ctx.fillStyle = metal(ctx, cx - r, cy, cx + r, cy, '#d2b8ff', '#6a3cc0');
        ctx.beginPath();
        const dx = cx - r * 0.6 + i * r * 0.6;
        const dy = cy - r * 0.3 + (i % 2) * r * 0.4;
        ctx.moveTo(dx, dy - r * 0.5);
        ctx.quadraticCurveTo(dx + r * 0.35, dy + r * 0.1, dx, dy + r * 0.3);
        ctx.quadraticCurveTo(dx - r * 0.35, dy + r * 0.1, dx, dy - r * 0.5);
        ctx.fill();
      }
    } else if (def.id === 'barnacle') {
      for (let i = 0; i < 5; i += 1) {
        const bx = cx - r * 0.8 + i * r * 0.4;
        const by = cy + r * 0.3 - (i % 2) * r * 0.4;
        ctx.fillStyle = metal(ctx, bx - 10, by, bx + 10, by, '#e8dcf5', '#7a5aa0');
        ctx.beginPath();
        ctx.moveTo(bx - r * 0.25, by + r * 0.2);
        ctx.lineTo(bx - r * 0.12, by - r * 0.3);
        ctx.lineTo(bx + r * 0.12, by - r * 0.3);
        ctx.lineTo(bx + r * 0.25, by + r * 0.2);
        ctx.closePath();
        ctx.fill();
      }
    } else if (def.id === 'undertow') {
      ctx.strokeStyle = '#c9a8ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let a = 0; a < 14; a += 0.2) ctx.lineTo(cx + Math.cos(a) * a * r * 0.07, cy + Math.sin(a) * a * r * 0.05);
      ctx.stroke();
    } else {
      drawIcon(ctx, 'curse', cx, cy, r * 0.95, '#c9a8ff');
      ctx.fillStyle = 'rgba(180,90,40,0.8)';
      for (let i = 0; i < 8; i += 1) ctx.fillRect(cx - r + ((i * 37) % (r * 2)), cy - r * 0.8 + ((i * 23) % (r * 1.6)), 4, 3);
    }
    return;
  }
  if (has('block') || has('keepBlock')) {
    ctx.fillStyle = metal(ctx, cx - r, cy - r, cx + r, cy + r, '#e9f3f7', '#5f7c88');
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.85, cy - r * 0.62);
    ctx.lineTo(cx + r * 0.7, cy + r * 0.3);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.7, cy + r * 0.3);
    ctx.lineTo(cx - r * 0.85, cy - r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = tint.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = tint.color;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.1, r * 0.22, 0, TAU);
    ctx.fill();
    if (has('might')) drawIcon(ctx, 'buff', cx + r * 0.9, cy + r * 0.4, r * 0.4, '#ffb347');
    return;
  }
  if (has('draw') && !has('hit')) {
    for (let i = 2; i >= 0; i -= 1) {
      ctx.save();
      ctx.translate(cx + (i - 1) * r * 0.45, cy + r * 0.15);
      ctx.rotate((i - 1) * 0.3);
      ctx.fillStyle = i === 1 ? tint.color : 'rgba(240,248,250,0.85)';
      ctx.fillRect(-r * 0.4, -r * 0.65, r * 0.8, r * 1.2);
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(-r * 0.4, -r * 0.65, r * 0.8, r * 1.2);
      ctx.restore();
    }
    if (has('energy')) drawIcon(ctx, 'energy', cx + r * 0.9, cy - r * 0.4, r * 0.45, '#ffe066');
    return;
  }
  if (has('energy') || has('might')) {
    const orb = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, 2, cx, cy, r);
    orb.addColorStop(0, '#fffbe0');
    orb.addColorStop(0.4, has('might') ? '#ff9a3d' : '#ffd34d');
    orb.addColorStop(1, 'rgba(160,60,0,0.2)');
    ctx.fillStyle = orb;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.85, 0, TAU);
    ctx.fill();
    drawIcon(ctx, has('might') ? 'buff' : 'energy', cx, cy, r * 0.6, '#3a1a00');
    return;
  }
  if (has('heal')) {
    ctx.fillStyle = 'rgba(170,255,210,0.35)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.9, 0, TAU);
    ctx.fill();
    drawIcon(ctx, 'heal', cx, cy, r * 0.6, '#6ee39a');
    return;
  }
  if (has('freeze') || has('freezeAll')) {
    ctx.strokeStyle = '#dff8ff';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * TAU;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.moveTo(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6);
      ctx.lineTo(cx + Math.cos(a + 0.4) * r * 0.85, cy + Math.sin(a + 0.4) * r * 0.85);
      ctx.stroke();
    }
    return;
  }
  if (has('weakAll')) {
    ctx.fillStyle = 'rgba(210,200,230,0.5)';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - r * 0.7 + (i % 3) * r * 0.7, cy - r * 0.3 + Math.floor(i / 3) * r * 0.6, r * 0.45, 0, TAU);
      ctx.fill();
    }
    return;
  }
  if (has('flingHand')) {
    drawIcon(ctx, 'curse', cx - r * 0.3, cy + r * 0.1, r * 0.7, '#c9a8ff');
    drawIcon(ctx, 'attack', cx + r * 0.5, cy - r * 0.2, r * 0.6, tint.color);
    return;
  }
  // attacks: harpoons, more of them for multi-hit and all-foe cards, flames for scald
  const count = has('hits') ? Math.min(3, def.play[0][2]) : has('hitAll') ? 3 : 1;
  for (let i = 0; i < count; i += 1) {
    const off = (i - (count - 1) / 2) * r * 0.55;
    ctx.save();
    ctx.translate(cx + off, cy + Math.abs(off) * 0.3);
    ctx.rotate(-Math.PI / 4 + (count > 1 ? (i - 1) * 0.18 : 0));
    const len = r * (count > 1 ? 1.5 : 1.9);
    ctx.fillStyle = metal(ctx, -4, 0, 4, 0, '#c8a066', '#5a3a18');
    ctx.fillRect(-3, -len * 0.25, 6, len * 0.85);
    ctx.fillStyle = metal(ctx, -r * 0.3, 0, r * 0.3, 0, '#ffffff', '#8a9aa0');
    ctx.beginPath();
    ctx.moveTo(0, -len * 0.62);
    ctx.lineTo(r * 0.24, -len * 0.22);
    ctx.lineTo(0, -len * 0.3);
    ctx.lineTo(-r * 0.24, -len * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (has('scald') || def.suit === 'ember') {
    ctx.fillStyle = 'rgba(255,150,60,0.85)';
    for (let i = 0; i < 3; i += 1) {
      const fx = cx - r * 0.6 + i * r * 0.6;
      const fy = cy + r * 0.8;
      ctx.beginPath();
      ctx.moveTo(fx - r * 0.18, fy);
      ctx.quadraticCurveTo(fx - r * 0.2, fy - r * 0.4, fx, fy - r * 0.6);
      ctx.quadraticCurveTo(fx + r * 0.2, fy - r * 0.4, fx + r * 0.18, fy);
      ctx.fill();
    }
  }
}
