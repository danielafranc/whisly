"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet/sheet";
import type { SharedItem } from "@/lib/types";
import { SharedWishRow } from "./shared-wish-row";
import { WishDetail } from "./wish-detail";

type Selection = { itemId: string; startReserving: boolean } | null;

/** Lista de deseos compartida + el sheet de detalle del deseo elegido. */
export function SharedWishList({ items }: { items: SharedItem[] }) {
  const [selection, setSelection] = useState<Selection>(null);
  // Se busca en cada render: después de reservar, la lista llega actualizada
  const selected = items.find((item) => item.id === selection?.itemId) ?? null;

  return (
    <>
      <ul className="card relative rounded-[28px] py-1">
        {items.map((item) => (
          <SharedWishRow
            key={item.id}
            item={item}
            onOpen={() => setSelection({ itemId: item.id, startReserving: false })}
            onReserve={() => setSelection({ itemId: item.id, startReserving: true })}
          />
        ))}
      </ul>
      <Sheet open={selected !== null} onClose={() => setSelection(null)} title="Deseo">
        {selected && (
          <WishDetail key={selected.id} item={selected} startReserving={selection?.startReserving ?? false} />
        )}
      </Sheet>
    </>
  );
}
