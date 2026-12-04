import type { SharedItem } from "@/lib/types";

/**
 * - hidden: quien mira es la dueña (la RPC no le manda reservas).
 * - mine: lo reservé yo (con cuenta, o desde este navegador).
 * - taken: ya no quedan unidades.
 * - available: se puede reservar.
 */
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
