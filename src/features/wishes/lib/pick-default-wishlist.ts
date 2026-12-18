import type { Wishlist } from "@/lib/types";

export type WishlistSummary = Pick<Wishlist, "id" | "share_id" | "visibility" | "created_at">;

/** Older accounts may have several lists; the pick must be deterministic so every page shows the same one. */
export function pickDefaultWishlist<T extends WishlistSummary>(lists: readonly T[]): T | null {
  if (lists.length === 0) return null;
  const byAge = [...lists].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  return byAge.find((list) => list.visibility === "public") ?? byAge[0];
}
