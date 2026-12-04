import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSharedWishlist } from "@/features/shared-list/data/shared-wishlist";
import { SharedListShell } from "@/features/shared-list/components/shared-list-shell";
import { SharedListSkeleton } from "@/features/shared-list/components/shared-list-skeleton";
import { SharedWishlistContent } from "@/features/shared-list/components/shared-wishlist-content";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/l/[shareId]">): Promise<Metadata> {
  const { shareId } = await params;
  const data = await getSharedWishlist(await createClient(), shareId);
  if (!data) return { title: "Lista no encontrada", robots: { index: false } };

  const title = `Los deseos de ${data.owner.display_name}`;
  return {
    title,
    // Las listas "con link" no se indexan en buscadores
    robots: data.wishlist.visibility === "public" ? undefined : { index: false, follow: false },
    openGraph: { title, type: "website" },
    twitter: { card: "summary_large_image", title },
  };
}

async function SharedList({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  const data = await getSharedWishlist(await createClient(), shareId);
  if (!data) notFound();

  return <SharedWishlistContent owner={data.owner} items={data.items} isOwner={data.is_owner} />;
}

export default function SharedListPage({ params }: PageProps<"/l/[shareId]">) {
  return (
    <SharedListShell>
      <Suspense fallback={<SharedListSkeleton />}>
        <SharedList params={params} />
      </Suspense>
    </SharedListShell>
  );
}
