import type { ProgressParts } from '../models';

/**
 * Reads the parts that an element draws in its shadow root.
 *
 * @param element - The element.
 * @returns The parts.
 * @throws {Error} When a part is missing.
 */
export function partsOf(element: Element): ProgressParts {
  const part = (name: string): HTMLElement => {
    const found = element.shadowRoot?.querySelector<HTMLElement>(`.${name}`);
    if (!found) {
      throw new Error(`The element has no .${name}`);
    }
    return found;
  };
  return {
    root: part('root'),
    overlay: part('overlay'),
    progress: part('progress'),
    track: part('track'),
    bar: part('bar'),
    spinner: part('spinner'),
  };
}
