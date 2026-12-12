// Surface finishes drawn once and reused: grain noise, brushed brass, worn hull plate, and the
// framed panel every screen uses (bevelled edge, inner glow, corner rivets). Offscreen canvases
// are made lazily, so this module also loads (unused) in Node.
const cache = new Map();

function offscreen(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Deterministic value noise in [0, 1). */
function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** A tileable grain canvas: `alpha` sets how strong the speckle is. */
export function grain(size = 256, alpha = 0.08, seed = 1) {
  const key = `grain${size}:${alpha}:${seed}`;
  if (cache.has(key)) return cache.get(key);
  const c = offscreen(size, size);
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const v = hash(x, y, seed);
      const i = (y * size + x) * 4;
      const shade = v > 0.5 ? 255 : 0;
      img.data[i] = shade;
      img.data[i + 1] = shade;
      img.data[i + 2] = shade;
      img.data[i + 3] = Math.abs(v - 0.5) * 2 * alpha * 255;
    }
  }
  g.putImageData(img, 0, 0);
  cache.set(key, c);
  return c;
}

/** Soft cloudy noise (for fog, sand and painted skies), `w` x `h`, tinted later by the caller. */
export function clouds(w, h, seed = 3, scale = 64) {
  const key = `clouds${w}x${h}:${seed}:${scale}`;
  if (cache.has(key)) return cache.get(key);
  const c = offscreen(w, h);
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const smooth = (t) => t * t * (3 - 2 * t);
  const value = (x, y, s) => {
    const x0 = Math.floor(x / s);
    const y0 = Math.floor(y / s);
    const fx = smooth(x / s - x0);
    const fy = smooth(y / s - y0);
    const a = hash(x0, y0, seed + s);
    const b = hash(x0 + 1, y0, seed + s);
    const d = hash(x0, y0 + 1, seed + s);
    const e = hash(x0 + 1, y0 + 1, seed + s);
    return (a + (b - a) * fx) + ((d + (e - d) * fx) - (a + (b - a) * fx)) * fy;
  };
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const v = value(x, y, scale) * 0.55 + value(x, y, scale / 2) * 0.3 + value(x, y, scale / 4) * 0.15;
      const i = (y * w + x) * 4;
      img.data[i] = 255;
      img.data[i + 1] = 255;
      img.data[i + 2] = 255;
      img.data[i + 3] = Math.max(0, Math.min(255, (v - 0.35) * 2.2 * 255));
    }
  }
  g.putImageData(img, 0, 0);
  cache.set(key, c);
  return c;
}

/** Fills the current path with a pattern of `source`, at `alpha`. */
export function fillPattern(ctx, source, alpha = 1, mode = 'source-over') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = mode;
  ctx.fillStyle = ctx.createPattern(source, 'repeat');
  ctx.fill();
  ctx.restore();
}

export function roundPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A brass rivet with a highlight. */
export function rivet(ctx, x, y, r = 4) {
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, '#fff1c4');
  g.addColorStop(0.5, '#c8973e');
  g.addColorStop(1, '#4a3010');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A brass rim: a stroked path with a light top edge and a dark bottom edge. */
export function brassStroke(ctx, x, y, w, h, width = 4) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#ffe7a6');
  g.addColorStop(0.18, '#d8a94e');
  g.addColorStop(0.55, '#8a6224');
  g.addColorStop(0.85, '#c99a45');
  g.addColorStop(1, '#5b3d12');
  ctx.lineWidth = width;
  ctx.strokeStyle = g;
  ctx.stroke();
}

/**
 * The framed panel: dark sea-glass body with grain and an inner glow, a brass bevelled rim and
 * rivets at the corners. `tone` tints the body glow.
 */
export function framedPanel(ctx, x, y, w, h, { r = 12, tone = 'rgba(80,170,190,0.16)', rivets = true, rim = 3 } = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  roundPath(ctx, x, y, w, h, r);
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#13303b');
  body.addColorStop(1, '#071319');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundPath(ctx, x, y, w, h, r);
  ctx.clip();
  const glow = ctx.createRadialGradient(x + w / 2, y, 4, x + w / 2, y + h * 0.3, Math.max(w, h) * 0.8);
  glow.addColorStop(0, tone);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.fillStyle = ctx.createPattern(grain(), 'repeat');
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  roundPath(ctx, x, y, w, h, r);
  brassStroke(ctx, x, y, w, h, rim);
  roundPath(ctx, x + rim + 1, y + rim + 1, w - 2 * rim - 2, h - 2 * rim - 2, Math.max(2, r - rim));
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.stroke();
  if (rivets && w > 60 && h > 40) {
    const d = rim + 6;
    rivet(ctx, x + d, y + d, 3.2);
    rivet(ctx, x + w - d, y + d, 3.2);
    rivet(ctx, x + d, y + h - d, 3.2);
    rivet(ctx, x + w - d, y + h - d, 3.2);
  }
}

