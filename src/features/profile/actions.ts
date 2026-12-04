"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { getOrCreateDefaultWishlist } from "@/features/wishes/data/default-wishlist";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";
import { firstError } from "@/lib/validation";
import { createProfileSchema, updateProfileSchema } from "./schema";

/** Crea el perfil y la lista única, y entra a la app. */
export async function createProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const parsed = createProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase.from("profiles").insert({ id: user.id, ...parsed.data });
  if (error) {
    if (error.code === "23505") return { error: `@${parsed.data.username} ya está en uso` };
    return { error: "No pudimos guardar tu perfil. Probá de nuevo." };
  }

  // Si esto fallara no bloquea: la lista se crea sola con el primer deseo
  await getOrCreateDefaultWishlist(supabase, user.id).catch(() => null);
  redirect("/dashboard");
}

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const parsed = updateProfileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: "No pudimos guardar los cambios." };

  refresh();
  return { ok: true };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
