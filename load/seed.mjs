// Prepares (or cleans up) the accounts the k6 load test uses. See load/README.md.
//   node load/seed.mjs            → creates a bot account + a normal list, writes load/.load-session.json
//   node load/seed.mjs --cleanup  → deletes every wishly-load+ account
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const EMAIL_PREFIX = "wishly-load+";
const SESSION_FILE = new URL("./.load-session.json", import.meta.url);

function need(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Falta ${name}. Copialo de "npx supabase status -o env" (ver load/README.md).`);
    process.exit(1);
  }
  return value;
}

const url = need("LOAD_SUPABASE_URL");
const anonKey = need("LOAD_ANON_KEY");
const secretKey = need("LOAD_SECRET_KEY");

// Separate LOAD_* variables and this guard keep the test away from the real project in .env.local.
const { hostname } = new URL(url);
if (!["localhost", "127.0.0.1", "[::1]"].includes(hostname) && process.env.LOAD_ALLOW_REMOTE !== "1") {
  console.error(`${url} no es local. La prueba de carga es para "npx supabase start", nunca para producción.`);
  console.error("Si es un proyecto de staging descartable: LOAD_ALLOW_REMOTE=1.");
  process.exit(1);
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secretKey, options);

async function createAccount(label) {
  const id = randomBytes(3).toString("hex");
  const email = `${EMAIL_PREFIX}${id}-${label}@example.com`;
  const { data: created, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (error) throw new Error(`createUser ${email}: ${error.message}`);
  const userId = created.user.id;

  const { error: profileError } = await admin
    .from("profiles")
    .insert({ id: userId, username: `load_${id}_${label}`, display_name: `Carga ${label}` });
  if (profileError) throw new Error(`profile: ${profileError.message}`);

  const { data: list, error: listError } = await admin
    .from("wishlists")
    .insert({ owner_id: userId, title: "Mis deseos", visibility: "public" })
    .select("id, share_id")
    .single();
  if (listError) throw new Error(`wishlist: ${listError.message}`);

  return { email, userId, wishlistId: list.id, shareId: list.share_id };
}

async function accessTokenFor(email) {
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  if (error) throw new Error(`generateLink: ${error.message}`);
  const anon = createClient(url, anonKey, options);
  const { data: verified, error: verifyError } = await anon.auth.verifyOtp({
    token_hash: data.properties.hashed_token,
    type: data.properties.verification_type,
  });
  if (verifyError || !verified.session) throw new Error(`verifyOtp: ${verifyError?.message}`);
  return verified.session.access_token;
}

async function cleanup() {
  let removed = 0;
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(`listUsers: ${error.message}`);
    for (const user of data.users) {
      if (!user.email?.startsWith(EMAIL_PREFIX)) continue;
      await admin.auth.admin.deleteUser(user.id);
      removed++;
    }
    if (data.users.length < 1000) break;
  }
  console.log(`Se borraron ${removed} cuentas de carga.`);
}

if (process.argv.includes("--cleanup")) {
  await cleanup();
} else {
  const bot = await createAccount("bot");
  const guestList = await createAccount("normal");
  const wishes = Array.from({ length: 12 }, (_, i) => ({ wishlist_id: guestList.wishlistId, title: `Deseo ${i + 1}` }));
  const { error } = await admin.from("items").insert(wishes);
  if (error) throw new Error(`items: ${error.message}`);

  const session = {
    supabaseUrl: url,
    anonKey,
    accessToken: await accessTokenFor(bot.email),
    wishlistId: bot.wishlistId,
    guestShareId: guestList.shareId,
    createdAt: new Date().toISOString(),
  };
  writeFileSync(SESSION_FILE, JSON.stringify(session, null, 2));
  console.log(`Listo: ${bot.email} (bot) y una lista normal con 12 deseos.`);
  console.log("El token dura 1 hora. Ahora: k6 run load/add-wish.k6.js");
}
