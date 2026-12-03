"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/types";
import { USERNAME_RE } from "@/lib/format";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const emptyToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const optText = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable().optional());
const optUrl = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .max(2000)
    .regex(/^https?:\/\//i, "El link tiene que empezar con http:// o https://")
    .nullable()
    .optional(),
);

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisá los datos";
}

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  return { supabase, user: data.user };
}

// ---------------------------------------------------------------------------
// Perfil
// ---------------------------------------------------------------------------
const profileSchema = z.object({
  display_name: z.string().trim().min(1, "Poné tu nombre").max(60, "Nombre demasiado largo"),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(USERNAME_RE, "Usá de 3 a 30 caracteres: letras, números, punto o guion bajo"),
});

export async function createProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase.from("profiles").insert({ id: user.id, ...parsed.data });
  if (error) {
    if (error.code === "23505") return { error: `@${parsed.data.username} ya está en uso` };
    return { error: "No pudimos guardar tu perfil. Probá de nuevo." };
  }
  redirect("/dashboard");
}

const profileEditSchema = z.object({
  display_name: z.string().trim().min(1, "Poné tu nombre").max(60, "Nombre demasiado largo"),
  bio: optText(160),
});

export async function updateProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const parsed = profileEditSchema.safeParse(Object.fromEntries(formData));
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

// ---------------------------------------------------------------------------
// Listas
// ---------------------------------------------------------------------------
const listSchema = z.object({
  title: z.string().trim().min(1, "Ponele un nombre a la lista").max(80),
  description: optText(500),
  occasion: optText(40),
  event_date: z.preprocess(
    emptyToNull,
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida").nullable().optional(),
  ),
  visibility: z.enum(["public", "unlisted", "private"]).default("unlisted"),
});

export async function createList(_: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, user } = await requireUser();
  const parsed = listSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { data, error } = await supabase
    .from("wishlists")
    .insert({ owner_id: user.id, ...parsed.data })
    .select("id")
    .single();
  if (error || !data) return { error: "No pudimos crear la lista." };
  redirect(`/dashboard/lists/${data.id}`);
}

export async function updateList(
  listId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireUser();
  const parsed = listSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase.from("wishlists").update(parsed.data).eq("id", listId);
  if (error) return { error: "No pudimos guardar los cambios." };
  refresh();
  return { ok: true };
}

export async function setListVisibility(listId: string, visibility: string) {
  const { supabase } = await requireUser();
  const v = z.enum(["public", "unlisted", "private"]).parse(visibility);
  await supabase.from("wishlists").update({ visibility: v }).eq("id", listId);
  refresh();
}

export async function deleteList(listId: string) {
  const { supabase } = await requireUser();
  await supabase.from("wishlists").delete().eq("id", listId);
  redirect("/dashboard");
}

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------
const itemSchema = z.object({
  url: optUrl,
  title: z.string().trim().min(1, "Falta el nombre del producto").max(200),
  image_url: optUrl,
  price: z.preprocess(
    (v) => {
      const e = emptyToNull(v);
      return typeof e === "string" ? Number(e.replace(",", ".")) : e;
    },
    z.number({ error: "Precio inválido" }).min(0).max(1e11).nullable().optional(),
  ),
  currency: z.preprocess(emptyToNull, z.string().regex(/^[A-Z]{3}$/).nullable().optional()),
  store: optText(60),
  notes: optText(500),
  priority: z.coerce.number().int().min(1).max(3).default(2),
  quantity: z.coerce.number().int().min(1, "Mínimo 1").max(99).default(1),
});

export async function addItem(
  listId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireUser();
  const parsed = itemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase
    .from("items")
    .insert({ wishlist_id: listId, ...parsed.data, position: Math.floor(Date.now() / 1000) });
  if (error) return { error: "No pudimos agregar el producto." };
  refresh();
  return { ok: true };
}

export async function updateItem(
  itemId: string,
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const { supabase } = await requireUser();
  const parsed = itemSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: firstError(parsed.error) };

  const { error } = await supabase.from("items").update(parsed.data).eq("id", itemId);
  if (error) return { error: "No pudimos guardar los cambios." };
  refresh();
  return { ok: true };
}

export async function deleteItem(itemId: string) {
  const { supabase } = await requireUser();
  await supabase.from("items").delete().eq("id", itemId);
  refresh();
}
