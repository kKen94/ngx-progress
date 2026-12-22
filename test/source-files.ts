import { readFileSync, readdirSync } from 'node:fs';
import { join, sep } from 'node:path';
import ts from 'typescript';

// Readers of the files of the repository, for the specs of this folder that check its conventions. They read the syntax
// tree that the TypeScript compiler builds, without type checking, so that comments and strings never count as code.

/** The root folder of the repository. */
export const ROOT: string = join(import.meta.dirname, '..');

/** The folder of the unit tests, which sits next to the code they check. */
export const TEST_FOLDER = '__tests__';

/**
 * Lists the files and folders under a folder of the repository, at any depth.
 *
 * @param folder - The folder from the repository root, such as `projects/lib/src`.
 * @returns Their paths from the repository root, with forward slashes on every platform.
 * @throws {Error} When the folder does not exist, so that a renamed folder cannot make a check pass by matching nothing.
 */
export function pathsUnder(folder: string): string[] {
  return readdirSync(join(ROOT, folder), { recursive: true, encoding: 'utf8' }).map(
    path => `${folder}/${path.split(sep).join('/')}`,
  );
}

/** The end of the name of a file that tells TypeScript what a style sheet gives to the module that imports it. */
const STYLE_DECLARATION = '.d.css.ts';

/**
 * Lists the TypeScript files under a folder of the repository, at any depth, without the unit tests and the declarations
 * of the style sheets.
 *
 * @param folder - The folder from the repository root.
 * @returns Their paths from the repository root.
 */
export function sourcesUnder(folder: string): string[] {
  return pathsUnder(folder).filter(
    path => path.endsWith('.ts') && !path.endsWith(STYLE_DECLARATION) && !path.split('/').includes(TEST_FOLDER),
  );
}

/**
 * Parses TypeScript code, without type checking.
 *
 * @param text - The code.
 * @param path - The path the code comes from, which the syntax tree keeps.
 * @returns The syntax tree.
 */
export function parseSource(text: string, path = 'fixture.ts'): ts.SourceFile {
  return ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
}

/** The syntax trees read so far, by path: the files do not change while the tests run. */
const sources = new Map<string, ts.SourceFile>();

/**
 * Reads and parses a TypeScript file of the repository, once.
 *
 * @param path - The path from the repository root.
 * @returns The syntax tree.
 */
export function readSource(path: string): ts.SourceFile {
  let source = sources.get(path);
  if (!source) {
    source = parseSource(readFileSync(join(ROOT, path), 'utf8'), path);
    sources.set(path, source);
  }
  return source;
}

/** A module that a file refers to. */
export interface ModuleReference {
  /** The module as written, such as `../models`; undefined when it is computed, so unknown. */
  readonly specifier: string | undefined;
  /** Whether the reference brings only types, which the compiler erases from the JavaScript. */
  readonly isTypeOnly: boolean;
  /** The line of the reference, from 1. */
  readonly line: number;
}

/**
 * Lists the modules a file refers to: imports and `export … from` in every form, and `import()` calls and types.
 *
 * An `import { type A }` counts as a value import: with `verbatimModuleSyntax` it stays in the JavaScript as an import
 * of the module for its side effects.
 *
 * @param source - The syntax tree of the file.
 * @returns The references, in the order of the file.
 */
export function moduleReferencesOf(source: ts.SourceFile): ModuleReference[] {
  const references: ModuleReference[] = [];
  const visit = (node: ts.Node): void => {
    const reference = referenceOf(node);
    if (reference) {
      references.push({ ...reference, line: lineOf(source, node) });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return references;
}

function referenceOf(node: ts.Node): Omit<ModuleReference, 'line'> | undefined {
  if (ts.isImportDeclaration(node)) {
    const isTypeOnly = node.importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword;
    return { specifier: textOf(node.moduleSpecifier), isTypeOnly };
  }
  if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
    return { specifier: textOf(node.moduleSpecifier), isTypeOnly: node.isTypeOnly };
  }
  if (ts.isImportTypeNode(node)) {
    const { argument } = node;
    return { specifier: ts.isLiteralTypeNode(argument) ? textOf(argument.literal) : undefined, isTypeOnly: true };
  }
  if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
    return { specifier: textOf(node.arguments[0]), isTypeOnly: false };
  }
  return undefined;
}

