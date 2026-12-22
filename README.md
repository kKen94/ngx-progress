# ngx-progress

[![CI](https://github.com/kKen94/ngx-progress/actions/workflows/continuous-integration-workflow.yml/badge.svg)](https://github.com/kKen94/ngx-progress/actions/workflows/continuous-integration-workflow.yml)
[![npm version](https://img.shields.io/npm/v/@kken94/ngx-progress)](https://www.npmjs.com/package/@kken94/ngx-progress)
[![license](https://img.shields.io/npm/l/@kken94/ngx-progress)](https://github.com/kKen94/ngx-progress/blob/master/LICENSE.md)
[![donate](https://img.shields.io/badge/donate-PayPal-0984e3)](https://paypal.me/nicolataddei)

A progress bar, a spinner and an overlay for what your page is waiting for. In **Angular** they follow the requests of
`HttpClient` by themselves. In any other page they are a **web component** of 3 to 4 kB, without dependencies.

<p align="center">
  <img
    src="https://raw.githubusercontent.com/kKen94/ngx-progress/master/.github/assets/preview.svg"
    width="640"
    alt="A table of users under a progress bar, a spinner and an overlay, until its rows arrive"
  />
</p>

<p align="center">
  <a href="https://kken94.github.io/ngx-progress/"><strong>Try the demo</strong></a>
  · <a href="#angular">Angular</a>
  · <a href="#web-component">Web component</a>
  · <a href="#options">Options</a>
  · <a href="https://github.com/kKen94/ngx-progress/blob/master/MIGRATION.md">Coming from version 2</a>
</p>

- **One bar for all the requests.** Requests at the same time share a bar, which ends with the last of them, however it
  ends: with an answer, with an error, or cancelled.
- **Where you need it.** Put it in a page, in a table or in a dialog. Of several bars only the deepest one shows.
- **Typed to the last detail.** A length without its unit does not compile, nor does an eleventh speed: not in
  TypeScript, not in a template of Angular, not in JSX.
- **For every reader.** It has a name for screen readers, it runs from the right in right-to-left pages, and it respects
  reduced motion and high contrast.
- **At home in strict pages.** It needs no inline style, so a strict Content Security Policy lets it work, and it
  renders on a server.

## Installation

```bash
npm install @kken94/ngx-progress
```

| Your page      | What to import                 | What it needs                                              |
| -------------- | ------------------------------ | ---------------------------------------------------------- |
| Angular        | `@kken94/ngx-progress`         | Angular 22.1.1 or a later 22, with RxJS 7.5.5 or a later 7 |
| Any other page | `@kken94/ngx-progress/element` | Nothing. The types need TypeScript 4.5 or later            |

It runs in Chrome and Edge 93, Firefox 101, Safari 16.4, and later versions. In right-to-left pages, Chrome and Edge run
the bar from the right from version 120 on.

## Angular

Add the interceptor to `HttpClient`, and every request shows:

```ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import type { ApplicationConfig } from '@angular/core';
import { ngxProgressInterceptor } from '@kken94/ngx-progress';

export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(withInterceptors([ngxProgressInterceptor]))],
};
```

Then put the tag at the top of the area that waits:

```ts
import { Component } from '@angular/core';
import { NgxProgressDirective } from '@kken94/ngx-progress';

@Component({
  selector: 'app-users',
  imports: [NgxProgressDirective],
  template: `
    <ngx-progress barHeight="2px" [overlayValue]="0.5" />
    <table>
      <!-- The users -->
    </table>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }
  `,
})
export class UsersComponent {}
```

> **Mind the position.** The overlay covers the nearest ancestor that has a `position`, such as `relative`: here, the
> component itself.

### Any other task

`NgxProgressService` starts and ends the same bar for what does not go through `HttpClient`. Its state comes as signals:

```ts
import { Component, inject } from '@angular/core';
import { NgxProgressDirective, NgxProgressService } from '@kken94/ngx-progress';

@Component({
  selector: 'app-report',
  imports: [NgxProgressDirective],
  template: `
    <ngx-progress />
    <button type="button" [disabled]="progress.isStarted()" (click)="send()">Send</button>
  `,
})
export class ReportComponent {
  protected readonly progress = inject(NgxProgressService);

  protected async send(): Promise<void> {
    this.progress.start();
    try {
      await fetch('/api/report', { method: 'POST' });
    } finally {
      this.progress.end();
    }
  }
}
```

### The options of the whole application

`provideNgxProgress()` gives every bar its options. An input on a tag wins over them.

```ts
import type { ApplicationConfig } from '@angular/core';
import { provideNgxProgress } from '@kken94/ngx-progress';

export const appConfig: ApplicationConfig = {
  providers: [
    provideNgxProgress({
      color: 'rebeccapurple',
      barHeight: '3px',
      label: 'Caricamento',
    }),
  ],
};
```

### Requests without a bar

Leave out the requests to some addresses for the whole application, with
`provideNgxProgress({ ignoredUrls: [/\/auth\//] })`, or a request by itself:

```ts
import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { SKIP_NGX_PROGRESS } from '@kken94/ngx-progress';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);

  count(): Observable<number> {
    const context = new HttpContext().set(SKIP_NGX_PROGRESS, true);
    return this.http.get<number>('/api/notifications/count', { context });
  }
}
```

### Older versions of Angular

An application on an older Angular uses the [web component](#web-component), with `CUSTOM_ELEMENTS_SCHEMA` in the
`schemas` of the component that has the tag, or of its module. npm would still ask for Angular 22, so tell it in
`package.json` to keep yours:

```json
{
  "overrides": {
    "@kken94/ngx-progress": {
      "@angular/common": "$@angular/common",
      "@angular/core": "$@angular/core",
      "rxjs": "$rxjs"
    }
  }
}
```

The requests show with an interceptor of a few lines, here for Angular 15 and later:

```ts
import type { HttpInterceptorFn } from '@angular/common/http';
import { defer, finalize } from 'rxjs';
import { progress } from '@kken94/ngx-progress/element';

export const progressInterceptor: HttpInterceptorFn = (request, next) =>
  defer(() => {
    progress.start();
    return next(request).pipe(
      finalize(() => {
        progress.end();
      }),
    );
  });
```

## Web component

A page without any tool takes it from a CDN. The import defines the tag and gives `progress`, which starts and ends the
bar:

```html
<section style="position: relative">
  <ngx-progress bar-height="2px" overlay-value="0.5"></ngx-progress>
  <p id="user">Nobody yet</p>
</section>

<script type="module">
  import { progress } from 'https://cdn.jsdelivr.net/npm/@kken94/ngx-progress@3/fesm2022/kken94-ngx-progress-element.mjs';

  progress.start();
  try {
    const response = await fetch('/api/user');
    document.querySelector('#user').textContent = await response.text();
  } finally {
    progress.end();
  }
</script>
```

With npm, the package has a name of its own for it:

```ts
import { progress } from '@kken94/ngx-progress/element';

export async function loadUsers(): Promise<unknown> {
  progress.start();
  try {
    const response = await fetch('/api/users');
    return await response.json();
  } finally {
    progress.end();
  }
}
```

### Types

The DOM knows the tag, and each option has a type of its own:

```ts
import type { CssLength } from '@kken94/ngx-progress/element';

// An NgxProgressElement, or null.
const bar = document.querySelector('ngx-progress');
const height: CssLength = '0.25rem';

if (bar) {
  bar.barHeight = height; // '4' does not compile: a length has its unit.
  bar.spinnerSpeed = 7; // 11 does not compile: the speeds go from 1 to 10.
  bar.color = null; // Back to the default.
}
```

`NgxProgressOptions` has the options, `NgxProgressAttributes` the attributes and `ProgressState` the progress. For the
tools that read one, such as Storybook, the package has a
[custom elements manifest](https://github.com/webcomponents/custom-elements-manifest) too.

### React

React 19 renders the tag as it is. This declaration, once in the application, gives JSX its types:

```tsx
import type { DetailedHTMLProps, HTMLAttributes, JSX } from 'react';
import type { NgxProgressAttributes, NgxProgressElement } from '@kken94/ngx-progress/element';

type NgxProgressProps = DetailedHTMLProps<HTMLAttributes<NgxProgressElement>, NgxProgressElement>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'ngx-progress': NgxProgressProps & NgxProgressAttributes;
    }
  }
}

export function Users(): JSX.Element {
  return (
    <section style={{ position: 'relative' }}>
      <ngx-progress bar-height="2px" show-spinner="false" />
      <p>The users</p>
    </section>
  );
}
```

Write `"false"` as a text: React removes an attribute that is `false`, and the option would go back to its default.

## Options

| Option            | Attribute          | Default   | What it does                                                           |
| ----------------- | ------------------ | --------- | ---------------------------------------------------------------------- |
| `color`           | `color`            | `#0984e3` | The color of the bar and of the spinner                                |
| `showSpinner`     | `show-spinner`     | `true`    | Shows the spinner                                                      |
| `showBar`         | `show-bar`         | `true`    | Shows the bar                                                          |
| `indeterminate`   | `indeterminate`    | `false`   | Runs the bar from side to side, without saying how far the progress is |
| `barHeight`       | `bar-height`       | `1px`     | The height of the bar                                                  |
| `spinnerDiameter` | `spinner-diameter` | `10px`    | The inner diameter of the spinner                                      |
| `initialValue`    | `initial-value`    | `0`       | Where the bar starts, from 0 to 100                                    |
| `overlay`         | `overlay`          | `true`    | Covers the content and stops the pointer                               |
| `overlayValue`    | `overlay-value`    | `1`       | The opacity of the overlay, from 0 to 1                                |
| `spinnerSpeed`    | `spinner-speed`    | `4`       | The speed of the spinner, from 1 to 10 turns per second                |
| `label`           | `label`            | `Loading` | The name for screen readers: translate it                              |

In Angular they are the inputs of the tag, bound as in `[showBar]="false"` or written as in `barHeight="2px"`.
Everywhere else they are the attributes of the tag and the properties of its element. A value that is no value of its
option counts as the default, and a number out of range as the end of the range.

## Progress

| Function                | What it does                                                                                |
| ----------------------- | ------------------------------------------------------------------------------------------- |
| `start()`               | Counts one more task. The first one starts the bar, and with the others it goes on as it is |
| `end()`                 | Ends one of the tasks. The last one fills the bar and hides it                              |
| `reset()`               | Counts one more task, and takes the bar back to where it starts from                        |
| `terminate()`           | Ends every task at once                                                                     |
| `set(value)`            | Moves the bar to a value from 0 to 100, and it goes on from there                           |
| `disable()`, `enable()` | Hides the bars, and lets them show again. The tasks are counted all the same                |

They are the methods of `NgxProgressService` in Angular, and of `progress` everywhere else. So is the state:

| State           | What it says                                                              |
| --------------- | ------------------------------------------------------------------------- |
| `isStarted`     | Whether a progress is on, until the bar has filled up after the last task |
| `progressCount` | How many tasks are in progress                                            |
| `value`         | How far the bar is, from 0 to 100                                         |
| `isEnabled`     | Whether the bars may show                                                 |

In Angular each one is a signal: `service.isStarted()`. Everywhere else `progress.state` has them all, and
`progress.subscribe()` calls a function with them, at once and then at each change:

```ts
import { progress } from '@kken94/ngx-progress/element';

const unsubscribe = progress.subscribe(({ isStarted }) => {
  document.body.toggleAttribute('data-waiting', isStarted);
});

// When the page no longer needs it.
unsubscribe();
```

## Style

A page styles the `bar`, the `spinner` and the `overlay` from its own style sheet. The overlay is white, so a dark page
wants its own color there:

```css
ngx-progress::part(overlay) {
  background: #161b22;
}

ngx-progress::part(bar) {
  background: linear-gradient(to right, gold, tomato);
}

ngx-progress::part(spinner) {
  margin: 1rem;
}
```

## Accessibility

- The bar and the spinner are one `progressbar`, whose name is the option `label`.
- The overlay stops the pointer, not the keyboard. If the content must not be used while it waits, put it in an element
  next to the tag, and make that element `inert`.
- With reduced motion the bar does not slide, and the spinner slows down. In a theme of high contrast both have a color
  of the theme.

## Contributing

[CONTRIBUTING.md](https://github.com/kKen94/ngx-progress/blob/master/CONTRIBUTING.md) has the steps, the checks and how
a release is made. The [changelog](https://github.com/kKen94/ngx-progress/blob/master/CHANGELOG.md) has what changed in
each version.

## License

[MIT](https://github.com/kKen94/ngx-progress/blob/master/LICENSE.md)

## Donate

Offer me a coffee 😁

<a href="https://paypal.me/nicolataddei">
  <img
    src="https://raw.githubusercontent.com/kKen94/ngx-progress/master/donate.png"
    width="220"
    alt="Donate with PayPal"
  />
</a>
