import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { pickDefaultWishlist, type WishlistSummary } from "@/features/wishes/lib/pick-default-wishlist";
import { SHARE_ID_RE, USERNAME_RE } from "@/lib/format";
import type { Profile, SharedWishlist } from "@/lib/types";

export type PublicProfile = Pick<Profile, "id" | "username" | "display_name" | "avatar_url">;

export async function getSharedWishlist(supabase: SupabaseClient, shareId: string) {
  if (!SHARE_ID_RE.test(shareId)) return null;
  const { data } = await supabase.rpc("get_shared_wishlist", { p_share_id: shareId });
  return (data as SharedWishlist | null) ?? null;
}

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

/** RLS already filters for guests; the explicit filter covers owners viewing their own profile. */
export async function findPublicShareId(supabase: SupabaseClient, ownerId: string) {
  const { data } = await supabase
    .from("wishlists")
    .select("id, share_id, visibility, created_at")
    .eq("owner_id", ownerId)
    .eq("visibility", "public");
  return pickDefaultWishlist((data ?? []) as WishlistSummary[])?.share_id ?? null;
}

export async function getWishlistByUsername(supabase: SupabaseClient, rawUsername: string) {
  const profile = await getPublicProfile(supabase, rawUsername);
  if (!profile) return null;
  const shareId = await findPublicShareId(supabase, profile.id);
  const list = shareId ? await getSharedWishlist(supabase, shareId) : null;
  return { profile, list };
}
