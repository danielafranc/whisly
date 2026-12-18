import type { SharedItem } from "@/lib/types";

/** "hidden": the viewer is the owner, so the RPC sends no reservation data. */
export type ReservationState = "hidden" | "mine" | "taken" | "available";

export function reservationState(
  item: Pick<SharedItem, "quantity" | "reserved_quantity" | "reserved_by_me">,
  reservedFromThisBrowser: boolean,
): ReservationState {
  if (item.reserved_quantity == null) return "hidden";
  if (item.reserved_by_me || reservedFromThisBrowser) return "mine";
  if (item.reserved_quantity >= item.quantity) return "taken";
  return "available";
}
