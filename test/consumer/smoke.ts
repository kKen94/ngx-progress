// The smoke test of the packed package, for the project of scripts/create-consumer.mjs that installs it. It renders a
// page with the bar on Node.js, through the interceptor and the options of the application: the package links and runs
// with the versions of Angular and of RxJS that the project has.
import '@angular/compiler';
import { ok } from 'node:assert/strict';
import { HttpClient, HttpResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, VERSION, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { of } from 'rxjs';
import {
  NgxProgressDirective,
  NgxProgressService,
  ngxProgressInterceptor,
  provideNgxProgress,
} from '@kken94/ngx-progress';

@Component({
  selector: 'test-page',
  imports: [NgxProgressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-progress barHeight="3px" />
    <output>{{ answer() }}, {{ progress.isStarted() }}</output>
  `,
})
class PageComponent {
  protected readonly progress = inject(NgxProgressService);
  protected readonly answer = toSignal(inject(HttpClient).get('/api', { responseType: 'text' }));
}

const html = await renderApplication(
  context =>
    bootstrapApplication(
      PageComponent,
      {
        providers: [
          provideServerRendering(),
          provideHttpClient(
            withInterceptors([ngxProgressInterceptor, () => of(new HttpResponse({ body: 'answered' }))]),
          ),
          provideNgxProgress({ color: 'tomato' }),
        ],
      },
      context,
    ),
  { document: '<!doctype html><html><body><test-page></test-page></body></html>' },
);
ok(/<ngx-progress[^>]* color="tomato"[^>]* bar-height="3px"/.test(html), `The tag has not its options:\n${html}`);
ok(html.includes('<output>answered, false</output>'), `The request has no answer:\n${html}`);
// eslint-disable-next-line no-console -- the log of CI shows which version ran
console.log(`Angular ${VERSION.full} renders the page with the bar.`);
