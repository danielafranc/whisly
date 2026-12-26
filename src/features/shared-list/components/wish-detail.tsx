import { ProductImage } from "@/components/ui/product-image";
import { formatPrice } from "@/lib/format";
import type { SharedItem } from "@/lib/types";
import { ReserveFlow } from "./reserve-flow";
import { StoreLink } from "./store-link";

/** Detalle de un deseo compartido: foto, nombre, precio, detalles, reserva y tienda. */
export function WishDetail({ item }: { item: SharedItem }) {
  const price = formatPrice(item.price, item.currency);

  return (
    <div className="flex flex-col gap-3.5">
      <ProductImage
        src={item.image_url}
        alt={item.title}
        seed={item.id}
        iconSize={72}
        className="aspect-[4/3] w-full rounded-[28px] p-6"
      />
      <div className="flex flex-col gap-1 px-1">
        <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.01em]">{item.title}</h3>
        {price && <p className="text-[19px] leading-6 font-bold tabular-nums">{price}</p>}
      </div>
      {item.notes && (
        <div className="rounded-3xl bg-pearl px-[18px] pt-3.5 pb-3">
          <p className="text-[13px] font-semibold text-ink-2">Detalles</p>
          <p className="mt-1.5 leading-[23px] whitespace-pre-line">{item.notes}</p>
        </div>
      )}
      <ReserveFlow item={item} />
      {item.url && <StoreLink url={item.url} store={item.store} />}
    </div>
  );
}
