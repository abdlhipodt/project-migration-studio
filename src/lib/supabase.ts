import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { brokeredPreviewStorage } from "@/lib/preview-auth-storage";
import type { Database } from "@/lib/database.types";

// The project's own Supabase backend. Both values are public browser settings. They live here,
// not in .env, because .env is written by Lovable Cloud and holds another backend's values.
export const SUPABASE_URL = "https://cvhrxqoizbxqrgwfzicl.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable__43epBpItJnmNkJyUYwtBQ_BsBtpJ2S";

let client: SupabaseClient<Database> | undefined;

/** True when both public browser settings are present. */
export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
}

/**
 * Returns the shared browser client. Nothing is created at module load. Only a publishable key
 * belongs here; never add a service-role key or another server secret to this module.
 */
export function getSupabaseClient() {
  client ??= createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      storage: brokeredPreviewStorage(),
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return client;
}
