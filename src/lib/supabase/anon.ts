import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Cliente sin sesión, para contenido 100% público (imágenes OG, historias).
 * Ve exactamente lo mismo que un invitado anónimo.
 */
export function createAnonClient() {
  return createSupabaseClient(env.supabaseUrl, env.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
