"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import { env } from "@/lib/env";
import type { ActionState } from "@/lib/types";
import { firstError } from "@/lib/validation";
import { getOrCreateDefaultWishlist } from "./data/default-wishlist";
import { ownPhotoPath, PHOTO_BUCKET } from "./lib/photo";
import { addWishErrorMessage } from "./lib/wish-errors";
import { wishIdSchema, wishSchema } from "./schema";

type Supabase = Awaited<ReturnType<typeof requireUser>>["supabase"];

/**
 * Borra de Storage una foto que ya no usa ningún deseo, solo si la subió
 * esta usuaria (fotos de tiendas se ignoran). Si falla, queda huérfana:
 * no se le muestra error a nadie por eso.
 */
async function removeOwnPhoto(supabase: Supabase, userId: string, imageUrl: string | null | undefined) {
  const path = ownPhotoPath(imageUrl, env.supabaseUrl, userId);
  if (!path) return;
  try {
    await supabase.storage.from(PHOTO_BUCKET).remove([path]);
  } catch {}
}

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
  } catch (err) {
    return { error: addWishErrorMessage((err as { message?: string } | null)?.message) };
  }

  refresh();
  return { ok: true };
}

/** Edita un deseo propio (RLS impide tocar deseos ajenos). */
export async function updateWish(wishId: string, _: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const id = wishIdSchema.safeParse(wishId);
  const parsed = wishSchema.safeParse(Object.fromEntries(formData));
  if (!id.success) return { error: "Este deseo ya no existe." };
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { data: before } = await supabase.from("items").select("image_url").eq("id", id.data).maybeSingle();
  const { error } = await supabase.from("items").update(parsed.data).eq("id", id.data);
  if (error) return { error: "No pudimos guardar los cambios." };

  if (before && before.image_url !== (parsed.data.image_url ?? null)) {
    await removeOwnPhoto(supabase, user.id, before.image_url);
  }

  refresh();
  return { ok: true };
}

/** Borra un deseo propio. */
export async function deleteWish(wishId: string): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const id = wishIdSchema.safeParse(wishId);
  if (!id.success) return { error: "Este deseo ya no existe." };

  const { data: deleted, error } = await supabase.from("items").delete().eq("id", id.data).select("image_url");
  if (error) return { error: "No pudimos borrar el deseo." };

  for (const row of deleted ?? []) await removeOwnPhoto(supabase, user.id, row.image_url);

  refresh();
  return { ok: true };
}
