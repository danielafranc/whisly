import { ProductImage } from "@/components/ui/product-image";
import type { Wish } from "../types";

/** Tarjeta de un deseo en la grilla: foto + nombre. Tocarla abre la edición. */
export function WishCard({ wish, onSelect }: { wish: Wish; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="card pressable flex w-full flex-col gap-2.5 rounded-[26px] p-2 pb-3.5 text-left"
    >
      <ProductImage
        src={wish.image_url}
        alt=""
        seed={wish.id}
        iconSize={56}
        className="h-[150px] w-full rounded-[20px] p-2"
      />
      <span className="line-clamp-2 min-h-[38px] px-1.5 text-[15px] leading-[19px] font-semibold">{wish.title}</span>
    </button>
  );
}
