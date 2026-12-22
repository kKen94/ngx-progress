// Builds the package into dist/lib, ready to be packed: the Angular library, the web component, their types and the
// manifest of the element.
//
// The Angular builder also copies element/package.json, by which TypeScript finds the types of the web component when
// `moduleResolution` is `node`, which ignores `exports`: the applications on an older Angular have that setting, and they
// are among those that the web component is for.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildElement } from './build-element.mjs';
import { writeManifest } from './create-manifest.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = join(root, 'dist/lib');

rmSync(output, { recursive: true, force: true });
execFileSync(process.execPath, ['node_modules/@angular/cli/bin/ng.js', 'build', 'lib'], {
  cwd: root,
  stdio: 'inherit',
});
await buildElement(output);
writeManifest(output, './fesm2022/kken94-ngx-progress-element.mjs');
