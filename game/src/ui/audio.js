// Sound effects synthesised with WebAudio (no sound files): short tones and filtered noise.
// The context starts on the first key or click, as browsers require.

const SOUNDS = {
  card: [{ type: 'noise', f: 2400, d: 0.08, v: 0.18 }],
  hit: [{ type: 'square', f: 140, to: 60, d: 0.14, v: 0.25 }, { type: 'noise', f: 900, d: 0.1, v: 0.2 }],
  hurt: [{ type: 'sawtooth', f: 220, to: 90, d: 0.22, v: 0.22 }],
  clank: [{ type: 'triangle', f: 880, to: 700, d: 0.12, v: 0.18 }, { type: 'triangle', f: 1320, d: 0.08, v: 0.1 }],
  chime: [{ type: 'sine', f: 660, d: 0.2, v: 0.2 }, { type: 'sine', f: 990, d: 0.3, v: 0.14, at: 0.06 }],
  fall: [{ type: 'sine', f: 300, to: 50, d: 0.5, v: 0.3 }, { type: 'noise', f: 400, d: 0.4, v: 0.15 }],
  curse: [{ type: 'sawtooth', f: 110, to: 80, d: 0.4, v: 0.16 }, { type: 'sine', f: 233, d: 0.4, v: 0.1 }],
  fling: [{ type: 'noise', f: 600, d: 0.25, v: 0.25 }, { type: 'sine', f: 180, to: 520, d: 0.2, v: 0.15 }],
  resonance: [{ type: 'sine', f: 523, d: 0.5, v: 0.16 }, { type: 'sine', f: 659, d: 0.5, v: 0.14, at: 0.08 }, { type: 'sine', f: 784, d: 0.6, v: 0.14, at: 0.16 }],
  gear: [{ type: 'square', f: 300, d: 0.04, v: 0.1 }, { type: 'square', f: 420, d: 0.04, v: 0.1, at: 0.06 }],
  turn: [{ type: 'triangle', f: 392, d: 0.25, v: 0.14 }],
  click: [{ type: 'triangle', f: 600, d: 0.05, v: 0.1 }],
};

export function makeAudio() {
  let ctx = null;
  let muted = false;
  let noise = null;
  function ensure() {
    if (ctx || typeof window === 'undefined' || !window.AudioContext) return ctx;
    ctx = new window.AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < data.length; i += 1) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    return ctx;
  }
  function tone(part) {
    const now = ctx.currentTime + (part.at || 0);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(part.v, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + part.d);
    gain.connect(ctx.destination);
    if (part.type === 'noise') {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = part.f;
      src.connect(filter);
      filter.connect(gain);
      src.start(now);
      src.stop(now + part.d);
    } else {
      const osc = ctx.createOscillator();
      osc.type = part.type;
      osc.frequency.setValueAtTime(part.f, now);
      if (part.to) osc.frequency.exponentialRampToValueAtTime(part.to, now + part.d);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + part.d + 0.02);
    }
  }
  return {
    unlock() { ensure(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    play(name) {
      if (muted || !ctx || !SOUNDS[name]) return;
      for (const part of SOUNDS[name]) tone(part);
    },
    toggle() { muted = !muted; return muted; },
    get muted() { return muted; },
  };
}
