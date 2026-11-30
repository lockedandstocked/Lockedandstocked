"use client";

import { createBrowserClient } from "@supabase/ssr";

// Used only to send a file straight to storage with a one-time upload link the server created.
export function supabaseBrowser() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
}
