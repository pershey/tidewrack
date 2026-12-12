// Saving: the run is plain data, so it is stored whole after every action and resumed from the
// title screen. Best results are kept beside it. Storage failures (private mode, full) are ignored.
const RUN_KEY = 'tidewrack.run.v1';
const BEST_KEY = 'tidewrack.best.v1';

function storage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function saveRun(run) {
  const store = storage();
  if (!store) return;
  try {
    if (run.screen === 'over' || run.screen === 'won') store.removeItem(RUN_KEY);
    else store.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    // storage full or refused: the run simply is not kept
  }
}

export function loadRun() {
  const store = storage();
  if (!store) return null;
  try {
    const text = store.getItem(RUN_KEY);
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function clearRun() {
  const store = storage();
  if (store) store.removeItem(RUN_KEY);
}

/** Records a finished run; returns the best record so far ({ wins, runs, deepest }). */
export function recordResult(summary) {
  const store = storage();
  const best = loadBest();
  best.runs += 1;
  if (summary.won) best.wins += 1;
  best.deepest = Math.max(best.deepest, summary.rooms);
  if (store) {
    try { store.setItem(BEST_KEY, JSON.stringify(best)); } catch { /* not kept */ }
  }
  return best;
}

export function loadBest() {
  const store = storage();
  const empty = { wins: 0, runs: 0, deepest: 0 };
  if (!store) return empty;
  try {
    return { ...empty, ...JSON.parse(store.getItem(BEST_KEY) || '{}') };
  } catch {
    return empty;
  }
}
