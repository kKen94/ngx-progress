// Mutation testing, run by `npm run test:mutation`, and on GitHub Actions monthly and on demand: Stryker changes the
// code of the package in small ways, one mutant at a time, runs the tests that cover the change, and reports the mutants
// that no test catches. It only reports, and it is not part of `npm run verify`.
export default {
  testRunner: 'vitest',
  vitest: { configFile: 'vitest.config.mts' },
  // The files that leave code in the JavaScript, as for the coverage in vitest.config.mts.
  mutate: [
    'projects/lib/**/src/**/*.ts',
    '!projects/lib/**/__tests__/**',
    '!projects/lib/**/index.ts',
    '!projects/lib/**/*.{model,type,d.css}.ts',
  ],
  coverageAnalysis: 'perTest',
  reporters: ['clear-text', 'progress', 'html'],
  htmlReporter: { fileName: 'reports/mutation/index.html' },
  // A low score never fails the run: the report is read, not enforced.
  thresholds: { high: 80, low: 60, break: null },
  tempDirName: '.stryker-tmp',
  // Stryker copies the project into a sandbox for each test runner: the output of other tools stays out of it.
  ignorePatterns: ['/coverage', '/dist', '/docs', '/playwright-report', '/test-results', '/.angular'],
};
