import { INERT_PROGRESS, SHARED_PROGRESS_KEY } from '../constants';
import type { SharedProgress } from '../models';

/**
 * Gives the progress of the page. Every copy of this library on the page shares it, such as those that two micro frontends
 * bring along: the tag belongs to the first copy, whose bars would not show what the others start.
 *
 * @param create - Makes the progress of a page that has none yet.
 * @returns The progress of the page, or one that never starts on a server.
 */
export function shareProgress(create: () => SharedProgress): SharedProgress {
  if (typeof document === 'undefined') {
    return INERT_PROGRESS;
  }
  const found: unknown = Reflect.get(globalThis, SHARED_PROGRESS_KEY);
  if (isSharedProgress(found)) {
    return found;
  }
  const created = create();
  Reflect.set(globalThis, SHARED_PROGRESS_KEY, created);
  return created;
}

function isSharedProgress(value: unknown): value is SharedProgress {
  // By what it has, not by its class: each copy of the library has a class of its own.
  return typeof value === 'object' && value !== null && Object.keys(INERT_PROGRESS).every(member => member in value);
}
