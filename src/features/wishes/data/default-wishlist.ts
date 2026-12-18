import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pickDefaultWishlist, type WishlistSummary } from "../lib/pick-default-wishlist";

/** Public so /u/<username> can show it: RLS only exposes public lists to others. */
const DEFAULT_WISHLIST = { title: "Mis deseos", visibility: "public" } as const;
const COLUMNS = "id, share_id, visibility, created_at";

export async function findDefaultWishlist(supabase: SupabaseClient, ownerId: string) {
  const { data, error } = await supabase
    .from("wishlists")
    .select(COLUMNS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return pickDefaultWishlist((data ?? []) as WishlistSummary[]);
}

/** Writes: call only from Server Actions, never while rendering. */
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
