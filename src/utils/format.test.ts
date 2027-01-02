import { describe, it, expect } from 'vitest';
import { temporal } from './dates';
import { formatDateTime, formatLongDate, formatShortDate } from './format';

const NY = 'America/New_York';
const TOKYO = 'Asia/Tokyo';

describe('formatShortDate', () => {
  const today = temporal().PlainDate.from('2026-10-21');

  it('omits the year within the current year', () => {
    expect(formatShortDate('2026-10-14', NY, today)).toBe('Oct 14');
  });

  it('includes the year otherwise', () => {
    expect(formatShortDate('2025-03-02', NY, today)).toBe('Mar 2, 2025');
  });

  it('shows a calendar date as the same day in every time zone', () => {
    expect(formatShortDate('2026-10-14', NY, today)).toBe('Oct 14');
    expect(formatShortDate('2026-10-14', TOKYO, today)).toBe('Oct 14');
  });

  it('shows an instant on the day it falls in the time zone', () => {
    // 02:30Z on Oct 15 is still Oct 14 in New York.
    expect(formatShortDate('2026-10-15T02:30:00Z', NY, today)).toBe('Oct 14');
    expect(formatShortDate('2026-10-15T02:30:00Z', TOKYO, today)).toBe(
      'Oct 15'
    );
  });

  it('returns an empty string for missing or invalid input', () => {
    expect(formatShortDate('not a date', NY, today)).toBe('');
    expect(formatShortDate('2026-02-30', NY, today)).toBe('');
    expect(formatShortDate(undefined, NY, today)).toBe('');
  });
});

describe('formatLongDate', () => {
  it('always includes the year', () => {
    expect(formatLongDate('2026-10-14', NY)).toBe('Oct 14, 2026');
  });

  it('accepts Postgres timestamptz output', () => {
    expect(formatLongDate('2026-09-01T12:00:00.123456+00:00', NY)).toBe(
      'Sep 1, 2026'
    );
  });
});

describe('formatDateTime', () => {
  it('formats an instant in the given time zone', () => {
    expect(formatDateTime('2026-10-15T17:00:00Z', NY)).toBe(
      'Oct 15, 2026, 1:00 PM'
    );
    expect(formatDateTime('2026-10-15T17:00:00Z', TOKYO)).toBe(
      'Oct 16, 2026, 2:00 AM'
    );
  });

  it('returns an empty string for a calendar date or invalid input', () => {
    expect(formatDateTime('2026-10-15', NY)).toBe('');
    expect(formatDateTime('garbage', NY)).toBe('');
  });
});
