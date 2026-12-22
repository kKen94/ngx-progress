import { describe, expect, it } from 'vitest';

import { CHECKED_FOLDERS, ROLES, SOURCE_ROOTS, type SourceRoot } from './conventions.config';
import { type Rule, testRules } from './rules';
import { TEST_FOLDER, pathsUnder, sourcesUnder } from './source-files';

// The names of files and folders.
// - Every file and folder is named in dash-case: lowercase words joined by dashes, then dot-separated parts such as a
//   role and the extension (clamp.helper.ts). In a folder of unit tests, what the specs share starts with `_`.
// - The role of a file and the folder it sits in go together, both ways, and there is no other role (ROLES).
// - Only the listed files sit at the root of a folder of sources.
// - A file with logic has its spec, at the same place in the folder of the tests, and a spec has its file.
// - A style sheet sits next to the component or the element that it styles, and has its name.

/** Dash-case: lowercase words joined by dashes, then dot-separated parts of the same form. */
const DASH_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

/** What the specs of a folder share: a file whose name starts with `_`. */
const SUPPORT_FILE = /^_(?=.+\.ts$)/;

/** A style sheet, and what declares it to TypeScript. */
const STYLE_SHEET = /(?:\.s?css|\.d\.css\.ts)$/;

/** The folders of the tests that check no file in particular: how the package does on a server, and in a framework. */
const SCENARIOS = /\/__tests__\/(?:frameworks|server)\//;

const nameOf = (path: string): string => path.split('/').at(-1) ?? '';

/** Reads the role of a file from its name: `helper` in `clamp.helper.ts`, none in `index.ts`. */
function roleOf(path: string): string | undefined {
  const parts = nameOf(path).split('.');
  return parts.length > 2 ? parts.at(-2) : undefined;
}

/** Tells whether a file or folder has a good name. The folders above it are checked on their own. */
function isWellNamed(path: string): boolean {
  const name = nameOf(path);
  const isInTests = path.split('/').slice(0, -1).includes(TEST_FOLDER);
  return name === TEST_FOLDER || DASH_CASE.test(isInTests ? name.replace(SUPPORT_FILE, '') : name);
}

/** The folder of sources a file belongs to, and its path from there. */
function placeOf(root: SourceRoot, path: string): readonly string[] {
  return path.slice(root.folder.length + 1).split('/');
}

/** Where the spec of a file is: a component has a folder of its own, which the folder of the tests leaves out. */
function specOf(root: SourceRoot, path: string): string {
  const place = placeOf(root, path);
  const name = nameOf(path).replace(/\.ts$/, '.spec.ts');
  const folders = place.slice(0, -1);
  const isOwnFolder = roleOf(path) === 'component' && folders.at(-1) === nameOf(path).split('.')[0];
  return [root.tests, ...(isOwnFolder ? folders.slice(0, -1) : folders), name].join('/');
}

const files = SOURCE_ROOTS.flatMap(root => sourcesUnder(root.folder).map(path => ({ root, path })));
const filesInFolders = files.filter(({ root, path }) => placeOf(root, path).length > 1 && nameOf(path) !== 'index.ts');
const filesWithLogic = files.filter(({ path }) => ROLES[roleOf(path) ?? '']?.needsSpec);

