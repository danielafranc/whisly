import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";

/** Cliente de Supabase para Client Components. */
export function createClient() {
  return createBrowserClient(env.supabaseUrl, env.supabaseKey);
}
