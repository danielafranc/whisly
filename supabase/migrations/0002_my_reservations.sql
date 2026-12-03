-- =============================================================================
-- Pestaña "Regalos": lo que reservé para otras personas (solo si reservé
-- estando logueada). Se expone vía función porque los items de listas
-- "con link" no se pueden leer directo por RLS.
-- =============================================================================
create or replace function public.my_reservations()
returns table (
  reservation_id     uuid,
  reserved_at        timestamptz,
  item_id            uuid,
  item_title         text,
  item_image_url     text,
  item_url           text,
  item_price         numeric,
  item_currency      text,
  item_store         text,
  list_title         text,
  list_share_id      text,
  list_event_date    date,
  owner_display_name text,
  owner_username     text
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.created_at,
         i.id, i.title, i.image_url, i.url, i.price, i.currency, i.store,
         w.title, w.share_id, w.event_date,
         p.display_name, p.username
  from public.reservations r
  join public.items i     on i.id = r.item_id
  join public.wishlists w on w.id = i.wishlist_id
  join public.profiles p  on p.id = w.owner_id
  where r.giver_user_id = auth.uid()
    and w.visibility <> 'private'
  order by w.event_date nulls last, r.created_at desc;
$$;

revoke all on function public.my_reservations() from public;
grant execute on function public.my_reservations() to authenticated;
