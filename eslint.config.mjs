// @ts-check
import { join } from 'node:path';
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import angular from 'angular-eslint';
import prettier from 'eslint-config-prettier';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import { importX } from 'eslint-plugin-import-x';
import rxjsX from 'eslint-plugin-rxjs-x';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import tseslint from 'typescript-eslint';

/** A double cast through `unknown` silences the type checker instead of fixing the type. */
const NO_DOUBLE_CAST = {
  selector: "TSAsExpression[expression.type='TSAsExpression'][expression.typeAnnotation.type='TSUnknownKeyword']",
  message: 'No `as unknown as`: fix the type, or narrow it with a check.',
};

/** The unit tests, next to the code they check, and the suites that read the whole repository. */
const TESTS = ['**/__tests__/**/*.ts', 'test/**/*.{ts,tsx}'];

export default defineConfig(
  // The files git ignores, such as the builds and the coverage, as Prettier does.
  includeIgnoreFile(join(import.meta.dirname, '.gitignore')),
  { linterOptions: { reportUnusedDisableDirectives: 'error' } },
  {
    files: ['**/*.{js,mjs,ts,tsx,mts}'],
    extends: [js.configs.recommended, comments.recommended],
    rules: {
      // Every eslint-disable comment says why, after `--`.
      '@eslint-community/eslint-comments/require-description': 'error',
      'no-console': 'error',
      // A longer file or function is split into parts that each do one thing.
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['**/*.{ts,tsx,mts}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    plugins: { 'import-x': importX },
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    settings: {
      // The resolver reads the paths of tsconfig.json, like every other tool.
      'import-x/resolver-next': [
        createTypeScriptImportResolver({ project: join(import.meta.dirname, 'tsconfig.json') }),
      ],
    },
    rules: {
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': true, 'ts-ignore': true, 'ts-nocheck': true },
      ],
      '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      // A number in a message reads the same as its text.
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      // The class of a component may be empty: its decorator says what it is.
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      // The code of the package may import only what projects/lib/package.json declares.
      'import-x/no-extraneous-dependencies': 'error',
      // Node, then packages, then relative paths.
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
          alphabetize: { order: 'asc', caseInsensitive: true },
        },
      ],
      'sort-imports': [
        'error',
        {
          ignoreCase: false,
          ignoreDeclarationSort: true,
          ignoreMemberSort: false,
          memberSyntaxSortOrder: ['none', 'all', 'multiple', 'single'],
          allowSeparatedGroups: false,
        },
      ],
      'no-restricted-syntax': ['error', NO_DOUBLE_CAST],
    },
  },
  {
    // The web component works in any page: what it imports, every page would download.
    files: ['projects/lib/element/src/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: String.raw`^[^.]`, message: 'The web component has no dependencies.' }] },
      ],
    },
  },
  {
    files: ['projects/lib/src/**/*.ts', 'projects/demo/src/**/*.ts'],
    extends: [angular.configs.tsRecommended, rxjsX.configs.recommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
    },
  },
  {
    files: ['projects/lib/src/**/*.ts'],
    ignores: ['**/__tests__/**'],
    rules: {
      // The directive is the element itself, which every page writes as `<ngx-progress>`.
      '@angular-eslint/directive-selector': ['error', { type: 'element', prefix: 'ngx', style: 'kebab-case' }],
    },
  },
  {
    files: ['projects/demo/src/**/*.ts'],
    rules: {
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'demo', style: 'kebab-case' }],
    },
  },
  {
    files: ['projects/demo/src/app/**/*.ts'],
    rules: {
      // The template and the style of a component are files of their own, next to it.
      '@angular-eslint/component-max-inline-declarations': ['error', { template: 0, styles: 0, animations: 0 }],
    },
  },
  {
    files: ['projects/demo/src/app/**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
    },
  },
  {
    // The script of the plain page, which the browser loads as it is.
    files: ['projects/demo/public/**/*.js'],
    languageOptions: { globals: { document: 'readonly' } },
  },
  {
    files: TESTS,
    rules: {
      // A spec is a long list of cases: the size limits are for the code under test.
      'max-lines': 'off',
      'max-lines-per-function': 'off',
      // The tests also use the tools of the repository.
      'import-x/no-extraneous-dependencies': [
        'error',
        { packageDir: [import.meta.dirname, join(import.meta.dirname, 'projects/lib')] },
      ],
    },
  },
  {
    files: ['**/*.spec.ts'],
    ignores: ['e2e/**'],
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      // A committed `.only` runs one test and passes; a skipped test hides what it checked.
      'vitest/no-focused-tests': 'error',
      'vitest/no-disabled-tests': 'error',
      // An async test says how many assertions it makes, so an assertion that never runs fails the test.
      'vitest/prefer-expect-assertions': ['error', { onlyFunctionsWithAsyncKeyword: true }],
      // `expect(value, message)` is Vitest's: the message says which case failed.
      'vitest/valid-expect': ['error', { maxArgs: 2 }],
    },
  },
  {
    // The checks of the public types: each `@ts-expect-error` is a use that must not compile, and says which one.
    files: ['test/types/**/*.{ts,tsx}'],
    rules: {
      // What a wrong use gives has no type.
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', 'ts-ignore': true, 'ts-nocheck': true },
      ],
    },
  },
  {
    files: ['e2e/**/*.ts'],
    rules: {
      // Playwright's fixtures are destructured from an object the runner builds.
      'no-empty-pattern': 'off',
      'max-lines-per-function': 'off',
    },
  },
  {
    files: ['e2e/**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@playwright/test',
              importNames: ['test', 'expect'],
              message: "Import test and expect from './fixtures': its test keeps every test off the internet.",
            },
          ],
        },
      ],
    },
  },
  {
    // The scripts and the configuration files, in JavaScript. scripts/tsconfig.json type-checks them, and the compiler
    // reports the names that are not defined, as it does in the TypeScript files.
    files: ['*.{js,mjs}', 'scripts/**/*.mjs'],
    rules: {
      'no-undef': 'off',
      'no-console': 'off',
    },
  },
  prettier,
);
