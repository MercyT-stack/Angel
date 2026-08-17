import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Client-side Supabase helper (Uses public URL & Anon key only)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isClientSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseAnonKey.includes('your-anon-public-key')
  );
};

export const supabase: SupabaseClient | null = isClientSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
