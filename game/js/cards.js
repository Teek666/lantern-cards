'use strict';
/*
 * Lantern Cards — cards.js
 *
 * Everything about the duel that does not touch the DOM lives here:
 * the ten cards 奶蛙 can play, the twenty-card deck they come from,
 * the five lantern ghosts waiting down the lane, and the little
 * seeded random generator that makes a run repeatable when the URL
 * carries ?seed=123 (the screenshot scenes lean on that).
 */

/* ------------------------------------------------------------------ */
/* Randomness                                                          */
/* ------------------------------------------------------------------ */

// mulberry32: tiny, fast, good enough for shuffling a deck.
const Dice = (() => {
  const query = new URLSearchParams(window.location.search);
  let state = parseInt(query.get('seed'), 10);
  if (!Number.isFinite(state)) {
    state = Math.floor(Math.random() * 4294967296);
  }
  state = state >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    between(low, high) {
      return low + Math.floor(this.next() * (high - low + 1));
    },
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(this.next() * (i + 1));
        const held = list[i];
        list[i] = list[j];
        list[j] = held;
      }
      return list;
    },
  };
})();

/* ------------------------------------------------------------------ */
/* 奶蛙's cards                                                        */
/* ------------------------------------------------------------------ */

// kind drives the effect in app.js; power is the headline number.
// band is the colour strip across the top of the printed card.
const CARD_BOOK = {
  slash: {
    title: '提灯斩', cost: 1, kind: 'hit', power: 6,
    glyph: 'blade', band: '#e5484d', headline: '6 伤害',
    flavour: '挥灯斩向敌人。',
  },
  heavy: {
    title: '破灯重击', cost: 2, kind: 'hit', power: 11,
    glyph: 'hammer', band: '#c62f36', headline: '11 伤害',
    flavour: '势大力沉的一击。',
  },
  twin: {
    title: '连环灯影', cost: 2, kind: 'twin', power: 4,
    glyph: 'cross', band: '#e5484d', headline: '4×2 伤害',
    flavour: '灯影连闪两次。',
  },
  guard: {
    title: '守夜盾', cost: 1, kind: 'guard', power: 7,
    glyph: 'shield', band: '#2f7fd0', headline: '7 护盾',
    flavour: '挡下敌人的攻击。',
  },
  rest: {
    title: '奶蛙小憩', cost: 1, kind: 'mend', power: 6,
    glyph: 'heart', band: '#2fa84f', headline: '回复 6',
    flavour: '靠着灯火歇口气。',
  },
  siphon: {
    title: '灯火汲取', cost: 1, kind: 'draw', power: 2,
    glyph: 'cards', band: '#7c5cd6', headline: '抽 2 张',
    flavour: '借灯光看清牌面。',
  },
  venom: {
    title: '毒雾灯油', cost: 1, kind: 'venom', power: 4,
    glyph: 'flask', band: '#3d9b4f', headline: '中毒 4 层',
    flavour: '每回合掉等同层数的血，层数-1。',
  },
  kindle: {
    title: '燃灯', cost: 1, kind: 'kindle', power: 2,
    glyph: 'flame', band: '#e07f2e', headline: '燃烧 2 回合',
    flavour: '2 回合内每回合烧 4 点。',
  },
  gather: {
    title: '蓄势待发', cost: 0, kind: 'energy', power: 1,
    glyph: 'bolt', band: '#d99a1f', headline: '+1 能量',
    flavour: '压低帽檐，攒一口气。',
  },
  leech: {
    title: '吸血灯芯', cost: 2, kind: 'leech', power: 7,
    glyph: 'drop', band: '#b83a6e', headline: '7 伤害 · 回 4',
    flavour: '抽走火苗补自己。',
  },
};

