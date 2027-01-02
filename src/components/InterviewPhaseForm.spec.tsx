import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, describe, it, expect, vi } from 'vitest';
import InterviewPhaseForm from './InterviewPhaseForm';
import { interviewPhaseService } from '../services/interviewPhaseService';
import { useStore } from '../store';
import type { InterviewPhase } from '../types/types';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'user-1' } }),
}));
vi.mock('../services/interviewPhaseService', () => ({
  interviewPhaseService: { updatePhase: vi.fn(), createPhase: vi.fn() },
}));
vi.mock('../lib/supabase', () => ({ supabase: { from: vi.fn() } }));

const phase: InterviewPhase = {
  id: 'p1',
  user_id: 'user-1',
  job_application_id: 'j1',
  title: 'Recruiter screen',
  // 1:00 PM in New York (EDT)
  interview_date: '2026-10-15T17:00:00Z',
  interviewer_names: [],
  outcome: 'pending',
  sort_order: 0,
  created_at: '2026-10-01T00:00:00Z',
  updated_at: '2026-10-01T00:00:00Z',
};

describe('InterviewPhaseForm date & time', () => {
  const originalTz = process.env.TZ;
  beforeAll(() => {
    process.env.TZ = 'America/New_York';
  });
  afterAll(() => {
    process.env.TZ = originalTz;
  });

  it('shows the stored time in local time and saves it unchanged', async () => {
    useStore.setState({ interviewPhases: [phase] });
    vi.mocked(interviewPhaseService.updatePhase).mockResolvedValue(true);
    const onSuccess = vi.fn();

    render(
      <InterviewPhaseForm
        phaseToEdit={phase}
        jobId="j1"
        onSuccess={onSuccess}
        onCancel={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Date & time')).toHaveValue(
      '2026-10-15T13:00'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(interviewPhaseService.updatePhase).toHaveBeenCalledWith(
      'p1',
      expect.objectContaining({ interview_date: '2026-10-15T17:00:00Z' })
    );
  });
});
