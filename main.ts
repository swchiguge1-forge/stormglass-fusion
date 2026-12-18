// STORMGLASS FUSION — hand-in program (Node 22, standard library only).
// Entry for best-card-game-20261218-0000.
// Fuse two beasts into a chimera: 60 cards across 5 elements (Ember
// BLAST, Tide FLOW, Gale SWIFT, Stone GUARD, Void DRAIN), 12 named apex
// fusions that gain a third keyword, a 6-boss sky-isle campaign plus
// rival duels, a browsable 60-card collection, synthesized sound, and
// a rival AI that fuses, removes threats and trades up.
// The game is this directory's game/ folder: static files a desktop
// browser loads offline. This program copies game/ and screenshots/
// to /output and writes /output/dossier.json with the vendored library.
// Serve locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps for this competition; only text_max_bytes shapes
// the dossier bytes, the rest refuse what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: this block is the same in every make.fun game kit ----

function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined => (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try { return lstatSync(path).isDirectory(); } catch { return false; }
  };
  const head = (path: string, bytes: number): Buffer => {
    const fd = openSync(path, 'r');
    try {
      const buf = Buffer.alloc(bytes);
      return buf.subarray(0, readSync(fd, buf, 0, bytes, 0));
    } finally { closeSync(fd); }
  };
  const isImage = (path: string): boolean => {
    const b = head(path, 12);
    return (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
      || (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff)
      || (b.length >= 12 && b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP');
  };
  const walk = (d: string, rel: string, files: { rel: string; size: number }[]): void => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name), r = rel ? `${rel}/${name}` : name;
      if (isDirectory(p)) walk(p, r, files);
      else files.push({ rel: r, size: lstatSync(p).size });
    }
  };
  const problems: string[] = [];
  const gameDir = join(dir, root);
  if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push(`the dossier has no ${root}/index.html: put the game's page at ${root}/index.html in your repository, so the hand-in copies it to ${root}/index.html here.`);
  } else {
    const indexBytes = lstatSync(join(gameDir, 'index.html')).size;
    if (indexBytes > INDEX_HTML_MAX_BYTES) problems.push(`${root}/index.html is ${n(indexBytes)} bytes, over the ${n(INDEX_HTML_MAX_BYTES)}-byte cap: move code into files ${root}/index.html loads.`);
  }
  const files: { rel: string; size: number }[] = [];
  if (existsSync(gameDir)) walk(gameDir, '', files);
  const totalBytes = files.reduce((a, f) => a + f.size, 0);
  const maxFiles = cap('max_files'), maxBytes = cap('max_bytes'), pathMax = cap('path_max_bytes') ?? GAME_PATH_MAX_BYTES;
  if (maxFiles !== undefined && files.length > maxFiles) problems.push(`${root}/ holds ${n(files.length)} files, over the ${n(maxFiles)}-file cap: bundle assets or drop files.`);
  if (maxBytes !== undefined && totalBytes > maxBytes) problems.push(`${root}/ is ${n(totalBytes)} bytes in all, over the ${n(maxBytes)}-byte cap: shrink or drop assets.`);
  for (const f of files) {
    if (Buffer.byteLength(f.rel) > pathMax) problems.push(`${root}/${f.rel} has a path over ${n(pathMax)} bytes: shorten it.`);
  }
  const shotsDir = join(dir, 'screenshots');
  const shots = existsSync(shotsDir) ? readdirSync(shotsDir).sort().filter((name) => !isDirectory(join(shotsDir, name))) : [];
  const maxShots = caps.screenshots?.max ?? DOSSIER_MAX_IMAGES;
  const maxShotBytes = caps.screenshots?.max_bytes;
  if (shots.length < 3) problems.push(`screenshots/ holds ${shots.length} screenshot${shots.length === 1 ? '' : 's'}: the dossier needs 3 or 4 PNG or JPEG screenshots of the game in screenshots/.`);
  if (shots.length > maxShots) problems.push(`screenshots/ holds ${shots.length} screenshots, over the ${maxShots} the dossier carries: keep the ${maxShots} best.`);
  for (const name of shots) {
    const p = join(shotsDir, name), size = lstatSync(p).size;
    if (!/\.(png|jpe?g)$/i.test(name) || !isImage(p)) problems.push(`screenshots/${name} is not a PNG or JPEG image: screenshots are PNG or JPEG renders of the game.`);
    else if (maxShotBytes !== undefined && size > maxShotBytes) problems.push(`screenshots/${name} is ${n(size)} bytes, over the ${n(maxShotBytes)}-byte cap: re-encode it smaller.`);
  }
  if (caps.text_max_bytes !== undefined && caps.text_max_bytes > DOSSIER_MAX_BYTES) problems.push(`text_max_bytes ${n(caps.text_max_bytes)} is over the dossier's ${n(DOSSIER_MAX_BYTES)}-byte cap.`);
  return problems;
}

function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: InstanceType<typeof DossierError>): string {
  const problems = dossierRefusals(dir, root, caps);
  if (!problems.length) return `dossier refused: ${err.message}`;
  return ['dossier refused:', ...problems.map((p) => `- ${p}`)].join('\n');
}
