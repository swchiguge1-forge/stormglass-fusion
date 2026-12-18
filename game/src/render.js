// STORMGLASS FUSION — canvas rendering. The painted sky-isle key art is
// the backdrop; every card, hero, button and banner is drawn here so
// costs, attack/health and keywords stay readable at thumbnail size.
// Layout is fixed at 1280x800 and scaled to fit the window.
import { ELEMENTS, BOSSES, CARDS } from './config.js';

export const W = 1280, H = 800;
let coverImg = null;
export function loadArt() {
  coverImg = new Image();
  coverImg.src = './assets/cover.jpg';
  return coverImg;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.font = (weight || 700) + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function shadowText(ctx, s, x, y, size, color, align, weight) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  text(ctx, s, x, y, size, color, align, weight);
  ctx.restore();
}

// Element sigils: colour + shape, never text alone.
export function drawSigil(ctx, element, x, y, r, color) {
  const el = ELEMENTS[element];
  ctx.save();
  ctx.fillStyle = color || el.color;
  ctx.strokeStyle = color || el.color;
  ctx.lineWidth = Math.max(2, r / 5);
  if (el.shape === 'triangle') {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.9, y + r * 0.75); ctx.lineTo(x - r * 0.9, y + r * 0.75); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.35); ctx.lineTo(x + r * 0.38, y + r * 0.55); ctx.lineTo(x - r * 0.38, y + r * 0.55); ctx.closePath(); ctx.fill();
  } else if (el.shape === 'drop') {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + r * 0.85, y + r * 0.1, x + r * 0.6, y + r * 0.85, x, y + r * 0.85);
    ctx.bezierCurveTo(x - r * 0.6, y + r * 0.85, x - r * 0.85, y + r * 0.1, x, y - r);
    ctx.fill();
  } else if (el.shape === 'swirl') {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, ang = t * Math.PI * 4.2, rad = r * t;
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (el.shape === 'diamond') {
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.72, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.72, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.72, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// A stylised beast per element: horns, fins, wings, plates or a star mane.
function drawBeast(ctx, card, cx, cy, s) {
  const el = ELEMENTS[card.element];
  const els = card.elements || [card.element];
  ctx.save();
  ctx.translate(cx, cy);
  const grad = ctx.createRadialGradient(0, -s * 0.2, s * 0.1, 0, 0, s * 1.25);
  grad.addColorStop(0, el.color); grad.addColorStop(1, el.dark);
  ctx.fillStyle = grad;
  // wings / fins behind
  ctx.globalAlpha = 0.85;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * s * 0.25, -s * 0.1);
    ctx.quadraticCurveTo(dir * s * 1.25, -s * 0.95, dir * s * 1.05, s * 0.15);
    ctx.quadraticCurveTo(dir * s * 0.6, -s * 0.05, dir * s * 0.3, s * 0.35);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // body and head
  ctx.beginPath(); ctx.ellipse(0, s * 0.32, s * 0.52, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -s * 0.28, s * 0.4, s * 0.36, 0, 0, Math.PI * 2); ctx.fill();
  // horns in the second element's colour for fusions
  ctx.fillStyle = ELEMENTS[els[1] !== undefined ? els[1] : els[0]].color;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * s * 0.22, -s * 0.55);
    ctx.quadraticCurveTo(dir * s * 0.55, -s * 1.05, dir * s * 0.62, -s * 0.6);
    ctx.quadraticCurveTo(dir * s * 0.4, -s * 0.72, dir * s * 0.3, -s * 0.42);
    ctx.closePath(); ctx.fill();
  }
  // snout, eyes, chest sigil
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(0, -s * 0.12, s * 0.2, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff7d6';
  for (const dir of [-1, 1]) { ctx.beginPath(); ctx.arc(dir * s * 0.17, -s * 0.36, s * 0.055, 0, Math.PI * 2); ctx.fill(); }
  drawSigil(ctx, card.element, 0, s * 0.34, s * 0.2, '#ffffff');
  if (card.fused) drawSigil(ctx, els[1], 0, s * 0.34, s * 0.11, '#ffffff');
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts) {
  opts = opts || {};
  const el = ELEMENTS[card.element];
  ctx.save();
  if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = 26; }
  else { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; }
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#39406e'); grad.addColorStop(1, '#1a2044');
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = card.fused ? 4 : 3;
  ctx.strokeStyle = card.fused ? '#ffd166' : el.color;
  rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 11); ctx.stroke();
  // art window
  const ax = x + 7, ay = y + 30, aw = w - 14, ah = h * 0.42;
  const ag = ctx.createLinearGradient(ax, ay, ax, ay + ah);
  ag.addColorStop(0, el.color); ag.addColorStop(0.55, el.dark); ag.addColorStop(1, '#141a38');
  rr(ctx, ax, ay, aw, ah, 8); ctx.fillStyle = ag; ctx.fill();
  ctx.save(); rr(ctx, ax, ay, aw, ah, 8); ctx.clip();
  if (card.type === 'beast') drawBeast(ctx, card, x + w / 2, ay + ah / 2, Math.min(aw, ah) * 0.52);
  else {
    drawSigil(ctx, card.element, x + w / 2, ay + ah / 2, Math.min(aw, ah) * 0.34);
    ctx.strokeStyle = el.color; ctx.globalAlpha = 0.5; ctx.lineWidth = 2;
    for (const r of [0.42, 0.55]) { ctx.beginPath(); ctx.arc(x + w / 2, ay + ah / 2, Math.min(aw, ah) * r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // name (shrinks to fit)
  let size = Math.max(11, w * 0.115);
  ctx.font = '800 ' + size + 'px "Segoe UI", system-ui, sans-serif';
  while (ctx.measureText(card.name).width > w - 62 && size > 8) { size -= 1; ctx.font = '800 ' + size + 'px "Segoe UI", system-ui, sans-serif'; }
  text(ctx, card.name, x + w / 2 + 4, y + 16, size, '#ffffff');
  // cost gem
  ctx.beginPath(); ctx.arc(x + 15, y + 15, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#38b6ff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#dff4ff'; ctx.stroke();
  text(ctx, String(card.cost), x + 15, y + 16, 16, '#06263d', 'center', 900);
  drawSigil(ctx, card.element, x + w - 14, y + 15, 9);
  if (card.elements && card.elements[1] !== undefined) drawSigil(ctx, card.elements[1], x + w - 32, y + 15, 9);
  // keyword pills
  const kws = card.keywords || [];
  if (kws.length) {
    const label = kws.join(' + ');
    let ks = 11;
    ctx.font = '800 ' + ks + 'px "Segoe UI", system-ui, sans-serif';
    while (ctx.measureText(label).width > w - 16 && ks > 7) { ks -= 1; ctx.font = '800 ' + ks + 'px "Segoe UI", system-ui, sans-serif'; }
    rr(ctx, x + 6, ay + ah + 5, w - 12, 17, 8);
    ctx.fillStyle = el.dark; ctx.fill();
    text(ctx, label, x + w / 2, ay + ah + 14, ks, '#ffffff');
  }
  // rules text, wrapped, only when the card is tall enough
  if (h >= 140 && card.text) {
    ctx.font = '600 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#c9d4ff'; ctx.textAlign = 'center';
    const words = card.text.split(' '); let line = '', ly = ay + ah + 34;
    for (const word of words) {
      if (ctx.measureText(line + word).width > w - 16 && line) { ctx.fillText(line, x + w / 2, ly); ly += 13; line = ''; }
      line += word + ' ';
      if (ly > y + h - 40) break;
    }
    if (line && ly <= y + h - 34) ctx.fillText(line.trim(), x + w / 2, ly);
  }
  if (card.type === 'beast') {
    // attack sword badge / health heart badge
    ctx.beginPath(); ctx.arc(x + 16, y + h - 16, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#7a5210'; ctx.stroke();
    text(ctx, String(card.atk), x + 16, y + h - 15, 17, '#4a2f00', 'center', 900);
    const hurt = card.curHp !== undefined && card.curHp < card.hp;
    ctx.beginPath(); ctx.arc(x + w - 16, y + h - 16, 15, 0, Math.PI * 2);
    ctx.fillStyle = hurt ? '#ff6b6b' : '#e63950'; ctx.fill(); ctx.strokeStyle = '#6d1020'; ctx.stroke();
    text(ctx, String(card.curHp !== undefined ? card.curHp : card.hp), x + w - 16, y + h - 15, 17, '#ffffff', 'center', 900);
  } else {
    text(ctx, 'SPELL', x + w / 2, y + h - 15, 12, el.color, 'center', 900);
  }
  if (opts.dim) { rr(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(5,8,20,0.34)'; ctx.fill(); }
  if (opts.ready) {
    ctx.lineWidth = 3; ctx.strokeStyle = '#7bf1a8';
    rr(ctx, x - 2, y - 2, w + 4, h + 4, 14); ctx.stroke();
  }
  ctx.restore();
}

function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, '#2b2f6b'); grad.addColorStop(1, '#141038');
  rr(ctx, x, y, w, h, 10); ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#8f7bff'; rr(ctx, x + 3, y + 3, w - 6, h - 6, 8); ctx.stroke();
  drawSigil(ctx, 4, x + w / 2, y + h / 2, Math.min(w, h) * 0.26, '#c9b8ff');
  ctx.restore();
}

function drawBackground(ctx, g, dark) {
  ctx.fillStyle = '#0b1026'; ctx.fillRect(0, 0, W, H);
  if (coverImg && coverImg.complete && coverImg.naturalWidth) {
    ctx.drawImage(coverImg, 0, 0, W, H);
  }
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(6,8,24,' + dark + ')');
  grad.addColorStop(0.5, 'rgba(6,8,24,' + dark * 0.55 + ')');
  grad.addColorStop(1, 'rgba(6,8,24,' + Math.min(0.92, dark + 0.25) + ')');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // drifting embers and motes
  for (let i = 0; i < 46; i++) {
    const px = ((i * 173.3) % W) + Math.sin(g.time * 0.7 + i) * 14;
    const py = H - (((i * 97.7) + g.time * (14 + (i % 5) * 5)) % H);
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(g.time + i * 1.7));
    ctx.fillStyle = i % 3 ? '#ffb43c' : '#7bd7ff';
    ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function button(ctx, g, kind, x, y, w, h, label, sub, color, disabled) {
  const hover = g.hover && g.hover.kind === kind;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, color); grad.addColorStop(1, '#141a38');
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = disabled ? '#2a2f45' : grad; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = hover && !disabled ? 3.5 : 2;
  ctx.strokeStyle = disabled ? '#4a5070' : '#ffffff';
  rr(ctx, x + 1, y + 1, w - 2, h - 2, 13); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 - (sub ? 11 : 0), Math.min(24, w * 0.11), disabled ? '#8a90ad' : '#ffffff', 'center', 900);
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 16, 13, '#dbe4ff', 'center', 700);
  ctx.restore();
  if (!disabled) g.regions.push({ kind, x, y, w, h });
}

function heroPlate(ctx, g, side, x, y, element) {
  const s = g[side];
  ctx.save();
  rr(ctx, x, y, 300, 74, 16);
  ctx.fillStyle = 'rgba(10,13,34,0.82)'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = ELEMENTS[element].color; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 40, y + 37, 29, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(x + 32, y + 28, 4, x + 40, y + 37, 32);
  grad.addColorStop(0, ELEMENTS[element].color); grad.addColorStop(1, ELEMENTS[element].dark);
  ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  drawSigil(ctx, element, x + 40, y + 37, 15, '#ffffff');
  let ns = 19;
  ctx.font = '900 ' + ns + 'px "Segoe UI", system-ui, sans-serif';
  while (ctx.measureText(s.name).width > 205 && ns > 11) { ns -= 1; ctx.font = '900 ' + ns + 'px "Segoe UI", system-ui, sans-serif'; }
  text(ctx, s.name, x + 80, y + 22, ns, '#ffffff', 'left', 900);
  // life bar + big number
  rr(ctx, x + 80, y + 38, 150, 16, 8); ctx.fillStyle = '#2a1030'; ctx.fill();
  const frac = Math.max(0, s.hp / s.maxHp);
  rr(ctx, x + 80, y + 38, Math.max(8, 150 * frac), 16, 8);
  ctx.fillStyle = frac > 0.35 ? '#e63950' : '#ff8a3c'; ctx.fill();
  text(ctx, s.hp + ' / ' + s.maxHp + ' LIFE', x + 155, y + 47, 13, '#ffffff', 'center', 900);
  text(ctx, 'deck ' + s.deck.length, x + 284, y + 47, 12, '#aebaff', 'right', 700);
  ctx.restore();
  g.regions.push({ kind: side === 'enemy' ? 'enemyHero' : 'playerHero', x, y, w: 300, h: 74 });
}

function boardRow(ctx, g, side, cy) {
  const s = g[side];
  const cw = 122, ch = 162, gap = 18;
  const total = BOARD_SLOTS * cw + (BOARD_SLOTS - 1) * gap;
  const x0 = 520 - total / 2;
  for (let i = 0; i < BOARD_SLOTS; i++) {
    const x = x0 + i * (cw + gap), y = cy - ch / 2;
    rr(ctx, x, y, cw, ch, 12);
    ctx.fillStyle = 'rgba(12,16,40,0.45)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(160,175,255,0.5)'; ctx.stroke();
    ctx.setLineDash([]);
    const card = s.board[i];
    if (card) {
      const lunge = card.lunge && g.time - card.lunge < 0.35 ? Math.sin((g.time - card.lunge) / 0.35 * Math.PI) * (side === 'player' ? -22 : 22) : 0;
      drawCard(ctx, card, x, y + lunge, cw, ch, {
        glow: card.fused ? '#ffd166' : undefined,
        ready: side === 'player' && card.ready && g.active === 'player',
        dim: side === 'player' && !card.ready && g.active === 'player',
      });
      g.regions.push({ kind: side === 'player' ? 'myBeast' : 'foeBeast', idx: i, x, y, w: cw, h: ch });
    }
  }
}
const BOARD_SLOTS = 4;

function drawBattle(ctx, g) {
  drawBackground(ctx, g, 0.34);
  const boss = BOSSES[g.bossIdx];
  // enemy hand backs across the top
  const eh = g.enemy.hand.length;
  for (let i = 0; i < eh; i++) {
    const x = 520 - eh * 34 + i * 68;
    drawCardBack(ctx, x, -34, 62, 92);
  }
  heroPlate(ctx, g, 'enemy', 24, 18, boss.element);
  shadowText(ctx, g.campaign ? boss.title : 'Rival Duel', 520, 86, 19, '#ffd166', 'center', 900);
  boardRow(ctx, g, 'enemy', 196);
  // centre line with the fusion sigil
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(30, 306); ctx.lineTo(1010, 306); ctx.stroke();
  ctx.beginPath(); ctx.arc(520, 306, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#171c3d'; ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.stroke();
  drawSigil(ctx, 0, 506, 306, 13); drawSigil(ctx, 1, 534, 306, 13);
  ctx.restore();
  boardRow(ctx, g, 'player', 416);
  heroPlate(ctx, g, 'player', 24, 516, 4);
  // player hand fan
  const hand = g.player.hand, cw = 112, ch = 150;
  const span = Math.min(760, hand.length * 104);
  hand.forEach((card, i) => {
    const t = hand.length === 1 ? 0.5 : i / (hand.length - 1);
    const x = 520 - span / 2 + t * span - cw / 2;
    const picked = g.fusePicks.includes(i) || g.selected === i || g.pendingSpell === i;
    const hover = g.hover && g.hover.kind === 'hand' && g.hover.idx === i;
    const y = 800 - ch - 12 - (picked ? 34 : hover ? 18 : Math.abs(t - 0.5) * -14);
    const affordable = card.cost <= g.player.energy && g.active === 'player';
    drawCard(ctx, card, x, y, cw, ch, {
      glow: picked ? '#ffd166' : affordable ? 'rgba(123,241,168,0.8)' : undefined,
      dim: !affordable && g.active === 'player',
    });
    text(ctx, String(i + 1), x + cw / 2, y + ch + 2, 11, '#8fa2e8', 'center', 800);
    g.regions.push({ kind: 'hand', idx: i, x, y, w: cw, h: ch });
  });
  drawSidebar(ctx, g);
  drawBanner(ctx, g);
  drawFx(ctx, g);
  if (g.message && g.time - (g.messageAt || 0) < 2.4) {
    shadowText(ctx, g.message, 520, 560, 24, '#ffd166', 'center', 900);
  }
  const hint = g.fuseMode
    ? 'FUSION: click two beasts in hand (' + g.fusePicks.length + '/2)'
    : g.pendingSpell >= 0 ? 'Choose a target'
    : g.attacker >= 0 ? 'Choose who to attack (GUARD first)'
    : g.active === 'player' ? 'Click a card to play - F fuse - E end turn' : 'Rival is thinking...';
  shadowText(ctx, hint, 520, 612, 17, '#dbe4ff', 'center', 800);
}

function drawSidebar(ctx, g) {
  const x = 1046, w = 214;
  rr(ctx, x, 14, w, 772, 18);
  ctx.fillStyle = 'rgba(9,12,32,0.85)'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(143,123,255,0.7)'; ctx.stroke();
  text(ctx, 'STORMGLASS', x + w / 2, 42, 21, '#ffffff', 'center', 900);
  text(ctx, 'FUSION', x + w / 2, 66, 21, '#ffd166', 'center', 900);
  text(ctx, '60 cards - 12 fusions - 6 bosses', x + w / 2, 90, 12.5, '#aebaff', 'center', 700);
  // energy crystals
  text(ctx, 'ENERGY ' + g.player.energy + '/' + g.player.maxEnergy, x + w / 2, 122, 17, '#7bd7ff', 'center', 900);
  for (let i = 0; i < 10; i++) {
    const cx = x + 24 + i * 18.5;
    ctx.save();
    ctx.translate(cx, 148); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < g.player.energy ? '#38b6ff' : i < g.player.maxEnergy ? '#1d3a55' : '#171c33';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  text(ctx, 'Turn ' + g.turn + '   Fusions ' + g.fusions, x + w / 2, 178, 14, '#dbe4ff', 'center', 800);
  text(ctx, 'Bosses beaten ' + g.beaten.size + '/6', x + w / 2, 200, 14, '#ffd166', 'center', 800);
  const fuseReady = g.active === 'player' && !g.player.fusedThisTurn;
  button(ctx, g, 'fuse', x + 14, 222, w - 28, 62, g.fuseMode ? 'CANCEL FUSION' : 'FUSE 2 BEASTS', fuseReady ? 'both keywords, -2 cost' : 'one fusion per turn', '#8a5a10', !fuseReady && !g.fuseMode);
  button(ctx, g, 'endTurn', x + 14, 298, w - 28, 62, 'END TURN', 'rival plays next', '#14532a', g.active !== 'player');
  button(ctx, g, 'collection', x + 14, 374, w - 28, 46, 'COLLECTION', 'all 60 cards (C)', '#2b2f6b', false);
  button(ctx, g, 'menu', x + 14, 430, w - 28, 46, 'MENU', '', '#3d1a63', false);
  text(ctx, 'DUEL LOG', x + w / 2, 506, 14, '#8fa2e8', 'center', 900);
  g.log.slice(0, 7).forEach((line, i) => {
    ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = i === 0 ? '#ffffff' : '#9fb0e8';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let s = line;
    while (ctx.measureText(s).width > w - 24 && s.length > 4) s = s.slice(0, -2);
    ctx.fillText(s, x + 12, 532 + i * 30);
  });
  text(ctx, g.muted ? 'M: sound off' : 'M: sound on', x + w / 2, 762, 12, '#8fa2e8', 'center', 700);
}

function drawBanner(ctx, g) {
  if (!g.banner || g.time > g.banner.until) return;
  const age = Math.max(0, g.time - (g.banner.born || 0));
  const scale = age < 0.18 ? 0.7 + (age / 0.18) * 0.3 : 1;
  ctx.save();
  ctx.translate(520, 306); ctx.scale(scale, scale);
  rr(ctx, -330, -50, 660, 100, 22);
  ctx.fillStyle = 'rgba(10,10,30,0.78)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  shadowText(ctx, g.banner.text, 0, -15, 44, '#ffd166', 'center', 900);
  if (g.banner.sub) text(ctx, g.banner.sub, 0, 25, 19, '#ffffff', 'center', 800);
  ctx.restore();
}

function drawFx(ctx, g) {
  g.fx = g.fx.filter((f) => g.time - f.born < 1.2);
  for (const f of g.fx) {
    const age = g.time - f.born;
    let x = 174, y = f.side === 'enemy' ? 60 : 558;
    if (f.idx >= 0) {
      const cw = 122, gap = 18, total = 4 * cw + 3 * gap;
      x = 520 - total / 2 + f.idx * (cw + gap) + cw / 2;
      y = f.side === 'enemy' ? 150 : 370;
    }
    ctx.globalAlpha = Math.max(0, 1 - age / 1.2);
    shadowText(ctx, f.text, x, y - age * 46, 30, f.color, 'center', 900);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, g) {
  drawBackground(ctx, g, 0.18);
  shadowText(ctx, 'STORMGLASS FUSION', W / 2, 92, 76, '#ffffff', 'center', 900);
  shadowText(ctx, 'Fuse two beasts into a chimera - 60 cards, 12 apex fusions, 6 sky bosses', W / 2, 148, 25, '#ffd166', 'center', 900);
  // element chips
  ELEMENTS.forEach((el, i) => {
    const x = W / 2 - 470 + i * 192;
    rr(ctx, x, 182, 180, 44, 22);
    ctx.fillStyle = 'rgba(9,12,32,0.8)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = el.color; ctx.stroke();
    drawSigil(ctx, i, x + 28, 204, 13);
    text(ctx, el.name + ' ' + el.keyword, x + 104, 204, 16, '#ffffff', 'center', 900);
  });
  const nextBoss = Math.min(5, [...Array(6).keys()].find((i) => !g.beaten.has(i)) ?? 5);
  button(ctx, g, 'campaign', W / 2 - 330, 560, 320, 76, g.beaten.size ? 'CONTINUE CAMPAIGN' : 'CAMPAIGN', BOSSES[nextBoss].title, '#7a1d10', false);
  button(ctx, g, 'duel', W / 2 + 10, 560, 320, 76, 'RIVAL DUEL', 'quick duel, any boss', '#0d3d63', false);
  button(ctx, g, 'collection', W / 2 - 330, 650, 320, 60, 'COLLECTION', 'browse all 60 cards', '#2b2f6b', false);
  button(ctx, g, 'howto', W / 2 + 10, 650, 320, 60, 'HOW TO PLAY', 'fuse - summon - strike', '#14532a', false);
  // boss ladder
  BOSSES.forEach((b, i) => {
    const x = W / 2 - 390 + i * 132;
    ctx.beginPath(); ctx.arc(x + 52, 478, 34, 0, Math.PI * 2);
    ctx.fillStyle = g.beaten.has(i) ? '#14532a' : 'rgba(9,12,32,0.85)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = ELEMENTS[b.element].color; ctx.stroke();
    drawSigil(ctx, b.element, x + 52, 470, 15, '#ffffff');
    text(ctx, g.beaten.has(i) ? 'BEATEN' : b.hp + ' LIFE', x + 52, 494, 11, '#ffffff', 'center', 900);
    text(ctx, 'BOSS ' + (i + 1), x + 52, 528, 13, '#ffd166', 'center', 900);
  });
  shadowText(ctx, 'Wins ' + g.wins + '  -  Losses ' + g.losses + '  -  Bosses beaten ' + g.beaten.size + '/6', W / 2, 752, 17, '#dbe4ff', 'center', 800);
  if (g.showHow) drawHow(ctx, g);
}

function drawHow(ctx, g) {
  rr(ctx, 240, 120, 800, 560, 24);
  ctx.fillStyle = 'rgba(8,10,30,0.94)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  text(ctx, 'HOW TO PLAY', W / 2, 168, 40, '#ffd166', 'center', 900);
  const lines = [
    '1. FUSE: press F (or FUSE 2 BEASTS), click two beasts in hand.',
    '   They become one chimera keeping BOTH keywords, costing 2 less.',
    '   The 12 named apex pairs gain a third keyword and +1/+1.',
    '2. SUMMON: click a glowing card to play it. Energy grows each turn.',
    '   Ember BLAST burns - Tide FLOW draws - Gale SWIFT strikes at once',
    '   Stone GUARD blocks - Void DRAIN heals you as it bites.',
    '3. STRIKE: click a ready beast (green ring), then its target.',
    '   GUARD beasts must be attacked first. Reduce the rival to 0 life!',
    'Keys: 1-8 play card - F fuse - E end turn - C collection - M mute',
  ];
  lines.forEach((line, i) => text(ctx, line, 300, 228 + i * 42, 21, '#ffffff', 'left', 700));
  button(ctx, g, 'closeHow', W / 2 - 110, 596, 220, 56, 'GOT IT', '', '#14532a', false);
}

function drawCollection(ctx, g) {
  drawBackground(ctx, g, 0.78);
  shadowText(ctx, 'THE 60 CARDS OF THE SHATTERED SKY', W / 2, 48, 36, '#ffffff', 'center', 900);
  const per = 12, page = g.collectionPage;
  const cards = CARDS.slice(page * per, page * per + per);
  cards.forEach((card, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    drawCard(ctx, card, 58 + col * 198, 92 + row * 292, 176, 272, {});
  });
  ELEMENTS.forEach((el, i) => {
    const x = W / 2 - 470 + i * 192;
    button(ctx, g, 'page' + i, x, 700, 180, 52, el.name.toUpperCase(), el.keyword, el.dark, page === i);
  });
  button(ctx, g, 'back', 24, 700, 150, 52, 'BACK', '', '#3d1a63', false);
}

function drawEnd(ctx, g, won) {
  drawBackground(ctx, g, won ? 0.25 : 0.72);
  const boss = BOSSES[g.bossIdx];
  shadowText(ctx, won ? 'VICTORY!' : 'DEFEAT', W / 2, 170, 104, won ? '#ffd166' : '#ff6b6b', 'center', 900);
  shadowText(ctx, won
    ? g.enemy.name + ' shatters across the sky-isles!'
    : g.enemy.name + ' wins this duel. Fuse bigger. Strike smarter.', W / 2, 248, 27, '#ffffff', 'center', 800);
  shadowText(ctx, 'Life ' + Math.max(0, g.player.hp) + ' vs ' + Math.max(0, g.enemy.hp)
    + '   -   Turns ' + g.turn + '   -   Fusions ' + g.fusions
    + '   -   Bosses beaten ' + g.beaten.size + '/6', W / 2, 300, 23, '#dbe4ff', 'center', 800);
  if (won && g.campaign && g.bossIdx < 5) {
    button(ctx, g, 'nextBoss', W / 2 - 330, 560, 320, 76, 'NEXT BOSS', BOSSES[g.bossIdx + 1].title, '#7a1d10', false);
  } else if (won && g.campaign) {
    shadowText(ctx, 'THE SKY IS WHOLE AGAIN - ALL 6 BOSSES BEATEN!', W / 2, 522, 27, '#7bf1a8', 'center', 900);
    button(ctx, g, 'again', W / 2 - 330, 560, 320, 76, 'DUEL AGAIN', '', '#7a1d10', false);
  } else {
    button(ctx, g, 'again', W / 2 - 330, 560, 320, 76, won ? 'DUEL AGAIN' : 'RETRY BOSS', boss.title, '#7a1d10', false);
  }
  button(ctx, g, 'menu', W / 2 + 10, 560, 320, 76, 'MENU', 'campaign - duel - collection', '#0d3d63', false);
  // the winning board, still standing
  if (g.player) {
    const board = won ? g.player.board : g.enemy.board;
    board.slice(0, 4).forEach((card, i) => {
      drawCard(ctx, card, W / 2 - board.length * 72 + i * 144, 332, 130, 174, { glow: won ? '#ffd166' : '#ff6b6b' });
    });
  }
}

export function render(ctx, g) {
  g.regions = [];
  if (g.screen === 'title') drawTitle(ctx, g);
  else if (g.screen === 'battle') drawBattle(ctx, g);
  else if (g.screen === 'collection') drawCollection(ctx, g);
  else if (g.screen === 'win') drawEnd(ctx, g, true);
  else if (g.screen === 'lose') drawEnd(ctx, g, false);
}
