import { describe, expect, it } from 'vitest';

import { DEFAULT_OPTIONS } from '../../constants';
import { createParts, drawOptions } from '../../helpers';
import type { NgxProgressOptions, ProgressParts } from '../../models';

function draw(options: Partial<NgxProgressOptions> = {}): ProgressParts {
  const parts = createParts();
  drawOptions(parts, { ...DEFAULT_OPTIONS, ...options });
  return parts;
}

describe('drawOptions', () => {
  it('Given the defaults, When they are drawn, Then every part shows', () => {
    const { overlay, track, spinner, progress } = draw();

    expect([overlay.hidden, track.hidden, spinner.hidden]).toEqual([false, false, false]);
    expect(track.classList.contains('indeterminate')).toBe(false);
    expect(progress.getAttribute('aria-label')).toBe('Loading');
  });

  it.each([
    ['color', { color: 'red' }, '--color', 'red'],
    ['barHeight', { barHeight: '3px' }, '--bar-height', '3px'],
    ['spinnerDiameter', { spinnerDiameter: '2rem' }, '--spinner-diameter', '2rem'],
    ['overlayValue', { overlayValue: 0.5 }, '--overlay-value', '0.5'],
    // 4 turns a second: each one takes a quarter of it.
    ['spinnerSpeed', { spinnerSpeed: 4 }, '--spinner-turn', '0.25s'],
  ] as const)('Given %s, When it is drawn, Then the style sheet finds it', (_, options, property, value) => {
    expect(draw(options).root.style.getPropertyValue(property)).toBe(value);
  });

  it.each([
    ['overlay', { overlay: false }, 'overlay'],
    ['showBar', { showBar: false }, 'track'],
    ['showSpinner', { showSpinner: false }, 'spinner'],
  ] as const)('Given %s set to false, When it is drawn, Then only that part is hidden', (_, options, hidden) => {
    const { overlay, track, spinner } = draw(options);

    const names = Object.entries({ overlay, track, spinner }).flatMap(([name, part]) => (part.hidden ? [name] : []));

    expect(names).toEqual([hidden]);
  });

  it('Given an indeterminate bar and a label, When they are drawn, Then the track and the progress have them', () => {
    const { track, progress } = draw({ indeterminate: true, label: 'Caricamento' });

    expect(track.classList.contains('indeterminate')).toBe(true);
    expect(progress.getAttribute('aria-label')).toBe('Caricamento');
  });
});