const RULES: Rule[] = [
  ...CHECKED_FOLDERS.map(folder => ({
    id: 'dash-case',
    title: `names every file and folder under ${folder}/ in dash-case`,
    check: () => {
      const paths = pathsUnder(folder);
      const fix = 'rename it in dash-case: lowercase words joined by dashes, then the dotted parts';
      return {
        checked: paths.length,
        violations: paths.filter(path => !isWellNamed(path)).map(path => ({ path, fix })),
      };
    },
  })),
  {
    id: 'role-folder',
    title: 'gives every file the role of its folder, both ways',
    check: () => ({
      checked: filesInFolders.length,
      violations: filesInFolders.flatMap(({ root, path }) => {
        const [folder = ''] = placeOf(root, path);
        const role = ROLES[roleOf(path) ?? ''];
        const suffixes = Object.keys(ROLES).filter(name => ROLES[name]?.folder === folder);
        return role?.folder === folder
          ? []
          : [{ path, fix: `name it *.${suffixes.join('.ts or *.')}.ts, or move it to the folder of its role` }];
      }),
    }),
  },
  {
    id: 'root-files',
    title: 'keeps only the listed files at the root of a folder of sources',
    check: () => {
      const atRoot = files.filter(({ root, path }) => placeOf(root, path).length === 1);
      return {
        checked: atRoot.length,
        violations: atRoot
          .filter(({ root, path }) => !root.files.includes(nameOf(path)))
          .map(({ path }) => ({ path, fix: 'move it into the folder of its role' })),
      };
    },
  },
  {
    id: 'missing-spec',
    title: 'gives every file with logic a spec of its own',
    check: () => {
      const specs = new Set(SOURCE_ROOTS.flatMap(({ tests }) => pathsUnder(tests)));
      return {
        checked: filesWithLogic.length,
        violations: filesWithLogic
          .filter(({ root, path }) => !specs.has(specOf(root, path)))
          .map(({ root, path }) => ({ path, fix: `write ${specOf(root, path)}` })),
      };
    },
  },
  {
    id: 'orphan-spec',
    title: 'leaves no spec of a file that is not there',
    check: () => {
      const expected = new Set(files.map(({ root, path }) => specOf(root, path)));
      const specs = SOURCE_ROOTS.flatMap(({ tests }) =>
        pathsUnder(tests).filter(path => path.endsWith('.spec.ts') && !SCENARIOS.test(path)),
      );
      return {
        checked: specs.length,
        violations: specs
          .filter(path => !expected.has(path))
          .map(path => ({ path, fix: 'name it after the file it checks, at the same place, or remove it' })),
      };
    },
  },
  {
    id: 'style-place',
    title: 'keeps every style sheet next to what it styles, with its name',
    check: () => {
      const paths = SOURCE_ROOTS.flatMap(({ folder }) => pathsUnder(folder));
      const styles = paths.filter(path => STYLE_SHEET.test(path));
      return {
        checked: styles.length,
        violations: styles
          .filter(path => !paths.includes(path.replace(STYLE_SHEET, '.ts')))
          .map(path => ({ path, fix: 'name it after the component or the element that it styles, next to it' })),
      };
    },
  },
];

describe('the names of the files', () => {
  testRules(RULES);
});

describe('what the names are read with', () => {
  it('accepts dash-case names and refuses others', () => {
    const names = [
      'clamp.helper.ts',
      'tsconfig.lib.json',
      'v2',
      '404.html',
      'ClampHelper.ts',
      'a_b.ts',
      'a--b',
      '_a.ts',
    ];

    expect(names.filter(name => isWellNamed(`src/${name}`))).toEqual(names.slice(0, 4));
  });

  it('accepts a leading underscore only for what the specs share', () => {
    const paths = [
      `src/${TEST_FOLDER}`,
      `src/${TEST_FOLDER}/_parts-of.ts`,
      `src/${TEST_FOLDER}/_Parts.ts`,
      'src/_a.ts',
    ];

    expect(paths.map(isWellNamed)).toEqual([true, true, false, false]);
  });

  it('finds the role of a file', () => {
    expect(['src/helpers/clamp.helper.ts', 'src/index.ts'].map(roleOf)).toEqual(['helper', undefined]);
  });

  it('finds the spec of a file, and leaves out the folder that a component has for itself', () => {
    const root: SourceRoot = { folder: 'app', tests: 'tests', files: [], layers: {}, packages: [] };

    expect(specOf(root, 'app/helpers/clamp.helper.ts')).toBe('tests/helpers/clamp.helper.spec.ts');
    expect(specOf(root, 'app/components/bar/bar.component.ts')).toBe('tests/components/bar.component.spec.ts');
    expect(specOf(root, 'app/app.component.ts')).toBe('tests/app.component.spec.ts');
  });
});
