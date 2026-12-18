// STORMGLASS FUSION — duel rules, fusion, and the rival AI.
// A duel: heroes at 30 life, energy grows 1..10, hands of beasts and
// spells, boards of four. The signature move is FUSION: two beasts in
// hand become one chimera keeping both keywords (12 named apex pairs
// gain a third), summoned at a discount. Beat 6 bosses in the campaign
// or duel a rival any time; every card of the 60 can be browsed (C).
import { CARDS, ELEMENTS, BOSSES, HERO_HP, BOARD_MAX, HAND_MAX, apexFor } from './config.js';
import { makeRng, shuffle, pick } from './random.js';

let uid = 1;
export function instance(card) {
  return { ...card, uid: uid++, curHp: card.hp, ready: false, fused: false, elements: [card.element] };
}

function buildDeck(rng, focusElement, power) {
  // 30 cards: a curve of beasts (heavier with boss power) plus spells,
  // leaning into the focus element so each rival feels different.
  const pool = CARDS.filter((c) => c.type === 'beast' && c.cost <= 6 + Math.min(3, power));
  const spells = CARDS.filter((c) => c.type === 'spell');
  const deck = [];
  for (let i = 0; i < 23; i++) {
    const wantCost = 1 + Math.floor(Math.pow(rng(), 1.4) * (6 + Math.min(3, power)));
    const cands = pool.filter((c) => Math.abs(c.cost - wantCost) <= 1);
    const focused = cands.filter((c) => c.element === focusElement);
    deck.push(pick(rng, focused.length && rng() < 0.55 ? focused : cands));
  }
  for (let i = 0; i < 7; i++) {
    const focused = spells.filter((c) => c.element === focusElement);
    deck.push(pick(rng, focused.length && rng() < 0.5 ? focused : spells));
  }
  return shuffle(rng, deck).map(instance);
}

function makeSide(name, hp, deck) {
  return { name, hp, maxHp: hp, energy: 0, maxEnergy: 0, hand: [], deck, board: [], fatigue: 0, fusedThisTurn: false };
}

export function newGame(seed) {
  const g = {
    rng: makeRng(seed || 7), screen: 'title', bossIdx: 0, campaign: true,
    beaten: new Set(), wins: 0, losses: 0, fusions: 0, turn: 0, active: 'player',
    player: null, enemy: null, selected: -1, fusePicks: [], fuseMode: false,
    attacker: -1, pendingSpell: -1, log: [], banner: null, fx: [], aiQueue: [],
    hover: null, message: '', collectionPage: 0, muted: false, time: 0,
  };
  try {
    const saved = JSON.parse(localStorage.getItem('stormglass-fusion') || '{}');
    g.beaten = new Set(saved.beaten || []); g.wins = saved.wins || 0; g.losses = saved.losses || 0;
  } catch (e) { /* fresh profile */ }
  return g;
}

export function saveProgress(g) {
  try {
    localStorage.setItem('stormglass-fusion', JSON.stringify({
      beaten: [...g.beaten], wins: g.wins, losses: g.losses,
    }));
  } catch (e) { /* storage unavailable */ }
}

export function log(g, text) {
  g.log.unshift(text);
  if (g.log.length > 6) g.log.pop();
}

export function banner(g, text, sub) {
  g.banner = { text, sub: sub || '', born: g.time, until: g.time + 1.6 };
}

function fx(g, side, idx, text, color) {
  g.fx.push({ side, idx, text, color, born: g.time });
}

export function startBattle(g, bossIdx, campaign) {
  const boss = BOSSES[bossIdx];
  g.campaign = campaign; g.bossIdx = bossIdx;
  g.player = makeSide('You, Sky Duelist', HERO_HP, buildDeck(g.rng, -1, 2));
  g.enemy = makeSide(boss.name, campaign ? boss.hp : 30, buildDeck(g.rng, boss.element, campaign ? boss.power : 2));
  g.turn = 0; g.active = 'player'; g.screen = 'battle';
  g.selected = -1; g.attacker = -1; g.pendingSpell = -1; g.fuseMode = false; g.fusePicks = [];
  g.log = []; g.fx = []; g.aiQueue = [];
  draw(g, 'player', 4); draw(g, 'enemy', 4);
  banner(g, campaign ? boss.title : 'Rival Duel', boss.taunt);
  log(g, 'Duel vs ' + boss.name + ' - ' + g.enemy.hp + ' life');
  beginTurn(g, 'player');
}

