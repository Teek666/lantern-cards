'use strict';
/*
 * Lantern Cards — app.js
 *
 * The duel itself. 奶蛙 starts every turn with 3 energy and a fresh
 * hand of five; the ghost holds three move cards with the next one
 * face-up, so each turn is a judgement call: spend the energy on
 * damage, or keep a shield up for the blow you can already see.
 * Win and the lane continues to the next ghost, health carrying
 * over; lose and the run starts again from the first lantern.
 *
 * ?shot=cover|battle|victory|defeat stages a still scene for the
 * entry screenshots; ?seed=N makes the shuffle repeatable.
 */

/* ------------------------------------------------------------------ */
/* Tiny synth for sound effects (no audio files)                       */
/* ------------------------------------------------------------------ */

const Sound = {
  ctx: null,
  enabled: true,
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, length, type, gain, slideTo) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + length);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + length + 0.02);
  },
  playCard() { this.tone(520, 0.12, 'triangle', 0.1, 780); },
  hit() { this.tone(180, 0.16, 'sawtooth', 0.09, 70); },
  shieldUp() { this.tone(340, 0.18, 'sine', 0.11, 520); },
  mend() { this.tone(440, 0.22, 'sine', 0.1, 660); },
  hurt() { this.tone(140, 0.2, 'square', 0.07, 80); },
  win() { [523, 659, 784].forEach((f, i) => setTimeout(() => this.tone(f, 0.24, 'triangle', 0.12), i * 110)); },
  lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => this.tone(f, 0.3, 'triangle', 0.11), i * 140)); },
};

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

const params = new URLSearchParams(window.location.search);
const shotScene = params.get('shot');

const run = {
  level: 1,
  turn: 1,
  hero: { hp: HERO_MAX_HP, maxHp: HERO_MAX_HP, shield: 0 },
  ghost: null,
  ghostHand: [],      // move cards; index 0 is face-up intent
  deck: [],
  hand: [],
  discard: [],
  energy: ENERGY_PER_TURN,
  busy: false,        // true while animations / the ghost's turn run
  over: false,
};

