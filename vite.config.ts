import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { requireEnv } from './config/requireEnv';

export default defineConfig({
  plugins: [
    react(),
    requireEnv(['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']),
  ],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