export function draw(g, side, n) {
  const s = g[side];
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) {
      s.fatigue++; s.hp -= s.fatigue;
      log(g, s.name + ' is out of cards! Fatigue ' + s.fatigue);
      fx(g, side, -1, '-' + s.fatigue, '#ff6b6b');
      continue;
    }
    if (s.hand.length < HAND_MAX) s.hand.push(s.deck.pop());
  }
  checkEnd(g);
}

function beginTurn(g, side) {
  const s = g[side];
  g.active = side;
  if (side === 'player') g.turn++;
  s.maxEnergy = Math.min(10, s.maxEnergy + 1);
  s.energy = s.maxEnergy;
  s.fusedThisTurn = false;
  for (const b of s.board) b.ready = true;
  draw(g, side, 1);
  if (side === 'player') log(g, 'Your turn ' + g.turn + ' - ' + s.energy + ' energy');
}

function other(side) { return side === 'player' ? 'enemy' : 'player'; }

function onEnter(g, side, beast) {
  const foe = other(side);
  for (const kw of beast.keywords) {
    if (kw === 'BLAST') {
      const targets = g[foe].board;
      if (targets.length) damageBeast(g, foe, Math.floor(g.rng() * targets.length), 1);
      else damageHero(g, foe, 1);
      log(g, beast.name + ' BLAST burns for 1');
    }
    if (kw === 'FLOW') { draw(g, side, 1); log(g, beast.name + ' FLOW draws a card'); }
  }
  if (beast.keywords.includes('SWIFT')) beast.ready = true;
}

export function damageHero(g, side, amount) {
  g[side].hp -= amount;
  fx(g, side, -1, '-' + amount, '#ff6b6b');
  checkEnd(g);
}

export function damageBeast(g, side, idx, amount) {
  const b = g[side].board[idx];
  if (!b) return;
  b.curHp -= amount;
  fx(g, side, idx, '-' + amount, '#ffd166');
  if (b.curHp <= 0) {
    g[side].board.splice(idx, 1);
    log(g, b.name + ' is shattered!');
    fx(g, side, idx, 'SHATTERED', '#ffffff');
  }
}

export function canPlay(g, side, card) {
  const s = g[side];
  if (card.cost > s.energy) return false;
  if (card.type === 'beast' && s.board.length >= BOARD_MAX) return false;
  return true;
}

// Play a hand card. Spells that need a target return 'target' first.
export function playCard(g, side, handIdx, target) {
  const s = g[side], card = s.hand[handIdx];
  if (!card || !canPlay(g, side, card)) return false;
  if (card.type === 'spell' && (card.kind === 'damage' || card.kind === 'buff') && !target) return 'target';
  s.energy -= card.cost;
  s.hand.splice(handIdx, 1);
  if (card.type === 'beast') {
    card.curHp = card.hp; card.ready = false;
    s.board.push(card);
    log(g, (side === 'player' ? 'You summon ' : s.name + ' summons ') + card.name + ' ' + card.atk + '/' + card.hp);
    if (card.fused) banner(g, 'FUSION!', card.name + '  ' + card.atk + '/' + card.hp);
    onEnter(g, side, card);
  } else {
    castSpell(g, side, card, target);
  }
  checkEnd(g);
  return true;
}

function castSpell(g, side, card, target) {
  const foe = other(side), s = g[side];
  log(g, (side === 'player' ? 'You cast ' : s.name + ' casts ') + card.name);
  banner(g, card.name, card.text);
  if (card.kind === 'damage') {
    if (target.hero) damageHero(g, foe, card.amount);
    else damageBeast(g, foe, target.idx, card.amount);
    if (card.name === 'Undertow') draw(g, side, 1);
    if (card.name === 'Soul Rend') s.hp = Math.min(s.maxHp, s.hp + 2);
  } else if (card.kind === 'aoe') {
    for (let i = g[foe].board.length - 1; i >= 0; i--) damageBeast(g, foe, i, card.amount);
  } else if (card.kind === 'draw') {
    draw(g, side, card.amount);
    if (card.name === 'Dark Bargain') damageHero(g, side, 2);
  } else if (card.kind === 'heal') {
    s.hp = Math.min(s.maxHp, s.hp + card.amount);
    fx(g, side, -1, '+' + card.amount, '#7bf1a8');
  } else if (card.kind === 'revive') {
    s.hp = Math.min(s.maxHp, s.hp + card.amount); draw(g, side, 1);
    fx(g, side, -1, '+' + card.amount, '#7bf1a8');
  } else if (card.kind === 'buff') {
    const b = s.board[target.idx];
    if (b) {
      if (card.name === 'Tailwind') { b.atk += 2; b.hp += 2; b.curHp += 2; if (!b.keywords.includes('SWIFT')) b.keywords.push('SWIFT'); b.ready = true; }
      else { b.hp += 4; b.curHp += 4; if (!b.keywords.includes('GUARD')) b.keywords.push('GUARD'); }
      fx(g, side, target.idx, 'BUFFED', '#7bf1a8');
    }
  } else if (card.kind === 'refresh') {
    for (const b of s.board) b.ready = true;
  }
}

