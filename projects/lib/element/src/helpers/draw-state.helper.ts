import type { ProgressParts, ProgressState } from '../models';

/**
 * Applies the progress to the parts of the element.
 *
 * @param parts - The parts.
 * @param state - The progress, or undefined to hide the parts.
 */
export function drawState(parts: ProgressParts, state: ProgressState | undefined): void {
  const { root, progress, track, bar } = parts;
  root.hidden = state === undefined;
  if (state === undefined) {
    return;
  }
  // The bar jumps back, when a new progress starts before the last one has left: it would look like a progress undone.
  bar.classList.toggle('rewound', state.value < Number(bar.style.getPropertyValue('--value')));
  bar.style.setProperty('--value', String(state.value));
  if (track.classList.contains('indeterminate')) {
    progress.removeAttribute('aria-valuenow');
  } else {
    progress.setAttribute('aria-valuenow', String(Math.round(state.value)));
  }
}
