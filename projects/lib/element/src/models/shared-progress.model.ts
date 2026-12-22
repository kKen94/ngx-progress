import type { ProgressController } from './progress-controller.model';
import type { ProgressView } from './progress-view.model';

/** The progress of a page, with what its bars use to join it. */
export interface SharedProgress extends ProgressController {
  /**
   * Adds a bar that entered the page. Of all the bars only the deepest one shows. A bar that is there already stays where
   * it is.
   *
   * @param view - The bar.
   */
  attach(view: ProgressView): void;
  /**
   * Removes a bar that left the page.
   *
   * @param view - The bar.
   */
  detach(view: ProgressView): void;
}
