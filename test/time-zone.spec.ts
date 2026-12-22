import { describe, expect, it } from 'vitest';

// vitest.config.mts runs the tests in America/Los_Angeles, behind UTC and with daylight saving time, where a mistake in
// the handling of time zones shows. This test fails when the zone does not reach the workers of the tests.
describe('time zone of the tests', () => {
  it('is the one that TZ names', () => {
    const zone = process.env['TZ'];

    expect(zone).toBeTruthy();
    // Both sides go through Intl, which writes the name of a zone in one way: Etc/UTC and UTC are the same zone.
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
      new Intl.DateTimeFormat(undefined, { timeZone: zone }).resolvedOptions().timeZone,
    );
  });
});
