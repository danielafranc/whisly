"use client";

import { ProductCard } from "@/components/ui/product-card";
import type { SharedItem } from "@/lib/types";
import { useLocalReservationToken } from "../hooks/use-local-reservation";
import { reservationState } from "../lib/reservation-state";
import { ReservedBadge } from "./reserved-badge";

/** Card on the shared list; reserved wishes are dimmed and labeled. Reserving happens in the detail sheet. */
export function SharedWishCard({ item, onOpen }: { item: SharedItem; onOpen: () => void }) {
  const localToken = useLocalReservationToken(item.id);
  const state = reservationState(item, Boolean(localToken));
  const reserved = state === "mine" || state === "taken";

  return (
    <ProductCard
      product={item}
      onSelect={onOpen}
      dimmed={reserved}
      badge={reserved && <ReservedBadge mine={state === "mine"} />}
    />
  );
}