/** A cloth ribbon banner (for card names and screen titles), centred at (cx, cy). */
export function ribbon(ctx, cx, cy, w, h, top, bottom) {
  const x = cx - w / 2;
  const y = cy - h / 2;
  const tail = h * 0.55;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.moveTo(x - tail, y + h * 0.25);
  ctx.lineTo(x + 4, y + h * 0.25);
  ctx.lineTo(x + 4, y + h * 1.15);
  ctx.lineTo(x - tail, y + h * 1.15);
  ctx.lineTo(x - tail * 0.55, y + h * 0.7);
  ctx.closePath();
  ctx.moveTo(x + w + tail, y + h * 0.25);
  ctx.lineTo(x + w - 4, y + h * 0.25);
  ctx.lineTo(x + w - 4, y + h * 1.15);
  ctx.lineTo(x + w + tail, y + h * 1.15);
  ctx.lineTo(x + w + tail * 0.55, y + h * 0.7);
  ctx.closePath();
  ctx.fill();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(cx, y - h * 0.18, x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.quadraticCurveTo(cx, y + h - h * 0.18, x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

/** Darkens the screen's edges. */
export function vignette(ctx, w, h, strength = 0.65) {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.35, w / 2, h * 0.5, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Memoises a drawing into an offscreen canvas keyed by `key` (for backdrops that never change). */
export function baked(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const c = offscreen(w, h);
  draw(c.getContext('2d'));
  cache.set(key, c);
  return c;
}

/**
 * Draws `paint(ctx)` (a sprite drawn around the origin) with a dark outline and a light rim on its
 * upper-left, the finish that makes a flat shape read as a lit figure. `box` is the area it covers.
 */
export function litSprite(ctx, x, y, box, rimColor, paint) {
  const pad = 8;
  const w = Math.ceil(box.w + pad * 2);
  const h = Math.ceil(box.h + pad * 2);
  const key = `sprite${w}x${h}`;
  let layer = cache.get(key);
  if (!layer) {
    layer = { body: offscreen(w, h), work: offscreen(w, h) };
    cache.set(key, layer);
  }
  const b = layer.body.getContext('2d');
  b.setTransform(1, 0, 0, 1, 0, 0);
  b.clearRect(0, 0, w, h);
  b.translate(pad - box.x, pad - box.y);
  paint(b);
  const k = layer.work.getContext('2d');
  // outline: the silhouette stamped around, darkened
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.clearRect(0, 0, w, h);
  k.globalCompositeOperation = 'source-over';
  for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, 2], [-2, 2], [2, -2]]) k.drawImage(layer.body, dx, dy);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = '#04080b';
  k.fillRect(0, 0, w, h);
  ctx.drawImage(layer.work, x + box.x - pad, y + box.y - pad);
  ctx.drawImage(layer.body, x + box.x - pad, y + box.y - pad);
  // rim light: the silhouette minus itself shifted down-right, tinted, on the upper-left edge
  k.globalCompositeOperation = 'source-over';
  k.clearRect(0, 0, w, h);
  k.drawImage(layer.body, 0, 0);
  k.globalCompositeOperation = 'destination-out';
  k.drawImage(layer.body, 3, 3);
  k.globalCompositeOperation = 'source-in';
  k.fillStyle = rimColor;
  k.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.75;
  ctx.drawImage(layer.work, x + box.x - pad, y + box.y - pad);
  ctx.restore();
  // shading: darken the lower part of the figure
  k.globalCompositeOperation = 'source-over';
  k.clearRect(0, 0, w, h);
  k.drawImage(layer.body, 0, 0);
  k.globalCompositeOperation = 'source-in';
  const shade = k.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(0.55, 'rgba(0,0,0,0.05)');
  shade.addColorStop(1, 'rgba(0,0,10,0.5)');
  k.fillStyle = shade;
  k.fillRect(0, 0, w, h);
  ctx.drawImage(layer.work, x + box.x - pad, y + box.y - pad);
}
