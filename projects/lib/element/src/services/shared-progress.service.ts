import { shareProgress } from '../helpers';
import type { SharedProgress } from '../models';
import { ProgressService } from './progress.service';

/** The progress of the page, with what its bars use to join it. */
export const sharedProgress: SharedProgress = shareProgress(() => new ProgressService());
