import type { InterviewPhase } from '../types/types';
import { compareInstants } from './dates';

/**
 * Orders phases chronologically by `interview_date` (compared as instants).
 * Undated phases follow dated ones. Ties fall back to `sort_order`
 * (creation order), then `created_at`, then `id`, so the result is stable.
 */
export function comparePhases(a: InterviewPhase, b: InterviewPhase): number {
  return (
    compareInstants(a.interview_date, b.interview_date) ||
    a.sort_order - b.sort_order ||
    compareInstants(a.created_at, b.created_at) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  );
}

/** Returns a new array of phases in chronological order. */
export function sortPhasesChronologically(
  phases: readonly InterviewPhase[]
): InterviewPhase[] {
  return [...phases].sort(comparePhases);
}
