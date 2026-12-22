import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgxProgressDirective, NgxProgressService } from '@kken94/ngx-progress';

import { CodeSnippetsComponent, OptionsFormComponent } from './components';
import { FAILING_URL, INITIAL_OPTIONS, USERS_URL } from './constants';
import type { User } from './models';

/** The demo: a table that waits for its users under the bar, and the form of the options of the bar. */
@Component({
  selector: 'demo-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeSnippetsComponent, NgxProgressDirective, OptionsFormComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly progress = inject(NgxProgressService);
  protected readonly options = signal(INITIAL_OPTIONS);
  protected readonly users = signal<readonly User[]>([]);
  protected readonly hasFailed = signal(false);

  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  protected loadUsers(): void {
    this.request(USERS_URL);
  }

  protected failToLoad(): void {
    this.request(FAILING_URL);
  }

  protected toggle(): void {
    if (this.progress.isEnabled()) {
      this.progress.disable();
    } else {
      this.progress.enable();
    }
  }

  private request(url: string): void {
    this.hasFailed.set(false);
    this.http
      .get<readonly User[]>(url)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: users => {
          this.users.set(users);
        },
        error: () => {
          this.hasFailed.set(true);
        },
      });
  }
}
