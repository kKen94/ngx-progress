// Packs the package as its release publishes it: CD publishes the tarball that this script writes, and the package checks
// (check-builds.mjs) and the project of the clean install (create-consumer.mjs) pack theirs with it too, so that what
// they check is what is published. Run it after `npm run build`:
//
//   node scripts/pack.mjs <folder>
//
// It writes the tarball into the folder and prints its file name.
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @typedef {{ filename: string; size: number; files: { path: string }[] }} Pack */

const built = join(fileURLToPath(new URL('..', import.meta.url)), 'dist/lib');

/**
 * Packs the built package into a folder.
 *
 * @param {string} destination - The folder of the tarball, which must exist.
 * @returns {Pack} What npm reports of the tarball.
 */
export function pack(destination) {
  /** @type {[Pack]} */
  const [report] = JSON.parse(
    execFileSync('npm', ['pack', '--json', '--pack-destination', resolve(destination)], {
      cwd: built,
      encoding: 'utf8',
    }),
  );
  return report;
}

if (import.meta.main) {
  const [destination] = process.argv.slice(2);
  if (destination === undefined) {
    throw new Error('Usage: node scripts/pack.mjs <folder>');
  }
  console.log(pack(destination).filename);
}
