"use client";

import { useEffect, useState } from "react";
import { USERNAME_RE } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

export type Availability = "idle" | "checking" | "free" | "taken" | "invalid";

const DEBOUNCE_MS = 350;

/**
 * Consulta (con debounce) si un @usuario está libre. La respuesta queda
 * asociada al usuario consultado, así nunca se muestra un resultado viejo.
 */
export function useUsernameAvailability(username: string): Availability {
  const [lookup, setLookup] = useState<{ username: string; taken: boolean } | null>(null);
  const isValid = USERNAME_RE.test(username);

  useEffect(() => {
    if (!isValid) return;
    const timer = setTimeout(async () => {
      const { data } = await createClient().from("profiles").select("id").eq("username", username).maybeSingle();
      setLookup({ username, taken: Boolean(data) });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [username, isValid]);

  if (!username) return "idle";
  if (!isValid) return "invalid";
  if (lookup?.username !== username) return "checking";
  return lookup.taken ? "taken" : "free";
}
