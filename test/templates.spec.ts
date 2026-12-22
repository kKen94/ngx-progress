import { join } from 'node:path';
import { createCompilerHost, createProgram, readConfiguration } from '@angular/compiler-cli';
import ts from 'typescript';
import { beforeAll, describe, expect, it } from 'vitest';

import { ROOT, parseSource } from './source-files';

// The types of <ngx-progress> in the templates of Angular, which only the Angular compiler checks: it compiles a component
// for each template here, in memory, with the strict settings of the package.

/** Uses that compile. */
const RIGHT = [
  '<ngx-progress />',
  '<ngx-progress color="tomato" barHeight="2px" spinnerDiameter="1rem" label="Caricamento" />',
  '<ngx-progress showBar="false" overlay overlayValue="0.5" spinnerSpeed="7" initialValue="30" />',
  '<ngx-progress [showBar]="false" [overlayValue]="0.5" [spinnerSpeed]="7" barHeight="calc(1em + 2px)" />',
  '<ngx-progress [showBar]="flag" [barHeight]="length" [color]="undefined" [label]="null" />',
];

/** Uses that do not, each with what the compiler says of it. */
const WRONG: [string, string][] = [
  ['<ngx-progress barHeight="2" />', `Type '"2"' is not assignable to type 'OptionInput<CssLength>'`],
  ['<ngx-progress [barHeight]="2" />', "Type '2' is not assignable to type 'OptionInput<CssLength>'"],
  ['<ngx-progress showBar="no" />', `Type '"no"' is not assignable to type 'OptionInput<boolean>'`],
  ['<ngx-progress overlayValue="half" />', `Type '"half"' is not assignable to type 'OptionInput<number>'`],
  ['<ngx-progress [spinnerSpeed]="11" />', "Type '11' is not assignable to type 'OptionInput<SpinnerSpeed>'"],
  ['<ngx-progress [heigth]="length" />', "Can't bind to 'heigth' since it isn't a known property of 'ngx-progress'"],
];

/** The file of the components, next to those of the package so that its settings and imports are the same. */
const PATH = join(ROOT, 'projects/lib/src/templates.ts');

/** Compiles a component for each template, and gives what the compiler says of each one. */
function compile(templates: readonly string[]): string[][] {
  // A line for each component, so that the line of an error says whose it is.
  const components = templates.map(
    (template, index) =>
      `@Component({ selector: 'test-${index}', imports: [NgxProgressDirective], template: \`${template}\` }) ` +
      `export class Test${index} { flag: boolean | undefined; length: CssLength = '0'; }`,
  );
  const imports =
    "import { Component } from '@angular/core'; import { type CssLength, NgxProgressDirective } from './index';";
  const text = [...components, imports].join('\n');
  const { options } = readConfiguration(join(ROOT, 'projects/lib/tsconfig.lib.json'));
  const disk = createCompilerHost({ options });
  const host: ts.CompilerHost = {
    ...disk,
    fileExists: path => path === PATH || disk.fileExists(path),
    readFile: path => (path === PATH ? text : disk.readFile(path)),
    getSourceFile: (path, ...rest) => (path === PATH ? parseSource(text, PATH) : disk.getSourceFile(path, ...rest)),
  };
  const program = createProgram({ rootNames: [PATH], options: { ...options, noEmit: true }, host });
  const diagnostics = [
    ...program.getTsOptionDiagnostics(),
    ...program.getTsSyntacticDiagnostics(),
    ...program.getTsSemanticDiagnostics(),
    ...program.getNgStructuralDiagnostics(),
    ...program.getNgSemanticDiagnostics(),
  ];
  const messages: string[][] = templates.map(() => []);
  for (const { file, start, messageText } of diagnostics) {
    const message = ts.flattenDiagnosticMessageText(messageText, '\n');
    // The compiler gives a template a file of its own, whose name starts with that of the component's.
    const line = file && start !== undefined ? file.getLineAndCharacterOfPosition(start).line : -1;
    const errors = file?.fileName.startsWith(PATH) ? messages[line] : undefined;
    if (!errors) {
      throw new Error(`The compiler complains of something else: ${message}`);
    }
    errors.push(message);
  }
  return messages;
}

describe('<ngx-progress> in the templates of Angular', () => {
  let messages: string[][];

  beforeAll(() => {
    messages = compile([...RIGHT, ...WRONG.map(([template]) => template)]);
  });

  it.each(RIGHT.map((template, index) => [template, index] as const))('compiles %s', (_, index) => {
    expect(messages[index]).toEqual([]);
  });

  it.each(WRONG.map(([template, message], index) => [template, message, index] as const))(
    'refuses %s',
    (_, message, index) => {
      expect(messages[RIGHT.length + index]).toEqual([expect.stringContaining(message)]);
    },
  );
});
