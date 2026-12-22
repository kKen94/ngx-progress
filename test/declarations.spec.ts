import { describe, expect, it } from 'vitest';

import { NAMESAKE_ROLES, ROLES, SOURCE_ROOTS } from './conventions.config';
import { type Rule, testRules } from './rules';
import { declarationsOf, readSource, sourcesUnder, statementsBesidesReExports, typesInside } from './source-files';

// What each file holds.
// - The files of a role hold only what the role allows (ROLES): types in the models, functions in the helpers.
// - A file with a class holds its imports and its class, and nothing else.
// - A file of the NAMESAKE_ROLES holds one declaration, exported, and is named after it: NgxProgressService is in
//   ngx-progress.service.ts, CssLength in css-length.type.ts.
// - An index file only re-exports other files.

/** Writes a name in dash-case: `ngx-progress-service` for `NgxProgressService`. */
function dashCaseOf(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/** The names that a file may give to what it holds, in dash-case: with its role, and without. */
function namesFor(path: string): string[] {
  const [base = '', role = ''] = (path.split('/').at(-1) ?? '').split('.');
  return [base, `${base}-${role}`];
}

const files = SOURCE_ROOTS.flatMap(({ folder }) => sourcesUnder(folder));
const filesOf = (role: string): string[] => files.filter(path => path.endsWith(`.${role}.ts`));
const rolesInUse = Object.keys(ROLES).filter(role => filesOf(role).length > 0);

const RULES: Rule[] = [
  ...rolesInUse.map(role => {
    const allowed = ROLES[role]?.holds ?? [];
    return {
      id: 'role-content',
      title: `keeps in the .${role}.ts files nothing but: ${allowed.join(', ')}`,
      check: () => ({
        checked: filesOf(role).length,
        violations: filesOf(role).flatMap(path =>
          declarationsOf(readSource(path))
            .filter(({ kind }) => !allowed.includes(kind))
            .map(({ kind, name, line }) => ({
              path,
              line,
              fix: `move the ${kind} ${name ?? ''} to its role's folder`,
            })),
        ),
      }),
    };
  }),
  {
    id: 'type-place',
    title: 'declares every type in the models, at any depth',
    check: () => ({
      checked: files.length,
      violations: files
        .filter(path => !path.includes(`/${ROLES['model']?.folder ?? ''}/`))
        .flatMap(path =>
          typesInside(readSource(path)).map(({ name, line }) => ({
            path,
            line,
            fix: `move the type ${name ?? ''} to a file of the models`,
          })),
        ),
    }),
  },
  {
    id: 'class-alone',
    title: 'keeps nothing in the file of a class but its imports',
    check: () => {
      const withClass = files.filter(path => declarationsOf(readSource(path)).some(({ kind }) => kind === 'class'));
      return {
        checked: withClass.length,
        violations: withClass
          .filter(path => declarationsOf(readSource(path)).length > 1)
          .map(path => ({ path, fix: 'move functions to the helpers, values to the constants, types to the models' })),
      };
    },
  },
  {
    id: 'namesake',
    title: 'names a file after the one thing it holds',
    check: () => {
      const checked = NAMESAKE_ROLES.flatMap(filesOf);
      return {
        checked: checked.length,
        violations: checked.flatMap(path => {
          const [first, ...others] = declarationsOf(readSource(path));
          const isNamesake = first?.isExported && namesFor(path).includes(dashCaseOf(first.name ?? ''));
          return isNamesake && others.length === 0
            ? []
            : [{ path, fix: 'export one declaration, and name the file after it' }];
        }),
      };
    },
  },
  {
    id: 'index-files',
    title: 'lets an index file only re-export other files',
    check: () => {
      const indexes = files.filter(path => path.endsWith('/index.ts'));
      return {
        checked: indexes.length,
        violations: indexes.flatMap(path =>
          statementsBesidesReExports(readSource(path)).map(line => ({
            path,
            line,
            fix: 'move this statement to a file of its own, and re-export it with export … from',
          })),
        ),
      };
    },
  },
];

describe('what the files hold', () => {
  testRules(RULES);
});

describe('what the declarations are read with', () => {
  it('writes the names of types, classes and functions in dash-case', () => {
    expect(['NgxProgressService', 'CssLength', 'ngxProgressInterceptor'].map(dashCaseOf)).toEqual([
      'ngx-progress-service',
      'css-length',
      'ngx-progress-interceptor',
    ]);
  });

  it('lets a file take the name of what it holds with its role or without', () => {
    expect(namesFor('src/services/ngx-progress.service.ts')).toEqual(['ngx-progress', 'ngx-progress-service']);
  });
});
