import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { groupGiftsByPerson } from "../lib/group-gifts";
import type { Gift } from "../types";

export async function getMyGifts(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("my_reservations");
  if (error) throw error;
  return (data ?? []) as Gift[];
}

export async function getMyGiftGroups(supabase: SupabaseClient) {
  return groupGiftsByPerson(await getMyGifts(supabase));
}
