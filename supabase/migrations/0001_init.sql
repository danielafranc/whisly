-- =============================================================================
-- Wishly — esquema inicial
-- Perfiles con @usuario único, wishlists compartibles, items por link y
-- reservas "sorpresa" (el dueño de la lista nunca ve qué le reservaron).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Tipos y helpers
-- ---------------------------------------------------------------------------
create type public.list_visibility as enum (
  'public',    -- aparece en el perfil /u/usuario y se puede abrir con el link
  'unlisted',  -- solo quien tiene el link la puede ver (default)
  'private'    -- solo la dueña
);

-- ID corto y no adivinable para los links compartidos (/l/<share_id>)
create or replace function public.gen_share_id()
returns text
language sql
volatile
set search_path = ''
as $$
  select substr(replace(gen_random_uuid()::text, '-', ''), 1, 12);
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique
               check (username ~ '^[a-z0-9_.]{3,30}$'),
  display_name text not null
               check (char_length(btrim(display_name)) between 1 and 60),
  bio          text check (char_length(bio) <= 160),
  avatar_url   text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table public.wishlists (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references public.profiles (id) on delete cascade,
  share_id    text not null unique default public.gen_share_id(),
  title       text not null check (char_length(btrim(title)) between 1 and 80),
  description text check (char_length(description) <= 500),
  occasion    text check (char_length(occasion) <= 40),
  event_date  date,
  visibility  public.list_visibility not null default 'unlisted',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index wishlists_owner_idx on public.wishlists (owner_id);

create table public.items (
  id          uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists (id) on delete cascade,
  url         text check (url ~* '^https?://'),
  title       text not null check (char_length(btrim(title)) between 1 and 200),
  image_url   text check (image_url ~* '^https?://'),
  price       numeric(14, 2) check (price >= 0),
  currency    text check (currency ~ '^[A-Z]{3}$'),
  store       text check (char_length(store) <= 60),
  notes       text check (char_length(notes) <= 500),
  -- 1 = lo que más quiero, 2 = me encantaría, 3 = si sobra
  priority    smallint not null default 2 check (priority between 1 and 3),
  quantity    smallint not null default 1 check (quantity between 1 and 99),
  position    integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index items_wishlist_idx on public.items (wishlist_id);

-- Las reservas NO se leen directo desde el cliente: solo a través de las
-- funciones de abajo. Así el dueño de la lista no puede espiar sus regalos.
create table public.reservations (
  id            uuid primary key default gen_random_uuid(),
  item_id       uuid not null references public.items (id) on delete cascade,
  quantity      smallint not null default 1 check (quantity between 1 and 99),
  giver_name    text not null check (char_length(btrim(giver_name)) between 1 and 60),
  giver_user_id uuid references auth.users (id) on delete set null,
  cancel_token  uuid not null unique default gen_random_uuid(),
  created_at    timestamptz not null default now()
);
create index reservations_item_idx on public.reservations (item_id);
create index reservations_giver_idx on public.reservations (giver_user_id);

create trigger profiles_updated_at  before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger wishlists_updated_at before update on public.wishlists
  for each row execute function public.set_updated_at();
create trigger items_updated_at     before update on public.items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.wishlists    enable row level security;
alter table public.items        enable row level security;
alter table public.reservations enable row level security;

-- profiles: públicos (como un perfil de Instagram), editables solo por su dueña
create policy "profiles: lectura pública" on public.profiles
  for select using (true);
create policy "profiles: crear el propio" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles: editar el propio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- wishlists: la dueña ve todo; el resto solo las públicas.
-- Las 'unlisted' se leen únicamente vía get_shared_wishlist(share_id).
create policy "wishlists: lectura" on public.wishlists
  for select using (owner_id = (select auth.uid()) or visibility = 'public');
create policy "wishlists: crear" on public.wishlists
  for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "wishlists: editar" on public.wishlists
  for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "wishlists: borrar" on public.wishlists
  for delete to authenticated using (owner_id = (select auth.uid()));

-- items: heredan la visibilidad de su lista
create policy "items: lectura" on public.items
  for select using (
    exists (
      select 1 from public.wishlists w
      where w.id = wishlist_id
        and (w.owner_id = (select auth.uid()) or w.visibility = 'public')
    )
  );
create policy "items: crear" on public.items
  for insert to authenticated with check (
    exists (select 1 from public.wishlists w
            where w.id = wishlist_id and w.owner_id = (select auth.uid()))
  );
create policy "items: editar" on public.items
  for update to authenticated
  using (
    exists (select 1 from public.wishlists w
            where w.id = wishlist_id and w.owner_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.wishlists w
            where w.id = wishlist_id and w.owner_id = (select auth.uid()))
  );
create policy "items: borrar" on public.items
  for delete to authenticated using (
    exists (select 1 from public.wishlists w
            where w.id = wishlist_id and w.owner_id = (select auth.uid()))
  );

-- reservations: quien regala (con cuenta) ve sus propias reservas. Nadie más.
-- No hay políticas de insert/update/delete: se hace vía funciones.
create policy "reservations: ver las mías" on public.reservations
  for select to authenticated using (giver_user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Funciones (RPC)
-- ---------------------------------------------------------------------------

-- Devuelve una lista por su share_id con sus items.
-- * Si la lista es privada y quien pregunta no es la dueña → null.
-- * Si quien pregunta ES la dueña, el estado de reservas viene en null
--   (para no arruinar la sorpresa).
create or replace function public.get_shared_wishlist(p_share_id text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_list     public.wishlists;
  v_owner    public.profiles;
  v_uid      uuid := auth.uid();
  v_is_owner boolean;
begin
  select * into v_list from public.wishlists where share_id = p_share_id;
  if not found then
    return null;
  end if;

  v_is_owner := v_uid is not null and v_list.owner_id = v_uid;
  if v_list.visibility = 'private' and not v_is_owner then
    return null;
  end if;

  select * into v_owner from public.profiles where id = v_list.owner_id;

  return jsonb_build_object(
    'is_owner', v_is_owner,
    'wishlist', jsonb_build_object(
      'id', v_list.id,
      'share_id', v_list.share_id,
      'title', v_list.title,
      'description', v_list.description,
      'occasion', v_list.occasion,
      'event_date', v_list.event_date,
      'visibility', v_list.visibility,
      'updated_at', v_list.updated_at
    ),
    'owner', jsonb_build_object(
      'username', v_owner.username,
      'display_name', v_owner.display_name,
      'avatar_url', v_owner.avatar_url
    ),
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'id', i.id,
          'url', i.url,
          'title', i.title,
          'image_url', i.image_url,
          'price', i.price,
          'currency', i.currency,
          'store', i.store,
          'notes', i.notes,
          'priority', i.priority,
          'quantity', i.quantity,
          'reserved_quantity', case when v_is_owner then null else coalesce(r.total, 0) end,
          'reserved_by_me', case when v_is_owner or v_uid is null then false else coalesce(r.mine, false) end
        )
        order by i.priority, i.position, i.created_at
      )
      from public.items i
      left join lateral (
        select sum(res.quantity)::int as total,
               bool_or(res.giver_user_id = v_uid) as mine
        from public.reservations res
        where res.item_id = i.id
      ) r on true
      where i.wishlist_id = v_list.id
    ), '[]'::jsonb)
  );
