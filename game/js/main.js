"use strict";
/* Lantern Cards — main.js
   Turn flow for the card duel: you hold 5 cards and 3 energy a turn;
   the ghost holds 3 move cards with the next one face-up, so every turn
   is a read — spend energy on damage, or shield the blow you can see
   coming. Clear a level to heal and climb; five ghosts to a cycle,
   then they return stronger. Touch, mouse and keyboard (1-8, E). */

var $ = function (id) { return document.getElementById(id); };
var arenaEl = $('arena'), handEl = $('hand'), logEl = $('log');
var playerArt = $('playerArt'), enemyArt = $('enemyArt');

playerArt.innerHTML = naiwaSVG('a');
$('startArt').innerHTML = naiwaSVG('b');
$('resultArt').innerHTML = naiwaSVG('c');

/* starfield */
(function () {
  var box = $('stars'), html = '';
  for (var i = 0; i < 64; i++) {
    var s = (RNG() * 2 + 1).toFixed(1);
    html += '<i style="left:' + (RNG() * 100).toFixed(1) + '%;top:' + (RNG() * 52).toFixed(1) +
            '%;width:' + s + 'px;height:' + s + 'px;animation-delay:' + (RNG() * 2.8).toFixed(2) + 's"></i>';
  }
  box.innerHTML = html;
})();

/* ---- state ---- */
var S = null;
function freshState() {
  return {
    level: 1, turn: 1, energy: BASE_ENERGY, busy: false, over: false, started: false,
    player: { hp: PLAYER_MAX, max: PLAYER_MAX, shield: 0 },
    enemy: null, enemyHand: [],
    hand: [], deck: [], discard: []
  };
}
function currentIntent() { return S.enemyHand[0] || null; }

/* ---- rendering ---- */
function log(msg) { logEl.textContent = msg; }

function renderHUD() {
  $('levelPill').textContent = '第 ' + S.level + ' 关';
  $('turnNum').textContent = S.turn;
  var p = S.player, e = S.enemy;
  $('playerHpFill').style.width = Math.max(0, p.hp / p.max * 100) + '%';
  $('playerHpFill').className = 'hpfill' + (p.hp <= p.max * 0.3 ? ' low' : '');
  $('playerHpText').textContent = Math.max(0, p.hp) + ' / ' + p.max;
  $('enemyName').textContent = e.name;
  $('enemyHpFill').style.width = Math.max(0, e.hp / e.max * 100) + '%';
  $('enemyHpFill').className = 'hpfill' + (e.hp <= e.max * 0.3 ? ' low' : '');
  $('enemyHpText').textContent = Math.max(0, e.hp) + ' / ' + e.max;

  var pc = '';
  if (p.shield > 0) pc += '<span class="chip shield">' + icon('shield') + '护盾 ' + p.shield + '</span>';
  $('playerChips').innerHTML = pc;
  var ec = '';
  if (e.shield > 0) ec += '<span class="chip shield">' + icon('shield') + '护盾 ' + e.shield + '</span>';
  if (e.poison > 0) ec += '<span class="chip poison">' + icon('poison') + '中毒 ' + e.poison + ' 层</span>';
  if (e.burn > 0) ec += '<span class="chip burn">' + icon('flame') + '燃烧 ' + e.burn + ' 回合</span>';
  $('enemyChips').innerHTML = ec;

  var orbs = '', total = Math.max(BASE_ENERGY, S.energy);
  for (var i = 0; i < total; i++) orbs += '<span class="orb' + (i < S.energy ? '' : ' spent') + '"></span>';
  $('energyOrbs').innerHTML = orbs;
  $('energyText').textContent = '能量 ' + S.energy + ' / ' + BASE_ENERGY;
  $('deckCount').textContent = S.deck.length;
  $('discardCount').textContent = S.discard.length;
  $('endTurn').disabled = S.busy || S.over || !S.started;
}

/* the ghost's hand: first card face-up (its intent), the rest face-down */
function renderEnemyHand() {
  var html = S.enemyHand.map(function (mv, i) {
    if (i === 0) {
      return '<div class="ecard face ' + moveClass(mv.type) + '" aria-label="敌人下一张牌：' + mv.label + '">' +
        '<span class="enext">下一张</span>' + icon(moveIcon(mv.type)) +
        '<span class="elabel">' + mv.label + '</span></div>';
    }
    return '<div class="ecard back" aria-label="敌人暗牌">' + icon('lantern') + '<span class="q">？</span></div>';
  }).join('');
  $('enemyHand').innerHTML = html;
}

