// The types of the Angular layer, as the code of an application uses them. templates.spec.ts checks its templates.
import { HttpContext, type HttpContextToken, type HttpInterceptorFn } from '@angular/common/http';
import type { EnvironmentProviders, InputSignal, Signal } from '@angular/core';
import {
  type CssLength,
  type NgxProgressConfig,
  type NgxProgressDirective,
  type NgxProgressOptions,
  type NgxProgressService,
  type OptionInput,
  SKIP_NGX_PROGRESS,
  ngxProgressInterceptor,
  provideNgxProgress,
} from '@kken94/ngx-progress';

import type { Equal } from './equal';

// The configuration takes every option of the element, each with its type, and the requests to ignore.
export const providers = provideNgxProgress({ barHeight: '2px', overlay: false, ignoredUrls: [/\/auth\//] });
export const areProviders: Equal<typeof providers, EnvironmentProviders> = true;
export const takesOptions: Equal<Omit<NgxProgressConfig, 'ignoredUrls'>, Partial<NgxProgressOptions>> = true;
provideNgxProgress({});
// @ts-expect-error: a length has its unit.
provideNgxProgress({ barHeight: 2 });
// @ts-expect-error: the addresses to ignore are regular expressions: version 2 took texts.
provideNgxProgress({ ignoredUrls: ['auth'] });
// @ts-expect-error: there is no such option.
provideNgxProgress({ heigth: '2px' });

// The interceptor goes where Angular takes one, and the token says true or false.
export const interceptor: HttpInterceptorFn = ngxProgressInterceptor;
export const isToken: Equal<typeof SKIP_NGX_PROGRESS, HttpContextToken<boolean>> = true;
export const context = new HttpContext().set(SKIP_NGX_PROGRESS, true);
// @ts-expect-error: not a text.
new HttpContext().set(SKIP_NGX_PROGRESS, 'yes');

// The service gives the progress as signals that only it writes.
declare const service: NgxProgressService;
export const isStarted: Equal<typeof service.isStarted, Signal<boolean>> = true;
export const isEnabled: Equal<typeof service.isEnabled, Signal<boolean>> = true;
export const progressCount: Equal<typeof service.progressCount, Signal<number>> = true;
export const value: Equal<typeof service.value, Signal<number>> = true;
service.start();
service.set(50);
// @ts-expect-error: a signal of the service cannot be written.
service.value.set(50);
// @ts-expect-error: nor replaced.
service.value = service.progressCount;
// @ts-expect-error: the names of version 2 are gone: isEnable is now the signal isEnabled.
export const former = service.isEnable;

// Every option of the element is an input of the directive, which also takes the text of its attribute.
export const isEveryInput: Equal<
  Extract<keyof NgxProgressDirective, keyof NgxProgressOptions>,
  keyof NgxProgressOptions
> = true;
export const isInput: Equal<NgxProgressDirective['barHeight'], InputSignal<OptionInput<CssLength>>> = true;
export const takesFlag: Equal<OptionInput<boolean>, boolean | '' | 'true' | 'false' | null | undefined> = true;
