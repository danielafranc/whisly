"use client";

import { Plus } from "@/components/ui/icons";
import { useAddWish } from "./add-wish-context";

/** Isla circular "+" junto a la tab bar: abre "Nuevo deseo" desde cualquier pestaña. */
export function AddWishButton() {
  const { open } = useAddWish();
  return (
    <button
      type="button"
      onClick={open}
      aria-label="Agregar deseo"
      className="pressable grid size-16 shrink-0 place-items-center rounded-full bg-night text-white shadow-[0_16px_40px_rgb(24_22_29/0.22)]"
    >
      <Plus size={24} strokeWidth={2} />
    </button>
  );
}
