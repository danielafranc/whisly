// Prueba la migración en Postgres real (PGlite) con un stub mínimo de Supabase auth.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const db = new PGlite();
const migrations = process.argv.slice(2).map((f) => readFileSync(f, "utf8"));

await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`);
for (const m of migrations) await db.exec(m);
await db.exec(`
  grant select, insert, update, delete on all tables in schema public to anon, authenticated;
`);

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

console.log(failures ? `\n${failures} FALLAS` : "\nTodo OK");
process.exit(failures ? 1 : 0);
