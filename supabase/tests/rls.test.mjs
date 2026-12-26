// Prueba la migración en Postgres real (PGlite) con un stub mínimo de Supabase auth y storage.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
const migrations = process.argv.slice(2).map((f) => readFileSync(f, "utf8"));

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;

  -- Igual que Supabase: todo lo que se crea en public queda abierto a los roles
  -- de la API. Por eso "revoke ... from public" no alcanza para cerrar una
  -- función a anon: hay que revocarle a anon explícitamente.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;

  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;

  -- Lo que usan las políticas de Storage (mismas columnas y función que Supabase)
  create schema storage;
  create table storage.buckets (
    id text primary key, name text not null, public boolean default false,
    file_size_limit bigint, allowed_mime_types text[]
  );
  create table storage.objects (
    id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets (id),
    name text not null, owner uuid default auth.uid()
  );
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as
    $$ select _parts[1:array_length(_parts, 1) - 1] from string_to_array(name, '/') as _parts $$;
  insert into storage.buckets (id, name) values ('avatars', 'avatars');
  grant usage on schema storage to anon, authenticated;
  grant select, insert, update, delete on storage.objects to anon, authenticated;
  grant select on storage.buckets to anon, authenticated;
  grant execute on function storage.foldername(text) to anon, authenticated;
