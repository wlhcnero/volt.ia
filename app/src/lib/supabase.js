import { createClient } from '@supabase/supabase-js';

// Cloud mode is opt-in: without these env vars the app runs exactly as
// before (local-only, localStorage persistence) — so a deploy without a
// configured Supabase project never breaks the live site.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;
export const cloudEnabled = !!supabase;
