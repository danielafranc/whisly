import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { env } from "@/lib/env";

/**
 * Cliente de Supabase para Server Components, Server Actions y Route Handlers.
 * Crear uno nuevo por request (nunca guardarlo en una variable global).
 */
export async function createClient() {
  const cookieStore = await cookies();
  // supabase-js lee Date.now() al cargar la sesión: con Cache Components hay
  // que avisarle a Next que esto corre en el momento del request.
  await io();

  return createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Llamado desde un Server Component: no se pueden escribir cookies.
          // No pasa nada porque el proxy refresca la sesión en cada request.
        }
      },
    },
  });
}

/** Devuelve el usuario autenticado (validado contra Supabase) o null. */
export async function getUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}
