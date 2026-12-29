import { URL } from 'node:url';
import type { Plugin } from 'vite';

/**
 * Returns a problem description for each required variable that is missing,
 * empty, or (for *_URL variables) not an http(s) URL.
 */
export function envProblems(
  env: Record<string, string | undefined>,
  keys: readonly string[]
): string[] {
  const problems: string[] = [];
  for (const key of keys) {
    const value = env[key]?.trim();
    if (!value) {
      problems.push(`${key} is not set`);
      continue;
    }
    if (key.endsWith('_URL')) {
      let protocol = '';
      try {
        protocol = new URL(value).protocol;
      } catch {
        // fall through
      }
      if (protocol !== 'https:' && protocol !== 'http:') {
        problems.push(`${key} is not an http(s) URL`);
      }
    }
  }
  return problems;
}

/**
 * Fails `vite build` in production mode when required env vars are missing,
 * so a misconfigured deploy cannot ship a client pointing at the dev
 * fallbacks in src/lib/supabase.ts. Dev server, tests and Storybook builds
 * are unaffected.
 */
export function requireEnv(keys: readonly string[]): Plugin {
  return {
    name: 'watstix:require-env',
    apply: 'build',
    configResolved(config) {
      if (config.mode !== 'production') return;
      if (config.plugins.some((p) => p.name.startsWith('storybook'))) return;
      const problems = envProblems(config.env, keys);
      if (problems.length > 0) {
        throw new Error(
          `Missing build configuration:\n  - ${problems.join('\n  - ')}\n` +
            'Set these in the environment or .env (see .env.example).'
        );
      }
    },
  };
}
