# Contributing

Everyone who takes part follows the [code of conduct](CODE_OF_CONDUCT.md).

## Issues

- Search the open and closed issues first.
- Use the issue forms: a bug report needs the version, the entry that you import, the environment and a minimal
  reproduction.
- Report security vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).

## Branches

- `develop` takes the pull requests.
- `master` is the release branch. It moves only to the commit of a release, and every release tag `v<version>` points to
  one of its commits. The links of the README and the published demo come from `master`, so they show the latest
  release.

## The repository

| Folder                 | What it has                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------------- |
| `projects/lib/element` | The web component, without dependencies: the source of truth of the options and the types |
| `projects/lib/src`     | The Angular library, a thin layer over the web component                                  |
| `projects/demo`        | The demo, an Angular application, with a plain page for the web component alone           |
| `e2e`                  | The end-to-end tests, on the production build of the demo                                 |
| `test`                 | The checks of the repository, of the public types and of the packed package               |
| `scripts`              | The build and the checks of the package                                                   |

Each folder of the sources has one role, such as `helpers`, `constants` or `models`, and each file one type, with its
role in its name. The specs are in `__tests__`, in the same folders as what they test. `test/conventions.config.ts` has
the rules, and which layer may import which: `npm test` checks them.

## Pull requests

1. For anything bigger than a small fix, open an issue first to agree on the approach.
2. Fork the repository and branch from `develop`.
3. Use the Node.js version in `.nvmrc` (`nvm use`), then run `npm ci`. Its `prepare` script installs two git hooks: the
   pre-commit hook runs secretlint, Prettier and the linters on the staged files, and the commit-msg hook checks the
   message with commitlint, which expects a [Conventional Commit](https://www.conventionalcommits.org/).
4. Make the change with its tests. A bug fix comes with a test that fails without the fix. `npm start` serves the demo,
   with the sources of the package.
5. Run the checks of the repository, then the end-to-end tests on what they have built:

   ```bash
   npm run verify
   npx --no -- playwright install
   npm run e2e
   ```

   `PLAYWRIGHT_CHANNEL=chrome npm run e2e -- --project=chromium` runs them in the Chrome that you have, without
   downloading the browsers of Playwright.

6. Open the pull request against `develop`. Its title becomes the commit message, so write it as a Conventional Commit,
   for example `fix: hide the bar when a request is cancelled`. CI checks it with commitlint.

### What the checks expect

- **Coverage.** `npm test` fails under 100% of the statements, branches, functions and lines.
- **Types.** `test/types` has the uses of the public types that must compile and, under `@ts-expect-error`, those that
  must not. `test/templates.spec.ts` does the same with the templates of Angular.
- **Documents.** `npm run check:package` compiles the examples in TypeScript of README.md and MIGRATION.md against the
  build, templates included, and checks the attributes of every `<ngx-progress>` and the table of the options. An
  example that cannot compile, such as one of version 2, gets the comment `<!-- not compiled: <reason> -->` just before
  it.
- **Size budget.** `scripts/check-builds.mjs` holds the budgets of the tarball and of the web component, and the list of
  the files of the package. A change that needs more raises the number in the same pull request, and says why.
- **No dependencies.** The web component imports nothing from other packages, and the package installs none.
- **Peer dependencies.** Each range is a caret on a full version, such as `^22.1.1`, which starts above the known
  security advisories of its package: when a release fixes one, the lowest version moves to it. CI installs the package
  with the lowest versions too.
- **Documentation comments.** Every export has a TSDoc comment. `npm run docs` builds the API reference with TypeDoc
  into `docs/`, which git ignores, and fails on any warning.
- **Unused code.** Knip fails on files, exports and dependencies that nothing uses.
- **Actions.** Every action in `.github/workflows` is pinned to a full commit SHA, with its version in a comment.
- **Release notes.** CD writes the notes of the GitHub release from the section of the version in CHANGELOG.md, and
  GitHub refuses release notes over 125,000 characters: `scripts/check-changelog.mjs` fails when a section is longer.

Besides `npm run verify`, CI runs:

- the end-to-end tests in Chromium, Firefox and WebKit, on the screen of a computer and on that of an iPhone;
- a clean install of the packed package in a new project, with the versions of this repository and with the lowest ones
  that the package admits. The examples and the type tests compile there, a page renders with the bar on Node.js, and
  `npm audit` checks the peer dependencies (`scripts/create-consumer.mjs` writes that project);
- the types of the web component with TypeScript 4.5, 5.0, 6.0 and 7;
- `npm audit signatures`, and actionlint and zizmor on the files of `.github/workflows`.

It runs every Monday too, so that a new advisory, or a new release of Angular or TypeScript that breaks the package,
shows even in a quiet week.

`npm run test:mutation` runs Stryker, which changes the code of the package one small step at a time and lists the
changes that no test catches. GitHub Actions runs it every month, and on demand, and keeps its report.

## Releasing

The maintainer releases from `master`, with a tag signed by an SSH key that the GitHub account owning the repository
lists as a signing key. CD has no npm token: npm trusts the file `.github/workflows/continuous-deployment-workflow.yml`
and its environment `npm` (trusted publishing). Renaming the file or the environment needs a new trusted publisher on
npmjs.com.

1. On `develop`, in a pull request, set the version in `projects/lib/package.json`, and turn `## [Unreleased]` of
   CHANGELOG.md into `## [<version>][v<version>] - <YYYY-MM-DD>`, with the link of the version at the end of the file
   and a new, empty `## [Unreleased]` above it. The heading must end with the date of the release: CD stops otherwise.
2. After the merge, bring `master` to the release commit with a fast-forward, and wait for CI to pass on it. CI also
   publishes the demo:

   ```bash
   git switch master
   git merge --ff-only develop
   git push origin master
   ```

3. Sign a tag of that commit and push the tag:

   ```bash
   git tag -s v<version> -m v<version>
   git push origin v<version>
   ```

4. CD checks that an SSH signing key of the GitHub account owning the repository signed the tag, that the tag matches
   the version of the package, that the commit is on `master` and that CHANGELOG.md dates the version; then it runs
   `npm audit signatures` and `npm run verify`. It packs the package with `scripts/pack.mjs`, publishes the tarball on
   npm with provenance (dist-tag `latest`, or `next` for a prerelease), and then publishes the GitHub release with the
   notes of the version, the tarball and `SHA256SUMS`.
5. Check the provenance with `npm view @kken94/ngx-progress@<version> dist.attestations`, and the dist-tags with
   `npm view @kken94/ngx-progress dist-tags`.

A version for a new major of Angular raises the range of the peer dependencies, so it is a major version. The numbers of
the two need not match.

When a run fails:

- A tag is never moved or reused, but for a tag that CD refused for its signature, before anything else ran: delete it,
  locally and on GitHub with `git push origin :refs/tags/v<version>`, and sign the same commit again.
- If CD fails after that check and before it publishes the version on npm, nothing was published: fix the cause on
  `develop` and release the next version.
- If the job that publishes on npm fails, re-run the failed jobs: when npm received the version, the job finds it there,
  with the same tarball, and goes on.
- If only the GitHub release fails, delete the partial draft, if there is one, and re-run the failed job.

## License

Contributions are released under the [MIT License](LICENSE.md) of the project.
