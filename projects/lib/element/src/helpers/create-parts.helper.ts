import { CLOSING_MS, PUBLIC_PARTS } from '../constants';
import type { ProgressParts } from '../models';

/**
 * Makes the parts of the element, hidden until there is something to show.
 *
 * @returns The parts, inside `root`.
 */
export function createParts(): ProgressParts {
  const bar = createPart('bar');
  const track = createPart('track', bar);
  const spinner = createPart('spinner');
  const progress = createPart('progress', track, spinner);
  progress.setAttribute('role', 'progressbar');
  const overlay = createPart('overlay');
  const root = createPart('root', overlay, createPart('anchor', progress));
  root.hidden = true;
  root.style.setProperty('--closing-time', `${CLOSING_MS}ms`);
  return { root, overlay, progress, track, bar, spinner };
}

function createPart(name: string, ...children: readonly Element[]): HTMLElement {
  const part = document.createElement('div');
  part.className = name;
  if (PUBLIC_PARTS.includes(name)) {
    part.setAttribute('part', name);
  }
  part.append(...children);
  return part;
}
