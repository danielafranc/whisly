-- my_reservations() es solo para usuarias logueadas (pestaña "Regalos").
--
-- 0002 hacía "revoke all ... from public" + "grant ... to authenticated",
-- pero Supabase además le da EXECUTE a anon sobre toda función nueva de
-- public (default privileges), y ese permiso es explícito: no se va con el
-- revoke a public. Con anon la función no devolvía filas (filtra por
-- auth.uid(), que es null), pero no tenía que poder llamarse.

revoke execute on function public.my_reservations() from anon;
