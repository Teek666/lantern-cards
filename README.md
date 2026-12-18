# 🏮 Lantern Cards — 奶蛙卡牌对决

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Teek666/lantern-cards/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Teek666/lantern-cards/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete card duel in the browser. The lantern ghosts are blocking the
night road, and **Teek** — a round yellow frog in a white shirt, grey
waistcoat, long brown herringbone coat and newsboy cap — answers with a
hand of cards. Every turn the ghost's next card lies face-up on the
table: read it, then decide whether your 3 energy goes on damage or on
the shield that stops the blow you can see coming.

![Title screen](screenshots/1-cover.jpg)
![Battle: your hand, the ghost's hand, energy and life totals](screenshots/2-battle.jpg)
![Victory](screenshots/3-victory.jpg)
![Defeat](screenshots/4-defeat.jpg)

## What's in a run

- **A readable duel** — you hold 5 cards, the ghost holds 3 with its
  next move face-up (attack, heavy, defend, mend, or a charge that
  turns the following card into a face-up heavy strike).
- **10 card types, 20-card deck** — 提灯斩 / 破灯重击 / 连环灯影 strikes,
  守夜盾 shield, 奶蛙小憩 heal, 灯火汲取 draw, 毒雾灯油 poison,
  燃灯 burn, 蓄势待发 energy, 吸血灯芯 drain; costs and values printed
  on every card, discard reshuffles into the deck.
- **Five lantern ghosts** — 提灯小幽灵 → 守夜灯灵 → 紫雾提灯客 →
  赤焰灯魔 → 墨夜提灯王, then the cycle returns stronger. Clearing a
  level heals 14; life totals, shield, poison and burn are always on
  the table.
- **Touch, mouse and keyboard** — tap or click a card, or press 1–8 to
  play and E to end the turn; Enter starts. Phone portrait and wide
  desktop layouts.
- **All hand-drawn inline SVG art and synth sound** — no image or audio
  files, no library, no network; the whole game is static files in
  `game/` and plays offline.

## Run it

Open `game/index.html` in any browser, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

Hand-in check (copies `game/` + `screenshots/` and builds the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/js/data.js` — cards, deck recipe, ghosts, seeded RNG, ghost moves
- `game/js/art.js` — inline SVG icons, the hero, the lantern ghosts
- `game/js/audio.js` — WebAudio synth cues
- `game/js/main.js` — rendering, turn flow, input, screenshot scenes
- `game/css/style.css` — night-lantern table, phone + desktop layouts
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library