function renderHand(animate) {
  handEl.className = S.hand.length > 5 ? 'many' : '';
  handEl.id = 'hand';
  if (!S.hand.length) {
    handEl.innerHTML = '<div class="hand-empty">手牌打完了，结束回合抽新牌。</div>';
    return;
  }
  handEl.innerHTML = S.hand.map(function (id, i) {
    var c = CARDS[id];
    var afford = c.cost <= S.energy && !S.busy && !S.over;
    return '<button class="card' + (afford ? '' : ' unaffordable') + (animate ? ' deal' : '') + '" data-idx="' + i + '"' +
      ' style="--band:' + c.band + (animate ? ';animation-delay:' + (i * 70) + 'ms' : '') + '"' +
      ' aria-label="' + c.name + '，费用 ' + c.cost + '，' + c.desc + '">' +
      '<span class="cost">' + c.cost + '</span>' +
      '<span class="keynum">' + (i + 1) + '</span>' +
      '<span class="cicon">' + icon(c.icon) + '</span>' +
      '<span class="cname">' + c.name + '</span>' +
      '<span class="cval">' + c.val + '</span>' +
      '<span class="cdesc">' + c.desc + '</span>' +
    '</button>';
  }).join('');
}
function renderAll(animateHand) { renderHUD(); renderEnemyHand(); renderHand(animateHand); }

