# Migrating from version 2

Version 3 is a new library under the same tag. The bars, the options and the way they behave are those you know, without
the bugs of version 2; the modules are gone, and the rest of the API follows today's Angular. The
[changelog](CHANGELOG.md) has the whole list of changes.

1. **Update Angular to 22.1.1 or a later 22.** An application that stays on an older version uses the web component: see
   [Older versions of Angular](README.md#older-versions-of-angular).

2. **Replace the modules.** Of version 2 this goes:

   <!-- not compiled: version 2 -->

   ```ts
   @NgModule({
     declarations: [AppComponent, UsersComponent],
     imports: [BrowserModule, NgxProgressHttpModule.forRoot(['auth'])],
     bootstrap: [AppComponent],
   })
   export class AppModule {}
   ```

   The requests, and those to leave out, are now in the providers of the application. The patterns are regular
   expressions, and no longer texts:

   ```ts
   import { provideHttpClient, withInterceptors } from '@angular/common/http';
   import type { ApplicationConfig } from '@angular/core';
   import { ngxProgressInterceptor, provideNgxProgress } from '@kken94/ngx-progress';

   export const appConfig: ApplicationConfig = {
     providers: [
       provideHttpClient(withInterceptors([ngxProgressInterceptor])),
       provideNgxProgress({ ignoredUrls: [/auth/] }),
     ],
   };
   ```

   An application with an `AppModule` puts the same two lines in its `providers`. One that has interceptors as classes
   adds `withInterceptorsFromDi()` next to `withInterceptors()`.

3. **Import the directive where the tag is.** It takes the place of `NgxProgressModule` and of `BarModule`, in the
   `imports` of a standalone component or in those of a module:

   ```ts
   import { Component } from '@angular/core';
   import { NgxProgressDirective } from '@kken94/ngx-progress';

   @Component({
     selector: 'app-users',
     imports: [NgxProgressDirective],
     template: '<ngx-progress barHeight="2px" />',
   })
   export class UsersComponent {}
   ```

4. **Rename what you use of `NgxProgressService`.** Its state is now in signals, and `start()`, `end()`, `reset()`,
   `terminate()`, `set()`, `enable()` and `disable()` keep their names:

   | Version 2                | Version 3                                                                 |
   | ------------------------ | ------------------------------------------------------------------------- |
   | `service.isEnable`       | `service.isEnabled()`                                                     |
   | `service.isStarted`      | `service.isStarted()`                                                     |
   | `service.progressCount`  | `service.progressCount()`                                                 |
   | `service.start$`, `end$` | an `effect()` that reads `service.isStarted()`, or `toObservable()` on it |

5. **Check the lengths.** `barHeight` and `spinnerDiameter` are lengths of CSS with their unit, and a template with
   anything else no longer compiles. Percentages are gone.

6. **Move your styles.** If your style sheets reached into the bar, for example through `.bar` or `.progress-overlay`,
   use the parts instead: see [Style](README.md#style).

## What behaves differently

- A request that fails, or that is cancelled, ends its own progress, and only that. In version 2 one that failed ended
  the bar of all the others, and no bar showed from then on; one that was cancelled left the bar and the overlay there.
- A request that starts just after another has ended shows its bar.
- `reset()` takes the bar back to where it starts from, as its documentation always said.
- Of several bars, the one that shows is the deepest, whatever the order in which they enter the page.
- An option that has no valid value counts as its default.
- Screen readers announce the progress as `Loading`: give the option `label` the word of your language.
