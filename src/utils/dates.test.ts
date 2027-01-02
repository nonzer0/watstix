import { describe, it, expect } from 'vitest';
import {
  compareCalendarDates,
  compareInstants,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
  toLocalDate,
  todayISO,
} from './dates';
import { formatDateTime } from './format';

const NY = 'America/New_York';

describe('toDateTimeLocalValue', () => {
  it('shows a stored instant as wall-clock time in the zone', () => {
    // 17:00Z is 1:00 PM in New York (EDT, UTC-4) on this date.
    expect(toDateTimeLocalValue('2026-10-15T17:00:00Z', NY)).toBe(
      '2026-10-15T13:00'
    );
  });

  it('matches the time shown on the job page', () => {
    const stored = '2026-10-15T17:00:00Z';
    expect(formatDateTime(stored, NY)).toContain('1:00 PM');
    expect(toDateTimeLocalValue(stored, NY)).toMatch(/T13:00$/);
  });

  it('crosses the date boundary in local time', () => {
    // 02:30Z on Jan 5 is 9:30 PM on Jan 4 in New York (EST, UTC-5).
    expect(toDateTimeLocalValue('2027-01-05T02:30:00Z', NY)).toBe(
      '2027-01-04T21:30'
    );
  });

  it('accepts Postgres timestamptz output', () => {
    expect(toDateTimeLocalValue('2026-10-15T17:00:00+00:00', NY)).toBe(
      '2026-10-15T13:00'
    );
  });

  it('returns an empty string for missing or invalid input', () => {
    expect(toDateTimeLocalValue(undefined, NY)).toBe('');
    expect(toDateTimeLocalValue('not a date', NY)).toBe('');
    // A calendar date is not an instant.
    expect(toDateTimeLocalValue('2026-10-15', NY)).toBe('');
  });
});

describe('fromDateTimeLocalValue', () => {
  it('reads the input value as wall-clock time in the zone', () => {
    expect(fromDateTimeLocalValue('2026-10-15T13:00', NY)).toBe(
      '2026-10-15T17:00:00Z'
    );
  });

  it('round-trips without shifting the time', () => {
    const stored = '2026-10-15T17:00:00Z';
    expect(fromDateTimeLocalValue(toDateTimeLocalValue(stored, NY), NY)).toBe(
      stored
    );
  });

  it('resolves a time skipped by the spring DST change to the earlier instant', () => {
    // 2:30 AM on 2026-03-08 does not exist in New York.
    expect(fromDateTimeLocalValue('2026-03-08T02:30', NY)).toBe(
      '2026-03-08T06:30:00Z'
    );
  });

  it('returns undefined for empty or invalid values', () => {
    expect(fromDateTimeLocalValue('', NY)).toBeUndefined();
    expect(fromDateTimeLocalValue('garbage', NY)).toBeUndefined();
    expect(fromDateTimeLocalValue('2026-02-30T10:00', NY)).toBeUndefined();
  });
});

describe('toLocalDate', () => {
  it('keeps a calendar date as is', () => {
    expect(toLocalDate('2026-10-14', NY)?.toString()).toBe('2026-10-14');
  });

  it('converts an instant to its local day', () => {
    expect(toLocalDate('2026-10-15T02:30:00Z', NY)?.toString()).toBe(
      '2026-10-14'
    );
  });
});

describe('todayISO', () => {
  it('returns a calendar date string for the zone', () => {
    expect(todayISO(NY)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('compareInstants', () => {
  it('compares points in time across offsets and precisions', () => {
    // 17:00Z vs 16:00Z written with a different offset
    expect(
      compareInstants('2026-10-20T13:00:00-04:00', '2026-10-20T16:00:00Z')
    ).toBeGreaterThan(0);
    // string order would say the opposite ('+' < '.')
    expect(
      compareInstants(
        '2026-10-20T15:00:00.5+00:00',
        '2026-10-20T15:00:00+00:00'
      )
    ).toBeGreaterThan(0);
    expect(
      compareInstants('2026-10-20T16:00:00Z', '2026-10-20T12:00:00-04:00')
    ).toBe(0);
  });

  it('sorts missing or invalid values last', () => {
    expect(compareInstants(undefined, '2026-10-20T16:00:00Z')).toBe(1);
    expect(compareInstants('2026-10-20T16:00:00Z', 'bad')).toBe(-1);
    expect(compareInstants(undefined, null)).toBe(0);
  });
});

describe('compareCalendarDates', () => {
  it('orders calendar dates', () => {
    expect(compareCalendarDates('2026-10-14', '2026-10-15')).toBeLessThan(0);
    expect(compareCalendarDates('2026-10-15', '2026-10-15')).toBe(0);
    expect(compareCalendarDates('', '2026-10-15')).toBe(1);
  });
});