`);
for (const m of migrations) await db.exec(m);

const A = "00000000-0000-0000-0000-00000000000a"; // dueña
const B = "00000000-0000-0000-0000-00000000000b"; // amiga con cuenta
await db.exec(`insert into auth.users values ('${A}'), ('${B}');`);

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) failures++; };

async function as(uid, fn) {
  await db.exec("begin");
  try {
    await db.exec(`set local role ${uid ? "authenticated" : "anon"}`);
    await db.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid ?? ""]);
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) {
    await db.exec("rollback");
    throw e;
  }
}
async function expectError(p, code) {
  try { await p; return false; } catch (e) { return e.message.includes(code); }
}

// Perfiles
await as(A, () => db.query(`insert into profiles (id, username, display_name) values ($1,'dani','Daniela')`, [A]));
await as(B, () => db.query(`insert into profiles (id, username, display_name) values ($1,'lucia','Lu')`, [B]));
ok(await expectError(as(B, () => db.query(`insert into profiles (id, username, display_name) values ($1,'x_x','Fake')`, [A])), "row-level security"), "no se puede crear perfil ajeno");
ok(await expectError(as(B, () => db.query(`update profiles set username='lucia2' where id=$1`, [A]).then(r => { if (r.affectedRows === 0) throw new Error("row-level security (0 rows)"); })), "row-level security"), "no se puede editar perfil ajeno");
ok(await expectError(as(A, () => db.query(`update profiles set username='Dani Mayus' where id=$1`, [A])), "check"), "username valida formato");

// Listas
const unlisted = (await as(A, () => db.query(`insert into wishlists (owner_id, title) values ($1,'Cumple 30') returning id, share_id`, [A]))).rows[0];
const priv = (await as(A, () => db.query(`insert into wishlists (owner_id, title, visibility) values ($1,'Secreta','private') returning id, share_id`, [A]))).rows[0];
const pub = (await as(A, () => db.query(`insert into wishlists (owner_id, title, visibility) values ($1,'Navidad','public') returning id, share_id`, [A]))).rows[0];
ok(/^[0-9a-f]{12}$/.test(unlisted.share_id), "share_id corto generado");
ok(await expectError(as(B, () => db.query(`insert into wishlists (owner_id, title) values ($1,'Hack')`, [A])), "row-level security"), "no se puede crear lista a nombre de otra");

const item = (await as(A, () => db.query(`insert into items (wishlist_id, title, url, quantity) values ($1,'Kindle','https://amazon.com/x',1) returning id`, [unlisted.id]))).rows[0];
const item2 = (await as(A, () => db.query(`insert into items (wishlist_id, title, quantity) values ($1,'Tazas',2) returning id`, [unlisted.id]))).rows[0];
await as(A, () => db.query(`insert into items (wishlist_id, title) values ($1,'Diario')`, [priv.id]));
await as(A, () => db.query(`insert into items (wishlist_id, title) values ($1,'Libro')`, [pub.id]));
ok(await expectError(as(B, () => db.query(`insert into items (wishlist_id, title) values ($1,'Spam')`, [unlisted.id])), "row-level security"), "no se agregan items a lista ajena");

// Visibilidad por RLS directa
const seenByB = (await as(B, () => db.query(`select title from wishlists order by title`))).rows.map(r => r.title);
ok(JSON.stringify(seenByB) === JSON.stringify(["Navidad"]), `otra persona solo ve listas públicas por query directa (${seenByB})`);
const itemsAnon = (await as(null, () => db.query(`select title from items`))).rows.map(r => r.title);
ok(JSON.stringify(itemsAnon) === JSON.stringify(["Libro"]), `anon solo ve items de listas públicas (${itemsAnon})`);

// RPC por share_id
const sharedAnon = (await as(null, () => db.query(`select public.get_shared_wishlist($1) as d`, [unlisted.share_id]))).rows[0].d;
ok(sharedAnon && sharedAnon.items.length === 2 && sharedAnon.is_owner === false, "lista unlisted accesible con el link (anon)");
const privAnon = (await as(B, () => db.query(`select public.get_shared_wishlist($1) as d`, [priv.share_id]))).rows[0].d;
ok(privAnon === null, "lista privada no accesible para otros");
const privOwner = (await as(A, () => db.query(`select public.get_shared_wishlist($1) as d`, [priv.share_id]))).rows[0].d;
ok(privOwner?.is_owner === true, "lista privada visible para la dueña");

// Reservas
const token = (await as(null, () => db.query(`select public.reserve_item($1,'Tía Marta') as t`, [item.id]))).rows[0].t;
ok(!!token, "anon puede reservar y recibe cancel_token");
ok(await expectError(as(B, () => db.query(`select public.reserve_item($1,'Lu')`, [item.id])), "already_reserved"), "no se puede reservar dos veces un item de cantidad 1");
ok(await expectError(as(A, () => db.query(`select public.reserve_item($1,'Yo')`, [item2.id])), "cannot_reserve_own_item"), "la dueña no puede reservar lo suyo");
ok(await expectError(as(B, () => db.query(`select public.reserve_item($1,'   ')`, [item2.id])), "invalid_name"), "nombre vacío rechazado");
await as(B, () => db.query(`select public.reserve_item($1,'Lu')`, [item2.id]));
const viewB = (await as(B, () => db.query(`select public.get_shared_wishlist($1) as d`, [unlisted.share_id]))).rows[0].d;
const tazasB = viewB.items.find(i => i.title === "Tazas");
ok(tazasB.reserved_quantity === 1 && tazasB.reserved_by_me === true, "item con cantidad 2: 1 reservada, marcada como mía");

const giftsB = (await as(B, () => db.query(`select * from public.my_reservations()`))).rows;
ok(giftsB.length === 1 && giftsB[0].item_title === "Tazas" && giftsB[0].owner_username === "dani", "Regalos: la amiga ve lo que reservó (lista con link)");
const giftsA = (await as(A, () => db.query(`select * from public.my_reservations()`))).rows;
ok(giftsA.length === 0, "Regalos: la dueña no ve reservas ajenas");
ok(await expectError(as(null, () => db.query(`select * from public.my_reservations()`)), "permission denied"), "Regalos: anon no puede llamar la función");

const viewOwner = (await as(A, () => db.query(`select public.get_shared_wishlist($1) as d`, [unlisted.share_id]))).rows[0].d;
ok(viewOwner.items.every(i => i.reserved_quantity === null), "la dueña NO ve las reservas (sorpresa)");
const directRes = (await as(A, () => db.query(`select * from reservations`))).rows;
ok(directRes.length === 0, "la dueña no puede leer la tabla reservations");
ok(await expectError(as(null, () => db.query(`insert into reservations (item_id, giver_name) values ($1,'x')`, [item2.id])), "row-level security"), "no se insertan reservas por fuera de la función");
const diarioId = (await as(A, () => db.query(`select id from items where title='Diario'`))).rows[0].id;
ok(await expectError(as(null, () => db.query(`select public.reserve_item($1,'X')`, [diarioId])), "item_not_found"), "no se reservan items de listas privadas");

// Cancelar
const wrong = (await as(null, () => db.query(`select public.cancel_reservation($1, gen_random_uuid()) as r`, [item.id]))).rows[0].r;
ok(wrong === false, "token incorrecto no cancela");
const right = (await as(null, () => db.query(`select public.cancel_reservation($1, $2) as r`, [item.id, token]))).rows[0].r;
ok(right === true, "token correcto cancela");
const cancelB = (await as(B, () => db.query(`select public.cancel_reservation($1) as r`, [item2.id]))).rows[0].r;
ok(cancelB === true, "usuaria con cuenta cancela su reserva sin token");

// Funciones security definer abiertas a anon: solo las que usa quien regala sin cuenta
const ANON_RPCS = ["cancel_reservation", "get_shared_wishlist", "reserve_item"];
const anonDefiners = (await db.query(`
  select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute')
  order by p.proname`)).rows.map((r) => r.proname);
ok(JSON.stringify(anonDefiners) === JSON.stringify(ANON_RPCS), `anon solo ejecuta las RPC pensadas para invitadas (${anonDefiners})`);

// Fotos de deseos (Storage)
const bucket = (await db.query(`select * from storage.buckets where id = 'wish-photos'`)).rows[0];
ok(bucket?.public === true, "bucket wish-photos es público (las invitadas ven las fotos sin cuenta)");
ok(bucket?.file_size_limit > 0 && bucket.file_size_limit <= 5 * 1024 * 1024, `bucket limita el tamaño (${bucket?.file_size_limit} bytes)`);
ok(JSON.stringify(bucket?.allowed_mime_types?.sort()) === JSON.stringify(["image/jpeg", "image/png", "image/webp"]), `bucket solo acepta imágenes (${bucket?.allowed_mime_types})`);

const putPhoto = (uid, name, bucketId = "wish-photos") =>
  as(uid, () => db.query(`insert into storage.objects (bucket_id, name) values ($1, $2) returning id`, [bucketId, name]));
await putPhoto(A, `${A}/vestido.jpg`);
ok(true, "la dueña sube una foto a su carpeta");
ok(await expectError(putPhoto(B, `${A}/trucho.jpg`), "row-level security"), "no se sube a la carpeta de otra");
ok(await expectError(putPhoto(B, `suelta.jpg`), "row-level security"), "no se sube fuera de una carpeta");
ok(await expectError(putPhoto(null, `${A}/anon.jpg`), "row-level security"), "anon no sube fotos");
ok(await expectError(putPhoto(A, `${A}/avatar.jpg`, "avatars"), "row-level security"), "la política no abre otros buckets");

const listedByB = (await as(B, () => db.query(`select name from storage.objects`))).rows;
ok(listedByB.length === 0, "otra persona no puede listar las fotos ajenas");
const deletedByB = (await as(B, () => db.query(`delete from storage.objects where name = $1 returning id`, [`${A}/vestido.jpg`]))).rows;
ok(deletedByB.length === 0, "otra persona no puede borrar fotos ajenas");
const deletedByA = (await as(A, () => db.query(`delete from storage.objects where name = $1 returning id`, [`${A}/vestido.jpg`]))).rows;
ok(deletedByA.length === 1, "la dueña borra su foto");

const C = "00000000-0000-0000-0000-00000000000c";
const D = "00000000-0000-0000-0000-00000000000d";
await db.exec(`
  insert into auth.users values ('${C}'), ('${D}');
  insert into profiles (id, username, display_name) values ('${C}', 'vieja', 'Cuenta vieja'), ('${D}', 'reservada', 'Privada');
  insert into wishlists (owner_id, title, visibility, created_at) values
    ('${C}', 'Primera', 'unlisted', now() - interval '2 days'),
    ('${C}', 'Segunda', 'unlisted', now() - interval '1 day'),
    ('${D}', 'Secreta', 'private', now() - interval '2 days'),
    ('${D}', 'Con link', 'unlisted', now() - interval '1 day');
