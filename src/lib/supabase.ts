/**
 * Supabase Integration Readiness Module
 * -------------------------------------
 * The storefront runs seamlessly in local demo mode with localStorage persistence
 * when VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not configured.
 *
 * To connect a live PostgreSQL + Auth + Storage backend:
 * 1. Create a Supabase project and run `supabase/schema.sql` + `supabase/seed.sql`.
 * 2. Install `@supabase/supabase-js`.
 * 3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local`.
 * 4. Replace local repository reads/writes in contexts with Supabase client calls.
 */

export const SUPABASE_CONFIG = {
  url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
};

export const isSupabaseConfigured = Boolean(
  SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey
);

export const RAZORPAY_CONFIG = {
  keyId: import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined,
  isLiveReady: Boolean(import.meta.env.VITE_RAZORPAY_KEY_ID),
};
