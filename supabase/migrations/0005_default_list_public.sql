-- Lists created before the one-list redesign default to 'unlisted', so /u/<username> found no public list and showed it empty.
update public.wishlists as w
set visibility = 'public'
where w.visibility = 'unlisted'
  and w.id = (
    select oldest.id
    from public.wishlists as oldest
    where oldest.owner_id = w.owner_id
    order by oldest.created_at, oldest.id
    limit 1
  )
  and not exists (
    select 1
    from public.wishlists as p
    where p.owner_id = w.owner_id
      and p.visibility = 'public'
  );
