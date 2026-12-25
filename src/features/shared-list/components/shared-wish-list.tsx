"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/sheet/sheet";
import type { SharedItem } from "@/lib/types";
import { SharedWishCard } from "./shared-wish-card";
import { WishDetail } from "./wish-detail";

/** Lista de deseos compartida + el sheet de detalle del deseo elegido. */
export function SharedWishList({ items }: { items: SharedItem[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Se busca en cada render: después de reservar, la lista llega actualizada
  const selected = items.find((item) => item.id === selectedId) ?? null;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {items.map((item) => (
          <li key={item.id}>
            <SharedWishCard item={item} onOpen={() => setSelectedId(item.id)} />
          </li>
        ))}
      </ul>
      <Sheet open={selected !== null} onClose={() => setSelectedId(null)} title="Deseo">
        {selected && <WishDetail key={selected.id} item={selected} />}
      </Sheet>
    </>
  );
}
