import type { Metadata } from "next";
import { Suspense } from "react";
import { DecorOrb } from "@/components/brand/decor-orb";
import { ScreenHeader } from "@/components/layout/screen-header";
import { EmptyGifts } from "@/features/gifts/components/empty-gifts";
import { GiftSection } from "@/features/gifts/components/gift-section";
import { GiftsHero } from "@/features/gifts/components/gifts-hero";
import { getMyGiftGroups } from "@/features/gifts/data/my-gifts";
import { requireProfile } from "@/lib/auth";

export const metadata: Metadata = { title: "Regalos" };

async function Gifts() {
  const { supabase } = await requireProfile();
  const [featured, ...others] = await getMyGiftGroups(supabase);

  if (!featured) return <EmptyGifts />;
  return (
    <div className="flex flex-col gap-5">
      <GiftsHero group={featured} />
      {others.map((group) => (
        <GiftSection key={group.shareId} group={group} />
      ))}
    </div>
  );
}

export default function GiftsPage() {
  return (
    <>
      <DecorOrb className="top-[150px] right-0 size-[150px]" />
      <ScreenHeader title="Regalos" />
      <div className="relative mt-4">
        <Suspense fallback={<div aria-hidden className="skeleton h-[180px] rounded-[32px]" />}>
          <Gifts />
        </Suspense>
      </div>
    </>
  );
}
