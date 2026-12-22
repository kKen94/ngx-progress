import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { NGX_PROGRESS_CONFIG } from '../../constants';
import { provideNgxProgress } from '../../helpers';

describe('provideNgxProgress', () => {
  it('Given an application that does not configure the bars, When the configuration is read, Then it is empty', () => {
    expect(TestBed.inject(NGX_PROGRESS_CONFIG)).toEqual({});
  });

  it('Given an application that configures the bars, When the configuration is read, Then it is that one', () => {
    const config = { color: 'red', ignoredUrls: [/status/] };
    TestBed.configureTestingModule({ providers: [provideNgxProgress(config)] });

    expect(TestBed.inject(NGX_PROGRESS_CONFIG)).toBe(config);
  });
});
