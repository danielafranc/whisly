import { ProductImage } from "@/components/ui/product-image";
import type { SharedItem } from "@/lib/types";
import { ReserveFlow } from "./reserve-flow";
import { StoreLink } from "./store-link";

/** Detalle de un deseo compartido: foto, nombre, detalles, reserva y tienda. */
export function WishDetail({ item, startReserving }: { item: SharedItem; startReserving: boolean }) {
  return (
    <div className="flex flex-col gap-3.5">
      <ProductImage
        src={item.image_url}
        alt={item.title}
        seed={item.id}
        iconSize={72}
        className="aspect-[4/3] w-full rounded-[28px] p-6"
      />
      <h3 className="px-1 text-[22px] leading-tight font-semibold tracking-[-0.01em]">{item.title}</h3>
      {item.notes && (
        <div className="rounded-3xl bg-pearl px-[18px] pt-3.5 pb-3">
          <p className="text-[13px] font-semibold text-ink-2">Detalles</p>
          <p className="mt-1.5 leading-[23px] whitespace-pre-line">{item.notes}</p>
        </div>
      )}
      <ReserveFlow item={item} startReserving={startReserving} />
      {item.url && <StoreLink url={item.url} store={item.store} />}
    </div>
  );
}
