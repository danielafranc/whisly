import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Wish } from "../types";
import { findDefaultWishlist } from "./default-wishlist";

const WISH_COLUMNS = "id, url, title, image_url, price, currency, store, notes";

export async function getMyWishlist(supabase: SupabaseClient, ownerId: string) {
  const wishlist = await findDefaultWishlist(supabase, ownerId);
  if (!wishlist) return { wishlist: null, wishes: [] as Wish[] };

  const { data, error } = await supabase
    .from("items")
    .select(WISH_COLUMNS)
    .eq("wishlist_id", wishlist.id)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return { wishlist, wishes: (data ?? []) as Wish[] };
}

export async function countMyWishes(supabase: SupabaseClient, ownerId: string) {
  const wishlist = await findDefaultWishlist(supabase, ownerId);
  if (!wishlist) return { wishlist: null, count: 0 };

  const { count, error } = await supabase
    .from("items")
    .select("id", { count: "exact", head: true })
    .eq("wishlist_id", wishlist.id);
  if (error) throw error;
  return { wishlist, count: count ?? 0 };
}
