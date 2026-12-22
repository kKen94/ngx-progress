import { describe, expect, it } from 'vitest';

import { DEFAULT_OPTIONS } from '../../constants';
import { createParts, drawOptions, drawState } from '../../helpers';
import type { NgxProgressOptions, ProgressParts, ProgressState } from '../../models';

function partsWith(options: Partial<NgxProgressOptions> = {}): ProgressParts {
  const parts = createParts();
  drawOptions(parts, { ...DEFAULT_OPTIONS, ...options });
  return parts;
}

function stateAt(value: number): ProgressState {
  return { isEnabled: true, isStarted: true, progressCount: 1, value };
}

describe('drawState', () => {
  it('Given a progress, When it is drawn, Then the parts show, the bar is there and screen readers know it', () => {
    const parts = partsWith();

    drawState(parts, stateAt(33.456));

    expect(parts.root.hidden).toBe(false);
    expect(parts.bar.style.getPropertyValue('--value')).toBe('33.456');
    expect(parts.progress.getAttribute('aria-valuenow')).toBe('33');
  });

  it('Given parts that show, When there is no progress to draw, Then they hide', () => {
    const parts = partsWith();
    drawState(parts, stateAt(100));

    drawState(parts, undefined);

    expect(parts.root.hidden).toBe(true);
  });

  it('Given a bar that is ahead, When a new progress starts behind it, Then it jumps back instead of running backwards', () => {
    const parts = partsWith();
    drawState(parts, stateAt(100));

    drawState(parts, stateAt(0));
    const wasRewound = parts.bar.classList.contains('rewound');
    drawState(parts, stateAt(1));

    expect(wasRewound).toBe(true);
    expect(parts.bar.classList.contains('rewound')).toBe(false);
  });

  it('Given a bar on its way to a value, When the same value is drawn again, Then the bar still runs there', () => {
    // As when a second task starts: without its transition the bar would jump.
    const parts = partsWith();
    drawState(parts, stateAt(50));

    drawState(parts, { ...stateAt(50), progressCount: 2 });

    expect(parts.bar.classList.contains('rewound')).toBe(false);
  });

  it('Given an indeterminate bar, When the progress is drawn, Then screen readers hear no value', () => {
    const parts = partsWith();
    drawState(parts, stateAt(10));
    drawOptions(parts, { ...DEFAULT_OPTIONS, indeterminate: true });

    drawState(parts, stateAt(20));

    expect(parts.progress.hasAttribute('aria-valuenow')).toBe(false);
  });
});
