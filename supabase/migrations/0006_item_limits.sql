-- Abuse limits enforced in the database, because a signed-in bot can POST /rest/v1/items directly and skip the app.
--   500 items per list (item_limit), 20 new items per minute per owner (rate_limited), 10 lists per owner (wishlist_limit).
-- Limits apply only when the inserter owns the list: anyone else is left to RLS, and service-role inserts skip them.

-- Counting recent items rows could be dodged by delete + re-insert or by editing created_at, so the rate lives here.
create table public.item_rate (
  owner_id     uuid primary key references public.profiles (id) on delete cascade,
  window_start timestamptz not null,
  count        integer not null
);
alter table public.item_rate enable row level security;
revoke all on table public.item_rate from public, anon, authenticated;

create or replace function public.enforce_item_limits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_count integer;
begin
  -- Row lock serializes concurrent inserts into the same list, so the cap is exact.
  select owner_id into v_owner from public.wishlists where id = new.wishlist_id for update;

  if v_owner is null or v_owner is distinct from auth.uid() then
    return new;
  end if;

  if (select count(*) from public.items where wishlist_id = new.wishlist_id) >= 500 then
    raise exception 'item_limit';
  end if;

  -- Window opens at the owner's first insert and lasts a minute.
  insert into public.item_rate as r (owner_id, window_start, count)
  values (v_owner, now(), 1)
  on conflict (owner_id) do update
    set count        = case when r.window_start > now() - interval '1 minute' then r.count + 1 else 1 end,
        window_start = case when r.window_start > now() - interval '1 minute' then r.window_start else now() end
  returning r.count into v_count;

  if v_count > 20 then
    raise exception 'rate_limited';
  end if;

  return new;
end;
$$;

create trigger items_limits
  before insert on public.items
  for each row execute function public.enforce_item_limits();

create or replace function public.enforce_wishlist_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.owner_id is distinct from auth.uid() then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtextextended('wishlists:' || new.owner_id::text, 0));

  if (select count(*) from public.wishlists where owner_id = new.owner_id) >= 10 then
    raise exception 'wishlist_limit';
  end if;

  return new;
end;
$$;

create trigger wishlists_limit
  before insert on public.wishlists
  for each row execute function public.enforce_wishlist_limit();

-- Default privileges grant EXECUTE to anon/authenticated on every new function (see 0004).
revoke execute on function public.enforce_item_limits() from public, anon, authenticated;
revoke execute on function public.enforce_wishlist_limit() from public, anon, authenticated;
