import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && anonKey);

if (!supabaseConfigured) {
  console.error("Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY — copy .env.example to .env and fill them in.");
}

// When unconfigured, point at an unroutable public hostname (never localhost) so browsers
// don't show a "access other apps and services on this device" permission prompt.
export const supabase = createClient(url || "https://not-configured.invalid", anonKey || "missing-key", {
  auth: { persistSession: true, autoRefreshToken: true },
});

export const MEDIA_BUCKET = "media";