function textOf(node: ts.Node | undefined): string | undefined {
  return node && ts.isStringLiteralLike(node) ? node.text : undefined;
}

/**
 * What a statement at the top of a file declares. An augmentation is a `declare global` or a `declare module`, a call is
 * code that runs when the module loads, and `other` is what none of the conventions expects, such as a `let`.
 */
export type DeclarationKind = 'augmentation' | 'call' | 'class' | 'constant' | 'function' | 'other' | 'type';

/** A declaration at the top of a file. */
export interface Declaration {
  readonly kind: DeclarationKind;
  /** Its name; undefined when it has none. */
  readonly name: string | undefined;
  /** Whether its own statement exports it. */
  readonly isExported: boolean;
  /** Its line, from 1. */
  readonly line: number;
}

/**
 * Lists what a file declares at its top, without its imports.
 *
 * @param source - The syntax tree of the file.
 * @returns The declarations, in the order of the file.
 */
export function declarationsOf(source: ts.SourceFile): Declaration[] {
  return source.statements
    .filter(statement => !ts.isImportDeclaration(statement))
    .flatMap(statement => {
      const isExported =
        ts.canHaveModifiers(statement) &&
        (ts.getModifiers(statement) ?? []).some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);
      return namesOf(statement).map(declared => ({ ...declared, isExported, line: lineOf(source, statement) }));
    });
}

function namesOf(statement: ts.Statement): Pick<Declaration, 'kind' | 'name'>[] {
  if (ts.isVariableStatement(statement)) {
    const isConstant = (statement.declarationList.flags & ts.NodeFlags.Const) !== 0;
    return statement.declarationList.declarations.map(({ name, initializer }) => ({
      kind: isConstant ? (isFunction(initializer) ? 'function' : 'constant') : 'other',
      name: ts.isIdentifier(name) ? name.text : undefined,
    }));
  }
  if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) {
    return [{ kind: 'type', name: statement.name.text }];
  }
  if (ts.isClassDeclaration(statement)) {
    return [{ kind: 'class', name: statement.name?.text }];
  }
  if (ts.isFunctionDeclaration(statement)) {
    return [{ kind: 'function', name: statement.name?.text }];
  }
  if (ts.isModuleDeclaration(statement)) {
    return [{ kind: 'augmentation', name: statement.name.text }];
  }
  return [{ kind: ts.isExpressionStatement(statement) ? 'call' : 'other', name: undefined }];
}

function isFunction(node: ts.Expression | undefined): boolean {
  let inner = node;
  while (
    inner &&
    (ts.isParenthesizedExpression(inner) || ts.isAsExpression(inner) || ts.isSatisfiesExpression(inner))
  ) {
    inner = inner.expression;
  }
  return inner !== undefined && (ts.isArrowFunction(inner) || ts.isFunctionExpression(inner));
}

/**
 * Lists the types that a file declares at any depth, but the ones it adds to those of other modules.
 *
 * @param source - The syntax tree of the file.
 * @returns The types, in the order of the file.
 */
export function typesInside(source: ts.SourceFile): Pick<Declaration, 'line' | 'name'>[] {
  const types: Pick<Declaration, 'line' | 'name'>[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isModuleDeclaration(node)) {
      return;
    }
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) || ts.isEnumDeclaration(node)) {
      types.push({ name: node.name.text, line: lineOf(source, node) });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return types;
}

/**
 * Lists the statements of a file that are not an `export … from`, which an index file must not have: it only re-exports
 * other modules.
 *
 * @param source - The syntax tree of the file.
 * @returns Their lines.
 */
export function statementsBesidesReExports(source: ts.SourceFile): number[] {
  return source.statements
    .filter(statement => !(ts.isExportDeclaration(statement) && statement.moduleSpecifier))
    .map(statement => lineOf(source, statement));
}

function lineOf(source: ts.SourceFile, node: ts.Node): number {
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}
