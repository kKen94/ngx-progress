// Builds the web component into the folder of the package, where package.json says its files are. It has a build of its
// own, because the one of the Angular library takes no style sheet from a module. The bundler is the one that the Angular
// builder uses too, with the same options, so that the two entries of the package come out alike.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { transform } from 'esbuild';
import { rolldown } from 'rolldown';
import { dts } from 'rolldown-plugin-dts';

const root = fileURLToPath(new URL('..', import.meta.url));
const ENTRY = join(root, 'projects/lib/element/src/index.ts');
const TSCONFIG = join(root, 'projects/lib/tsconfig.lib.json');

/** @type {{ exports: { './element': { types: string; default: string } } }} */
const { exports } = JSON.parse(readFileSync(join(root, 'projects/lib/package.json'), 'utf8'));
const { types, default: module } = exports['./element'];

/**
 * Gives a style sheet as a text to the module that imports it, without the comments and the spaces, which every page
 * would download.
 *
 * @type {import('rolldown').Plugin}
 */
const styleAsText = {
  name: 'style-as-text',
  load: {
    filter: { id: /\.css$/ },
    async handler(path) {
      const { code } = await transform(readFileSync(path, 'utf8'), { loader: 'css', minify: true });
      return { code: code.trim(), moduleType: 'text' };
    },
  },
};

/**
 * Writes the module of the web component, with its source map.
 *
 * @param {string} output - The folder of the package.
 */
async function writeModule(output) {
  const bundle = await rolldown({
    input: ENTRY,
    tsconfig: TSCONFIG,
    plugins: [styleAsText],
    experimental: { attachDebugInfo: 'none' },
  });
  // The comments of the API are in the types.
  const comments = { jsdoc: false, legal: true, annotation: true };
  await bundle.write({ file: join(output, module), sourcemap: true, comments });
}

/**
 * Writes the types of the web component, in one file.
 *
 * @param {string} output - The folder of the package.
 */
async function writeTypes(output) {
  const bundle = await rolldown({ input: ENTRY, plugins: [dts({ tsconfig: TSCONFIG, dtsOnly: true })] });
  await bundle.write({ file: join(output, types) });
}

/**
 * Builds the web component.
 *
 * @param {string} output - The folder of the package.
 */
export async function buildElement(output) {
  await Promise.all([writeModule(output), writeTypes(output)]);
}
