import { createClient } from '@supabase/supabase-js';

// Fallbacks serve the dev server, tests and Storybook only: production builds
// fail without these vars (config/requireEnv.ts).
const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ?? 'http://localhost:54321';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
