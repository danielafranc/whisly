import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Profile } from "./types";

/** Para Server Actions: exige sesión (sin importar si ya creó el perfil). */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  return { supabase, user: data.user };
}

/** Para páginas privadas: exige sesión y perfil creado. */
export async function requireProfile() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url")
    .eq("id", data.user.id)
    .maybeSingle<Profile>();
  if (!profile) redirect("/onboarding");

  return { supabase, user: data.user, profile };
}
