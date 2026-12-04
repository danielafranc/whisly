import Link from "next/link";
import { ProductImage } from "@/components/ui/product-image";
import type { Gift } from "../types";

/** Un regalo reservado: foto + nombre; lleva a la lista de esa persona. */
export function GiftRow({ gift }: { gift: Gift }) {
  return (
    <li className="relative before:absolute before:top-0 before:right-0 before:left-20 before:h-px before:bg-sep first:before:hidden">
      <Link href={`/l/${gift.list_share_id}`} className="flex items-center gap-3 px-3 py-2.5 active:bg-fill">
        <ProductImage
          src={gift.item_image_url}
          alt=""
          seed={gift.item_id}
          iconSize={28}
          className="size-14 shrink-0 rounded-[14px] p-1"
        />
        <span className="line-clamp-2 min-w-0 flex-1 text-base leading-5 font-semibold">{gift.item_title}</span>
      </Link>
    </li>
  );
}