/* ---- effects ---- */
function floatText(side, text, cls) {
  var el = document.createElement('div');
  el.className = 'float-num' + (cls ? ' ' + cls : '');
  el.textContent = text;
  var art = side === 'enemy' ? enemyArt : playerArt;
  var aRect = arenaEl.getBoundingClientRect(), r = art.getBoundingClientRect();
  el.style.left = (r.left - aRect.left + r.width / 2 + rand(-16, 16)) + 'px';
  el.style.top = (r.top - aRect.top + r.height * 0.28) + 'px';
  arenaEl.appendChild(el);
  setTimeout(function () { el.remove(); }, 1050);
}
function projectile(fromSide, toSide, done) {
  var from = (fromSide === 'enemy' ? enemyArt : playerArt).getBoundingClientRect();
  var to = (toSide === 'enemy' ? enemyArt : playerArt).getBoundingClientRect();
  var aRect = arenaEl.getBoundingClientRect();
  var dot = document.createElement('div');
  dot.className = 'projectile';
  var x0 = from.left - aRect.left + from.width / 2 - 8, y0 = from.top - aRect.top + from.height * 0.42;
  var x1 = to.left - aRect.left + to.width / 2 - 8, y1 = to.top - aRect.top + to.height * 0.42;
  dot.style.left = x0 + 'px'; dot.style.top = y0 + 'px';
  arenaEl.appendChild(dot);
  var anim = dot.animate([
    { transform: 'translate(0,0) scale(1)' },
    { transform: 'translate(' + ((x1 - x0) / 2) + 'px,' + ((y1 - y0) / 2 - 34) + 'px) scale(1.25)' },
    { transform: 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) scale(.85)' }
  ], { duration: 300, easing: 'ease-in' });
  anim.onfinish = function () { dot.remove(); if (done) done(); };
  setTimeout(function () { if (dot.parentNode) { dot.remove(); if (done) done(); } }, 420);
}
function poke(art, cls, ms) {
  art.classList.remove(cls);
  void art.offsetWidth;
  art.classList.add(cls);
  setTimeout(function () { art.classList.remove(cls); }, ms || 420);
}
function wait(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

/* ---- combat helpers ---- */
function damageEnemy(amount, opts) {
  opts = opts || {};
  var e = S.enemy, blocked = Math.min(e.shield, amount);
  e.shield -= blocked;
  var dealt = amount - blocked;
  e.hp -= dealt;
  poke(enemyArt, 'hit', 400);
  if (dealt > 0) floatText('enemy', '-' + dealt, opts.cls);
  if (blocked > 0) floatText('enemy', '护盾挡 ' + blocked, 'shield');
  SFX.hit();
  renderHUD();
  return dealt;
}
function damagePlayer(amount) {
  var p = S.player, blocked = Math.min(p.shield, amount);
  p.shield -= blocked;
  var dealt = amount - blocked;
  p.hp -= dealt;
  poke(playerArt, 'hit', 400);
  if (dealt > 0) floatText('player', '-' + dealt);
  if (blocked > 0) floatText('player', '护盾挡 ' + blocked, 'shield');
  if (dealt > 0) SFX.hurt(); else SFX.shield();
  renderHUD();
  return dealt;
}
function healPlayer(amount) {
  var p = S.player, real = Math.min(amount, p.max - p.hp);
  p.hp += real;
  floatText('player', '+' + real, 'heal');
  poke(playerArt, 'glow-up', 550);
  SFX.heal();
  renderHUD();
  return real;
}
function drawCards(n) {
  var drawn = 0;
  for (var i = 0; i < n; i++) {
    if (S.hand.length >= MAX_HAND) break;
    if (!S.deck.length) {
      if (!S.discard.length) break;
      S.deck = shuffle(S.discard); S.discard = [];
      log('弃牌洗回牌库，继续抽牌。');
    }
    S.hand.push(S.deck.pop());
    drawn++;
  }
  return drawn;
}
function dealEnemyHand() {
  S.enemyHand = [];
  for (var i = 0; i < ENEMY_HAND_SIZE; i++) S.enemyHand.push(rollMove(S.level, S.enemy));
}

/* ---- flow ---- */
function setupLevel(level, keepHp) {
  S.level = level;
  S.turn = 1;
  S.energy = BASE_ENERGY;
  S.over = false; S.busy = false;
  if (!keepHp) S.player.hp = S.player.max;
  S.player.shield = 0;
  S.enemy = enemyForLevel(level);
  S.deck = shuffle(DECK_RECIPE.slice());
  S.discard = []; S.hand = [];
  drawCards(HAND_SIZE);
  dealEnemyHand();
  enemyArt.innerHTML = ghostSVG(S.enemy);
  enemyArt.classList.remove('defeated');
  playerArt.classList.remove('defeated');
  log('第 ' + level + ' 关：' + S.enemy.name + ' 提着灯飘了过来，它的第一张牌是明牌。');
  renderAll(true);
}
function newGame() {
  S = freshState();
  S.started = true;
  setupLevel(1, false);
}

async function playCard(idx, cardEl) {
  if (!S.started || S.busy || S.over) return;
  var id = S.hand[idx];
  if (!id) return;
  var c = CARDS[id];
  if (c.cost > S.energy) {
    if (cardEl) poke(cardEl, 'shake', 320);
    log('能量不够：' + c.name + ' 需要 ' + c.cost + ' 点能量。');
    beep(180, .12, 'square', .05);
    return;
  }
  S.busy = true;
  S.energy -= c.cost;
  S.hand.splice(idx, 1);
  S.discard.push(id);
  if (cardEl) cardEl.classList.add('playing');
  SFX.play();
  renderHUD();
  await wait(190);
  renderHand(false);

  var e = S.enemy;
  if (id === 'slash' || id === 'heavy') {
    poke(playerArt, 'lunge-r', 360);
    await new Promise(function (res) { projectile('player', 'enemy', res); });
    var d = damageEnemy(id === 'slash' ? 6 : 11);
    log('奶蛙打出「' + c.name + '」，造成 ' + d + ' 点伤害。');
  } else if (id === 'double') {
    poke(playerArt, 'lunge-r', 360);
    await new Promise(function (res) { projectile('player', 'enemy', res); });
    damageEnemy(4);
    await wait(260);
    await new Promise(function (res) { projectile('player', 'enemy', res); });
    damageEnemy(4);
    log('「连环灯影」两连闪，灯火在幽灵身上炸开。');
  } else if (id === 'drain') {
    poke(playerArt, 'lunge-r', 360);
    await new Promise(function (res) { projectile('player', 'enemy', res); });
    damageEnemy(7);
    await wait(240);
    healPlayer(4);
    log('「吸血灯芯」抽走幽灵的火苗，奶蛙精神一振。');
  } else if (id === 'shield') {
    S.player.shield += 7;
    floatText('player', '护盾 +7', 'shield');
    poke(playerArt, 'shield-up', 550);
    SFX.shield();
    log('奶蛙架起「守夜盾」，护盾 +7。');
  } else if (id === 'heal') {
    healPlayer(6);
    log('奶蛙靠着灯火小憩，回复了生命。');
  } else if (id === 'draw') {
    var n = drawCards(2);
    floatText('player', '抽 ' + n + ' 张', 'energy');
    beep(740, .12, 'triangle', .07);
    log('「灯火汲取」照亮牌面，抽了 ' + n + ' 张牌。');
  } else if (id === 'poison') {
    await new Promise(function (res) { projectile('player', 'enemy', res); });
    e.poison += 4;
    floatText('enemy', '中毒 +4 层', 'status');
    poke(enemyArt, 'hit', 400);
    beep(320, .18, 'sine', .07);
    log('毒雾灯油泼了上去，' + e.name + ' 中毒 ' + e.poison + ' 层。');
  } else if (id === 'burn') {
    await new Promise(function (res) { projectile('player', 'enemy', res); });
    e.burn += 2;
    floatText('enemy', '燃烧 +2 回合', 'burn');
    poke(enemyArt, 'hit', 400);
    beep(440, .18, 'sawtooth', .04);
    log('灯火点着了' + e.name + '，将燃烧 ' + e.burn + ' 回合。');
  } else if (id === 'surge') {
    S.energy += 1;
    floatText('player', '能量 +1', 'energy');
    beep(990, .14, 'triangle', .08);
    log('奶蛙压低帽檐「蓄势待发」，能量 +1。');
  }
  renderAll(false);
  await wait(240);
  S.busy = false;
  renderAll(false);
  if (S.enemy.hp <= 0) await winLevel();
}

async function endTurn() {
  if (!S.started || S.busy || S.over) return;
  S.busy = true;
  S.discard = S.discard.concat(S.hand);
  S.hand = [];
  renderAll(false);
  log(S.enemy.name + ' 打出它的明牌……');
  await wait(520);

  var e = S.enemy;
  /* damage over time ticks before the ghost plays its card */
  if (e.poison > 0 && e.hp > 0) {
    floatText('enemy', '毒 -' + e.poison, 'status');
    e.hp -= e.poison;
    poke(enemyArt, 'hit', 400);
    log('毒性发作，' + e.name + ' 掉了 ' + e.poison + ' 点血。');
    e.poison = Math.max(0, e.poison - 1);
    renderHUD();
    await wait(620);
  }
  if (e.burn > 0 && e.hp > 0) {
    floatText('enemy', '烧 -4', 'burn');
    e.hp -= 4;
    poke(enemyArt, 'hit', 400);
    log('火焰灼烧，' + e.name + ' 掉了 4 点血。');
    e.burn -= 1;
    renderHUD();
    await wait(620);
  }
  if (e.hp <= 0) { S.busy = false; await winLevel(); return; }

  e.shield = 0; /* ghost shield expires as its turn begins */
  var it = S.enemyHand.shift();
  S.enemyHand.push(rollMove(S.level, e));
  renderEnemyHand();
  if (it.type === 'attack' || it.type === 'heavy') {
    poke(enemyArt, 'lunge-l', 380);
    await new Promise(function (res) { projectile('enemy', 'player', res); });
    var dealt = damagePlayer(it.value);
    log(e.name + (it.type === 'heavy' ? ' 蓄力重击' : ' 扑了上来') + '，奶蛙受到 ' + dealt + ' 点伤害。');
  } else if (it.type === 'defend') {
    e.shield += it.value;
    floatText('enemy', '护盾 +' + it.value, 'shield');
    poke(enemyArt, 'shield-up', 550);
    SFX.shield();
    log(e.name + ' 缩进灯影里，护盾 +' + it.value + '。');
  } else if (it.type === 'mend') {
    var real = Math.min(it.value, e.max - e.hp);
    e.hp += real;
    floatText('enemy', '+' + real, 'heal');
    poke(enemyArt, 'glow-up', 550);
    SFX.heal();
    log(e.name + ' 吸了口灯油，回复 ' + real + ' 点生命。');
  } else if (it.type === 'charge') {
    /* the next card in its hand becomes a face-up heavy strike */
    S.enemyHand[0] = heavyMove(e);
    renderEnemyHand();
    floatText('enemy', '蓄力！', 'burn');
    poke(enemyArt, 'glow-up', 600);
    beep(520, .2, 'sawtooth', .04);
    log(e.name + ' 正在蓄力，下一张明牌是重击——快架盾！');
  }
  renderHUD();
  await wait(640);

  if (S.player.hp <= 0) { S.busy = false; await loseGame(); return; }

  /* new player turn */
  S.turn += 1;
  S.energy = BASE_ENERGY;
  S.player.shield = 0;
  drawCards(HAND_SIZE);
  S.busy = false;
  log('第 ' + S.turn + ' 回合，轮到奶蛙出牌。');
  renderAll(true);
}

function showResult(title, text, stats, mainLabel, showRestart) {
  $('resultTitle').textContent = title;
  $('resultText').textContent = text;
  $('resultStats').innerHTML = stats.map(function (s) {
    return '<div class="stat"><div class="v">' + s[0] + '</div><div class="k">' + s[1] + '</div></div>';
  }).join('');
  $('resultMainBtn').textContent = mainLabel;
  $('resultRestartBtn').hidden = !showRestart;
  $('resultOverlay').hidden = false;
}

async function winLevel() {
  if (S.over) return;
  S.over = true; S.busy = true;
  renderAll(false);
  enemyArt.classList.add('defeated');
  floatText('enemy', '熄灭了！', 'energy');
  SFX.win();
  log(S.enemy.name + ' 的灯火熄灭了，奶蛙赢下这一关！');
  await wait(950);
  var healed = Math.min(14, S.player.max - S.player.hp);
  S.player.hp += healed;
  renderHUD();
  var boss = S.level % ENEMIES.length === 0;
  showResult(
    boss ? '提灯王倒下了！' : '过关！',
    boss ? '墨夜提灯王的灯火熄灭了，夜路亮了起来。奶蛙回复 ' + healed + ' 点生命——还想继续往深处走吗？'
         : S.enemy.name + ' 化作一缕青烟。奶蛙回复 ' + healed + ' 点生命，提灯走向下一段夜路。',
    [[S.level, '通关关卡'], [S.turn, '所用回合'], [Math.max(0, S.player.hp) + ' / ' + S.player.max, '剩余生命']],
    '进入第 ' + (S.level + 1) + ' 关', true
  );
  S.busy = false;
}

async function loseGame() {
  if (S.over) return;
  S.over = true; S.busy = true;
  renderAll(false);
  playerArt.classList.add('defeated');
  SFX.lose();
  log('奶蛙的灯火晃了晃，熄了……');
  await wait(950);
  showResult(
    '灯火熄了',
    '奶蛙在第 ' + S.level + ' 关被' + S.enemy.name + ' 拦下了。压压帽檐，再来一局吧。',
    [[S.level, '到达关卡'], [S.turn, '坚持回合'], [Math.max(0, S.enemy.hp), '敌人残血']],
    '再来一局', false
  );
  S.busy = false;
}

/* ---- input: tap / click, plus keyboard ---- */
handEl.addEventListener('click', function (ev) {
  var btn = ev.target.closest('.card');
  if (!btn) return;
  playCard(parseInt(btn.getAttribute('data-idx'), 10), btn);
});
$('endTurn').addEventListener('click', endTurn);
function startFromTitle() {
  $('startOverlay').hidden = true;
  beep(660, .12, 'triangle', .08);
  newGame();
}
function resultMain() {
  $('resultOverlay').hidden = true;
  beep(660, .12, 'triangle', .08);
  if (S.player.hp <= 0) { newGame(); }
  else { S.started = true; setupLevel(S.level + 1, true); }
}
$('startBtn').addEventListener('click', startFromTitle);
$('resultMainBtn').addEventListener('click', resultMain);
$('resultRestartBtn').addEventListener('click', function () {
  $('resultOverlay').hidden = true;
  newGame();
});
$('restartBtn').addEventListener('click', function () {
  $('startOverlay').hidden = true;
  $('resultOverlay').hidden = true;
  newGame();
});
$('soundBtn').addEventListener('click', function () {
  soundOn = !soundOn;
  this.textContent = soundOn ? '音效开' : '音效关';
  if (soundOn) beep(660, .1, 'triangle', .07);
});
document.addEventListener('keydown', function (ev) {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  var startOpen = !$('startOverlay').hidden;
  var resultOpen = !$('resultOverlay').hidden;
  if (startOpen || resultOpen) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      if (startOpen) startFromTitle(); else resultMain();
    }
    return;
  }
  if (!S || !S.started || S.busy || S.over) return;
  if (ev.key >= '1' && ev.key <= '8') {
    var idx = parseInt(ev.key, 10) - 1;
    playCard(idx, handEl.querySelector('[data-idx="' + idx + '"]'));
  } else if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
    ev.preventDefault();
    endTurn();
  }
});

