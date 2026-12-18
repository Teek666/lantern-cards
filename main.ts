// Lantern Cards — 奶蛙卡牌对决
// Entry point for the make.fun card-game competition
// (best-card-game-20261218-0000).
//
// The game itself is the static game/ folder next to this file:
// plain HTML, CSS and classic scripts, no library, no network,
// playable offline from game/index.html with touch, mouse or
// keyboard. Running this file hands the entry in: it copies game/
// and screenshots/ into the output directory and writes
// dossier.json, the summary the judge reads, via the vendored
// make.fun library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//   node serve.ts        (then open the printed address to play)
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
if (existsSync(join(entryDir, 'screenshots'))) {
  cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
} else {
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
}

// Competition limits: the dossier text budget, at most four
// screenshots of at most 256 KiB each, and the game tree caps.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, limits);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('Lantern Cards ready: game/, screenshots/ and dossier.json in ' + outputDir);
} catch (error) {
  if (error instanceof DossierError) {
    console.error('Dossier refused' + (error.limit ? ' (' + error.limit + ')' : '') + ': ' + error.message);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
