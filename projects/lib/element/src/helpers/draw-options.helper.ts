import type { NgxProgressOptions, ProgressParts } from '../models';

/**
 * Applies the options to the parts of the element.
 *
 * @param parts - The parts.
 * @param options - The options.
 */
export function drawOptions(parts: ProgressParts, options: Readonly<NgxProgressOptions>): void {
  const { root, overlay, progress, track, spinner } = parts;
  // Set one by one from script: a security policy that forbids inline styles refuses a style attribute.
  root.style.setProperty('--color', options.color);
  root.style.setProperty('--bar-height', options.barHeight);
  root.style.setProperty('--spinner-diameter', options.spinnerDiameter);
  root.style.setProperty('--spinner-turn', `${1 / options.spinnerSpeed}s`);
  root.style.setProperty('--overlay-value', String(options.overlayValue));
  overlay.hidden = !options.overlay;
  track.hidden = !options.showBar;
  spinner.hidden = !options.showSpinner;
  track.classList.toggle('indeterminate', options.indeterminate);
  progress.setAttribute('aria-label', options.label);
}
