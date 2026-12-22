import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { INERT_PROGRESS, SHARED_PROGRESS_KEY } from '../../constants';
import { shareProgress } from '../../helpers';
import { ProgressService } from '../../services';

describe('shareProgress', () => {
  beforeEach(() => {
    Reflect.deleteProperty(globalThis, SHARED_PROGRESS_KEY);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('Given a page without a progress, When a copy of the library loads, Then it makes one', () => {
    const service = new ProgressService();

    expect(shareProgress(() => service)).toBe(service);
  });

  it('Given a page with a progress, When another copy of the library loads, Then it uses that one and makes none', () => {
    const service = shareProgress(() => new ProgressService());
    const create = vi.fn(() => new ProgressService());

    expect(shareProgress(create)).toBe(service);
    expect(create).not.toHaveBeenCalled();
  });

  it.each([null, 'text', {}, { start: () => undefined }])(
    'Given a page that keeps something else in that place, such as %o, When the library loads, Then it makes its own',
    other => {
      Reflect.set(globalThis, SHARED_PROGRESS_KEY, other);
      const service = new ProgressService();

      expect(shareProgress(() => service)).toBe(service);
    },
  );

  it('Given a server, which has no page, When the library loads, Then the progress never starts and nothing is shared', () => {
    vi.stubGlobal('document', undefined);

    expect(shareProgress(() => new ProgressService())).toBe(INERT_PROGRESS);
    expect(Reflect.has(globalThis, SHARED_PROGRESS_KEY)).toBe(false);
  });
});
