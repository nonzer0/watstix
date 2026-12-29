import { describe, it, expect } from 'vitest';
import { envProblems } from './requireEnv';

const KEYS = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'];

describe('envProblems', () => {
  it('accepts a complete configuration', () => {
    expect(
      envProblems(
        {
          VITE_SUPABASE_URL: 'https://abc.supabase.co',
          VITE_SUPABASE_ANON_KEY: 'key',
        },
        KEYS
      )
    ).toEqual([]);
  });

  it('reports missing and blank variables', () => {
    expect(envProblems({ VITE_SUPABASE_ANON_KEY: '   ' }, KEYS)).toEqual([
      'VITE_SUPABASE_URL is not set',
      'VITE_SUPABASE_ANON_KEY is not set',
    ]);
  });

  it('rejects URLs that are not http(s)', () => {
    expect(
      envProblems(
        { VITE_SUPABASE_URL: 'abc.supabase.co', VITE_SUPABASE_ANON_KEY: 'k' },
        KEYS
      )
    ).toEqual(['VITE_SUPABASE_URL is not an http(s) URL']);
    expect(
      envProblems(
        {
          VITE_SUPABASE_URL: 'javascript:alert(1)',
          VITE_SUPABASE_ANON_KEY: 'k',
        },
        KEYS
      )
    ).toEqual(['VITE_SUPABASE_URL is not an http(s) URL']);
  });
});
