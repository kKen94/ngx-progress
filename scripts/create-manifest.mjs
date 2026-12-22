// Writes custom-elements.json, the manifest that editors, Storybook and the generators of documentation read to know the
// tag, its attributes and its parts. It says what the sources say: the descriptions are their comments, and the defaults
// are the constants that the element uses, so that no copy of them can fall behind. The format is the one of
// https://github.com/webcomponents/custom-elements-manifest, whose types check this script.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { DEFAULT_OPTIONS, OPTION_ATTRIBUTES } from '../projects/lib/element/src/constants/options.constants.ts';
import { PUBLIC_PARTS } from '../projects/lib/element/src/constants/parts.constants.ts';
import { TAG_NAME } from '../projects/lib/element/src/constants/progress.constants.ts';

/** @typedef {import('custom-elements-manifest').Package} Manifest */
/** @typedef {import('custom-elements-manifest').CustomElementField} Field */

const root = fileURLToPath(new URL('..', import.meta.url));
const ENTRY = join(root, 'projects/lib/element/src/index.ts');
const CLASS = 'NgxProgressElement';

/**
 * Finds a type or a value by its name, from the index file of the folder that declares it.
 *
 * @param {ts.Program} program - The program that compiles the sources.
 * @param {string} folder - The folder, from the one of the sources of the element.
 * @param {string} name - The name.
 * @returns {ts.Symbol} The symbol of the type or of the value.
 */
function symbolOf(program, folder, name) {
  const checker = program.getTypeChecker();
  const file = program.getSourceFile(join(ENTRY, '..', folder, 'index.ts'));
  const module = file && checker.getSymbolAtLocation(file);
  const found = module && checker.getExportsOfModule(module).find(symbol => symbol.name === name);
  if (!found) {
    throw new Error(`${folder} exports no ${name}.`);
  }
  return found.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(found) : found;
}

/**
 * Reads the comment of a declaration, on one line for each paragraph.
 *
 * @param {ts.Program} program - The program that compiles the sources.
 * @param {ts.Symbol} symbol - What the comment describes.
 * @returns {string} The comment.
 */
function descriptionOf(program, symbol) {
  const comment = ts.displayPartsToString(symbol.getDocumentationComment(program.getTypeChecker()));
  if (comment === '') {
    throw new Error(`${symbol.name} has no comment.`);
  }
  return comment.replace(/(?<!\n)\n(?!\n)/g, ' ');
}

/**
 * Reads the members of an interface, with their comments.
 *
 * @param {ts.Program} program - The program that compiles the sources.
 * @param {string} name - The name of the interface.
 * @returns {Map<string, { type: ts.Type; description: string }>} The members, by name.
 */
function membersOf(program, name) {
  const checker = program.getTypeChecker();
  const members = checker.getDeclaredTypeOfSymbol(symbolOf(program, 'models', name)).getProperties();
  return new Map(
    members.map(member => [
      member.name,
      { type: checker.getTypeOfSymbol(member), description: descriptionOf(program, member) },
    ]),
  );
}

/**
 * Writes the type of an attribute as the tools that read the manifest know it: `string` for a text of CSS, rather than
 * the name of its type, and the values of a speed one by one.
 *
 * @param {ts.Program} program - The program that compiles the sources.
 * @param {ts.Type} type - The type of the option.
 * @returns {string} The type of its attribute.
 */
function attributeTypeOf(program, type) {
  const isText = type.isUnion() && type.types.every(({ flags }) => flags & ts.TypeFlags.StringLike);
  const format = ts.TypeFormatFlags.InTypeAlias | ts.TypeFormatFlags.NoTruncation;
  return isText ? 'string' : program.getTypeChecker().typeToString(type, undefined, format);
}

/**
 * Describes the options of the element, each one a property that its attribute keeps.
 *
 * @param {ts.Program} program - The program that compiles the sources.
 * @returns {{ attributes: import('custom-elements-manifest').Attribute[]; members: Field[] }} The options.
 */
function describeOptions(program) {
  const options = membersOf(program, 'NgxProgressOptions');
  const described = Object.entries(DEFAULT_OPTIONS).map(([name, value]) => {
    const option = options.get(name);
    if (!option) {
      throw new Error(`NgxProgressOptions has no ${name}.`);
    }
    const { type, description } = option;
    const attribute = OPTION_ATTRIBUTES[/** @type {keyof typeof OPTION_ATTRIBUTES} */ (name)];
    return { name, attribute, type, description, value };
  });
  return {
    attributes: described.map(({ name, attribute, type, description, value }) => ({
      name: attribute,
      fieldName: name,
      type: { text: attributeTypeOf(program, type) },
      default: String(value),
      description,
    })),
    members: described.map(({ name, attribute, type, description, value }) => ({
      kind: 'field',
      name,
      attribute,
      reflects: true,
      type: { text: program.getTypeChecker().typeToString(type) },
      default: typeof value === 'string' ? `'${value}'` : String(value),
      description,
    })),
  };
}

/**
 * Describes the element, as the manifest of the package.
 *
 * @param {string} path - The path of its module in the package.
 * @returns {Manifest} The manifest.
 */
function createManifest(path) {
  const { config } = ts.readConfigFile(join(root, 'projects/lib/tsconfig.lib.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, join(root, 'projects/lib'));
  const program = ts.createProgram([ENTRY], options);
  const parts = membersOf(program, 'ProgressParts');
  return {
    schemaVersion: '2.1.0',
    modules: [
      {
        kind: 'javascript-module',
        path,
        declarations: [
          {
            kind: 'class',
            customElement: true,
            name: CLASS,
            tagName: TAG_NAME,
            superclass: { name: 'HTMLElement', package: 'global:' },
            description: descriptionOf(program, symbolOf(program, 'elements', CLASS)),
            ...describeOptions(program),
            cssParts: PUBLIC_PARTS.map(name => ({ name, description: parts.get(name)?.description ?? '' })),
          },
          {
            kind: 'variable',
            name: 'progress',
            type: { text: 'ProgressController' },
            description: descriptionOf(program, symbolOf(program, 'definitions', 'progress')),
          },
        ],
        exports: [
          { kind: 'js', name: CLASS, declaration: { name: CLASS } },
          { kind: 'js', name: 'progress', declaration: { name: 'progress' } },
          { kind: 'custom-element-definition', name: TAG_NAME, declaration: { name: CLASS } },
        ],
      },
    ],
  };
}

/**
 * Writes the manifest of a built package into its folder.
 *
 * @param {string} folder - The folder of the package.
 * @param {string} path - The path of the module of the element in the package.
 */
export function writeManifest(folder, path) {
  writeFileSync(join(folder, 'custom-elements.json'), `${JSON.stringify(createManifest(path), null, 2)}\n`);
}
