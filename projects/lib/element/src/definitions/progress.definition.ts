import type { ProgressController } from '../models';
import { sharedProgress } from '../services';

/**
 * The progress that the bars of the page share: whatever starts it shows on the `<ngx-progress>` of the page, or on the
 * deepest one when there are several.
 *
 * On a server it never starts, so that code which runs there too needs no check.
 */
export const progress: ProgressController = sharedProgress;
