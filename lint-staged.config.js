// What the pre-commit hook does, on the staged files only: Prettier rewrites them, while the other tools only report. CI
// runs the same checks on the whole repository.
/** @type {import('lint-staged').Configuration} */
export default {
  '*': ['secretlint', 'prettier --write --ignore-unknown'],
  '*.{ts,js,mjs,mts,html}': 'eslint --max-warnings 0 --no-warn-ignored',
  'projects/**/*.{css,scss}': 'stylelint --max-warnings 0',
};
