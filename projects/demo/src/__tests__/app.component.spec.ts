import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { progress } from '@kken94/ngx-progress/element';

import { AppComponent } from '../app/app.component';
import { appConfig } from '../app/app.config';
import { ANSWER_MS, USERS } from '../app/constants';

let fixture: ComponentFixture<AppComponent>;
let page: HTMLElement;

const textOf = (selector: string): string => page.querySelector(selector)?.textContent.trim() ?? '';

function press(name: string): void {
  const button = Array.from(page.querySelectorAll('button')).find(({ textContent }) => textContent.trim() === name);
  if (!button) {
    throw new Error(`The page has no button "${name}"`);
  }
  button.click();
  fixture.detectChanges();
}

function answer(): void {
  vi.advanceTimersByTime(ANSWER_MS);
  fixture.detectChanges();
}

beforeEach(() => {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: appConfig.providers });
  fixture = TestBed.createComponent(AppComponent);
  fixture.detectChanges();
  page = fixture.nativeElement as HTMLElement;
});

afterEach(() => {
  progress.enable();
  progress.terminate();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

describe('AppComponent', () => {
  it('Given the users to load, When the button is pressed, Then a task is in progress until they show in the table', () => {
    press('Load the users');
    const during = progress.state.progressCount;
    answer();

    expect(during).toBe(1);
    expect(progress.state.progressCount).toBe(0);
    expect(page.querySelectorAll('tbody tr')).toHaveLength(USERS.length);
    expect(textOf('tbody')).toContain('Ada Lovelace');
  });

  it('Given a request that fails, When the next one is sent, Then the page says it failed, until then', () => {
    press('Load, and fail');
    answer();
    const failed = textOf('[role="status"]');
    press('Load the users');

    expect(failed).toContain('The request has failed');
    expect(textOf('[role="status"]')).toBe('');
    expect(progress.state.progressCount).toBe(1);
  });

  it('Given a request in progress, When the page is left, Then the request is cancelled and nothing is in progress', () => {
    press('Load the users');

    fixture.destroy();

    expect(progress.state.progressCount).toBe(0);
  });

  it('Given the buttons of the progress, When they are pressed, Then they do what they say', () => {
    const counts = ['Start', 'Start', 'Reset', 'End', 'Terminate'].map(name => {
      press(name);
      return progress.state.progressCount;
    });

    expect(counts).toEqual([1, 2, 3, 2, 0]);
  });

  it('Given the box of the progress, When it is changed twice, Then the bars are disabled and enabled again', () => {
    const box = page.querySelector<HTMLInputElement>('.actions input');

    box?.click();
    fixture.detectChanges();
    const disabled = progress.state.isEnabled;
    box?.click();
    fixture.detectChanges();

    expect(disabled).toBe(false);
    expect(progress.state.isEnabled).toBe(true);
  });

  it('Given the form of the options, When one changes, Then the bar has it', () => {
    const field = page.querySelector<HTMLInputElement>('[name="spinnerSpeed"]');

    if (field) {
      field.value = '9';
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
    fixture.detectChanges();

    expect(page.querySelector('ngx-progress')?.spinnerSpeed).toBe(9);
  });
});
