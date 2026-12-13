// Hand-in program for the fishing game entry.
//
// Copies the playable game and its screenshots into the output directory and
// writes the dossier the grader reads. Everything is derived only from the
// files in this repo, so repeated runs produce byte-identical output.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// The repo root is wherever this file lives, regardless of the caller's cwd.
const repoDir = dirname(fileURLToPath(import.meta.url));

// The harness points us at a writable folder; /output is the local default.
function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || '/output';
}

// Copy one repo subtree (game/ or screenshots/) into the output as-is.
function copyTreeIntoOutput(outputDir: string, name: string): void {
  cpSync(join(repoDir, name), join(outputDir, name), { recursive: true });
}

// The dossier describes the repo's game/ and screenshots/; write the exact
// bytes the vendor builder returns, with nothing added or reformatted.
function writeDossier(outputDir: string): void {
  // 160 KiB of source text is the contest's dossier budget.
  const dossierBytes = buildDossier(repoDir, { text_max_bytes: 163840 });
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
}

function main(): void {
  const outputDir = resolveOutputDir();

  // Create the output directory if needed, but never clear it: the harness
  // may keep other files there.
  mkdirSync(outputDir, { recursive: true });

  copyTreeIntoOutput(outputDir, 'game');
  copyTreeIntoOutput(outputDir, 'screenshots');
  writeDossier(outputDir);
}

main();
