import { describe, it, expect } from 'vitest';
import type { InterviewPhase } from '../types/types';
import { sortPhasesChronologically } from './phaseOrder';

const phase = (
  id: string,
  overrides: Partial<InterviewPhase> = {}
): InterviewPhase => ({
  id,
  user_id: 'user-1',
  job_application_id: 'job-1',
  title: id,
  interviewer_names: [],
  sort_order: 0,
  created_at: '2026-10-01T00:00:00Z',
  updated_at: '2026-10-01T00:00:00Z',
  ...overrides,
});

const ids = (phases: InterviewPhase[]) => phases.map((p) => p.id);

describe('sortPhasesChronologically', () => {
  it('orders by interview date regardless of sort_order', () => {
    const result = sortPhasesChronologically([
      phase('onsite', {
        interview_date: '2026-10-20T15:00:00Z',
        sort_order: 0,
      }),
      phase('screen', {
        interview_date: '2026-10-10T15:00:00Z',
        sort_order: 1,
      }),
      phase('tech', { interview_date: '2026-10-15T15:00:00Z', sort_order: 2 }),
    ]);
    expect(ids(result)).toEqual(['screen', 'tech', 'onsite']);
  });

  it('orders by time on the same day', () => {
    const result = sortPhasesChronologically([
      phase('afternoon', { interview_date: '2026-10-20T19:00:00Z' }),
      phase('morning', { interview_date: '2026-10-20T14:00:00Z' }),
    ]);
    expect(ids(result)).toEqual(['morning', 'afternoon']);
  });

  it('compares instants across time-zone offsets', () => {
    const result = sortPhasesChronologically([
      // 17:00Z
      phase('later', { interview_date: '2026-10-20T13:00:00-04:00' }),
      // 16:00Z
      phase('earlier', { interview_date: '2026-10-20T16:00:00+00:00' }),
    ]);
    expect(ids(result)).toEqual(['earlier', 'later']);
  });

  it('places undated phases after dated ones, in creation order', () => {
    const result = sortPhasesChronologically([
      phase('undated-b', { sort_order: 3 }),
      phase('dated', { interview_date: '2026-10-20T15:00:00Z', sort_order: 2 }),
      phase('undated-a', { sort_order: 1 }),
    ]);
    expect(ids(result)).toEqual(['dated', 'undated-a', 'undated-b']);
  });

  it('treats unparseable dates as undated', () => {
    const result = sortPhasesChronologically([
      phase('bad', { interview_date: 'not a date', sort_order: 0 }),
      phase('good', { interview_date: '2026-10-20T15:00:00Z', sort_order: 1 }),
    ]);
    expect(ids(result)).toEqual(['good', 'bad']);
  });

  it('breaks timestamp ties by sort_order, then created_at, then id', () => {
    const at = '2026-10-20T15:00:00Z';
    const result = sortPhasesChronologically([
      phase('d', { interview_date: at, sort_order: 2 }),
      phase('c', {
        interview_date: at,
        sort_order: 1,
        created_at: '2026-10-02T00:00:00Z',
      }),
      phase('b', { interview_date: at, sort_order: 1 }),
      phase('a', { interview_date: at, sort_order: 1 }),
    ]);
    expect(ids(result)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('does not mutate the input', () => {
    const input = [
      phase('late', { interview_date: '2026-10-20T15:00:00Z' }),
      phase('early', { interview_date: '2026-10-10T15:00:00Z' }),
    ];
    sortPhasesChronologically(input);
    expect(ids(input)).toEqual(['late', 'early']);
  });
});
