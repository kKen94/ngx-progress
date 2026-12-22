import type { DeclarationKind } from './source-files';

// The conventions of this repository, which the specs of this folder check on every file so that they hold as the code
// grows. naming.spec.ts, declarations.spec.ts and layering.spec.ts say what each one asks.

/** The folders whose files and folders are all named in dash-case. */
export const CHECKED_FOLDERS: readonly string[] = ['projects', 'test', 'scripts', 'e2e'];

/** A role of a file, which its suffix names: `clamp.helper.ts` is a helper. */
export interface Role {
  /** The folder of the files of the role. They sit there, and nothing else does. */
  readonly folder: string;
  /** What its files may hold, besides their imports. */
  readonly holds: readonly DeclarationKind[];
  /** Whether each of its files has a spec of its own. The specs of what uses a constant check it too. */
  readonly needsSpec: boolean;
}

/** The roles, by suffix. */
export const ROLES: Readonly<Record<string, Role>> = {
  model: { folder: 'models', holds: ['type'], needsSpec: false },
  type: { folder: 'models', holds: ['type'], needsSpec: false },
  constants: { folder: 'constants', holds: ['constant'], needsSpec: false },
  helper: { folder: 'helpers', holds: ['function'], needsSpec: true },
  element: { folder: 'elements', holds: ['class'], needsSpec: true },
  // What the package gives to a page: a tag, which its file defines when it loads, or a constant for the scripts.
  definition: { folder: 'definitions', holds: ['augmentation', 'call', 'constant'], needsSpec: true },
  // A service is a class, or the one instance of it that a page shares.
  service: { folder: 'services', holds: ['class', 'constant'], needsSpec: true },
  interceptor: { folder: 'interceptors', holds: ['function'], needsSpec: true },
  directive: { folder: 'directives', holds: ['class'], needsSpec: true },
  component: { folder: 'components', holds: ['class'], needsSpec: true },
};

/** The roles whose files hold one declaration each, and are named after it. */
export const NAMESAKE_ROLES: readonly string[] = [
  'model',
  'type',
  'element',
  'service',
  'interceptor',
  'directive',
  'component',
];

/** A folder of sources, split into layers: a folder for each role. */
export interface SourceRoot {
  /** The folder from the root of the repository. */
  readonly folder: string;
  /** The folder of its unit tests, which has the same folders. */
  readonly tests: string;
  /** The files that sit at its root, outside the folders of the roles. */
  readonly files: readonly string[];
  /** Each layer, with the ones it may import. A layer reaches another through its index file. */
  readonly layers: Readonly<Record<string, readonly string[]>>;
  /** The modules of this repository that it imports by the name of the package. */
  readonly packages: readonly string[];
}

/** The sources of the package and of its demo. */
export const SOURCE_ROOTS: readonly SourceRoot[] = [
  {
    folder: 'projects/lib/element/src',
    tests: 'projects/lib/element/src/__tests__',
    files: ['index.ts'],
    layers: {
      models: [],
      constants: ['models'],
      helpers: ['models', 'constants'],
      services: ['models', 'constants', 'helpers'],
      elements: ['models', 'constants', 'helpers', 'services'],
      definitions: ['models', 'constants', 'helpers', 'services', 'elements'],
    },
    packages: [],
  },
  {
    folder: 'projects/lib/src',
    tests: 'projects/lib/src/__tests__',
    files: ['index.ts'],
    layers: {
      models: [],
      constants: ['models'],
      helpers: ['models', 'constants'],
      services: ['models'],
      interceptors: ['constants', 'helpers', 'services'],
      directives: ['models', 'constants'],
    },
    // The Angular layer uses the web component as any page does, so that both come from one build of it.
    packages: ['@kken94/ngx-progress/element'],
  },
  {
    folder: 'projects/demo/src/app',
    tests: 'projects/demo/src/__tests__',
    files: ['app.component.ts', 'app.config.ts'],
    layers: {
      models: [],
      constants: ['models'],
      helpers: ['constants'],
      interceptors: ['constants'],
      components: ['constants', 'helpers'],
    },
    // As any application: only what the package exports.
    packages: ['@kken94/ngx-progress', '@kken94/ngx-progress/element'],
  },
];

/**
 * The files a rule lets through, by the id of the rule and then by path, each with its reason. Keep it empty: a test
 * fails on an entry that no longer applies.
 */
export const EXCEPTIONS: Readonly<Record<string, Readonly<Record<string, string>>>> = {};
