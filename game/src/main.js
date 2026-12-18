// STORMGLASS FUSION — entry point. Wires the canvas, the duel loop,
// rival AI steps, sound, and the deterministic screenshot scenes.
import { newGame } from './world.js';
import { render, loadArt, W, H } from './render.js';
import { handleClick, handleKey, regionAt } from './input.js';
import { stageShot } from './shots.js';
import { initAudio, startMusic, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const g = newGame(Number(params.get('seed')) || 7);
g.regions = [];
loadArt();

const shot = params.get('shot');
if (shot) stageShot(g, shot);

let scale = 1, offsetX = 0, offsetY = 0;
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  scale = Math.min(canvas.width / W, canvas.height / H);
  offsetX = (canvas.width - W * scale) / 2;
  offsetY = (canvas.height - H * scale) / 2;
}
addEventListener('resize', resize);
resize();

function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  const dpr = canvas.width / rect.width;
  return {
    x: ((e.clientX - rect.left) * dpr - offsetX) / scale,
    y: ((e.clientY - rect.top) * dpr - offsetY) / scale,
  };
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  g.hover = regionAt(g, p.x, p.y);
  canvas.style.cursor = g.hover ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  const before = g.screen;
  handleClick(g, p.x, p.y);
  if (g.screen === 'win' && before !== 'win') sfx.win();
  if (g.screen === 'lose' && before !== 'lose') sfx.lose();
  initAudio(); startMusic(() => g.muted);
});
addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  handleKey(g, e.key);
  initAudio(); startMusic(() => g.muted);
});

// Frame loop state: rival steps land every 0.72s so attacks read clearly.
let last = performance.now(), aiTimer = 0, prevScreen = g.screen;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) g.time += dt;
  else g.time = 3.2; // frozen, readable screenshot moment
  // Rival takes its queued steps one at a time so you can follow it.
  if (g.screen === 'battle' && g.active === 'enemy' && g.aiQueue.length) {
    aiTimer += dt;
    if (aiTimer > 0.72) {
      aiTimer = 0;
      const step = g.aiQueue.shift();
      step();
      sfx.play();
    }
  }
  if (g.screen !== prevScreen) {
    if (g.screen === 'win') sfx.win();
    if (g.screen === 'lose') sfx.lose();
    prevScreen = g.screen;
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070a1c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
