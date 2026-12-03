import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { CalendarIcon, PencilIcon } from "@/components/icons";
import { Bow } from "@/components/logo";
import { PublicHeader } from "@/components/public-header";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import type { SharedWishlist } from "@/lib/types";
import { WishGrid } from "./wish-grid";

const SHARE_ID_RE = /^[0-9a-f]{12}$/;

async function getList(shareId: string) {
  if (!SHARE_ID_RE.test(shareId)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_shared_wishlist", { p_share_id: shareId });
  return data as SharedWishlist | null;
}

/** "Faltan 12 días" / "¡Es hoy!" / null si ya pasó */
function countdown(date: string | null) {
  if (!date) return null;
  const [y, m, d] = date.split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(y, m - 1, d).getTime() - today.getTime()) / 86_400_000);
  if (days < 0) return null;
  if (days === 0) return "¡Es hoy!";
  if (days === 1) return "Es mañana";
  return `Faltan ${days} días`;
}

export async function generateMetadata({ params }: PageProps<"/l/[shareId]">): Promise<Metadata> {
  const { shareId } = await params;
  const data = await getList(shareId);
  if (!data) return { title: "Lista no encontrada", robots: { index: false } };

  const title = `${data.wishlist.title} · ${data.owner.display_name}`;
  const description =
    data.wishlist.description ??
    `La wishlist de ${data.owner.display_name}: ${data.items.length} cosas que le encantaría recibir.`;
  return {
    title,
    description,
    // Las listas "con link" no se indexan en buscadores
    robots: data.wishlist.visibility === "public" ? undefined : { index: false, follow: false },
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

async function SharedList({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const data = await getList(shareId);
  if (!data) notFound();

  const { wishlist, owner, items, is_owner } = data;
  const date = formatDate(wishlist.event_date);
  const left = countdown(wishlist.event_date);

  return (
    <>
      {is_owner && (
        <div className="mt-4 flex items-center gap-3 rounded-[20px] bg-ink p-3 pl-4 text-[15px] text-white">
          <p className="flex-1">Así la ven tus invitados. Las reservas están ocultas para vos.</p>
          <Link href={`/dashboard/lists/${wishlist.id}`} className="btn min-h-10 bg-white/15 px-4 text-[15px] text-white">
            <PencilIcon size={16} /> Editar
          </Link>
        </div>
      )}

      <section className="flex flex-col items-center pt-8 pb-8 text-center">
        <Link href={`/u/${owner.username}`} className="flex flex-col items-center active:opacity-80">
          <Avatar name={owner.display_name} size={84} />
          <span className="mt-2 text-[15px] text-ink-2">
            {owner.display_name} · @{owner.username}
          </span>
        </Link>
        <h1 className="serif-soft mt-4 text-[44px] leading-[1.02] font-semibold">{wishlist.title}</h1>
        {(wishlist.occasion || date) && (
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {wishlist.occasion && <span className="chip bg-rose-soft text-rose-deep">{wishlist.occasion}</span>}
            {date && (
              <span className="chip bg-white text-ink-2">
                <CalendarIcon size={13} /> {date}
              </span>
            )}
            {left && <span className="chip bg-butter text-[#8a6a10]">{left}</span>}
          </div>
        )}
        {wishlist.description && <p className="mt-4 max-w-sm text-ink-2">{wishlist.description}</p>}
      </section>

      {items.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-10 text-center">
          <Bow className="h-12 w-12 opacity-60" />
          <p className="mt-3 text-ink-2">Esta lista todavía está vacía.</p>
        </div>
      ) : (
        <WishGrid items={items} isOwner={is_owner} ownerName={owner.display_name} />
      )}

      {!is_owner && (
        <div className="card mt-12 flex flex-col items-center bg-gradient-to-br from-rose-soft via-white to-lilac-soft px-6 py-8 text-center">
          <Bow className="h-10 w-10" />
          <p className="serif-soft mt-2 text-[26px] font-semibold">¿Y tu wishlist?</p>
          <p className="mt-1 text-ink-2">Armala en un minuto con links de cualquier tienda.</p>
          <Link href="/login" className="btn-primary btn-lg mt-5">
            Crear la mía gratis
          </Link>
        </div>
      )}
    </>
  );
}

export default function SharedListPage({ params }: PageProps<"/l/[shareId]">) {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <Suspense
          fallback={
            <div className="flex flex-col items-center gap-4 pt-8">
              <div className="skeleton h-[96px] w-[96px] rounded-full" />
              <div className="skeleton h-12 w-64" />
              <div className="mt-6 grid w-full grid-cols-2 gap-3.5">
                <div className="skeleton aspect-[4/5] rounded-[22px]" />
                <div className="skeleton aspect-[4/5] rounded-[22px]" />
              </div>
            </div>
          }
        >
          <SharedList params={params} />
        </Suspense>
      </main>
    </>
  );
}