/* ---- screenshot scenes (?shot=cover|battle|victory|defeat&seed=7) ----
   Deterministic staged states of the real game, motion frozen, so the
   entry screenshots are honest renders of this code. */
function shotScene(name) {
  document.body.classList.add('shot-mode');
  if (name === 'cover') return; /* title screen over the preview table */
  $('startOverlay').hidden = true;
  S = freshState();
  S.started = true;
  if (name === 'battle') {
    setupLevel(4, false); /* 赤焰灯魔 */
    S.turn = 4;
    S.player.hp = 38; S.player.shield = 7;
    S.enemy.hp = 34; S.enemy.poison = 3; S.enemy.burn = 1;
    S.hand = ['heavy', 'shield', 'poison', 'surge', 'drain'];
    S.deck = DECK_RECIPE.slice(0, 9);
    S.discard = DECK_RECIPE.slice(9, 15);
    S.energy = 3;
    S.enemyHand = [
      { type: 'heavy', value: 14, label: '重击 14' },
      { type: 'attack', value: 9, label: '攻击 9' },
      { type: 'defend', value: 8, label: '防御 +8' }
    ];
    log('赤焰灯魔蓄满了力，下一张明牌是重击 14——架盾，还是抢攻？');
    renderAll(false);
  } else if (name === 'victory') {
    setupLevel(5, false); /* 墨夜提灯王, just beaten */
    S.turn = 7;
    S.player.hp = 31;
    S.enemy.hp = 0;
    S.hand = ['slash', 'shield', 'heal'];
    S.deck = DECK_RECIPE.slice(0, 8);
    S.discard = DECK_RECIPE.slice(8, 17);
    enemyArt.classList.add('defeated');
    S.over = true;
    renderAll(false);
    showResult('提灯王倒下了！',
      '墨夜提灯王的灯火熄灭了，夜路亮了起来。奶蛙回复 14 点生命——还想继续往深处走吗？',
      [[5, '通关关卡'], [7, '所用回合'], ['45 / 50', '剩余生命']],
      '进入第 6 关', true);
  } else if (name === 'defeat') {
    setupLevel(4, false);
    S.turn = 6;
    S.player.hp = 0;
    S.enemy.hp = 12;
    S.hand = ['slash', 'draw'];
    S.deck = DECK_RECIPE.slice(0, 6);
    S.discard = DECK_RECIPE.slice(6, 18);
    playerArt.classList.add('defeated');
    S.over = true;
    renderAll(false);
    showResult('灯火熄了',
      '奶蛙在第 4 关被赤焰灯魔拦下了。压压帽檐，再来一局吧。',
      [[4, '到达关卡'], [6, '坚持回合'], [12, '敌人残血']],
      '再来一局', false);
  }
}

/* preview table behind the title screen */
S = freshState();
S.enemy = enemyForLevel(1);
S.enemyHand = [
  { type: 'attack', value: 6, label: '攻击 6' },
  { type: 'defend', value: 7, label: '防御 +7' },
  { type: 'charge', value: 0, label: '蓄力中…' }
];
S.hand = ['slash', 'shield', 'heavy', 'draw', 'surge'];
S.deck = DECK_RECIPE.slice(0, 15);
enemyArt.innerHTML = ghostSVG(S.enemy);
renderAll(false);

var shot = new URLSearchParams(location.search).get('shot');
if (shot) shotScene(shot);
