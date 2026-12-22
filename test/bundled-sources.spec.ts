import { join } from 'node:path';
import { build } from 'esbuild';
import { describe, expect, it } from 'vitest';

import { ROOT } from './source-files';

// The demo of `npm start` gets the sources of the package, which the bundler of its server joins. A bundler leaves out the
// modules that a package.json says do nothing by themselves, and the one that defines the tag must not be among them.
// scripts/check-builds.mjs checks the same of the built package.

/** Bundles some code as an application of this repository, with the sources of the package. */
async function bundle(code: string): Promise<string> {
  const { outputFiles } = await build({
    stdin: { contents: code, resolveDir: ROOT },
    tsconfig: join(ROOT, 'tsconfig.json'),
    bundle: true,
    format: 'esm',
    write: false,
    logLevel: 'silent',
  });
  return outputFiles.map(({ text }) => text).join('');
}

describe('the sources of the package in a bundle', () => {
  it('define the tag, for an application that imports the web component and uses nothing else of it', async () => {
    expect.assertions(1);

    expect(await bundle("import '@kken94/ngx-progress/element';")).toContain('customElements.define');
  });

  it('have the style of the web component', async () => {
    expect.assertions(1);

    expect(await bundle("import '@kken94/ngx-progress/element';")).toContain('.indeterminate .bar::before');
  });
});
