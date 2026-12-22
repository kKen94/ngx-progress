import { describe, expect, it } from 'vitest';

import {
  declarationsOf,
  moduleReferencesOf,
  parseSource,
  pathsUnder,
  statementsBesidesReExports,
  typesInside,
} from './source-files';

// The specs of the conventions are as good as the readers they rely on: these run them on examples of every form.

describe('pathsUnder', () => {
  it('fails on a folder that does not exist, instead of finding nothing', () => {
    expect(() => pathsUnder('projects/missing')).toThrow('ENOENT');
  });
});

describe('moduleReferencesOf', () => {
  it('finds the modules of every kind of reference', () => {
    const source = parseSource(
      [
        "import a from 'm1';",
        "import { b } from 'm2';",
        "import * as c from 'm3';",
        "import 'm4';",
        "import type { D } from 'm5';",
        "import { type E } from 'm6';",
        "export * from 'm7';",
        "export type * from 'm8';",
        "export { f } from 'm9';",
        "const g = import('m10');",
        'const h = import(`m11`);',
        "type I = typeof import('m12');",
        'const j = import(name);',
      ].join('\n'),
    );

    expect(moduleReferencesOf(source).map(({ specifier, isTypeOnly, line }) => [specifier, isTypeOnly, line])).toEqual([
      ['m1', false, 1],
      ['m2', false, 2],
      ['m3', false, 3],
      ['m4', false, 4],
      ['m5', true, 5],
      ['m6', false, 6],
      ['m7', false, 7],
      ['m8', true, 8],
      ['m9', false, 9],
      ['m10', false, 10],
      ['m11', false, 11],
      ['m12', true, 12],
      [undefined, false, 13],
    ]);
  });

  it('finds no module in comments, strings and other calls', () => {
    const source = parseSource(
      [
        "// import a from 'c1';",
        "/** {@link import('c2')} */",
        'const b = "import c from \'s1\'";',
        "load('p1');",
      ].join('\n'),
    );

    expect(moduleReferencesOf(source)).toEqual([]);
  });
});

describe('declarationsOf', () => {
  it('tells what each statement declares, and leaves the imports out', () => {
    const source = parseSource(
      [
        "import { a } from 'a';",
        'export interface B {}',
        'type C = string;',
        'export abstract class D {}',
        'export function e() {}',
        'const f = (() => 1) satisfies () => number;',
        'export const g = 1, h = class {};',
        'let i;',
        "declare global { interface J { k: 'l' } }",
        'run();',
        'export { a };',
      ].join('\n'),
    );

    expect(declarationsOf(source).map(({ kind, name, isExported }) => [kind, name, isExported])).toEqual([
      ['type', 'B', true],
      ['type', 'C', false],
      ['class', 'D', true],
      ['function', 'e', true],
      ['function', 'f', false],
      ['constant', 'g', true],
      ['constant', 'h', true],
      ['other', 'i', false],
      ['augmentation', 'global', false],
      ['call', undefined, false],
      ['other', undefined, false],
    ]);
  });
});

describe('typesInside', () => {
  it('finds the types at any depth, but the ones added to other modules', () => {
    const source = parseSource(
      'function a() { type B = 1; interface C {} }\nenum D { E }\ndeclare global { interface F {} }',
    );

    expect(typesInside(source).map(({ name, line }) => [name, line])).toEqual([
      ['B', 1],
      ['C', 1],
      ['D', 2],
    ]);
  });
});

describe('statementsBesidesReExports', () => {
  it('tells re-exports from other statements', () => {
    const reExports = ["export * from './a';", "export { b } from './b';", "export type { C } from './c';"];
    const others = ["import { d } from './d';", 'export { d };', 'export const e = 1;'];

    expect(statementsBesidesReExports(parseSource(reExports.join('\n')))).toEqual([]);
    expect(statementsBesidesReExports(parseSource(others.join('\n')))).toEqual([1, 2, 3]);
  });
});
