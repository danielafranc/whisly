import { ProductImage } from "@/components/ui/product-image";
import { cn } from "@/lib/cn";
import type { Gift } from "../types";

const MAX_TILES = 3;

/** Fotos superpuestas de los primeros regalos (como una pila). */
export function GiftTiles({ gifts }: { gifts: Gift[] }) {
  return (
    <div aria-hidden className="flex">
      {gifts.slice(0, MAX_TILES).map((gift, index) => (
        <ProductImage
          key={gift.reservation_id}
          src={gift.item_image_url}
          alt=""
          seed={gift.item_id}
          iconSize={24}
          className={cn("size-[52px] shrink-0 rounded-[17px] border-[3px] border-white p-0.5", index > 0 && "-ml-2.5")}
        />
      ))}
    </div>
  );
}
