import type { Wishlist } from "@/lib/types";

export type WishlistSummary = Pick<Wishlist, "id" | "share_id" | "visibility" | "created_at">;

/**
 * Cada persona tiene UNA sola lista (la UI no muestra listas).
 * Si por datos viejos tuviera varias, la "lista única" es la pública más
 * antigua; si ninguna es pública, la más antigua. Es determinística para
 * que el panel y el perfil público siempre muestren la misma.
 */
export function pickDefaultWishlist<T extends WishlistSummary>(lists: readonly T[]): T | null {
  if (lists.length === 0) return null;
  const byAge = [...lists].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  return byAge.find((list) => list.visibility === "public") ?? byAge[0];
}
