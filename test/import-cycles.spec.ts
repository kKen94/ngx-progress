import { posix } from 'node:path';
import type ts from 'typescript';
import { describe, expect, it } from 'vitest';

import { SOURCE_ROOTS } from './conventions.config';
import { moduleReferencesOf, parseSource, readSource, sourcesUnder } from './source-files';

// No file of the sources imports itself through other files. In a cycle, which file runs first depends on which one the
// application loads first, and a file can then use a class or a constant of another before that one has run. References
// that bring only types are left out: the compiler erases them, so they make no file wait for another at run time.

/** The value imports between the files of a set, and the relative imports that lead to none of them. */
interface ImportGraph {
  /** For each file, the files it imports, in the order of its imports. */
  readonly edges: ReadonlyMap<string, readonly string[]>;
  /** The relative or computed imports that resolve to no file of the set, as `path:line module`. */
  readonly unresolved: readonly string[];
}

/** Resolves a relative import to a file of the set: a file, or a folder with an index file. */
function resolveRelative(from: string, specifier: string, files: ReadonlySet<string>): string | undefined {
  const base = posix.join(posix.dirname(from), specifier);
  return [`${base}.ts`, `${base}/index.ts`].find(candidate => files.has(candidate));
}

/** Builds the graph of the value imports between files. */
function importGraphOf(sources: ReadonlyMap<string, ts.SourceFile>): ImportGraph {
  const files = new Set(sources.keys());
  const edges = new Map<string, string[]>();
  const unresolved: string[] = [];
  for (const [path, source] of sources) {
    const targets: string[] = [];
    for (const { specifier, isTypeOnly, line } of moduleReferencesOf(source)) {
      // A style sheet imports no code: no cycle goes through it.
      if (isTypeOnly || (specifier !== undefined && (!specifier.startsWith('.') || specifier.endsWith('.css')))) {
        continue;
      }
      const target = specifier === undefined ? undefined : resolveRelative(path, specifier, files);
      if (target === undefined) {
        unresolved.push(`${path}:${line} ${specifier ?? '(computed)'}`);
      } else {
        targets.push(target);
      }
    }
    edges.set(path, targets);
  }
  return { edges, unresolved };
}

/**
 * Finds the cycles of a graph: its strongly connected components (Tarjan's algorithm) with more than one file, or with a
 * file that imports itself. Each cycle is its files in alphabetical order.
 */
function cyclesOf(edges: ReadonlyMap<string, readonly string[]>): string[][] {
  const indexes = new Map<string, number>();
  const lowLinks = new Map<string, number>();
  const stack: string[] = [];
  const cycles: string[][] = [];
  const visit = (file: string): number => {
    const index = indexes.size;
    let lowLink = index;
    indexes.set(file, index);
    stack.push(file);
    for (const target of edges.get(file) ?? []) {
      const reached = indexes.has(target) ? lowLinks.get(target) : visit(target);
      if (stack.includes(target)) {
        lowLink = Math.min(lowLink, reached ?? indexes.get(target) ?? index);
      }
    }
    lowLinks.set(file, lowLink);
    if (lowLink === index) {
      const component = stack.splice(stack.indexOf(file));
      if (component.length > 1 || edges.get(file)?.includes(file)) {
        cycles.push(component.sort());
      }
    }
    return lowLink;
  };
  for (const file of edges.keys()) {
    if (!indexes.has(file)) {
      visit(file);
    }
  }
  return cycles.sort((first, second) => (first[0] ?? '').localeCompare(second[0] ?? ''));
}

/** Builds the import graph of files given as text, for the tests of what the cycles are read with. */
function importGraphOfTexts(files: Record<string, string>): ImportGraph {
  return importGraphOf(new Map(Object.entries(files).map(([path, text]) => [path, parseSource(text, path)])));
}

describe('import cycles', () => {
  it('has none among the value imports of the sources', () => {
    const files = SOURCE_ROOTS.flatMap(({ folder }) => sourcesUnder(folder));
    const { edges, unresolved } = importGraphOf(new Map(files.map(path => [path, readSource(path)])));

    expect(files.length).toBeGreaterThan(0);
    expect([...edges.values()].flat().length).toBeGreaterThan(0);
    expect(unresolved).toEqual([]);
    expect(cyclesOf(edges)).toEqual([]);
  });
});

describe('what the cycles are read with', () => {
  it('finds cycles of any length, and files that import themselves', () => {
    const { edges } = importGraphOfTexts({
      'src/a.ts': "import { b } from './b';",
      'src/b.ts': "import { c } from './sub/c';",
      'src/sub/c.ts': "export { a } from '../a';",
      'src/d.ts': "import { d } from './d';",
      'src/e.ts': "import { a } from './a';",
    });

    expect(cyclesOf(edges)).toEqual([['src/a.ts', 'src/b.ts', 'src/sub/c.ts'], ['src/d.ts']]);
  });

  it('leaves out the references that bring only types', () => {
    const { edges } = importGraphOfTexts({
      'src/a.ts': "import type { B } from './b';\nexport type { C } from './c';",
      'src/b.ts': "import { a } from './a';",
      'src/c.ts': "type A = typeof import('./a');\nimport { b } from './b';",
    });

    expect(edges.get('src/a.ts')).toEqual([]);
    expect(cyclesOf(edges)).toEqual([]);
  });

  it('resolves the imports of folders, and reports the ones it cannot resolve', () => {
    const { edges, unresolved } = importGraphOfTexts({
      'src/a.ts': "import { b } from './b';\nimport { c } from './c';\nimport { d } from 'package';",
      'src/b.ts': "import { e } from './missing';\nconst f = import(name);",
      'src/c/index.ts': '',
    });

    expect(edges.get('src/a.ts')).toEqual(['src/b.ts', 'src/c/index.ts']);
    expect(unresolved).toEqual(['src/b.ts:1 ./missing', 'src/b.ts:2 (computed)']);
  });
});
