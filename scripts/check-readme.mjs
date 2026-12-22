// Checks README.md and MIGRATION.md against the build in dist/lib, so that what they say stays true. Their examples in
// TypeScript compile as the code of an application, templates included, with the strict settings of this repository. Their
// tags have attributes and inputs that exist. The table of the options in the README has the names and the defaults that
// the element has. An example that cannot compile, such as one of version 2, follows a line
// `<!-- not compiled: <reason> -->`. Run it after `npm run build`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCompilerHost, createProgram, readConfiguration } from '@angular/compiler-cli';
import ts from 'typescript';
import { DOCUMENTS, isCompiled, readExamples, toModule } from './readme-examples.mjs';

/** @typedef {import('./readme-examples.mjs').Example} Example */
/** @typedef {import('custom-elements-manifest').Attribute} Attribute */

const root = fileURLToPath(new URL('..', import.meta.url));

/** The languages whose tags are read. */
const WITH_TAGS = new Set(['html', 'ts', 'tsx']);

/** The attributes that every element of a page has, and React's own. */
const COMMON_ATTRIBUTES = new Set(['class', 'className', 'id', 'key', 'ref', 'style']);

/**
 * Compiles the examples in memory, each one a module of its own, in a folder of the repository, so that they find the
 * packages that they import.
 *
 * @param {readonly Example[]} examples - The examples.
 * @returns {string[]} The errors, each with its place in the document.
 */
function compile(examples) {
  const folder = join(root, 'readme-examples');
  const files = new Map(
    examples.map(example => {
      const { name, text } = toModule(example);
      return [join(folder, name), { example, text }];
    }),
  );
  const { options } = readConfiguration(join(root, 'tsconfig.json'));
  const settings = {
    ...options,
    noEmit: true,
    jsx: ts.JsxEmit.ReactJSX,
    paths: { '@kken94/ngx-progress': ['./dist/lib'], '@kken94/ngx-progress/element': ['./dist/lib/element'] },
  };
  const disk = createCompilerHost({ options: settings });
  /** @type {ts.CompilerHost} */
  const host = {
    ...disk,
    fileExists: path => files.has(path) || disk.fileExists(path),
    readFile: path => files.get(path)?.text ?? disk.readFile(path),
    getSourceFile: (path, target, ...rest) => {
      const file = files.get(path);
      return file ? ts.createSourceFile(path, file.text, target) : disk.getSourceFile(path, target, ...rest);
    },
  };
  const program = createProgram({ rootNames: [...files.keys()], options: settings, host });
  const diagnostics = [
    ...program.getTsOptionDiagnostics(),
    ...program.getTsSyntacticDiagnostics(),
    ...program.getTsSemanticDiagnostics(),
    ...program.getNgStructuralDiagnostics(),
    ...program.getNgSemanticDiagnostics(),
  ];
  return diagnostics.map(({ file, start, messageText }) => {
    const message = ts.flattenDiagnosticMessageText(messageText, '\n');
    // The compiler gives a template a file of its own, whose name starts with that of its component's.
    const [, found] = [...files].find(([path]) => file?.fileName.startsWith(path)) ?? [];
    if (!found || !file || start === undefined) {
      return message;
    }
    const { line } = file.getLineAndCharacterOfPosition(start);
    return `${found.example.document}:${found.example.line + line}: ${message}`;
  });
}

/**
 * Reads the attributes of the element from the manifest of the build.
 *
 * @returns {Attribute[]} The attributes.
 */
function readAttributes() {
  /** @type {import('custom-elements-manifest').Package} */
  const { modules } = JSON.parse(readFileSync(join(root, 'dist/lib/custom-elements.json'), 'utf8'));
  return modules
    .flatMap(({ declarations = [] }) => declarations)
    .flatMap(declaration => ('attributes' in declaration ? (declaration.attributes ?? []) : []));
}

/**
 * Looks for tags with an attribute, or an input, that the element does not have.
 *
 * @param {readonly Example[]} examples - The examples.
 * @param {readonly Attribute[]} attributes - The attributes of the element.
 * @returns {string[]} The errors.
 */
function checkTags(examples, attributes) {
  const known = new Set([...COMMON_ATTRIBUTES, ...attributes.flatMap(({ name, fieldName = '' }) => [name, fieldName])]);
  return examples.flatMap(({ document, line, code }) =>
    [...code.matchAll(/<ngx-progress\b((?:"[^"]*"|[^">])*)>/g)]
      .flatMap(([, text = '']) => [...text.replaceAll(/"[^"]*"|\{[^}]*\}/g, '').matchAll(/[\w-]+/g)])
      .filter(([name]) => !known.has(name))
      .map(([name]) => `${document}:${line}: <ngx-progress> has no "${name}".`),
  );
}

/**
 * Compares the table of the options in the README with the element: a row for each option, with its name, its attribute
 * and its default.
 *
 * @param {readonly Attribute[]} attributes - The attributes of the element.
 * @returns {string[]} The errors.
 */
function checkOptions(attributes) {
  const text = readFileSync(join(root, 'README.md'), 'utf8');
  const rows = [...text.matchAll(/^\| `(\w+)` +\| `([\w-]+)` +\| `([^`]+)` +\|/gm)].map(
    ([, name, attribute, value]) => `${name} ${attribute} ${value}`,
  );
  const expected = attributes.map(({ name, fieldName, default: value }) => `${fieldName} ${name} ${value}`);
  return rows.join('\n') === expected.join('\n')
    ? []
    : [`README.md: the table of the options has\n${rows.join('\n')}\nand the element has\n${expected.join('\n')}`];
}

const examples = readExamples();
const compiled = examples.filter(isCompiled);
const attributes = readAttributes();
const errors = [
  ...compile(compiled),
  ...checkTags(
    examples.filter(({ language }) => WITH_TAGS.has(language)),
    attributes,
  ),
  ...checkOptions(attributes),
];
if (errors.length > 0) {
  console.error(`The documents do not match the package:\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(
  `The ${compiled.length} examples in TypeScript of ${DOCUMENTS.join(' and ')} compile, their tags have attributes ` +
    `that exist, and the table has the ${attributes.length} options of the element with their defaults.`,
);
