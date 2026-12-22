import type { ProgressState } from '../models';

/** The tag of the element. */
export const TAG_NAME = 'ngx-progress';

/** How often the bar moves by itself, in milliseconds. */
export const TICK_MS = 150;

/** How far the bar moves on its curve at each tick. See `valueAt`. */
export const TICK_STEP = 0.015;

/** The angle whose tangent is infinite: the end of the curve of the bar, which it never reaches by itself. */
export const RIGHT_ANGLE = Math.PI / 2;

/** How long the bar takes to fill up once the last task ends, in milliseconds. It hides when it is full. */
export const CLOSING_MS = 200;

/** The progress of a page with nothing in progress. */
export const IDLE_STATE: ProgressState = { isEnabled: true, isStarted: false, progressCount: 0, value: 0 };
