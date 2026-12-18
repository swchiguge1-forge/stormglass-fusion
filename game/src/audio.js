// Synthesized sound: card slides, fusion swells, hits and a quiet
// pentatonic sky-isle loop. No audio files; WebAudio oscillators only.
let ctx = null, master = null, musicTimer = null, step = 0;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  } catch (e) { ctx = null; }
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx) return;
  const o = ctx.createOscillator(), gn = ctx.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gn.gain.setValueAtTime(vol || 0.15, ctx.currentTime);
  gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(gn); gn.connect(master); o.start(); o.stop(ctx.currentTime + dur);
}

export const sfx = {
  draw() { tone(520, 0.12, 'triangle', 0.08, 780); },
  play() { tone(330, 0.18, 'triangle', 0.14, 495); tone(660, 0.22, 'sine', 0.08); },
  fuse() { tone(220, 0.6, 'sawtooth', 0.07, 880); tone(440, 0.6, 'triangle', 0.1, 1320); tone(110, 0.7, 'sine', 0.16, 220); },
  hit() { tone(140, 0.16, 'square', 0.12, 70); },
  shatter() { tone(1200, 0.3, 'triangle', 0.1, 300); tone(800, 0.25, 'square', 0.05, 200); },
  spell() { tone(880, 0.35, 'sine', 0.1, 1760); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.14), i * 140)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.55, 'triangle', 0.12), i * 170)); },
  click() { tone(700, 0.06, 'sine', 0.06); },
};

// C major pentatonic-ish ladder for the ambient loop.
const SCALE = [262, 294, 330, 392, 440, 523, 587, 659];
export function startMusic(muted) {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted()) return;
    const n = SCALE[(step * 3 + Math.floor(step / 4)) % SCALE.length];
    tone(n, 0.9, 'sine', 0.035);
    if (step % 4 === 0) tone(n / 2, 1.8, 'triangle', 0.04);
    step++;
  }, 620);
}
