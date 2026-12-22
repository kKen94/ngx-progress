import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';

// Every spec runs in America/Los_Angeles, whatever the machine's zone: set here, in the main process, before Vitest
// starts its workers. A worker thread's `process.env` is a copy of the process's, so a `TZ` set inside a spec would not
// move the zone.
process.env['TZ'] = 'America/Los_Angeles';

export default defineConfig({
  // For every project, those without Angular too: the coverage adds up the runs of a file only when the same plugin
  // compiled it, and counts a file that no spec loads only when it can compile it.
  plugins: [angular()],
  resolve: {
    // Vite resolves the `paths` of tsconfig.json itself, like the Angular build and every other tool.
    tsconfigPaths: true,
    // The web component imports its style sheet `with { type: 'text' }`: for Vite, it is the path that says so.
    alias: [{ find: /^\.{1,2}\/.+\.css$/, replacement: '$&?raw' }],
  },
  // Angular's partially compiled framework bundles go through the plugin's transform, which runs the Angular linker:
  // externalized, @angular/common would throw "needs the JIT compiler".
  ssr: { noExternal: [/fesm2022/, /fesm2015/] },
  test: {
    globals: false,
    // Vitest empties every style sheet, but those listed here.
    css: { include: [/\.css\?raw$/] },
    // A committed `.only` would silently shrink the suite to one test: it fails the run instead.
    allowOnly: false,
    clearMocks: true,
    restoreMocks: true,
    projects: [
      {
        // The web component alone, as the pages without Angular use it.
        extends: true,
        test: { name: 'element', environment: 'jsdom', include: ['projects/lib/element/src/**/*.spec.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'angular',
          environment: 'jsdom',
          pool: 'vmThreads',
          setupFiles: ['test/angular-setup.ts'],
          include: ['projects/{lib,demo}/src/**/*.spec.ts'],
          exclude: ['projects/lib/src/__tests__/server/**'],
        },
      },
      {
        // On a server, where Angular renders the page without a browser.
        extends: true,
        test: {
          name: 'server',
          environment: 'node',
          setupFiles: ['@angular/compiler'],
          include: ['projects/lib/src/__tests__/server/**/*.spec.ts'],
        },
      },
      {
        // The suites that read the files of the repository.
        extends: true,
        test: { name: 'repository', environment: 'node', include: ['test/**/*.spec.ts'] },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      reportsDirectory: 'coverage',
      include: ['projects/lib/src/**/*.ts', 'projects/lib/element/src/**/*.ts', 'projects/demo/src/app/**/*.ts'],
      // Barrels only re-export, models are types and so is what declares a style sheet: none holds logic to cover.
      exclude: ['**/__tests__/**', '**/index.ts', '**/*.{model,type,d.css}.ts'],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
