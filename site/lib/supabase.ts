import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isConfigured = Boolean(url && key);

// Public (read-only) client for server-side rendering of the public site.
export function createPublicClient(): SupabaseClient | null {
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

// Browser client used by the admin dashboard (keeps the login session).
let browser: SupabaseClient | null = null;
export function getBrowserClient(): SupabaseClient | null {
  if (!url || !key) return null;
  if (!browser) browser = createClient(url, key);
  return browser;
}