// FUSION: two beasts in hand become one chimera in hand, both keywords
// kept, cost discounted by 2, stats summed minus 1. Apex pairs (the 12
// named recipes) gain a third keyword and +1/+1.
export function fuseCards(g, side, i, j) {
  const s = g[side];
  if (s.fusedThisTurn) { if (side === 'player') g.message = 'One fusion per turn.'; return false; }
  const a = s.hand[i], b = s.hand[j];
  if (!a || !b || a.type !== 'beast' || b.type !== 'beast') return false;
  const apex = apexFor(a.element, b.element);
  const keywords = [...new Set([...a.keywords, ...b.keywords])];
  if (apex && !keywords.includes(apex.bonus)) keywords.push(apex.bonus);
  const chimera = {
    id: -1, uid: uid++, type: 'beast', fused: true,
    name: apex ? apex.name : a.name.split(' ').pop() + '-' + b.name.split(' ').pop() + ' Chimera',
    element: a.element, elements: [a.element, b.element],
    cost: Math.max(2, a.cost + b.cost - 2),
    atk: a.atk + b.atk - 1 + (apex ? 1 : 0),
    hp: a.hp + b.hp - 1 + (apex ? 1 : 0),
    keywords, rarity: 'legend',
    text: 'Fused: ' + a.name + ' + ' + b.name + '. ' + keywords.join(' + ') + '.',
  };
  chimera.curHp = chimera.hp; chimera.ready = false;
  s.hand = s.hand.filter((_, k) => k !== i && k !== j);
  s.hand.push(chimera);
  s.fusedThisTurn = true;
  if (side === 'player') g.fusions++;
  banner(g, apex ? 'APEX FUSION!' : 'FUSION!', chimera.name + '  ' + chimera.atk + '/' + chimera.hp + '  for ' + chimera.cost);
  log(g, 'FUSED ' + a.name + ' + ' + b.name + ' = ' + chimera.name);
  return chimera;
}

export function legalTargets(g, side) {
  // GUARD beasts must be attacked first.
  const foe = g[other(side)];
  const guards = foe.board.map((b, i) => (b.keywords.includes('GUARD') ? i : -1)).filter((i) => i >= 0);
  return guards.length ? guards : foe.board.map((_, i) => i);
}

export function attack(g, side, idx, target) {
  const s = g[side], foeSide = other(side), foe = g[foeSide];
  const atk = s.board[idx];
  if (!atk || !atk.ready) return false;
  const guards = legalTargets(g, side);
  const hasGuard = foe.board.some((b) => b.keywords.includes('GUARD'));
  if (hasGuard && (target.hero || !guards.includes(target.idx))) {
    if (side === 'player') g.message = 'A GUARD beast blocks the way!';
    return false;
  }
  atk.ready = false;
  atk.lunge = g.time;
  if (target.hero) {
    log(g, atk.name + ' hits ' + foe.name + ' for ' + atk.atk);
    damageHero(g, foeSide, atk.atk);
  } else {
    const def = foe.board[target.idx];
    log(g, atk.name + ' (' + atk.atk + '/' + atk.curHp + ') vs ' + def.name + ' (' + def.atk + '/' + def.curHp + ')');
    damageBeast(g, foeSide, target.idx, atk.atk);
    const still = s.board.indexOf(atk);
    if (still >= 0) damageBeast(g, side, still, def.atk);
  }
  if (atk.keywords.includes('DRAIN') && s.board.includes(atk)) {
    s.hp = Math.min(s.maxHp, s.hp + atk.atk);
    fx(g, side, s.board.indexOf(atk), '+' + atk.atk + ' DRAIN', '#c07bff');
  }
  checkEnd(g);
  return true;
}

