// Hands Tidewrack in (Node 22, standard library only). The game is game/: static files a desktop
// browser opens offline, with no build step and no library. This program copies game/ and
// screenshots/ into the output directory and writes dossier.json with the kit's buildDossier.
// The output directory is /output in the grader; MAKEFUN_OUTPUT_DIR overrides it elsewhere:
//   MAKEFUN_OUTPUT_DIR=../tidewrack-out node main.ts

import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own limits: 160 KiB of source text, 3-4 screenshots of at most 256 KiB, and room in
// game/ for 993 entries and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(output, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    rmSync(join(output, part), { recursive: true, force: true });
    cpSync(join(repo, part), join(output, part), { recursive: true });
  }
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
}

try {
  handIn();
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
  process.exitCode = 1;
}
