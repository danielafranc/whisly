"use client";

import { useState } from "react";
import { ProductCard } from "@/components/ui/product-card";
import type { Wish } from "../types";
import { EditWishSheet } from "./edit-wish/edit-wish-sheet";

/** Grilla de "Mis deseos" (2 columnas). Tocar un deseo abre su edición. */
export function WishGrid({ wishes }: { wishes: Wish[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Se busca en cada render para mostrar siempre la versión más nueva
  const selected = wishes.find((wish) => wish.id === selectedId) ?? null;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3">
        {wishes.map((wish) => (
          <li key={wish.id}>
            <ProductCard product={wish} onSelect={() => setSelectedId(wish.id)} />
          </li>
        ))}
      </ul>
      <EditWishSheet wish={selected} onClose={() => setSelectedId(null)} />
    </>
  );
}
