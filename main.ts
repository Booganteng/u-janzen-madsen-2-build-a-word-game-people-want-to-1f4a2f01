// Word Alchemy: the hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file to /output — or to
// MAKEFUN_OUTPUT_DIR outside the grader — and writes /output/dossier.json
// with the dossier house's library, vendor/makefun-game.ts, copied unchanged
// from this bounty's kit. The gate rebuilds the dossier from the same files
// with the same library and compares the two byte for byte, so a dossier
// this program writes is the dossier the judge reads.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps (best-game-01's gate.json): the dossier text cap, at
// most 4 screenshots of 256 KiB each, game/ at most 993 entries and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** A one-line inventory of what is being handed in, for the refusal report. */
function inventory(dir: string): string[] {
  const lines: string[] = [];
  const walk = (path: string, label: string): { entries: number; bytes: number } => {
    let entries = 0;
    let bytes = 0;
    for (const e of readdirSync(path, { withFileTypes: true })) {
      entries += 1;
      const p = join(path, e.name);
      if (e.isDirectory()) {
        const sub = walk(p, `${label}${e.name}/`);
        entries += sub.entries;
        bytes += sub.bytes;
      } else if (e.isFile()) {
        bytes += lstatSync(p).size;
      }
    }
    lines.push(`${label}: ${entries} entries, ${bytes.toLocaleString('en-US')} bytes`);
    return { entries, bytes };
  };
  if (existsSync(join(dir, 'game'))) walk(join(dir, 'game'), 'game/');
  if (existsSync(join(dir, 'screenshots'))) {
    for (const name of readdirSync(join(dir, 'screenshots')).sort()) {
      const p = join(dir, 'screenshots', name);
      if (lstatSync(p).isFile()) lines.push(`screenshots/${name}: ${lstatSync(p).size.toLocaleString('en-US')} bytes`);
    }
  }
  return lines;
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${dossier.length.toLocaleString('en-US')} bytes)`);
  for (const line of inventory(out)) console.log(`  ${line}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}${err.limit ? ` (cap: ${err.limit})` : ''}`);
    for (const line of inventory(out)) console.error(`  ${line}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
