"use strict";
/* Lantern Cards — data.js
   Card definitions, the player's 20-card deck recipe, the five lantern
   ghosts, and the seeded RNG ( ?seed= makes a run reproducible, which the
   screenshot scenes rely on). No DOM in here. */

/* ---- seeded random: mulberry32 ---- */
var RNG = (function () {
  var params = new URLSearchParams(location.search);
  var seed = parseInt(params.get('seed'), 10);
  if (!isFinite(seed)) seed = (Math.random() * 4294967296) >>> 0;
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
function rand(min, max) { return min + Math.floor(RNG() * (max - min + 1)); }
function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(RNG() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

/* ---- the player's cards: cost in energy, value printed on the card ---- */
var CARDS = {
  slash:  { name: '提灯斩',   cost: 1, icon: 'sword',  band: '#e5484d', val: '6 伤害',        desc: '挥灯斩向敌人。' },
  heavy:  { name: '破灯重击', cost: 2, icon: 'heavy',  band: '#c62f36', val: '11 伤害',       desc: '势大力沉的一击。' },
  double: { name: '连环灯影', cost: 2, icon: 'double', band: '#e5484d', val: '4×2 伤害',      desc: '灯影连闪两次。' },
  shield: { name: '守夜盾',   cost: 1, icon: 'shield', band: '#2f7fd0', val: '7 护盾',        desc: '挡下敌人的攻击。' },
  heal:   { name: '奶蛙小憩', cost: 1, icon: 'heart',  band: '#2fa84f', val: '回复 6',        desc: '靠着灯火歇口气。' },
  draw:   { name: '灯火汲取', cost: 1, icon: 'draw',   band: '#7c5cd6', val: '抽 2 张',       desc: '借灯光看清牌面。' },
  poison: { name: '毒雾灯油', cost: 1, icon: 'poison', band: '#3d9b4f', val: '中毒 4 层',     desc: '每回合掉等同层数的血，层数-1。' },
  burn:   { name: '燃灯',     cost: 1, icon: 'flame',  band: '#e07f2e', val: '燃烧 2 回合',   desc: '2 回合内每回合烧 4 点。' },
  surge:  { name: '蓄势待发', cost: 0, icon: 'bolt',   band: '#d99a1f', val: '+1 能量',       desc: '压低帽檐，攒一口气。' },
  drain:  { name: '吸血灯芯', cost: 2, icon: 'drain',  band: '#b83a6e', val: '7 伤害 · 回 4', desc: '抽走火苗补自己。' }
};
var DECK_RECIPE = ['slash', 'slash', 'slash', 'slash', 'heavy', 'heavy', 'double',
                   'shield', 'shield', 'shield', 'shield', 'heal', 'heal',
                   'draw', 'draw', 'poison', 'poison', 'burn', 'surge', 'drain'];

/* ---- the lantern ghosts, one per level, five to a cycle ---- */
var ENEMIES = [
  { name: '提灯小幽灵', hp: 28, atk: 6,  body: '#a8c8ec', dark: '#5b7fb8', variant: 0 },
  { name: '守夜灯灵',   hp: 38, atk: 7,  body: '#7fd1c0', dark: '#2e7d6e', variant: 1 },
  { name: '紫雾提灯客', hp: 48, atk: 8,  body: '#b79ced', dark: '#6a4fa3', variant: 2 },
  { name: '赤焰灯魔',   hp: 60, atk: 9,  body: '#f0937a', dark: '#a84a30', variant: 3 },
  { name: '墨夜提灯王', hp: 76, atk: 11, body: '#8d7bb8', dark: '#4a3a75', variant: 4 }
];

var PLAYER_MAX = 50, BASE_ENERGY = 3, HAND_SIZE = 5, MAX_HAND = 8;
var ENEMY_HAND_SIZE = 3; /* ghost holds 3 cards; the first is face-up */

function enemyForLevel(level) {
  var idx = (level - 1) % ENEMIES.length;
  var cycle = Math.floor((level - 1) / ENEMIES.length);
  var base = ENEMIES[idx];
  var prefix = cycle === 0 ? '' : (cycle === 1 ? '强·' : (cycle === 2 ? '狂·' : '极·'));
  var hp = base.hp + cycle * 24;
  return {
    name: prefix + base.name, hp: hp, max: hp,
    atk: base.atk + cycle * 3, shield: 0, poison: 0, burn: 0,
    body: base.body, dark: base.dark, variant: base.variant
  };
}

/* A ghost's move card. The face-up one is its intent for this turn:
   attack / heavy / defend / mend / charge (charge turns the next card
   in its hand into a heavy strike, shown face-up so you can shield). */
function rollMove(level, enemy) {
  var r = RNG();
  if (enemy.hp < enemy.max * 0.45 && r < 0.14) {
    var mv = rand(6, 9) + Math.floor(level / 2);
    return { type: 'mend', value: mv, label: '回复 ' + mv };
  }
  if (r < 0.58) {
    var av = enemy.atk + rand(-1, 2);
    return { type: 'attack', value: av, label: '攻击 ' + av };
  }
  if (r < 0.8) {
    var dv = rand(6, 9) + Math.floor(level / 2);
    return { type: 'defend', value: dv, label: '防御 +' + dv };
  }
  return { type: 'charge', value: 0, label: '蓄力中…' };
}
function heavyMove(enemy) {
  var hv = enemy.atk + rand(5, 8);
  return { type: 'heavy', value: hv, label: '重击 ' + hv };
}
function moveIcon(type) {
  return type === 'attack' ? 'sword' : type === 'heavy' ? 'heavy'
       : type === 'defend' ? 'shield' : type === 'mend' ? 'heart' : 'charge';
}
function moveClass(type) {
  return (type === 'defend' || type === 'mend') ? 'calm'
       : (type === 'charge' || type === 'heavy') ? 'charge' : '';
}
