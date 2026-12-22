import { posix } from 'node:path';
import { describe } from 'vitest';

import { SOURCE_ROOTS, type SourceRoot } from './conventions.config';
import { type Rule, type Violation, testRules } from './rules';
import { type ModuleReference, moduleReferencesOf, readSource, sourcesUnder } from './source-files';

// Who may import whom. The sources are split into layers, a folder for each role, and each layer imports only the ones
// that SOURCE_ROOTS lists for it: through their index file, while a file of its own layer is imported by its name. The
// other entry of the package is imported by the name of the package, as an application does.

/** The name of the package, which an import inside the repository starts with. */
const PACKAGE = '@kken94/ngx-progress';

/** The layer of a file of a folder of sources, or undefined for a file at its root, which may import them all. */
function layerOf(root: SourceRoot, path: string): string | undefined {
  const [layer, ...rest] = path.slice(root.folder.length + 1).split('/');
  return rest.length > 0 ? layer : undefined;
}

/** What is wrong with an import, or undefined when it is right. */
function problemOf(root: SourceRoot, path: string, { specifier }: ModuleReference): string | undefined {
  if (specifier === undefined) {
    return 'name the module with a string, so that this rule can check it';
  }
  if (!specifier.startsWith('.')) {
    const isForbidden = specifier.startsWith(PACKAGE) && !root.packages.includes(specifier);
    return isForbidden ? `this folder does not import ${specifier}` : undefined;
  }
  const target = posix.join(posix.dirname(path), specifier);
  if (!target.startsWith(`${root.folder}/`)) {
    return `import ${specifier} by the name of its package`;
  }
  const own = layerOf(root, path);
  const [layer = '', ...rest] = target.slice(root.folder.length + 1).split('/');
  if (own === layer) {
    return rest.length > 0 ? undefined : 'import a file of the same folder by its name';
  }
  if (rest.length > 0) {
    return `import ${layer} through its index file`;
  }
  return own === undefined || root.layers[own]?.includes(layer) ? undefined : `${own} may not import ${layer}`;
}

function violationsOf(root: SourceRoot, path: string): Violation[] {
  return moduleReferencesOf(readSource(path)).flatMap(reference => {
    const fix = problemOf(root, path, reference);
    return fix === undefined ? [] : [{ path, line: reference.line, fix }];
  });
}

const RULES: Rule[] = SOURCE_ROOTS.map(root => ({
  id: 'layers',
  title: `keeps the layers of ${root.folder} in order: ${Object.keys(root.layers).join(' < ')}`,
  check: () => {
    const files = sourcesUnder(root.folder);
    return { checked: files.length, violations: files.flatMap(path => violationsOf(root, path)) };
  },
}));

describe('the layers of the sources', () => {
  testRules(RULES);
});
