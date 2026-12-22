import type { Signal } from '@angular/core';
import type { ProgressState } from '@kken94/ngx-progress/element';

/** The progress as signals, one for each of its values. */
export type ProgressSignals = { readonly [Value in keyof ProgressState]: Signal<ProgressState[Value]> };
