// Checks the package as an application gets it. It packs the tarball that the release publishes (pack.mjs), checks its
// files and its size, and unpacks it into a project whose other packages are those of this repository. Both entries load
// there by their names, the web component without any other package, and its manifest says what its class does. Then Are
// the Types Wrong checks that every module resolution of TypeScript finds the types. Run it after `npm run build`.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
// A package for Angular is completed by the compiler of the application, which is here the one of the tests.
import '@angular/compiler';
import { pack } from './pack.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const NAME = '@kken94/ngx-progress';

// The size budgets, in bytes. A change that makes the package bigger than this fails the check, so that the growth is a
// decision rather than a surprise: raise the number in the change that needs it, and say why in its pull request.
const BUDGET = {
  // The tarball that npm publish uploads.
  tarball: 34_000,
  // The web component in the bundle of a page, minified and compressed with gzip. The README says 3 to 4 kB, for the
  // file as it is too, which the pages that take it from a CDN download.
  element: 3_400,
};

/** Every file of the tarball: one more, or one less, fails the check. */
const FILES = [
  'LICENSE.md',
  'README.md',
  'custom-elements.json',
  'element/package.json',
  'fesm2022/kken94-ngx-progress-element.mjs',
  'fesm2022/kken94-ngx-progress-element.mjs.map',
  'fesm2022/kken94-ngx-progress.mjs',
  'fesm2022/kken94-ngx-progress.mjs.map',
  'package.json',
  'types/kken94-ngx-progress-element.d.ts',
  'types/kken94-ngx-progress.d.ts',
];

/** What each entry exports, besides the types. */
const EXPORTS = {
  angular: [
    'NgxProgressDirective',
    'NgxProgressService',
    'SKIP_NGX_PROGRESS',
    'ngxProgressInterceptor',
    'provideNgxProgress',
  ],
  element: ['NgxProgressElement', 'progress'],
};

/**
 * Fails the check when two lists are not the same.
 *
 * @param {string} what - What the lists are of, for the error.
 * @param {Iterable<string>} actual - The list that was found, in any order.
 * @param {Iterable<string>} expected - The list that there must be, in any order.
 */
function checkSame(what, actual, expected) {
  const [found, wanted] = [actual, expected].map(list => [...list].sort().join(', '));
  if (found !== wanted) {
    throw new Error(`${what}: found ${found || 'none'}, expected ${wanted || 'none'}.`);
  }
}

/**
 * Fails the check when something is over its budget.
 *
 * @param {keyof typeof BUDGET} what - What has the budget.
 * @param {number} size - Its size, in bytes.
 * @returns {string} The size and the budget, for the report.
 */
function checkBudget(what, size) {
  if (size > BUDGET[what]) {
    throw new Error(`The ${what} is ${size} bytes, over its budget of ${BUDGET[what]}.`);
  }
  return `the ${what} is ${size} bytes (budget ${BUDGET[what]})`;
}

/**
 * Unpacks the tarball into the packages of a new project, next to those that an application with Angular has.
 *
 * @param {string} tarball - The path of the tarball.
 * @param {string} project - The folder of the project.
 * @returns {string} The folder of the package in the project.
 */
function unpack(tarball, project) {
  const modules = join(project, 'node_modules');
  const folder = join(modules, NAME);
  mkdirSync(folder, { recursive: true });
  execFileSync('tar', ['-xzf', tarball, '-C', folder, '--strip-components', '1']);
  for (const name of ['@angular', 'rxjs']) {
    symlinkSync(join(root, 'node_modules', name), join(modules, name), 'junction');
  }
  return folder;
}

/**
 * Bundles the web component as a page does that only wants the tag. The import takes no name, so that the bundle is empty
 * if package.json does not say that the module does something by itself.
 *
 * @param {string} project - The folder of the project.
 * @returns {Promise<number>} The size of the bundle, minified and compressed.
 */
async function bundleElement(project) {
  const { metafile, outputFiles } = await build({
    stdin: { contents: `import '${NAME}/element';`, resolveDir: project },
    absWorkingDir: project,
    bundle: true,
    minify: true,
    format: 'esm',
    metafile: true,
    write: false,
  });
  const module = `node_modules/${NAME}/fesm2022/kken94-ngx-progress-element.mjs`;
  checkSame('The modules of the web component', Object.keys(metafile.inputs), ['<stdin>', module]);
  const [bundle] = outputFiles;
  if (!bundle?.text.includes('customElements.define')) {
    throw new Error('A page that imports the web component does not get its tag.');
  }
  return gzipSync(bundle.contents).length;
}

/**
 * Loads both entries by their names, on Node.js, as a server does, and checks what they export and what the manifest of
 * the web component says of it.
 *
 * @param {string} project - The folder of the project.
 * @param {string} folder - The folder of the package in the project.
 */
async function checkEntries(project, folder) {
  const loader = join(project, 'entries.mjs');
  writeFileSync(loader, `export * as element from '${NAME}/element';\nexport * as angular from '${NAME}';\n`);
  /** @type {{ element: typeof import('../projects/lib/element/src/index.ts'); angular: object }} */
  const { element, angular } = await import(pathToFileURL(loader).href);
  checkSame('The exports of the web component', Object.keys(element), EXPORTS.element);
  checkSame('The exports of the Angular library', Object.keys(angular), EXPORTS.angular);

  /** @type {{ customElements: string; dependencies?: object; scripts?: object }} */
  const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
  checkSame('The dependencies of the package', Object.keys(manifest.dependencies ?? {}), []);
  checkSame('The scripts of the package', Object.keys(manifest.scripts ?? {}), []);
  /** @type {import('custom-elements-manifest').Package} */
  const { modules } = JSON.parse(readFileSync(join(folder, manifest.customElements), 'utf8'));
  const described = modules
    .flatMap(({ declarations = [] }) => declarations)
    .flatMap(declaration => ('attributes' in declaration ? (declaration.attributes ?? []) : []));
  checkSame(
    'The attributes in custom-elements.json',
    described.map(({ name }) => name),
    element.NgxProgressElement.observedAttributes,
  );
}

// The project goes into a folder that is removed at the end.
const project = mkdtempSync(join(tmpdir(), 'ngx-progress-'));
try {
  const packed = pack(project);
  const tarball = join(project, packed.filename);
  checkSame(
    'The files of the tarball',
    packed.files.map(({ path }) => path),
    FILES,
  );
  const sizes = [checkBudget('tarball', packed.size)];
  const folder = unpack(tarball, project);
  await checkEntries(project, folder);
  sizes.push(checkBudget('element', await bundleElement(project)));
  // The package is only in ESM, as every package for Angular is, and this rule is about the code in CommonJS that
  // requires it: Node.js 22.12 and later let it.
  const attw = fileURLToPath(new URL('../node_modules/.bin/attw', import.meta.url));
  execFileSync(attw, [tarball, '--ignore-rules', 'cjs-resolves-to-esm'], { stdio: 'inherit' });
  console.log(`Both entries load and export what they should; ${sizes.join('; ')}.`);
} finally {
  rmSync(project, { recursive: true, force: true });
}
