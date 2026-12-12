// Colours, fonts and small canvas helpers shared by every screen.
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

export function panel(ctx, x, y, w, h, r = 12) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = COLORS.panel;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
}

/** A button: draws it and returns its rectangle for the hit list. */
export function button(ctx, x, y, w, h, label, { hot = false, enabled = true, color = COLORS.brass, size = 20, hint = '' } = {}) {
  roundRect(ctx, x, y, w, h, 10);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, enabled ? (hot ? '#3d6f80' : '#1d4858') : '#1a2a30');
  g.addColorStop(1, enabled ? (hot ? '#1d4858' : '#0d2a36') : '#101a1f');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = hot ? 3 : 2;
  ctx.strokeStyle = enabled ? color : '#3b4a50';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(size, '700');
  ctx.fillStyle = enabled ? COLORS.foam : '#6b7c82';
  ctx.fillText(label, x + w / 2, y + h / 2 - (hint ? 7 : 0));
  if (hint) {
    ctx.font = font(12, '600');
    ctx.fillStyle = COLORS.dim;
    ctx.fillText(hint, x + w / 2, y + h / 2 + 13);
  }
  return { x, y, w, h };
}