`);
const defaultListMigration = process.argv.slice(2).findIndex((f) => f.includes("0005_default_list_public"));
await db.exec(migrations[defaultListMigration]);
const visibilities = async (owner) =>
  (await db.query(`select visibility from wishlists where owner_id = $1 order by created_at`, [owner])).rows.map((r) => r.visibility);
ok(JSON.stringify(await visibilities(C)) === JSON.stringify(["public", "unlisted"]), "0005: la lista más vieja de una cuenta sin lista pública queda pública");
ok(JSON.stringify(await visibilities(D)) === JSON.stringify(["private", "unlisted"]), "0005: si la más vieja es privada, no se publica nada");
const listsA = (await db.query(`select id, visibility from wishlists where owner_id = $1`, [A])).rows;
ok(listsA.find((l) => l.id === unlisted.id)?.visibility === "unlisted", "0005: no toca a quien ya tiene una lista pública");

// Límites contra bots (0006)
const E = "00000000-0000-0000-0000-00000000000e"; // bot que agrega rápido
const F = "00000000-0000-0000-0000-00000000000f"; // lista llena
await db.exec(`
  insert into auth.users values ('${E}'), ('${F}');
  insert into profiles (id, username, display_name) values ('${E}', 'apurada', 'Bot'), ('${F}', 'llena', 'Llena');
