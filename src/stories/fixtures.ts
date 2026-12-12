import type { InterviewPhase, JobApplication } from '../types/types';

const base = {
  user_id: 'user-1',
  created_at: '2026-09-01T12:00:00Z',
};

export const sampleJobs: JobApplication[] = [
  {
    ...base,
    id: 'j1',
    position_title: 'Staff Software Engineer, Platform',
    company_name: 'Northwind',
    location: 'Remote (US)',
    salary_range: '$210k – $250k',
    application_date: '2026-10-14',
    status: 'interviewing',
    job_posting_link: 'https://example.com/northwind/staff-platform',
    contact_person: 'Dana Whitfield',
    contact_email: 'dana@northwind.example',
    job_description:
      'Own the developer platform: build systems, CI, and the internal service template. Partner with product teams to reduce time-to-production.\n\nRequirements: 8+ years, distributed systems, strong written communication.',
    notes:
      'Referred by Sam. Recruiter mentioned the team is 6 engineers and reports to the VP of Infrastructure.',
    updated_at: '2026-10-19T15:00:00Z',
  },
  {
    ...base,
    id: 'j2',
    position_title: 'Senior Frontend Engineer',
    company_name: 'Globex',
    location: 'New York, NY',
    salary_range: '$180k – $205k',
    application_date: '2026-10-11',
    status: 'applied',
    updated_at: '2026-10-11T09:00:00Z',
  },
  {
    ...base,
    id: 'j3',
    position_title: 'Engineering Manager, Payments',
    company_name: 'Initech',
    location: 'Austin, TX',
    application_date: '2026-10-08',
    status: 'offered',
    job_posting_link: 'https://example.com/initech/em-payments',
    updated_at: '2026-10-20T18:30:00Z',
  },
  {
    ...base,
    id: 'j4',
    position_title: 'Product Engineer',
    company_name: 'Hooli',
    location: 'Remote',
    salary_range: '$165k',
    application_date: '2026-10-02',
    status: 'rejected',
    updated_at: '2026-10-12T10:00:00Z',
  },
  {
    ...base,
    id: 'j5',
    position_title: 'Senior Software Engineer, Search',
    company_name: 'Pied Piper',
    location: 'San Francisco, CA',
    salary_range: '$190k – $230k',
    application_date: '2026-09-28',
    status: 'interviewing',
    updated_at: '2026-10-17T12:00:00Z',
  },
  {
    ...base,
    id: 'j6',
    position_title: 'Full-Stack Engineer',
    company_name: 'Umbrella Health',
    location: 'Boston, MA',
    application_date: '2026-09-22',
    status: 'withdrawn',
    updated_at: '2026-10-01T08:00:00Z',
  },
  {
    ...base,
    id: 'j7',
    position_title: 'Principal Engineer',
    company_name: 'Soylent',
    location: 'Remote',
    salary_range: '$240k – $280k',
    application_date: '2026-09-15',
    status: 'accepted',
    updated_at: '2026-10-18T16:00:00Z',
  },
  {
    ...base,
    id: 'j8',
    position_title: 'Backend Engineer, Data',
    company_name: 'Vandelay Industries',
    location: 'Chicago, IL',
    application_date: '2026-09-10',
    status: 'applied',
    updated_at: '2026-09-10T11:00:00Z',
  },
];

export const samplePhases: InterviewPhase[] = [
  {
    ...base,
    id: 'p1',
    job_application_id: 'j1',
    title: 'Recruiter screen',
    description: '30 minutes, video',
    interview_date: '2026-10-15T17:00:00Z',
    interviewer_names: ['Dana Whitfield'],
    notes: 'Covered compensation band and timeline. Positive.',
    outcome: 'passed',
    sort_order: 0,
    updated_at: '2026-10-15T18:00:00Z',
  },
  {
    ...base,
    id: 'p2',
    job_application_id: 'j1',
    title: 'Technical deep dive',
    description: 'System design: internal developer platform',
    interview_date: '2026-10-20T19:00:00Z',
    interviewer_names: ['Priya Raman', 'Tom Okafor'],
    notes: '',
    outcome: 'pending',
    sort_order: 1,
    updated_at: '2026-10-19T15:00:00Z',
  },
  {
    ...base,
    id: 'p3',
    job_application_id: 'j1',
    title: 'Hiring manager',
    interviewer_names: [],
    outcome: 'pending',
    sort_order: 2,
    updated_at: '2026-10-19T15:00:00Z',
  },
];

const paragraph =
  'You will design, build, and operate the systems that every engineer at the company relies on to ship: build tooling, continuous integration, deployment pipelines, and the internal service template. You will work closely with product teams to understand where they lose time and remove that friction.';

/** A posting long enough to push later content several screens down. */
export const longDescription = Array.from(
  { length: 12 },
  (_, i) => `${i + 1}. ${paragraph}`
).join('\n\n');
