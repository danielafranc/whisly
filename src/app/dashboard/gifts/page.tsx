import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { ChevronRight, GiftIcon } from "@/components/icons";
import { NavBar } from "@/components/nav-bar";
import { ProductImage } from "@/components/product-image";
import { requireProfile } from "@/lib/auth";
import { formatDate, formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Regalos" };

type Gift = {
  reservation_id: string;
  item_title: string;
  item_image_url: string | null;
  item_price: number | null;
  item_currency: string | null;
  item_store: string | null;
  list_title: string;
  list_share_id: string;
  list_event_date: string | null;
  owner_display_name: string;
  owner_username: string;
};

async function Gifts() {
  const { supabase } = await requireProfile();
  const { data } = await supabase.rpc("my_reservations");
  const gifts = (data ?? []) as Gift[];

  // Agrupado por persona/lista, como secciones de una tabla de iOS
  const groups = new Map<string, { head: Gift; items: Gift[] }>();
  for (const g of gifts) {
    const key = g.list_share_id;
    if (!groups.has(key)) groups.set(key, { head: g, items: [] });
    groups.get(key)!.items.push(g);
  }

  return (
    <>
      <NavBar title="Regalos" />
      <h1 className="large-title mt-1">Regalos</h1>
      <p className="mt-0.5 text-ink-2">Lo que reservaste para otras personas.</p>

      {gifts.length === 0 ? (
        <div className="card mt-6 flex flex-col items-center px-6 py-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-lilac-soft text-[#7a5cd6]">
            <GiftIcon size={30} />
          </span>
          <p className="title-2 mt-4">Nada por acá todavía</p>
          <p className="mt-1 text-ink-2">
            Cuando reserves algo de la lista de una amiga con tu cuenta abierta, aparece acá para que no te olvides.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-7">
          {[...groups.values()].map(({ head, items }) => (
            <section key={head.list_share_id}>
              <Link href={`/l/${head.list_share_id}`} className="mb-2 flex items-center gap-3 px-1 active:opacity-70">
                <Avatar name={head.owner_display_name} size={40} ring={false} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">Para {head.owner_display_name.split(" ")[0]}</span>
                  <span className="block truncate text-[15px] text-ink-2">
                    {head.list_title}
                    {head.list_event_date && ` · ${formatDate(head.list_event_date)}`}
                  </span>
                </span>
                <ChevronRight size={18} className="text-ink-3" />
              </Link>
              <ul className="list-group">
                {items.map((g) => (
                  <li key={g.reservation_id} className="row">
                    <ProductImage src={g.item_image_url} alt="" className="h-14 w-14 shrink-0 rounded-[12px] border border-sep" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 leading-snug font-medium">{g.item_title}</span>
                      <span className="block truncate text-[15px] text-ink-2">
                        {[g.item_store, formatPrice(g.item_price, g.item_currency)].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

export default function GiftsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 pt-16">
          <div className="skeleton h-10 w-48" />
          <div className="skeleton h-40" />
        </div>
      }
    >
      <Gifts />
    </Suspense>
  );
}
