"use client";

import { GiftBox } from "@/components/brand/gift-box";
import { Plus } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { useAddWish } from "./add-wish/add-wish-context";

/** Estado vacío de "Mis deseos": invita a agregar el primero. */
export function EmptyWishes() {
  const { open } = useAddWish();
  return (
    <section className="card flex flex-col items-center rounded-[32px] px-6 pt-4 pb-6 text-center">
      <GiftBox className="h-40 w-auto" />
      <p className="serif-soft mt-1 text-[28px] leading-tight">Tu lista está vacía</p>
      <PillButton className="mt-5" orb={<Plus size={18} strokeWidth={2.2} />} orbPosition="start" onClick={open}>
        Agregar deseo
      </PillButton>
    </section>
  );
}
