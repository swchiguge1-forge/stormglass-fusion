// Pointer and keyboard input: clicks resolve through the renderer's
// hit regions (topmost last), keys mirror every button.
import { playCard, fuseCards, attack, endTurn, startBattle, log } from './world.js';
import { sfx, initAudio } from './audio.js';

export function regionAt(g, x, y) {
  for (let i = g.regions.length - 1; i >= 0; i--) {
    const r = g.regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

// Transient centre-screen message (illegal move, fusion prompt, ...).
function say(g, msg) { g.message = msg; g.messageAt = g.time; }

export function handleClick(g, x, y) {
  initAudio();
  const r = regionAt(g, x, y);
  if (!r) return;
  sfx.click();
  if (r.kind === 'campaign') {
    const next = [0, 1, 2, 3, 4, 5].find((i) => !g.beaten.has(i)) ?? 5;
    startBattle(g, next, true); sfx.draw(); return;
  }
  if (r.kind === 'duel') { startBattle(g, Math.floor(g.rng() * 6), false); sfx.draw(); return; }
  if (r.kind === 'collection') { g.returnScreen = g.screen; g.screen = 'collection'; return; }
  if (r.kind === 'back') { g.screen = g.returnScreen === 'battle' ? 'battle' : 'title'; return; }
  if (r.kind.startsWith('page')) { g.collectionPage = Number(r.kind.slice(4)); return; }
  if (r.kind === 'howto') { g.showHow = true; return; }
  if (r.kind === 'closeHow') { g.showHow = false; return; }
  if (r.kind === 'menu') { g.screen = 'title'; g.showHow = false; return; }
  if (r.kind === 'nextBoss') { startBattle(g, Math.min(5, g.bossIdx + 1), true); return; }
  if (r.kind === 'again') { startBattle(g, g.bossIdx, g.campaign); return; }
  if (g.screen !== 'battle' || g.active !== 'player') return;
  if (r.kind === 'fuse') {
    g.fuseMode = !g.fuseMode; g.fusePicks = []; g.attacker = -1; g.pendingSpell = -1;
    if (g.fuseMode && g.player.fusedThisTurn) { g.fuseMode = false; say(g, 'One fusion per turn.'); }
    return;
  }
  if (r.kind === 'endTurn') { endTurn(g); sfx.draw(); return; }
  if (r.kind === 'hand') return clickHand(g, r.idx);
  if (r.kind === 'myBeast') return clickMyBeast(g, r.idx);
  if (r.kind === 'foeBeast') return clickTarget(g, { idx: r.idx });
  if (r.kind === 'enemyHero') return clickTarget(g, { hero: true });
}

function clickHand(g, idx) {
  const card = g.player.hand[idx];
  if (!card) return;
  if (g.fuseMode) {
    if (card.type !== 'beast') { say(g, 'Only beasts can fuse.'); return; }
    if (g.fusePicks.includes(idx)) g.fusePicks = g.fusePicks.filter((i) => i !== idx);
    else g.fusePicks.push(idx);
    if (g.fusePicks.length === 2) {
      const chimera = fuseCards(g, 'player', g.fusePicks[0], g.fusePicks[1]);
      g.fuseMode = false; g.fusePicks = [];
      if (chimera) { sfx.fuse(); say(g, chimera.name + ' joins your hand!'); }
    }
    return;
  }
  g.attacker = -1;
  const result = playCard(g, 'player', idx);
  if (result === 'target') { g.pendingSpell = idx; say(g, 'Choose a target for ' + card.name); }
  else if (result) { g.pendingSpell = -1; card.type === 'spell' ? sfx.spell() : sfx.play(); }
  else say(g, card.cost > g.player.energy ? 'Not enough energy (' + card.cost + ' needed).' : 'Your board is full (4 beasts).');
}

function clickMyBeast(g, idx) {
  if (g.pendingSpell >= 0) {
    const card = g.player.hand[g.pendingSpell];
    if (card && card.kind === 'buff') {
      playCard(g, 'player', g.pendingSpell, { idx });
      g.pendingSpell = -1; sfx.spell(); return;
    }
    say(g, 'That spell targets the enemy.'); return;
  }
  const beast = g.player.board[idx];
  if (!beast.ready) { say(g, beast.name + ' is exhausted this turn.'); return; }
  g.attacker = g.attacker === idx ? -1 : idx;
  if (g.attacker >= 0) say(g, beast.name + ' ready - choose a target!');
}

function clickTarget(g, target) {
  if (g.pendingSpell >= 0) {
    const card = g.player.hand[g.pendingSpell];
    if (card && card.kind === 'damage' && !target.hero || card && card.kind === 'damage') {
      playCard(g, 'player', g.pendingSpell, target);
      g.pendingSpell = -1; sfx.spell(); return;
    }
    say(g, 'That spell needs a friendly beast.'); return;
  }
  if (g.attacker >= 0) {
    if (attack(g, 'player', g.attacker, target)) { sfx.hit(); g.attacker = -1; }
    else say(g, g.message || 'Cannot attack there.');
  }
}

export function handleKey(g, key) {
  initAudio();
  const k = key.toLowerCase();
  if (k === 'm') { g.muted = !g.muted; return; }
  if (g.screen === 'title') {
    if (k === 'enter' || k === ' ') {
      const next = [0, 1, 2, 3, 4, 5].find((i) => !g.beaten.has(i)) ?? 5;
      startBattle(g, next, true);
    }
    if (k === 'c') { g.returnScreen = 'title'; g.screen = 'collection'; }
    return;
  }
  if (g.screen === 'collection') {
    if (k === 'escape' || k === 'c') g.screen = g.returnScreen === 'battle' ? 'battle' : 'title';
    if (k >= '1' && k <= '5') g.collectionPage = Number(k) - 1;
    return;
  }
  if (g.screen === 'win' || g.screen === 'lose') {
    if (k === 'enter') startBattle(g, g.screen === 'win' && g.campaign ? Math.min(5, g.bossIdx + 1) : g.bossIdx, g.campaign);
    if (k === 'escape') g.screen = 'title';
    return;
  }
  if (g.screen !== 'battle' || g.active !== 'player') return;
  if (k === 'e') endTurn(g);
  else if (k === 'f') { g.fuseMode = !g.fuseMode; g.fusePicks = []; }
  else if (k === 'c') { g.returnScreen = 'battle'; g.screen = 'collection'; }
  else if (k === 'escape') { g.fuseMode = false; g.fusePicks = []; g.attacker = -1; g.pendingSpell = -1; }
  else if (k >= '1' && k <= '8') clickHand(g, Number(k) - 1);
}
