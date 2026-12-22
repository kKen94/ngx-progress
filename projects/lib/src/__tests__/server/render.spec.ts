import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { describe, expect, it } from 'vitest';

import { NgxProgressDirective, NgxProgressService, ngxProgressInterceptor, provideNgxProgress } from '../../index';

@Component({
  selector: 'test-page',
  imports: [NgxProgressDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ngx-progress barHeight="3px" />
    <output>{{ progress.isStarted() }}</output>
  `,
})
class PageComponent {
  protected readonly progress = inject(NgxProgressService);

  constructor() {
    inject(HttpClient).get('/api').subscribe();
    inject(HttpTestingController).expectOne('/api').flush({});
  }
}

describe('an Angular application on a server', () => {
  it('Given a page with the bar and a request, When it is rendered, Then the tag has its options and no progress starts', async () => {
    expect.assertions(4);

    const html = await renderApplication(
      context =>
        bootstrapApplication(
          PageComponent,
          {
            providers: [
              provideServerRendering(),
              provideHttpClient(withInterceptors([ngxProgressInterceptor])),
              provideHttpClientTesting(),
              provideNgxProgress({ color: 'tomato', overlay: false }),
            ],
          },
          context,
        ),
      { document: '<!doctype html><html><body><test-page></test-page></body></html>' },
    );

    expect(typeof document).toBe('undefined');
    expect(html).toMatch(/<ngx-progress[^>]* color="tomato"/);
    expect(html).toMatch(/<ngx-progress[^>]* overlay="false"/);
    expect(html).toContain('<output>false</output>');
  });
});
