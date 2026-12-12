// Colours, fonts and small canvas helpers shared by every screen.
import { brassStroke, framedPanel, grain, roundPath } from './texture.js';

export const W = 1280;
export const H = 800;

export const COLORS = {
  deep: '#06141f',
  sea: '#0b2a3c',
  foam: '#e8f4f2',
  dim: '#8fb3bd',
  brass: '#e0b55a',
  brassDark: '#7a5a22',
  hp: '#e2474b',
  block: '#6fb6ff',
  energy: '#ffd34d',
  curse: '#9b5cff',
  attack: '#ff7a59',
  skill: '#58c7b0',
  panel: 'rgba(6, 22, 34, 0.86)',
  panelEdge: 'rgba(224, 181, 90, 0.55)',
};

export const FONT = {
  title: '"Georgia", "Times New Roman", serif',
  ui: '"Segoe UI", "Trebuchet MS", Arial, sans-serif',
};

export function font(size, weight = '600', family = FONT.ui) {
  return `${weight} ${size}px ${family}`;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Text with a dark outline, readable on any background. */
export function outlined(ctx, text, x, y, fill = COLORS.foam, stroke = 'rgba(0,0,0,0.85)', width = 4) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** Splits `text` into lines no wider than `maxWidth` in the current font. */
export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** The standard framed panel (brass rim, rivets, sea-glass body); see texture.js. */
export function panel(ctx, x, y, w, h, r = 12, tone) {
  framedPanel(ctx, x, y, w, h, { r, tone, rivets: w > 120 && h > 50 });
}

/**
 * A button: a raised plate of verdigris copper in a brass rim (`color` tints the plate: brass for
 * the usual, purple for curses). Draws it and returns its rectangle for the hit list.
 */
export function button(ctx, x, y, w, h, label, { hot = false, enabled = true, color = COLORS.brass, size = 20, hint = '' } = {}) {
  ctx.save();
  ctx.shadowColor = hot && enabled ? 'rgba(255,220,140,0.55)' : 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = hot && enabled ? 18 : 10;
  ctx.shadowOffsetY = hot ? 0 : 4;
  roundPath(ctx, x, y, w, h, 10);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  const curse = color === COLORS.curse;
  if (!enabled) {
    g.addColorStop(0, '#26343a');
    g.addColorStop(1, '#11191d');
  } else if (curse) {
    g.addColorStop(0, hot ? '#7b4fc4' : '#5a3596');
    g.addColorStop(1, '#22103f');
  } else {
    g.addColorStop(0, hot ? '#3f8c84' : '#2c6e69');
    g.addColorStop(0.5, hot ? '#23605d' : '#1a4c4a');
    g.addColorStop(1, '#0b2524');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundPath(ctx, x, y, w, h, 10);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(x, y, w, h * 0.42);
  ctx.fillStyle = ctx.createPattern(grain(), 'repeat');
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  roundPath(ctx, x, y, w, h, 10);
  if (enabled) brassStroke(ctx, x, y, w, h, hot ? 4 : 3);
  else {
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3b4a50';
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(size, '800', FONT.title);
  if (enabled) outlined(ctx, label, x + w / 2, y + h / 2 - (hint ? 7 : 0), '#fff4d6', 'rgba(0,0,0,0.75)', 3);
  else {
    ctx.fillStyle = '#6b7c82';
    ctx.fillText(label, x + w / 2, y + h / 2 - (hint ? 7 : 0));
  }
  if (hint) {
    ctx.font = font(12, '600');
    ctx.fillStyle = enabled ? '#bfe0dc' : '#56666b';
    ctx.fillText(hint, x + w / 2, y + h / 2 + 13);
  }
  return { x, y, w, h };
}
