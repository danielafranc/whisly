import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pickDefaultWishlist, type WishlistSummary } from "@/features/wishes/lib/pick-default-wishlist";
import { SHARE_ID_RE, USERNAME_RE } from "@/lib/format";
import type { Profile, SharedWishlist } from "@/lib/types";

export type PublicProfile = Pick<Profile, "id" | "username" | "display_name" | "avatar_url">;

/**
 * Lista compartida por su share_id, vía la RPC get_shared_wishlist (respeta
 * visibilidad y oculta las reservas a la dueña). null si no existe.
 */
export async function getSharedWishlist(supabase: SupabaseClient, shareId: string) {
  if (!SHARE_ID_RE.test(shareId)) return null;
  const { data } = await supabase.rpc("get_shared_wishlist", { p_share_id: shareId });
  return (data as SharedWishlist | null) ?? null;
}

/** Perfil público por @usuario (acepta mayúsculas y %-encoding en la URL). */
export async function getPublicProfile(supabase: SupabaseClient, rawUsername: string) {
  const username = decodeURIComponent(rawUsername).toLowerCase();
  if (!USERNAME_RE.test(username)) return null;
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .eq("username", username)
    .maybeSingle<PublicProfile>();
  return data;
}

/**
 * share_id de la lista única pública de alguien. RLS ya filtra para
 * invitados; el filtro explícito cubre a la dueña mirando su propio perfil.
 */
export async function findPublicShareId(supabase: SupabaseClient, ownerId: string) {
  const { data } = await supabase
    .from("wishlists")
    .select("id, share_id, visibility, created_at")
    .eq("owner_id", ownerId)
    .eq("visibility", "public");
  return pickDefaultWishlist((data ?? []) as WishlistSummary[])?.share_id ?? null;
}

/** Perfil + su lista única (si es pública), para /u/[username]. */
export async function getWishlistByUsername(supabase: SupabaseClient, rawUsername: string) {
  const profile = await getPublicProfile(supabase, rawUsername);
  if (!profile) return null;
  const shareId = await findPublicShareId(supabase, profile.id);
  const list = shareId ? await getSharedWishlist(supabase, shareId) : null;
  return { profile, list };
}
