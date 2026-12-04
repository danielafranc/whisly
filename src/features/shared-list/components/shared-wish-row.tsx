"use client";

import { PillButton } from "@/components/ui/pill/pill-button";
import { ProductImage } from "@/components/ui/product-image";
import { cn } from "@/lib/cn";
import type { SharedItem } from "@/lib/types";
import { useLocalReservationToken } from "../hooks/use-local-reservation";
import { reservationState } from "../lib/reservation-state";
import { ReservedBadge } from "./reserved-badge";

type SharedWishRowProps = {
  item: SharedItem;
  /** Abre el detalle del deseo. */
  onOpen: () => void;
  /** Abre el detalle directo en el paso de reservar. */
  onReserve: () => void;
};

/** Fila de la lista compartida: foto + nombre + "Lo regalo yo" / "Reservado". */
export function SharedWishRow({ item, onOpen, onReserve }: SharedWishRowProps) {
  const localToken = useLocalReservationToken(item.id);
  const state = reservationState(item, Boolean(localToken));
  const reserved = state === "mine" || state === "taken";

  return (
    <li className="relative flex items-center gap-3 px-3 py-2.5 before:absolute before:top-0 before:right-0 before:left-[88px] before:h-px before:bg-sep first:before:hidden">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
        <ProductImage
          src={item.image_url}
          alt=""
          seed={item.id}
          iconSize={30}
          className={cn("size-16 shrink-0 rounded-2xl p-1", reserved && "opacity-60")}
        />
        <span className={cn("line-clamp-2 min-w-0 flex-1 text-base leading-5 font-semibold", reserved && "text-ink-2")}>
          {item.title}
        </span>
      </button>
      {state === "available" && (
        <PillButton size="sm" onClick={onReserve}>
          Lo regalo yo
        </PillButton>
      )}
      {reserved && <ReservedBadge />}
    </li>
  );
}
