import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { CodeSnippetsComponent } from '../../app/components';
import { INITIAL_OPTIONS } from '../../app/constants';
import { writeHtml, writeTemplate } from '../../app/helpers';

describe('CodeSnippetsComponent', () => {
  it('Given some options, When they change, Then the code for Angular and the one for a page follow them', () => {
    const fixture = TestBed.createComponent(CodeSnippetsComponent);
    const snippets = (): (string | null)[] =>
      Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('code'), code => code.textContent);
    const changed = { ...INITIAL_OPTIONS, indeterminate: true };

    fixture.componentRef.setInput('options', INITIAL_OPTIONS);
    fixture.detectChanges();
    const before = snippets();
    fixture.componentRef.setInput('options', changed);
    fixture.detectChanges();

    expect(before).toEqual([writeTemplate(INITIAL_OPTIONS), writeHtml(INITIAL_OPTIONS)]);
    expect(snippets()).toEqual([writeTemplate(changed), writeHtml(changed)]);
  });
});
