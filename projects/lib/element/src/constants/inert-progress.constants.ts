import type { SharedProgress } from '../models';
import { IDLE_STATE } from './progress.constants';

/**
 * The progress of a server, which never starts. A server has no page to show a bar on, and the modules it loads serve all
 * of its requests at once: a progress that counted there would mix those of different visitors, and keep its timer on.
 */
export const INERT_PROGRESS: SharedProgress = {
  state: IDLE_STATE,
  subscribe: listener => {
    listener(IDLE_STATE);
    return () => undefined;
  },
  start: () => undefined,
  end: () => undefined,
  reset: () => undefined,
  terminate: () => undefined,
  set: () => undefined,
  enable: () => undefined,
  disable: () => undefined,
  attach: () => undefined,
  detach: () => undefined,
};
