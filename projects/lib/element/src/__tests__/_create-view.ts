import type { ProgressState, ProgressView } from '../models';

/** A bar that only remembers what it was last asked to draw: it tests the service without the element. */
export interface RememberingView extends ProgressView {
  /** What the bar shows, or undefined when it is hidden. */
  shown: ProgressState | undefined;
}

/**
 * Makes a bar over an area of the page.
 *
 * @param area - The area.
 * @param initialValue - Where the bar starts.
 * @returns The bar, which is still to join the progress.
 */
export function createView(area: Element, initialValue = 0): RememberingView {
  const host = Object.assign(document.createElement('div'), { initialValue });
  area.append(host);
  const view: RememberingView = {
    host,
    shown: undefined,
    render: state => {
      view.shown = state;
    },
  };
  return view;
}
