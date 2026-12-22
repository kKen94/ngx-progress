// Checks that every action that the files of .github/workflows use, reusable ones included, is pinned to a full commit
// SHA, with its version in a comment, such as `actions/checkout@<40 hexadecimal digits> # v7.0.1`: a tag or a branch
// can be moved to other code, a commit cannot, and the comment tells which release the commit is. A Docker image is
// pinned by its digest, and an action of this repository (`./…`) needs no pin.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const folder = join(root, '.github', 'workflows');
const files = readdirSync(folder)
  .filter(name => /\.ya?ml$/.test(name))
  .map(name => join('.github', 'workflows', name));
if (files.length === 0) {
  throw new Error(`No YAML file found in ${folder}.`);
}

const USES_KEY = /^\s*(?:-\s+)?uses:/;
const USES = /^\s*(?:-\s+)?uses:\s*(['"]?)([^\s'"#]+)\1\s*(?:#\s*(.*))?$/;
const PINNED = /^[\w.-]+\/[\w.-]+(?:\/[^@]+)?@[0-9a-f]{40}$/;
const VERSION = /^v?\d+\.\d+\.\d+(?:[-+][\w.]+)?$/;
const DOCKER = /^docker:\/\/[^@]+@sha256:[0-9a-f]{64}$/;

/** @type {string[]} */
const problems = [];
let count = 0;
for (const file of files) {
  readFileSync(join(root, file), 'utf8')
    .split('\n')
    .forEach((text, index) => {
      if (!USES_KEY.test(text)) {
        return;
      }
      count += 1;
      const match = USES.exec(text);
      if (!match) {
        problems.push(`${file}:${index + 1}: cannot read the reference of ${text.trim()}`);
        return;
      }
      const [, , reference = '', comment = ''] = match;
      const where = `${file}:${index + 1}: ${reference}`;
      if (reference.startsWith('./')) {
        return;
      }
      if (reference.startsWith('docker://')) {
        if (!DOCKER.test(reference)) {
          problems.push(`${where} is not pinned to an image digest (@sha256:…)`);
        }
      } else if (!PINNED.test(reference)) {
        problems.push(`${where} is not pinned to a full commit SHA`);
      } else if (!VERSION.test(comment.trim())) {
        problems.push(`${where} has no version comment, such as # v1.2.3`);
      }
    });
}

if (problems.length > 0) {
  console.error(`Pin every action to a full commit SHA with its version in a comment:\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`The ${count} uses of actions in ${files.length} files are pinned to commits with their versions.`);
