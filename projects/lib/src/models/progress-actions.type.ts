import type { ProgressController } from '@kken94/ngx-progress/element';

/** What starts the progress, moves it and ends it, without what `NgxProgressService` gives as signals. */
export type ProgressActions = Omit<ProgressController, 'state' | 'subscribe'>;
