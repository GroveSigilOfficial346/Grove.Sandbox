import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL =
  "https://sbeiqnmtwbhesmocqmuk.supabase.co";

const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNiZWlxbm10d2JoZXNtb2NxbXVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyMDI0NzEsImV4cCI6MjExMDc3ODQ3MX0.iC8bLQjqadb_dgowrPBZ6Ow_m0QzSgFdyA-13yN6uZM";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
