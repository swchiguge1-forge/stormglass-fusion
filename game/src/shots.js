// Deterministic screenshot scenes (?shot=cover|title|win|lose&seed=7).
// The cover is the fusion moment at full strength: an apex chimera on
// your board, both hands and both life totals visible, the FUSION
// banner up, energy and boss progress in the sidebar.
import { CARDS } from './config.js';
import { startBattle, instance, fuseCards } from './world.js';

function beast(name) {
  return instance(CARDS.find((c) => c.name === name));
}
function spell(name) {
  return instance(CARDS.find((c) => c.name === name));
}

export function stageShot(g, shot) {
  if (shot === 'title') {
    g.screen = 'title';
    g.beaten = new Set([0, 1]); g.wins = 7; g.losses = 2;
    return;
  }
  startBattle(g, 5, true);
  g.beaten = new Set([0, 1, 2, 3]);
  g.wins = 11; g.losses = 3; g.turn = 7; g.fusions = 3;
  g.player.hp = 22; g.enemy.hp = 19;
  g.player.maxEnergy = 8; g.player.energy = 5;
  g.enemy.maxEnergy = 8; g.enemy.energy = 0;
  // Enemy board: a GUARD wall and two threats.
  const e1 = beast('Granite Knight'); e1.ready = false;
  const e2 = beast('Eclipse Serpent'); e2.curHp = 5;
  const e3 = beast('Pyre Fox');
  g.enemy.board = [e1, e2, e3];
  g.enemy.hand = [beast('Void Reaper'), spell('Starfall'), beast('Ashwing Bat'), beast('Cinder Dragon')];
  // Your board before the fusion: a SWIFT striker already out.
  const mine = beast('Tempest Wyvern'); mine.ready = true;
  const wall = beast('Crystal Stag'); wall.ready = true;
  g.player.board = [wall, mine];
  // Fuse Ember + Tide in hand into the apex Steamforge Leviathan, summon it.
  g.player.hand = [beast('Ember Roc'), beast('Glacier Leviathan'), spell('Lightning Arc'), beast('Sky Dancer'), spell('Deep Insight'), beast('Magma Hound'), beast('Zephyr Moth')];
  const chimera = fuseCards(g, 'player', 0, 1);
  if (chimera) {
    g.player.hand = g.player.hand.filter((c) => c !== chimera);
    chimera.ready = true;
    g.player.board.push(chimera);
  }
  const stats = chimera ? chimera.atk + '/' + chimera.hp : '';
  g.log = [
    'FUSED Ember Roc + Glacier Leviathan',
    '= Steamforge Leviathan ' + stats + '!',
    'Tempest Wyvern is ready to strike',
    'Eclipse Serpent hits you for 7',
    'Boss 6 of 6 - The Shattered Sky',
  ];
  g.banner = { text: 'APEX FUSION!', sub: 'Steamforge Leviathan ' + stats + ' - BLAST + FLOW + GUARD', born: 0, until: 1e9 };
  if (shot === 'win') {
    g.enemy.hp = 0; g.player.hp = 14; g.screen = 'win'; g.banner = null;
    g.beaten = new Set([0, 1, 2, 3, 4, 5]);
  } else if (shot === 'lose') {
    g.player.hp = 0; g.enemy.hp = 9; g.screen = 'lose'; g.banner = null;
    g.player.board = [];
  }
}
