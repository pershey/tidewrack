// Mouse and keyboard. The canvas is drawn at 1280 x 800 and scaled to the window, so pointer
// positions are mapped back to those logical pixels before anything is hit-tested.

/** Finds the top-most rectangle in `hits` (the last drawn) that contains (x, y). */
export function hitAt(hits, x, y) {
  for (let i = hits.length - 1; i >= 0; i -= 1) {
    const h = hits[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/**
 * Wires the canvas: `view()` returns the current { scale, ox, oy } mapping; `on` gets
 * move(x, y), click(x, y), cancel() and key(key) calls.
 */
export function wireInput(canvas, view, on) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    const { scale, ox, oy } = view();
    return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
  };
  canvas.addEventListener('mousemove', (event) => {
    const p = toLogical(event);
    on.move(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    const p = toLogical(event);
    if (event.button === 2) on.cancel();
    else on.click(p.x, p.y);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (['ArrowLeft', 'ArrowRight', ' ', 'Tab'].includes(event.key)) event.preventDefault();
    on.key(event.key);
  });
}