export function endTurn(g) {
  if (g.screen !== 'battle') return;
  g.selected = -1; g.attacker = -1; g.pendingSpell = -1; g.fuseMode = false; g.fusePicks = [];
  beginTurn(g, 'enemy');
  g.aiQueue = planAiTurn(g);
}

// The rival: fuse two cheap beasts when it can afford the chimera, play
// its best affordable cards, cast removal on your biggest threat, then
// attack - trading up when a beast can kill and survive, else face.
function planAiTurn(g) {
  const steps = [];
  steps.push(() => {
    const s = g.enemy;
    const beasts = s.hand.map((c, i) => [c, i]).filter(([c]) => c.type === 'beast' && c.cost <= 4);
    if (beasts.length >= 2 && s.board.length < BOARD_MAX) {
      const [a, i] = beasts[0], [b, j] = beasts[1];
      if (Math.max(2, a.cost + b.cost - 2) <= s.energy) fuseCards(g, 'enemy', i, j);
    }
  });
  for (let k = 0; k < 4; k++) {
    steps.push(() => {
      const s = g.enemy;
      const playable = s.hand.map((c, i) => [c, i]).filter(([c]) => canPlay(g, 'enemy', c));
      if (!playable.length) return;
      playable.sort((x, y) => (y[0].cost + (y[0].fused ? 3 : 0)) - (x[0].cost + (x[0].fused ? 3 : 0)));
      const [card, idx] = playable[0];
      if (card.type === 'spell' && card.kind === 'damage') {
        const threats = g.player.board.map((b, i) => [b, i]).filter(([b]) => b.atk >= 4);
        if (threats.length) { playCard(g, 'enemy', idx, { idx: threats[0][1] }); return; }
        if (g.player.hp <= card.amount) { playCard(g, 'enemy', idx, { hero: true }); return; }
        const alt = playable.find(([c]) => c.type === 'beast');
        if (alt) { playCard(g, 'enemy', alt[1]); return; }
        playCard(g, 'enemy', idx, { hero: true }); return;
      }
      if (card.type === 'spell' && card.kind === 'buff') {
        if (!s.board.length) return;
        playCard(g, 'enemy', idx, { idx: 0 }); return;
      }
      if (card.type === 'spell' && card.kind === 'aoe' && !g.player.board.length) return;
      playCard(g, 'enemy', idx);
    });
  }
  for (let k = 0; k < BOARD_MAX; k++) {
    steps.push(() => {
      const s = g.enemy;
      const ready = s.board.findIndex((b) => b.ready);
      if (ready < 0 || g.screen !== 'battle') return;
      const atk = s.board[ready];
      const legal = legalTargets(g, 'enemy');
      const hasGuard = g.player.board.some((b) => b.keywords.includes('GUARD'));
      let target = { hero: true };
      const killable = legal.filter((i) => g.player.board[i].curHp <= atk.atk);
      if (hasGuard && legal.length) target = { idx: legal[0] };
      else if (killable.length && (g.player.board[killable[0]].atk >= 4 || atk.curHp > g.player.board[killable[0]].atk)) target = { idx: killable[0] };
      else if (g.player.hp > atk.atk && legal.length && atk.atk <= 2) target = { idx: legal[0] };
      attack(g, 'enemy', ready, target);
    });
  }
  steps.push(() => {
    if (g.screen !== 'battle') return;
    beginTurn(g, 'player');
    banner(g, 'Your Turn', 'Turn ' + g.turn + ' - fuse, summon, strike!');
  });
  return steps;
}

export function checkEnd(g) {
  if (g.screen !== 'battle' || !g.player || !g.enemy) return;
  if (g.enemy.hp <= 0) {
    g.screen = 'win'; g.wins++;
    if (g.campaign) g.beaten.add(g.bossIdx);
    saveProgress(g);
    log(g, 'Victory over ' + g.enemy.name + '!');
  } else if (g.player.hp <= 0) {
    g.screen = 'lose'; g.losses++;
    saveProgress(g);
    log(g, 'Defeated by ' + g.enemy.name);
  }
}

export { ELEMENTS, BOSSES, CARDS };