`);
const listE = (await as(E, () => db.query(`insert into wishlists (owner_id, title) values ($1, 'Rápida') returning id`, [E]))).rows[0].id;
const listF = (await as(F, () => db.query(`insert into wishlists (owner_id, title) values ($1, 'Llena') returning id`, [F]))).rows[0].id;
const addItems = (uid, list, n = 1) =>
  as(uid, () => db.query(`insert into items (wishlist_id, title) select $1, 'Deseo ' || g from generate_series(1, $2::int) g`, [list, n]));
const countItems = async (list) => (await db.query(`select count(*)::int as n from items where wishlist_id = $1`, [list])).rows[0].n;

await addItems(E, listE, 20);
ok((await countItems(listE)) === 20, "límite por minuto: entran 20 deseos seguidos");
ok(await expectError(addItems(E, listE), "rate_limited"), "límite por minuto: el 21 se rechaza");
ok((await countItems(listE)) === 20, "límite por minuto: el rechazado no queda guardado");
await as(E, () => db.query(`delete from items where wishlist_id = $1`, [listE]));
ok(await expectError(addItems(E, listE), "rate_limited"), "límite por minuto: borrar y volver a agregar no lo esquiva");
ok(await expectError(as(E, () => db.query(`insert into items (wishlist_id, title, created_at) values ($1, 'Viejo', '2001-01-01')`, [listE])), "rate_limited"), "límite por minuto: mandar created_at viejo no lo esquiva");
ok(await expectError(as(E, () => db.query(`select * from item_rate`)), "permission denied"), "item_rate no se lee por la API");
ok(await expectError(as(E, () => db.query(`delete from item_rate`)), "permission denied"), "item_rate no se borra por la API");
ok(await expectError(as(null, () => db.query(`select * from item_rate`)), "permission denied"), "anon no ve item_rate");
await db.query(`update item_rate set window_start = window_start - interval '1 minute' where owner_id = $1`, [E]);
await addItems(E, listE);
ok((await countItems(listE)) === 1, "límite por minuto: al minuto siguiente se puede agregar de nuevo");

await db.query(`insert into items (wishlist_id, title) select $1, 'Seed ' || g from generate_series(1, 499) g`, [listF]);
ok((await countItems(listF)) === 499, "la clave secreta (sin auth.uid) no tiene límites");
await addItems(F, listF);
ok((await countItems(listF)) === 500, "tope por lista: el deseo 500 entra");
ok(await expectError(addItems(F, listF), "item_limit"), "tope por lista: el 501 se rechaza");
ok(await expectError(addItems(B, listF), "row-level security"), "en lista ajena llena decide RLS (no se filtra que está llena)");

await as(E, () => db.query(`insert into wishlists (owner_id, title) select $1, 'Lista ' || g from generate_series(1, 9) g`, [E]));
ok((await db.query(`select count(*)::int as n from wishlists where owner_id = $1`, [E])).rows[0].n === 10, "tope de listas: entran 10");
ok(await expectError(as(E, () => db.query(`insert into wishlists (owner_id, title) values ($1, 'Once')`, [E])), "wishlist_limit"), "tope de listas: la 11 se rechaza");
ok(await expectError(as(B, () => db.query(`insert into wishlists (owner_id, title) values ($1, 'Ajena')`, [E])), "row-level security"), "lista a nombre de otra: decide RLS");

console.log(failures ? `\n${failures} FALLAS` : "\nTodo OK");
process.exit(failures ? 1 : 0);