// Twenty cards: four cheap slashes to lean on, a pair of finishers,
// shields for the turns the ghost telegraphs something ugly, and a
// sprinkle of tricks.
const DECK_LIST = [
  'slash', 'slash', 'slash', 'slash',
  'heavy', 'heavy', 'twin',
  'guard', 'guard', 'guard', 'guard',
  'rest', 'rest',
  'siphon', 'siphon',
  'venom', 'venom',
  'kindle', 'gather', 'leech',
];

const HERO_MAX_HP = 50;
const ENERGY_PER_TURN = 3;
const HAND_AT_TURN_START = 5;
const HAND_LIMIT = 8;
const GHOST_HAND = 3; // the ghost holds three move cards, next one face-up

/* ------------------------------------------------------------------ */
/* The lantern ghosts                                                  */
/* ------------------------------------------------------------------ */

// One ghost per level; after the fifth the lane loops with tougher
// versions (more health, harder hits, a prefix on the name).
const GHOST_ROSTER = [
  { name: '提灯小幽灵', hp: 28, bite: 6,  cloth: '#a8c8ec', trim: '#5b7fb8', hat: 'none' },
  { name: '守夜灯灵',   hp: 38, bite: 7,  cloth: '#7fd1c0', trim: '#2e7d6e', hat: 'hood' },
  { name: '紫雾提灯客', hp: 48, bite: 8,  cloth: '#b79ced', trim: '#6a4fa3', hat: 'horns' },
  { name: '赤焰灯魔',   hp: 60, bite: 9,  cloth: '#f0937a', trim: '#a84a30', hat: 'flames' },
  { name: '墨夜提灯王', hp: 76, bite: 11, cloth: '#8d7bb8', trim: '#4a3a75', hat: 'crown' },
];

const LOOP_PREFIX = ['', '强·', '狂·', '极·'];

function ghostForLevel(level) {
  const seat = (level - 1) % GHOST_ROSTER.length;
  const loop = Math.floor((level - 1) / GHOST_ROSTER.length);
  const base = GHOST_ROSTER[seat];
  const prefix = LOOP_PREFIX[Math.min(loop, LOOP_PREFIX.length - 1)];
  const health = base.hp + loop * 24;
  return {
    name: prefix + base.name,
    hp: health,
    maxHp: health,
    bite: base.bite + loop * 3,
    shield: 0,
    venom: 0,   // stacks; ticks at the start of the ghost's turn
    burning: 0, // turns left; 4 damage a turn
    cloth: base.cloth,
    trim: base.trim,
    hat: base.hat,
  };
}

/* ------------------------------------------------------------------ */
/* What the ghost is about to do                                       */
/* ------------------------------------------------------------------ */

// A move card. The face-up one in the ghost's hand is its intent:
//   strike  — plain damage
//   smash   — the heavy blow that follows a charge
//   ward    — gains shield
//   mend    — heals itself when hurt
//   charge  — does nothing now, but the next card becomes a smash,
//             shown face-up so you can decide whether to shield.
function drawGhostMove(level, ghost) {
  const roll = Dice.next();
  const hurtBadly = ghost.hp < ghost.maxHp * 0.45;
  if (hurtBadly && roll < 0.14) {
    const amount = Dice.between(6, 9) + Math.floor(level / 2);
    return { type: 'mend', amount, label: '回复 ' + amount, glyph: 'heart', mood: 'calm' };
  }
  if (roll < 0.58) {
    const amount = ghost.bite + Dice.between(-1, 2);
    return { type: 'strike', amount, label: '攻击 ' + amount, glyph: 'blade', mood: 'angry' };
  }
  if (roll < 0.8) {
    const amount = Dice.between(6, 9) + Math.floor(level / 2);
    return { type: 'ward', amount, label: '防御 +' + amount, glyph: 'shield', mood: 'calm' };
  }
  return { type: 'charge', amount: 0, label: '蓄力中…', glyph: 'spark', mood: 'charging' };
}

function smashMove(ghost) {
  const amount = ghost.bite + Dice.between(5, 8);
  return { type: 'smash', amount, label: '重击 ' + amount, glyph: 'hammer', mood: 'charging' };
}
