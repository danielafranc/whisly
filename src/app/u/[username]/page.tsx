import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPublicProfile, getWishlistByUsername } from "@/features/shared-list/data/shared-wishlist";
import { SharedListShell } from "@/features/shared-list/components/shared-list-shell";
import { SharedListSkeleton } from "@/features/shared-list/components/shared-list-skeleton";
import { SharedWishlistContent } from "@/features/shared-list/components/shared-wishlist-content";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPublicProfile(await createClient(), username);
  if (!profile) return { title: "Perfil no encontrado", robots: { index: false } };

  const title = `Los deseos de ${profile.display_name} (@${profile.username})`;
  return {
    title,
    openGraph: { title, type: "profile" },
    twitter: { card: "summary_large_image", title },
  };
}

/** El link que se comparte: el perfil muestra la lista única de la persona. */
async function ProfileWishlist({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const data = await getWishlistByUsername(await createClient(), username);
  if (!data) notFound();

  return (
    <SharedWishlistContent
      owner={data.profile}
      items={data.list?.items ?? []}
      isOwner={data.list?.is_owner ?? false}
    />
  );
}

export default function ProfileWishlistPage({ params }: PageProps<"/u/[username]">) {
  return (
    <SharedListShell>
      <Suspense fallback={<SharedListSkeleton />}>
        <ProfileWishlist params={params} />
      </Suspense>
    </SharedListShell>
  );
}
