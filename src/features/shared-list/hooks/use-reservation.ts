"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { reservationErrorCode, reservationErrorMessage } from "../lib/reservation-errors";
import { removeReservationToken, saveGiverName, saveReservationToken } from "../lib/reservation-store";
import { useLocalReservationToken } from "./use-local-reservation";

/**
 * Reservar ("Lo regalo yo") y deshacer, vía las RPC reserve_item /
 * cancel_reservation. Funciona sin cuenta guardando el token en el navegador.
 */
export function useReservation(itemId: string) {
  const router = useRouter();
  const token = useLocalReservationToken(itemId);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reserve(giverName: string) {
    const name = giverName.trim();
    setBusy(true);
    setError(null);
    const { data, error } = await createClient().rpc("reserve_item", {
      p_item_id: itemId,
      p_giver_name: name,
      p_quantity: 1,
    });
    setBusy(false);
    if (error) {
      const code = reservationErrorCode(error.message);
      setError(reservationErrorMessage(code));
      if (code === "already_reserved") router.refresh();
      return false;
    }
    saveGiverName(name);
    saveReservationToken(itemId, data as string);
    router.refresh();
    return true;
  }

  async function undo() {
    setBusy(true);
    await createClient().rpc("cancel_reservation", { p_item_id: itemId, p_token: token });
    removeReservationToken(itemId);
    setBusy(false);
    router.refresh();
  }

  return { token, busy, error, reserve, undo };
}
