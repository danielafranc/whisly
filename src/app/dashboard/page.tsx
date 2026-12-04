import type { Metadata } from "next";
import { Suspense } from "react";
import { DecorOrb } from "@/components/brand/decor-orb";
import { ScreenHeader } from "@/components/layout/screen-header";
import { ProfileAvatarLink } from "@/features/profile/components/profile-avatar-link";
import { EmptyWishes } from "@/features/wishes/components/empty-wishes";
import { WishGrid } from "@/features/wishes/components/wish-grid";
import { WishesHero } from "@/features/wishes/components/wishes-hero";
import { WishesSkeleton } from "@/features/wishes/components/wishes-skeleton";
import { getMyWishlist } from "@/features/wishes/data/my-wishes";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Mis deseos" };

async function MyWishes() {
  const { supabase, profile } = await requireProfile();
  const { wishes } = await getMyWishlist(supabase, profile.id);

  return (
    <>
      <ScreenHeader title="Mis deseos" trailing={<ProfileAvatarLink name={profile.display_name} />} />
      <div className="relative mt-4 flex flex-col gap-4">
        <WishesHero count={wishes.length} username={profile.username} displayName={profile.display_name} />
        {wishes.length === 0 ? <EmptyWishes /> : <WishGrid wishes={wishes} />}
      </div>
    </>
  );
}

export default function MyWishesPage() {
  return (
    <>
      <DecorOrb className="top-24 right-5 size-30" />
      <Suspense
        fallback={
          <>
            <ScreenHeader title="Mis deseos" />
            <WishesSkeleton />
          </>
        }
      >
        <MyWishes />
      </Suspense>
    </>
  );
}
