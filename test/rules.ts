import { expect, it } from 'vitest';

import { EXCEPTIONS } from './conventions.config';

// What the specs of the conventions share: a rule looks at some files, and finds the ones that break it.

/** A file that breaks a rule, with the change that would fix it. */
export interface Violation {
  readonly path: string;
  readonly line?: number;
  readonly fix: string;
}

/** A rule of the conventions. */
export interface Rule {
  /** The key of the rule in EXCEPTIONS. */
  readonly id: string;
  /** What the rule asks, as the title of its test. */
  readonly title: string;
  /** Checks the repository: how many files the rule looked at, and the ones that break it. */
  readonly check: () => { readonly checked: number; readonly violations: readonly Violation[] };
}

/**
 * Makes a test of each rule. A rule also fails when it sees nothing to check, so that a renamed folder cannot make it
 * pass by matching nothing, and when one of its exceptions no longer applies.
 *
 * @param rules - The rules.
 */
export function testRules(rules: readonly Rule[]): void {
  it.each(rules)('$title', ({ id, check }) => {
    const { checked, violations } = check();
    const excepted = Object.keys(EXCEPTIONS[id] ?? {});
    const broken = violations.filter(({ path }) => !excepted.includes(path));
    const expired = excepted.filter(path => !violations.some(violation => violation.path === path));

    expect(checked, 'The rule found nothing to check').toBeGreaterThan(0);
    expect(broken.map(({ path, line, fix }) => `${path}${line ? `:${line}` : ''}: ${fix}`)).toEqual([]);
    expect(expired, 'Remove these from EXCEPTIONS: they no longer break the rule').toEqual([]);
  });
}
