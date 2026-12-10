import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ROOT_DIR = resolve(import.meta.dirname);
const OUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(src: string, dest: string): void {
  rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, { recursive: true, force: true });
}

function packageGameEntry(): void {
  mkdirSync(OUT_DIR, { recursive: true });
  copyDirectoryClean(join(ROOT_DIR, 'game'), join(OUT_DIR, 'game'));
  copyDirectoryClean(join(ROOT_DIR, 'screenshots'), join(OUT_DIR, 'screenshots'));

  const dossierBytes = buildDossier(OUT_DIR, CAPS);
  const dossierPath = join(OUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);

  console.log(`Packaged Terrace of the Golden Mill (3D Sunlit Valley) -> ${OUT_DIR}`);
  console.log(`dossier.json written (${dossierBytes.byteLength} bytes)`);
}

try {
  packageGameEntry();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts dossier refusal (${err.limit ?? 'input'}): ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
