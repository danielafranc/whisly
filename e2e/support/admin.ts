import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { e2eConfig } from "./env";

/**
 * Todo lo que los tests crean lleva este prefijo en el mail: así la limpieza
 * nunca toca cuentas reales.
 */
export const TEST_EMAIL_PREFIX = "wishly-e2e+";
const PHOTO_BUCKET = "wish-photos";

export type Identity = { email: string; username: string; displayName: string };

export type TestUser = Identity & {
  id: string;
  /** Solo si se sembró con perfil. */
  wishlistId?: string;
  shareId?: string;
};

export type SeedWish = {
  title: string;
  url?: string;
  image_url?: string;
  notes?: string;
  store?: string;
  price?: number;
  currency?: string;
};

let client: SupabaseClient | null = null;

/** Cliente con la clave secreta: salta RLS. Solo para preparar y limpiar datos. */
export function admin() {
  if (!client) {
    const { supabaseUrl, supabaseSecretKey } = e2eConfig();
    client = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

/** Mail, @usuario y nombre únicos por test (los tests corren en paralelo). */
export function newIdentity(label: string): Identity {
  const id = randomBytes(3).toString("hex");
  const slug = label.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8);
  return {
    email: `${TEST_EMAIL_PREFIX}${id}-${slug}@${e2eConfig().emailDomain}`,
    username: `e2e_${id}_${slug}`,
    displayName: `${label} Prueba`,
  };
}

/** Crea la cuenta (ya confirmada) sin mandar ningún mail. */
export async function createAuthUser(email: string) {
  const { data, error } = await admin().auth.admin.createUser({ email, email_confirm: true });
  if (error || !data.user) {
    throw new Error(
      `No se pudo crear ${email}: ${error?.message}. Si Supabase rechaza el dominio, probá otro con E2E_EMAIL_DOMAIN.`,
    );
  }
  return data.user.id;
}

/**
 * Pide a Supabase un código de ingreso real para `email`, como el del mail,
 * pero sin enviarlo. `tokenHash` + `type` sirven para el link mágico.
 */
export async function issueSignInCode(email: string) {
  const { data, error } = await admin().auth.admin.generateLink({ type: "magiclink", email });
  if (error) throw new Error(`generateLink falló para ${email}: ${error.message}`);
  return {
    code: data.properties.email_otp,
    tokenHash: data.properties.hashed_token,
    type: data.properties.verification_type,
  };
}

/** Perfil + lista única pública, igual que el onboarding. */
export async function seedProfile(userId: string, identity: Identity) {
  const db = admin();
  const { error } = await db
    .from("profiles")
    .insert({ id: userId, username: identity.username, display_name: identity.displayName });
  if (error) throw new Error(`No se pudo crear el perfil: ${error.message}`);

  const { data, error: listError } = await db
    .from("wishlists")
    .insert({ owner_id: userId, title: "Mis deseos", visibility: "public" })
    .select("id, share_id")
    .single();
  if (listError) throw new Error(`No se pudo crear la lista: ${listError.message}`);
  return { wishlistId: data.id as string, shareId: data.share_id as string };
}

export async function seedWish(wishlistId: string, wish: SeedWish) {
  const { data, error } = await admin()
    .from("items")
    .insert({ wishlist_id: wishlistId, position: Math.floor(Date.now() / 1000), ...wish })
    .select("id")
    .single();
  if (error) throw new Error(`No se pudo crear el deseo: ${error.message}`);
  return data.id as string;
}

/** La lista única de alguien (la más vieja pública), para chequear su share_id. */
export async function findShareId(userId: string) {
  const { data } = await admin()
    .from("wishlists")
    .select("share_id")
    .eq("owner_id", userId)
    .eq("visibility", "public")
    .order("created_at")
    .limit(1)
    .maybeSingle();
  return (data?.share_id as string | undefined) ?? null;
}

/**
 * Borra la cuenta y todo lo suyo. Primero las fotos de Storage: Supabase no
 * deja borrar una cuenta que todavía es dueña de archivos.
 */
export async function deleteTestUser(userId: string) {
  const db = admin();
  const bucket = db.storage.from(PHOTO_BUCKET);
  const { data: files } = await bucket.list(userId, { limit: 1000 });
  if (files?.length) await bucket.remove(files.map((file) => `${userId}/${file.name}`));
  const { error } = await db.auth.admin.deleteUser(userId);
  if (error && error.status !== 404) throw new Error(`No se pudo borrar ${userId}: ${error.message}`);
}

/**
 * Borra cuentas de prueba que quedaron de corridas cortadas a la mitad.
 * Solo las de más de `olderThanMs`, para no pisar otra corrida en curso.
 */
export async function sweepStaleTestUsers(olderThanMs = 60 * 60 * 1000) {
  const db = admin();
  const cutoff = Date.now() - olderThanMs;
  const stale: string[] = [];
  const perPage = 1000;
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage });
    if (error) throw new Error(`No se pudieron listar las cuentas: ${error.message}`);
    for (const user of data.users) {
      if (user.email?.startsWith(TEST_EMAIL_PREFIX) && Date.parse(user.created_at) < cutoff) stale.push(user.id);
    }
    if (data.users.length < perPage) break;
  }
  for (const id of stale) await deleteTestUser(id);
  return stale.length;
}
