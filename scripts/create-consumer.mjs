// Writes a project that installs the packed package as an application does, for the checks of CI that need one. Run it
// after `npm run build`:
//
//   node scripts/create-consumer.mjs <folder> [--lowest]
//
// The project takes the peer dependencies at the versions of this repository or, with --lowest, at the lowest ones that
// the package admits. npm installs them without any flag, as it does for an application. Then, in the folder:
//
// - `npm test` compiles the examples of the documents and the type tests with the compiler of Angular, and runs the smoke
//   test on Node.js;
// - `tsc -p tsconfig.element.json --moduleResolution bundler` compiles the type tests and the examples of the web
//   component alone, for any version of TypeScript.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import ts from 'typescript';
import { pack } from './pack.mjs';
import { isCompiled, readExamples, toModule } from './readme-examples.mjs';

/** @typedef {Record<string, string>} Versions */

/** What the checks of the project need besides the package and its peer dependencies. */
const TOOLS = [
  '@angular/compiler',
  '@angular/compiler-cli',
  '@angular/platform-browser',
  '@angular/platform-server',
  '@types/node',
  '@types/react',
  'react',
  'typescript',
];

const root = fileURLToPath(new URL('..', import.meta.url));
const {
  values: { lowest },
  positionals: [target],
} = parseArgs({ allowPositionals: true, options: { lowest: { type: 'boolean', default: false } } });
if (target === undefined) {
  throw new Error('Usage: node scripts/create-consumer.mjs <folder> [--lowest]');
}
const folder = resolve(target);

/** @type {{ devDependencies: Versions }} */
const { devDependencies } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
/** @type {{ name: string; peerDependencies: Versions }} */
const { name, peerDependencies } = JSON.parse(readFileSync(join(root, 'projects/lib/package.json'), 'utf8'));

/**
 * The version of a package in the project.
 *
 * @param {string} dependency - The name of the package.
 * @returns {string} The version, or the range of versions.
 */
function versionOf(dependency) {
  // The packages of Angular go together: each one asks for the exact version of the others.
  const peer = dependency.startsWith('@angular/') ? '@angular/core' : dependency;
  const range = lowest && peer in peerDependencies ? peerDependencies[peer]?.replace('^', '') : undefined;
  const version = range ?? devDependencies[dependency];
  if (version === undefined) {
    throw new Error(`The project needs ${dependency}, which devDependencies lack.`);
  }
  return version;
}

/**
 * Writes a file of the project.
 *
 * @param {string} path - The path of the file in the project.
 * @param {object} content - Its content, which becomes JSON.
 */
function writeJson(path, content) {
  writeFileSync(join(folder, path), `${JSON.stringify(content, null, 2)}\n`);
}

/**
 * The versions of some packages, for package.json.
 *
 * @param {readonly string[]} names - The names of the packages.
 * @returns {Versions} The version of each one.
 */
function versionsOf(names) {
  return Object.fromEntries(names.map(dependency => [dependency, versionOf(dependency)]));
}

/**
 * Tells whether an example is about the web component alone: Angular and React ask for a newer TypeScript.
 *
 * @param {{ code: string }} example - The example.
 * @returns {boolean} True when it imports nothing else.
 */
function isAboutElement({ code }) {
  return ts.preProcessFile(code).importedFiles.every(({ fileName }) => fileName === `${name}/element`);
}

mkdirSync(join(folder, 'examples'), { recursive: true });
const packed = pack(folder);
writeJson('package.json', {
  name: 'consumer',
  private: true,
  type: 'module',
  scripts: { test: 'ngc && node out/smoke.js' },
  dependencies: { [name]: `file:./${packed.filename}`, ...versionsOf(Object.keys(peerDependencies)) },
  devDependencies: versionsOf(TOOLS),
});
writeJson('tsconfig.json', {
  compilerOptions: {
    strict: true,
    target: 'ES2022',
    module: 'ESNext',
    moduleResolution: 'bundler',
    jsx: 'react-jsx',
    types: ['node'],
    outDir: 'out',
    rootDir: '.',
  },
  angularCompilerOptions: { strictTemplates: true },
  include: ['smoke.ts', 'types', 'examples'],
});
const examples = readExamples()
  .filter(isCompiled)
  .map(example => ({ ...example, ...toModule(example) }));
// The settings that every version of TypeScript from 4.5 on knows: ES2022 is newer. The option moduleResolution goes on
// the command line, since no value of it is good for all of them.
writeJson('tsconfig.element.json', {
  compilerOptions: { strict: true, target: 'ES2021', module: 'ESNext', noEmit: true, types: [] },
  files: ['types/element.ts', ...examples.filter(isAboutElement).map(example => `examples/${example.name}`)],
});
cpSync(join(root, 'test/consumer'), folder, { recursive: true });
cpSync(join(root, 'test/types'), join(folder, 'types'), {
  recursive: true,
  filter: path => !path.endsWith('.json'),
});
for (const example of examples) {
  writeFileSync(join(folder, 'examples', example.name), example.text);
}
execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: folder, stdio: 'inherit' });
console.log(`The project in ${folder} installs ${packed.filename}.`);