end;
$$;

-- Reserva un item ("yo lo regalo"). Funciona sin cuenta: devuelve un
-- cancel_token que el navegador guarda para poder deshacer la reserva.
create or replace function public.reserve_item(
  p_item_id    uuid,
  p_giver_name text,
  p_quantity   int default 1
)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_item  public.items;
  v_list  public.wishlists;
  v_taken int;
  v_name  text := btrim(coalesce(p_giver_name, ''));
  v_token uuid;
begin
  -- Bloquea la fila del item para que dos personas no reserven lo mismo a la vez
  select * into v_item from public.items where id = p_item_id for update;
  if not found then
    raise exception 'item_not_found';
  end if;

  select * into v_list from public.wishlists where id = v_item.wishlist_id;
  if v_list.visibility = 'private' then
    raise exception 'item_not_found';
  end if;
  if auth.uid() is not null and v_list.owner_id = auth.uid() then
    raise exception 'cannot_reserve_own_item';
  end if;
  if char_length(v_name) not between 1 and 60 then
    raise exception 'invalid_name';
  end if;
  if p_quantity is null or p_quantity < 1 then
    raise exception 'invalid_quantity';
  end if;

  select coalesce(sum(quantity), 0) into v_taken
  from public.reservations where item_id = p_item_id;

  if v_taken + p_quantity > v_item.quantity then
    raise exception 'already_reserved';
  end if;

  insert into public.reservations (item_id, quantity, giver_name, giver_user_id)
  values (p_item_id, p_quantity, v_name, auth.uid())
  returning cancel_token into v_token;

  return v_token;
end;
$$;

-- Cancela una reserva con su token (sin cuenta) o, si quien llama tiene
-- cuenta, todas sus reservas sobre ese item.
create or replace function public.cancel_reservation(
  p_item_id uuid,
  p_token   uuid default null
)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_deleted int;
begin
  delete from public.reservations
  where item_id = p_item_id
    and (
      (p_token is not null and cancel_token = p_token)
      or (auth.uid() is not null and giver_user_id = auth.uid())
    );
  get diagnostics v_deleted = row_count;
  return v_deleted > 0;
end;
$$;

-- Permisos de ejecución explícitos
revoke all on function public.get_shared_wishlist(text) from public;
revoke all on function public.reserve_item(uuid, text, int) from public;
revoke all on function public.cancel_reservation(uuid, uuid) from public;
grant execute on function public.get_shared_wishlist(text) to anon, authenticated;
grant execute on function public.reserve_item(uuid, text, int) to anon, authenticated;
grant execute on function public.cancel_reservation(uuid, uuid) to anon, authenticated;
