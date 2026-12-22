// The code blocks of README.md and MIGRATION.md, as check-readme.mjs checks them against the build in dist/lib, and as
// create-consumer.mjs writes them into a project that installs the packed package.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** The documents with examples. */
export const DOCUMENTS = ['README.md', 'MIGRATION.md'];

/** The languages of the examples that compile. */
const COMPILED = new Set(['ts', 'tsx']);

const OPENING_FENCE = /^( *)(`{3,}|~{3,})\s*(\S*)/;
const SKIPPED = /^<!-- not compiled: .+ -->$/;

/** @typedef {{ document: string; line: number; language: string; code: string }} Example */

/**
 * Finds the line that closes a code block: one of the same fence characters, at least as many as those that open it.
 *
 * @param {readonly string[]} lines - The lines of the file.
 * @param {number} start - The index of the line that opens the block.
 * @param {string} fence - The fence that opens it.
 * @returns {number} The index of the line, or the one after the last line when nothing closes the block.
 */
function closingLine(lines, start, fence) {
  const closing = lines.findIndex((line, index) => {
    const text = line.trim();
    return index > start && text.length >= fence.length && [...text].every(character => character === fence[0]);
  });
  return closing === -1 ? lines.length : closing;
}

/**
 * Reads the examples of a document: its code blocks, but for those that follow a line `<!-- not compiled: <reason> -->`.
 *
 * @param {string} document - The name of the document.
 * @returns {Example[]} Each example, with its language and the line of the document where its code starts.
 */
function readDocument(document) {
  const lines = readFileSync(join(root, document), 'utf8').split('\n');
  /** @type {Example[]} */
  const examples = [];
  for (let index = 0; index < lines.length; index += 1) {
    const [, indent = '', fence, language = ''] = OPENING_FENCE.exec(lines[index] ?? '') ?? [];
    if (fence !== undefined) {
      const end = closingLine(lines, index, fence);
      // Prettier puts an empty line between the comment and the block.
      const before = lines.slice(0, index).findLast(line => line.trim() !== '') ?? '';
      if (!SKIPPED.test(before.trim())) {
        const code = lines.slice(index + 1, end).map(line => line.slice(indent.length));
        examples.push({ document, line: index + 2, language, code: code.join('\n') });
      }
      index = end;
    }
  }
  return examples;
}

/**
 * Reads the examples of every document.
 *
 * @returns {Example[]} The examples.
 */
export function readExamples() {
  return DOCUMENTS.flatMap(readDocument);
}

/**
 * Tells whether an example is code that compiles.
 *
 * @param {Example} example - The example.
 * @returns {boolean} True for TypeScript, with or without JSX.
 */
export function isCompiled({ language }) {
  return COMPILED.has(language);
}

/**
 * Makes a module of an example. Without an import or an export it would be a script, whose names clash with those of the
 * others.
 *
 * @param {Example} example - The example.
 * @returns {{ name: string; text: string }} The name of the file, with the line of the example, and its content.
 */
export function toModule({ document, line, language, code }) {
  return { name: `${document}-${line}.${language}`, text: `${code}\nexport {};\n` };
}