const el = (id) => document.getElementById(id);
const ui = {
  levelPill: el('level-pill'),
  turnPill: el('turn-pill'),
  heroSprite: el('hero-sprite'),
  ghostSprite: el('ghost-sprite'),
  ghostName: el('ghost-name'),
  heroFill: el('hero-hp-fill'),
  heroText: el('hero-hp-text'),
  ghostFill: el('ghost-hp-fill'),
  ghostText: el('ghost-hp-text'),
  heroChips: el('hero-chips'),
  ghostChips: el('ghost-chips'),
  intent: el('intent-box'),
  log: el('log-line'),
  hand: el('hand'),
  orbs: el('energy-orbs'),
  energyLabel: el('energy-label'),
  drawCount: el('draw-count'),
  discardCount: el('discard-count'),
  endTurn: el('end-turn'),
  overlay: el('overlay'),
  overlayArt: el('overlay-art'),
  overlayTitle: el('overlay-title'),
  overlayText: el('overlay-text'),
  overlayBtn: el('overlay-btn'),
  fx: el('fx-layer'),
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function say(message) {
  ui.log.textContent = message;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// A floating number over a fighter: damage red, healing green,
// shield blue, status purple.
function floatText(side, text, tone) {
  const host = side === 'hero' ? ui.heroSprite : ui.ghostSprite;
  const rect = host.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'float-num ' + tone;
  node.textContent = text;
  node.style.left = rect.left + rect.width / 2 + 'px';
  node.style.top = rect.top + rect.height * 0.32 + 'px';
  ui.fx.appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

function shake(side) {
  const node = side === 'hero' ? ui.heroSprite : ui.ghostSprite;
  node.classList.remove('hit-shake');
  void node.offsetWidth; // restart the animation
  node.classList.add('hit-shake');
}

function lunge(side) {
  const node = side === 'hero' ? ui.heroSprite : ui.ghostSprite;
  node.classList.remove('lunge');
  void node.offsetWidth;
  node.classList.add('lunge');
}

/* ------------------------------------------------------------------ */
/* Damage plumbing                                                     */
/* ------------------------------------------------------------------ */

// Shield soaks first; whatever gets through comes off health.
function wound(target, amount) {
  let left = amount;
  if (target.shield > 0) {
    const soaked = Math.min(target.shield, left);
    target.shield -= soaked;
    left -= soaked;
  }
  target.hp = clamp(target.hp - left, 0, target.maxHp);
  return left;
}

function strikeGhost(amount) {
  const dealt = wound(run.ghost, amount);
  floatText('ghost', '-' + amount, 'dmg');
  shake('ghost');
  Sound.hit();
  return dealt;
}

function strikeHero(amount) {
  const dealt = wound(run.hero, amount);
  floatText('hero', '-' + amount, 'dmg');
  shake('hero');
  Sound.hurt();
  return dealt;
}

function mendHero(amount) {
  run.hero.hp = clamp(run.hero.hp + amount, 0, run.hero.maxHp);
  floatText('hero', '+' + amount, 'heal');
  Sound.mend();
}

/* ------------------------------------------------------------------ */
/* Deck handling                                                       */
/* ------------------------------------------------------------------ */

function freshDeck() {
  run.deck = Dice.shuffle(DECK_LIST.slice());
  run.hand = [];
  run.discard = [];
}

function drawCards(count) {
  for (let i = 0; i < count; i += 1) {
    if (run.hand.length >= HAND_LIMIT) return;
    if (run.deck.length === 0) {
      if (run.discard.length === 0) return;
      run.deck = Dice.shuffle(run.discard);
      run.discard = [];
    }
    run.hand.push(run.deck.pop());
  }
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function chipRow(chips) {
  return chips
    .map((c) => '<span class="chip ' + c.tone + '">' + glyphSvg(c.glyph) + c.label + '</span>')
    .join('');
}

function renderFighters() {
  ui.levelPill.textContent = '第 ' + run.level + ' 关';
  ui.turnPill.textContent = '回合 ' + run.turn;
  ui.ghostName.textContent = run.ghost.name;
  ui.heroFill.style.width = (run.hero.hp / run.hero.maxHp) * 100 + '%';
  ui.heroText.textContent = run.hero.hp + ' / ' + run.hero.maxHp;
  ui.ghostFill.style.width = (run.ghost.hp / run.ghost.maxHp) * 100 + '%';
  ui.ghostText.textContent = run.ghost.hp + ' / ' + run.ghost.maxHp;

  const heroChips = [];
  if (run.hero.shield > 0) {
    heroChips.push({ glyph: 'shield', label: '护盾 ' + run.hero.shield, tone: 'blue' });
  }
  ui.heroChips.innerHTML = chipRow(heroChips);

  const ghostChips = [];
  if (run.ghost.shield > 0) {
    ghostChips.push({ glyph: 'shield', label: '护盾 ' + run.ghost.shield, tone: 'blue' });
  }
  if (run.ghost.venom > 0) {
    ghostChips.push({ glyph: 'flask', label: '中毒 ' + run.ghost.venom + ' 层', tone: 'green' });
  }
  if (run.ghost.burning > 0) {
    ghostChips.push({ glyph: 'flame', label: '燃烧 ' + run.ghost.burning + ' 回合', tone: 'orange' });
  }
  ui.ghostChips.innerHTML = chipRow(ghostChips);
}

// The ghost's hand: next move face-up, the rest face-down backs.
// This is the read the whole game turns on.
function renderIntent() {
  const next = run.ghostHand[0];
  let html = '<div class="intent-label">敌人手牌</div><div class="intent-cards">';
  if (next) {
    html +=
      '<div class="move-card face-up mood-' + next.mood + '">' +
        '<div class="move-glyph">' + glyphSvg(next.glyph) + '</div>' +
        '<div class="move-label">' + next.label + '</div>' +
      '</div>';
  }
  for (let i = 1; i < run.ghostHand.length; i += 1) {
    html += '<div class="move-card face-down">' + glyphSvg('lantern') + '<span>?</span></div>';
  }
  html += '</div>';
  ui.intent.innerHTML = html;
}

function cardHtml(key, index) {
  const card = CARD_BOOK[key];
  const playable = !run.busy && !run.over && card.cost <= run.energy;
  return (
    '<button type="button" class="card' + (playable ? '' : ' dim') + '" data-index="' + index + '"' +
      (playable ? '' : ' disabled') + ' aria-label="' + card.title + '，' + card.headline + '">' +
      '<span class="card-band" style="background:' + card.band + '"></span>' +
      '<span class="card-cost">' + card.cost + '</span>' +
      '<span class="card-key">' + (index + 1) + '</span>' +
      '<span class="card-glyph" style="color:' + card.band + '">' + glyphSvg(card.glyph) + '</span>' +
      '<span class="card-title">' + card.title + '</span>' +
      '<span class="card-headline">' + card.headline + '</span>' +
      '<span class="card-flavour">' + card.flavour + '</span>' +
    '</button>'
  );
}

function renderHand() {
  ui.hand.innerHTML = run.hand.map(cardHtml).join('');
  ui.hand.querySelectorAll('.card').forEach((node) => {
    node.addEventListener('click', () => playCard(Number(node.dataset.index)));
  });
}

function renderControls() {
  let orbs = '';
  for (let i = 0; i < Math.max(ENERGY_PER_TURN, run.energy); i += 1) {
    orbs += '<span class="orb' + (i < run.energy ? ' lit' : '') + '"></span>';
  }
  ui.orbs.innerHTML = orbs;
  ui.energyLabel.textContent = '能量 ' + run.energy + ' / ' + ENERGY_PER_TURN;
  ui.drawCount.textContent = '牌库 ' + run.deck.length;
  ui.discardCount.textContent = '弃牌 ' + run.discard.length;
  ui.endTurn.disabled = run.busy || run.over;
}

function renderAll() {
  renderFighters();
  renderIntent();
  renderHand();
  renderControls();
}

/* ------------------------------------------------------------------ */
/* Playing cards                                                       */
/* ------------------------------------------------------------------ */

async function playCard(index) {
  if (run.busy || run.over) return;
  const key = run.hand[index];
  if (!key) return;
  const card = CARD_BOOK[key];
  if (card.cost > run.energy) return;

  Sound.wake();
  run.busy = true;
  run.energy -= card.cost;
  run.hand.splice(index, 1);
  run.discard.push(key);
  Sound.playCard();
  lunge('hero');
  renderAll();
  await wait(240);

  const ghost = run.ghost;
  switch (card.kind) {
    case 'hit':
      strikeGhost(card.power);
      say('奶蛙打出' + card.title + '，' + ghost.name + '挨了 ' + card.power + ' 点。');
      break;
    case 'twin':
      strikeGhost(card.power);
      renderAll();
      await wait(300);
      if (ghost.hp > 0) strikeGhost(card.power);
      say('连环灯影闪了两下，一共 ' + card.power * 2 + ' 点。');
      break;
    case 'guard':
      run.hero.shield += card.power;
      floatText('hero', '护盾 +' + card.power, 'guard');
      Sound.shieldUp();
      say('守夜盾立起来了，护盾 ' + run.hero.shield + '。');
      break;
    case 'mend':
      mendHero(card.power);
      say('奶蛙靠着灯火歇了口气，回复 ' + card.power + '。');
      break;
    case 'draw':
      drawCards(card.power);
      say('灯火汲取，抽了 ' + card.power + ' 张牌。');
      break;
    case 'venom':
      ghost.venom += card.power;
      floatText('ghost', '中毒 ' + ghost.venom, 'status');
      say('毒雾灯油泼了过去，' + ghost.name + '中毒 ' + ghost.venom + ' 层。');
      break;
    case 'kindle':
      ghost.burning = Math.max(ghost.burning, card.power);
      floatText('ghost', '燃烧', 'status');
      say('燃灯点着了，' + ghost.name + '接下来 ' + ghost.burning + ' 回合每回合烧 4 点。');
      break;
    case 'energy':
      run.energy += card.power;
      floatText('hero', '能量 +' + card.power, 'guard');
      say('蓄势待发，能量 +1。');
      break;
    case 'leech':
      strikeGhost(card.power);
      mendHero(4);
      say('吸血灯芯抽走火苗，奶蛙回了 4 点。');
      break;
    default:
      break;
  }

  renderAll();
  run.busy = false;
  if (ghost.hp <= 0) {
    await levelCleared();
  } else {
    renderAll();
  }
}

/* ------------------------------------------------------------------ */
/* The ghost's turn                                                    */
/* ------------------------------------------------------------------ */

async function ghostTurn() {
  const ghost = run.ghost;

  // Status ticks first: venom, then burning.
  if (ghost.venom > 0) {
    const tick = ghost.venom;
    ghost.venom -= 1;
    strikeGhost(tick);
    say('毒雾发作，' + ghost.name + '掉了 ' + tick + ' 点血。');
    renderAll();
    await wait(650);
    if (ghost.hp <= 0) return levelCleared();
  }
  if (ghost.burning > 0) {
    ghost.burning -= 1;
    strikeGhost(4);
    say('火苗还在烧，' + ghost.name + '又掉 4 点。');
    renderAll();
    await wait(650);
    if (ghost.hp <= 0) return levelCleared();
  }

  // Then it plays the face-up card, and draws back up to three.
  const move = run.ghostHand.shift();
  lunge('ghost');
  await wait(260);
  switch (move.type) {
    case 'strike':
    case 'smash':
      strikeHero(move.amount);
      say(ghost.name + '打出' + move.label + '，奶蛙挨了 ' + move.amount + ' 点。');
      break;
    case 'ward':
      ghost.shield += move.amount;
      floatText('ghost', '护盾 +' + move.amount, 'guard');
      Sound.shieldUp();
      say(ghost.name + '给自己罩了 ' + move.amount + ' 点护盾。');
      break;
    case 'mend':
      ghost.hp = clamp(ghost.hp + move.amount, 0, ghost.maxHp);
      floatText('ghost', '+' + move.amount, 'heal');
      Sound.mend();
      say(ghost.name + '把灯火吞回去，回复 ' + move.amount + '。');
      break;
    case 'charge':
      floatText('ghost', '蓄力！', 'status');
      say(ghost.name + '在蓄力——下一张明牌是重击，架盾还是抢攻？');
      run.ghostHand.unshift(smashMove(ghost));
      break;
    default:
      break;
  }
  while (run.ghostHand.length < GHOST_HAND) {
    run.ghostHand.push(drawGhostMove(run.level, ghost));
  }
  renderAll();
  await wait(700);

  if (run.hero.hp <= 0) return runLost();
  return startHeroTurn();
}

async function endTurn() {
  if (run.busy || run.over) return;
  Sound.wake();
  run.busy = true;
  // Unplayed cards go to the discard; shield fades between turns
  // only after the ghost has had its swing at it.
  run.discard.push(...run.hand);
  run.hand = [];
  renderAll();
  await wait(320);
  await ghostTurn();
}

function startHeroTurn() {
  run.turn += 1;
  run.hero.shield = 0;
  run.energy = ENERGY_PER_TURN;
  drawCards(HAND_AT_TURN_START);
  run.busy = false;
  const next = run.ghostHand[0];
  say('第 ' + run.turn + ' 回合。' + run.ghost.name + '下一张明牌是「' + next.label + '」。');
  renderAll();
}

/* ------------------------------------------------------------------ */
/* Level flow                                                          */
/* ------------------------------------------------------------------ */

function setupLevel(level) {
  run.level = level;
  run.turn = 1;
  run.ghost = ghostForLevel(level);
  run.ghostHand = [];
  for (let i = 0; i < GHOST_HAND; i += 1) {
    run.ghostHand.push(drawGhostMove(level, run.ghost));
  }
  run.hero.shield = 0;
  run.energy = ENERGY_PER_TURN;
  run.over = false;
  run.busy = false;
  freshDeck();
  drawCards(HAND_AT_TURN_START);
  ui.ghostSprite.innerHTML = ghostSvg(run.ghost);
  hideOverlay();
  say(run.ghost.name + '提着灯拦在巷口。它的下一张明牌是「' + run.ghostHand[0].label + '」。');
  renderAll();
}

async function levelCleared() {
  run.over = true;
  run.busy = true;
  renderAll();
  Sound.win();
  await wait(650);
  const nextGhost = ghostForLevel(run.level + 1);
  showOverlay({
    art: heroSvg('win'),
    title: '第 ' + run.level + ' 关拿下！',
    text: run.ghost.name + '的灯灭了。奶蛙还剩 ' + run.hero.hp + ' 点血，巷子深处是' + nextGhost.name + '。',
    button: '下一关',
    onClick: () => setupLevel(run.level + 1),
  });
}

async function runLost() {
  run.over = true;
  run.busy = true;
  renderAll();
  Sound.lose();
  await wait(650);
  showOverlay({
    art: ghostSvg(run.ghost),
    title: '奶蛙的灯灭了…',
    text: '倒在第 ' + run.level + ' 关，' + run.ghost.name + '还剩 ' + run.ghost.hp + ' 点血。重新提灯，再走一遍巷子。',
    button: '重新开始',
    onClick: () => {
      run.hero.hp = HERO_MAX_HP;
      setupLevel(1);
    },
  });
}

function showOverlay({ art, title, text, button, onClick }) {
  ui.overlayArt.innerHTML = art;
  ui.overlayTitle.textContent = title;
  ui.overlayText.textContent = text;
  ui.overlayBtn.textContent = button;
  ui.overlay.hidden = false;
  ui.overlayBtn.onclick = () => {
    Sound.wake();
    onClick();
  };
}

function hideOverlay() {
  ui.overlay.hidden = true;
}

/* ------------------------------------------------------------------ */
/* Screenshot scenes (?shot=...)                                       */
/* ------------------------------------------------------------------ */

function stageShot(scene) {
  if (scene === 'cover') {
    setupLevel(1);
    showOverlay({
      art: heroSvg('cover'),
      title: 'Lantern Cards',
      text: '奶蛙卡牌对决：每回合 3 能量、5 张手牌，盯着提灯幽灵的下一张明牌出招。',
      button: '提灯开打',
      onClick: () => setupLevel(1),
    });
    return;
  }
  if (scene === 'battle') {
    // Mid-duel on level 4: statuses up, a smash telegraphed.
    run.hero.hp = 38;
    setupLevel(4);
    run.turn = 4;
    run.hero.shield = 7;
    run.ghost.hp = 34;
    run.ghost.venom = 3;
    run.ghost.burning = 1;
    run.hand = ['heavy', 'guard', 'venom', 'gather', 'leech'];
    run.deck = DECK_LIST.slice(0, 9);
    run.discard = DECK_LIST.slice(9, 15);
    run.ghostHand = [
      { type: 'smash', amount: 14, label: '重击 14', glyph: 'hammer', mood: 'charging' },
      drawGhostMove(4, run.ghost),
      drawGhostMove(4, run.ghost),
    ];
    say('赤焰灯魔蓄满了力，下一张明牌是重击 14——架盾，还是抢攻？');
    renderAll();
    return;
  }
  if (scene === 'victory') {
    run.hero.hp = 31;
    setupLevel(3);
    run.ghost.hp = 0;
    run.over = true;
    renderAll();
    showOverlay({
      art: heroSvg('win'),
      title: '第 3 关拿下！',
      text: '紫雾提灯客的灯灭了。奶蛙还剩 31 点血，巷子深处是赤焰灯魔。',
      button: '下一关',
      onClick: () => setupLevel(4),
    });
    return;
  }
  if (scene === 'defeat') {
    setupLevel(2);
    run.hero.hp = 0;
    run.ghost.hp = 17;
    run.over = true;
    renderAll();
    showOverlay({
      art: ghostSvg(run.ghost),
      title: '奶蛙的灯灭了…',
      text: '倒在第 2 关，守夜灯灵还剩 17 点血。重新提灯，再走一遍巷子。',
      button: '重新开始',
      onClick: () => {
        run.hero.hp = HERO_MAX_HP;
        setupLevel(1);
      },
    });
  }
}

/* ------------------------------------------------------------------ */
/* Boot and input                                                      */
/* ------------------------------------------------------------------ */

// Hanging lanterns and stars behind the duel, placed once.
function dressSky() {
  const sky = el('sky');
  let html = '';
  for (let i = 0; i < 46; i += 1) {
    const x = Dice.between(1, 99);
    const y = Dice.between(1, 46);
    const size = Dice.between(1, 3);
    html += '<span class="star" style="left:' + x + '%;top:' + y + '%;width:' + size + 'px;height:' + size + 'px"></span>';
  }
  [8, 22, 38, 62, 78, 92].forEach((x, i) => {
    const drop = 26 + (i % 3) * 30;
    html +=
      '<span class="hanging" style="left:' + x + '%;height:' + drop + 'px">' +
        '<span class="hanging-lamp">' + glyphSvg('lantern') + '</span>' +
      '</span>';
  });
  sky.innerHTML = html;
}

ui.heroSprite.innerHTML = heroSvg('main');
dressSky();

ui.endTurn.addEventListener('click', endTurn);
el('restart-btn').addEventListener('click', () => {
  Sound.wake();
  run.hero.hp = HERO_MAX_HP;
  setupLevel(1);
});
el('sound-btn').addEventListener('click', (event) => {
  Sound.enabled = !Sound.enabled;
  event.currentTarget.textContent = Sound.enabled ? '音效开' : '音效关';
  if (Sound.enabled) Sound.wake();
});

window.addEventListener('keydown', (event) => {
  if (event.key >= '1' && event.key <= '8') {
    playCard(Number(event.key) - 1);
  } else if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
    if (!ui.overlay.hidden) {
      ui.overlayBtn.click();
    } else {
      endTurn();
    }
  }
});

if (shotScene) {
  stageShot(shotScene);
} else {
  setupLevel(1);
}
