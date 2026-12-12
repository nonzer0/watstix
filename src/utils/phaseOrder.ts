import type { InterviewPhase } from '../types/types';

/** Milliseconds since epoch, or null when the phase has no valid date. */
function phaseTime(phase: InterviewPhase): number | null {
  if (!phase.interview_date) return null;
  const time = Date.parse(phase.interview_date);
  return Number.isNaN(time) ? null : time;
}

/**
 * Orders phases chronologically by `interview_date` (compared as instants).
 * Undated phases follow dated ones. Ties fall back to `sort_order`
 * (creation order), then `created_at`, then `id`, so the result is stable.
 */
export function comparePhases(a: InterviewPhase, b: InterviewPhase): number {
  const ta = phaseTime(a);
  const tb = phaseTime(b);
  if (ta !== tb) {
    if (ta === null) return 1;
    if (tb === null) return -1;
    return ta - tb;
  }
  if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
  if (a.created_at !== b.created_at) {
    return a.created_at < b.created_at ? -1 : 1;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Returns a new array of phases in chronological order. */
export function sortPhasesChronologically(
  phases: readonly InterviewPhase[]
): InterviewPhase[] {
  return [...phases].sort(comparePhases);
}
