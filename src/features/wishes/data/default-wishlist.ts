import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pickDefaultWishlist, type WishlistSummary } from "../lib/pick-default-wishlist";

/**
 * La lista única se crea pública: el link para compartir es el perfil
 * (/u/usuario), y el perfil solo puede leer listas públicas por RLS.
 */
const DEFAULT_WISHLIST = { title: "Mis deseos", visibility: "public" } as const;
const COLUMNS = "id, share_id, visibility, created_at";

/** La lista única de la persona, o null si todavía no tiene. No escribe nada. */
export async function findDefaultWishlist(supabase: SupabaseClient, ownerId: string) {
  const { data, error } = await supabase
    .from("wishlists")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return pickDefaultWishlist((data ?? []) as WishlistSummary[]);
}

/** Devuelve la lista única y la crea si no existe (solo desde Server Actions). */
export async function getOrCreateDefaultWishlist(supabase: SupabaseClient, ownerId: string) {
  const existing = await findDefaultWishlist(supabase, ownerId);
  if (existing) return existing;

  const { data, error } = await supabase
    .from("wishlists")
    .insert({ owner_id: ownerId, ...DEFAULT_WISHLIST })
    .select(COLUMNS)
    .single<WishlistSummary>();
  if (error) throw error;
  return data;
}
