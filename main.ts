// main.ts — hand-in program for the Tideledger fishing game entry.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json with the kit's buildDossier.
// Runs on Node 22, standard library only, twice with identical bytes.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTreeIntoOutput(name: string): void {
  const source = join(repoDir, name);
  const target = join(outputDir, name);
  if (!existsSync(source)) {
    throw new Error("missing " + name + "/ in repository");
  }
  rmSync(target, { recursive: true, force: true });
  cpSync(source, target, { recursive: true });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTreeIntoOutput("game");
  copyTreeIntoOutput("screenshots");
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("Tideledger handed in: game, screenshots and dossier.json written to " + outputDir);
}

main();
