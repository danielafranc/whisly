"use client";

import { useSyncExternalStore } from "react";
import { getReservationToken, subscribeToReservations } from "../lib/reservation-store";

export function useLocalReservationToken(itemId: string) {
  return useSyncExternalStore(
    subscribeToReservations,
    () => getReservationToken(itemId),
    () => null,
  );
}
