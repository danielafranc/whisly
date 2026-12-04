"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { ActionState } from "@/lib/types";
import { firstError } from "@/lib/validation";
import { getOrCreateDefaultWishlist } from "./data/default-wishlist";
import { wishIdSchema, wishSchema } from "./schema";

/** Agrega un deseo a la lista única (la crea si es el primero). */
export async function addWish(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const parsed = wishSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  try {
    const wishlist = await getOrCreateDefaultWishlist(supabase, user.id);
    const { error } = await supabase
      .from("items")
      .insert({ wishlist_id: wishlist.id, ...parsed.data, position: Math.floor(Date.now() / 1000) });
    if (error) throw error;
  } catch {
    return { error: "No pudimos agregar tu deseo. Probá de nuevo." };
  }

  refresh();
  return { ok: true };
}

/** Edita un deseo propio (RLS impide tocar deseos ajenos). */
export async function updateWish(wishId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireUser();
  const id = wishIdSchema.safeParse(wishId);
  const parsed = wishSchema.safeParse(Object.fromEntries(formData));
  if (!id.success) return { error: "Este deseo ya no existe." };
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase.from("items").update(parsed.data).eq("id", id.data);
  if (error) return { error: "No pudimos guardar los cambios." };

  refresh();
  return { ok: true };
}

/** Borra un deseo propio. */
export async function deleteWish(wishId: string): Promise<ActionState> {
  const { supabase } = await requireUser();
  const id = wishIdSchema.safeParse(wishId);
  if (!id.success) return { error: "Este deseo ya no existe." };

  const { error } = await supabase.from("items").delete().eq("id", id.data);
  if (error) return { error: "No pudimos borrar el deseo." };

  refresh();
  return { ok: true };
}
