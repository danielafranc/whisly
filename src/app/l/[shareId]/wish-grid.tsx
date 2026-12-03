"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Heart } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { Sheet } from "@/components/sheet";
import { formatPrice, PRIORITY_LABEL } from "@/lib/format";
import type { SharedItem } from "@/lib/types";
import { ReserveControl, useLocalReservation } from "./reserve-control";

function WishCard({ item, onOpen }: { item: SharedItem; onOpen: () => void }) {
  const localMine = useLocalReservation(item.id);
  const mine = item.reserved_by_me || localMine;
  const taken = !mine && item.reserved_quantity != null && item.reserved_quantity >= item.quantity;
  const price = formatPrice(item.price, item.currency);

  return (
    <button
      onClick={onOpen}
      className="w-full text-left transition-transform duration-300 ease-[var(--ease-spring)] active:scale-[0.97]"
    >
      <div className="relative overflow-hidden rounded-[22px] bg-white shadow-[0_12px_28px_-20px_rgb(122_40_78/0.45)]">
        <ProductImage src={item.image_url} alt={item.title} className={`aspect-[4/5] w-full p-4 transition ${taken ? "opacity-45 grayscale-[40%]" : ""}`} />
        {item.priority === 1 && !taken && (
          <span className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-rose-soft text-rose" title={PRIORITY_LABEL[1]}>
            <Heart size={16} filled strokeWidth={2.2} />
          </span>
        )}
        {(taken || mine) && (
          <span className={`chip absolute bottom-2.5 left-2.5 ${mine ? "bg-mint text-white" : "bg-ink/85 text-white"}`}>
            {mine ? (
              <>
                <Check size={13} strokeWidth={3} /> Lo regalás vos
              </>
            ) : (
              "Reservado"
            )}
          </span>
        )}
      </div>
      <div className="px-1 pt-2">
        {item.store && <p className="truncate text-[12px] font-semibold tracking-wide text-ink-2 uppercase">{item.store}</p>}
        <p className={`line-clamp-2 text-[15px] leading-snug font-semibold ${taken ? "text-ink-2" : ""}`}>{item.title}</p>
        {price && <p className="mt-0.5 text-[15px] text-ink-2">{price}</p>}
      </div>
    </button>
  );
}

export function WishGrid({ items, isOwner, ownerName }: { items: SharedItem[]; isOwner: boolean; ownerName: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const current = items.find((i) => i.id === openId) ?? null;
  const firstName = ownerName.split(" ")[0];

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3.5 gap-y-6">
        {items.map((item) => (
          <li key={item.id}>
            <WishCard item={item} onOpen={() => setOpenId(item.id)} />
          </li>
        ))}
      </ul>

      <Sheet open={Boolean(current)} onClose={() => setOpenId(null)} title={current?.store ?? "Deseo"}>
        {current && (
          <div className="pb-2">
            <div className="relative mx-auto overflow-hidden rounded-[26px] bg-white">
              <ProductImage src={current.image_url} alt={current.title} className="aspect-square w-full p-6" />
              {current.priority === 1 && (
                <span className="chip absolute top-3 left-3 bg-rose text-white">
                  <Heart size={13} filled /> {PRIORITY_LABEL[1]}
                </span>
              )}
            </div>
            <h3 className="title-2 mt-5">{current.title}</h3>
            {formatPrice(current.price, current.currency) && (
              <p className="mt-1 text-[20px] text-ink-2">{formatPrice(current.price, current.currency)}</p>
            )}
            {current.notes && (
              <div className="mt-4 rounded-[18px] rounded-tl-[6px] bg-butter px-4 py-3">
                <p className="text-[13px] font-semibold text-[#8a6a10]">Nota de {firstName}</p>
                <p className="mt-0.5">{current.notes}</p>
              </div>
            )}

            <div className="mt-6 space-y-3">
              {isOwner || current.reserved_quantity == null ? (
                <p className="rounded-[18px] bg-fill p-4 text-center text-[15px] text-ink-2">
                  Es tu lista: las reservas están ocultas para que no se arruine la sorpresa.
                </p>
              ) : (
                <ReserveControl
                  itemId={current.id}
                  quantity={current.quantity}
                  reservedQuantity={current.reserved_quantity}
                  reservedByMe={current.reserved_by_me}
                  ownerName={firstName}
                />
              )}
              {current.url && (
                <a
                  href={current.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="btn-tinted btn-lg w-full"
                >
                  Ver en {current.store ?? "la tienda"} <ArrowUpRight size={18} />
                </a>
              )}
            </div>
          </div>
        )}
      </Sheet>
    </>
  );
}
