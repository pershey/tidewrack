// Everything drawn in Tidewrack is drawn here with canvas paths: no image files. The sea, the
// diver, eight foe bodies (tinted per foe), intent icons, room glyphs and card pictures.
import { COLORS, H, W } from './theme.js';

const TAU = Math.PI * 2;

/** The sea behind every screen: depth-tinted gradient, light shafts, drifting motes, seabed. */
export function drawSea(ctx, depth, t) {
  const tints = [['#0d4a5e', '#062231'], ['#0c3a3a', '#04181c'], ['#3a1c14', '#0b0a10']];
  const [top, bottom] = tints[Math.min(depth, 2)];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i += 1) {
    const x = 120 + i * 210 + Math.sin(t * 0.3 + i) * 30;
    const shaft = ctx.createLinearGradient(x, 0, x + 120, H * 0.7);
    shaft.addColorStop(0, depth === 2 ? 'rgba(255,120,60,0.10)' : 'rgba(140,230,255,0.10)');
    shaft.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x - 30, 0);
    ctx.lineTo(x + 50, 0);
    ctx.lineTo(x + 200, H * 0.75);
    ctx.lineTo(x + 40, H * 0.75);
    ctx.closePath();
    ctx.fill();
  }
  for (let i = 0; i < 40; i += 1) {
    const px = (i * 331.7 + t * (6 + (i % 5) * 3)) % W;
    const py = H - ((i * 197.3 + t * (14 + (i % 7) * 4)) % H);
    ctx.fillStyle = depth === 2 ? 'rgba(255,160,90,0.35)' : 'rgba(200,245,255,0.30)';
    ctx.beginPath();
    ctx.arc(px, py, 1 + (i % 3), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The seabed strip the fighters stand on. */
export function drawSeabed(ctx, y, depth) {
  const g = ctx.createLinearGradient(0, y - 20, 0, y + 60);
  g.addColorStop(0, depth === 2 ? '#3b2418' : '#1f3b3a');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= 1040; x += 40) ctx.lineTo(x, y - 8 + Math.sin(x * 0.03) * 6);
  ctx.lineTo(1040, y + 60);
  ctx.lineTo(0, y + 60);
  ctx.closePath();
  ctx.fill();
  // kelp
  for (let i = 0; i < 7; i += 1) {
    const x = 40 + i * 150 + (i % 2) * 40;
    ctx.strokeStyle = depth === 2 ? 'rgba(120,60,30,0.6)' : 'rgba(40,120,80,0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 14, y - 40, x + 14, y - 70, x - 4, y - 100 - (i % 3) * 20);
    ctx.stroke();
  }
}

/** The diver: brass helmet, porthole glass, air hose. */
export function drawDiver(ctx, x, y, t, flash = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2) * 3);
  // body
  ctx.fillStyle = '#2f4f5a';
  ctx.beginPath();
  ctx.ellipse(0, -60, 44, 58, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3d6470';
  ctx.fillRect(-40, -30, 80, 16);
  // legs and boots
  ctx.fillStyle = '#24404a';
  ctx.fillRect(-34, -14, 24, 14);
  ctx.fillRect(10, -14, 24, 14);
  ctx.fillStyle = '#5a4630';
  ctx.fillRect(-38, -4, 30, 10);
  ctx.fillRect(8, -4, 30, 10);
  // helmet
  const hg = ctx.createRadialGradient(-12, -140, 6, 0, -125, 52);
  hg.addColorStop(0, '#ffe7a8');
  hg.addColorStop(0.5, COLORS.brass);
  hg.addColorStop(1, COLORS.brassDark);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, -125, 46, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1b2b33';
  ctx.beginPath();
  ctx.arc(8, -125, 24, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#ffeab0';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(160,240,255,0.35)';
  ctx.beginPath();
  ctx.arc(2, -132, 9, 0, TAU);
  ctx.fill();
  // bolts
  ctx.fillStyle = '#6a4d1c';
  for (let i = 0; i < 6; i += 1) {
    const a = i / 6 * TAU;
    ctx.beginPath();
    ctx.arc(8 + Math.cos(a) * 33, -125 + Math.sin(a) * 33, 3, 0, TAU);
    ctx.fill();
  }
  // hose
  ctx.strokeStyle = '#47606a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-40, -130);
  ctx.bezierCurveTo(-90, -150, -70, -230, -120, -260);
  ctx.stroke();
  // bubbles
  ctx.fillStyle = 'rgba(210,250,255,0.5)';
  for (let i = 0; i < 4; i += 1) {
    const by = -180 - ((t * 40 + i * 40) % 160);
    ctx.beginPath();
    ctx.arc(30 + Math.sin(t * 3 + i) * 6, by, 4 + i, 0, TAU);
    ctx.fill();
  }
  if (flash > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,80,80,${flash * 0.6})`;
    ctx.beginPath();
    ctx.ellipse(0, -90, 60, 110, 0, 0, TAU);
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
    for (let pass = 0; pass < 2; pass += 1) {
      ctx.strokeStyle = pass === 0 ? hsl(h, 55, 28) : hsl(h, 65, 48);
      ctx.lineWidth = pass === 0 ? s * 0.2 : s * 0.14;
      ctx.beginPath();
      for (let i = 0; i <= 20; i += 1) {
        const u = i / 20;
        const x = -s * 0.5 + u * s * 0.9;
        const y = -s * 0.35 + Math.sin(u * 7 + t * 3) * s * 0.12 * (1 - u * 0.6) - u * s * 0.25;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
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
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.7 + foe.uid) * 4);
  const shadow = ctx.createRadialGradient(0, 0, 4, 0, 0, s * 0.5);
  shadow.addColorStop(0, 'rgba(0,0,0,0.45)');
  shadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(0, 2, s * 0.5, s * 0.08, 0, 0, TAU);
  ctx.fill();
  (PLANS[foe.plan] || PLANS.jelly)(ctx, s, foe.hue, t);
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
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, tint.dark);
  g.addColorStop(1, '#050b10');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = tint.color;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.3 + i * 10);
    ctx.bezierCurveTo(x + w * 0.3, y + h * 0.2 + i * 10, x + w * 0.6, y + h * 0.45 + i * 10, x + w, y + h * 0.3 + i * 10);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.min(w, h) * 0.32;
  const op = def.type === 'curse' ? 'curse' : def.play[0] ? def.play[0][0] : 'hit';
  const icon = def.type === 'curse' ? 'curse'
    : op === 'block' || op === 'keepBlock' ? 'block'
      : op === 'draw' ? 'deck'
        : op === 'energy' ? 'energy'
          : op === 'might' ? 'buff'
            : op === 'heal' ? 'heal'
              : op === 'weakAll' || op === 'freeze' || op === 'freezeAll' ? 'debuff'
                : op === 'flingHand' ? 'curse' : 'attack';
  if (icon === 'deck') {
    for (let i = 2; i >= 0; i -= 1) {
      ctx.fillStyle = i === 0 ? tint.color : 'rgba(255,255,255,0.25)';
      ctx.fillRect(cx - r * 0.55 + i * 6, cy - r * 0.75 - i * 6, r * 1.1, r * 1.5);
    }
  } else {
    ctx.shadowColor = tint.color;
    ctx.shadowBlur = 14;
    drawIcon(ctx, icon, cx, cy, r, tint.color);
    if (def.play.length > 1 && def.play[1][0] === 'hitAll') drawIcon(ctx, icon, cx + r * 0.6, cy + r * 0.2, r * 0.6, tint.color);
  }
  ctx.restore();
}
