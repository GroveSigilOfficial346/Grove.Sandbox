import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL =
  "https://sbeiqnmtwbhesmocqmuk.supabase.co";

const SUPABASE_ANON_KEY =
  "PASTE_YOUR_SANDBOX_PUBLISHABLE_KEY_HERE";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
