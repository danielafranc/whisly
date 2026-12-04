"use client";

import { useSyncExternalStore } from "react";
import { getReservationToken, subscribeToReservations } from "../lib/reservation-store";

/** Token de la reserva hecha desde este navegador (sin cuenta), o null. */
export function useLocalReservationToken(itemId: string) {
  return useSyncExternalStore(
    subscribeToReservations,
    () => getReservationToken(itemId),
    () => null,
  );
}
