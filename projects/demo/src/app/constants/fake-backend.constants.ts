import type { User } from '../models';

/** The address that answers with the users. */
export const USERS_URL = 'fake/users';

/** The address that always fails. */
export const FAILING_URL = 'fake/failure';

/** How long the fake backend takes to answer, in milliseconds: enough to see the bar slow down. */
export const ANSWER_MS = 3000;

/** What the fake backend answers with. */
export const USERS: readonly User[] = [
  { name: 'Ada Lovelace', city: 'London' },
  { name: 'Grace Hopper', city: 'New York' },
  { name: 'Alan Turing', city: 'Wilmslow' },
];
