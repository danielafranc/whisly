import type { Metadata } from "next";
import { Suspense } from "react";
import { DecorOrb } from "@/components/brand/decor-orb";
import { getMyGifts } from "@/features/gifts/data/my-gifts";
import { ProfileHeader } from "@/features/profile/components/profile-header";
import { ProfileLinkCard } from "@/features/profile/components/profile-link-card";
import { SettingsList } from "@/features/profile/components/settings-list";
import { StatCard } from "@/features/profile/components/stat-card";
import { countMyWishes } from "@/features/wishes/data/my-wishes";
import { requireProfile } from "@/lib/auth";
import { pluralize } from "@/lib/format";

export const metadata: Metadata = { title: "Perfil" };

async function Profile() {
  const { supabase, profile } = await requireProfile();
  const [wishes, gifts] = await Promise.all([countMyWishes(supabase, profile.id), getMyGifts(supabase)]);

  return (
    <>
      <ProfileHeader displayName={profile.display_name} username={profile.username} />
      <div className="relative mt-6 flex flex-col gap-4">
        <ProfileLinkCard
          username={profile.username}
          displayName={profile.display_name}
          shareId={wishes.wishlist?.share_id ?? null}
        />
        <div className="grid grid-cols-2 gap-2.5">
          <StatCard value={wishes.count} label={pluralize(wishes.count, "deseo")} />
          <StatCard value={gifts.length} label={pluralize(gifts.length, "regalo")} />
        </div>
        <SettingsList displayName={profile.display_name} />
      </div>
    </>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-hidden className="flex flex-col items-center gap-3">
      <div className="skeleton size-[104px] rounded-full" />
      <div className="skeleton h-8 w-40" />
      <div className="skeleton mt-6 h-[148px] w-full rounded-[32px]" />
      <div className="skeleton h-[180px] w-full rounded-[26px]" />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <>
      <DecorOrb className="top-[296px] -left-7.5 size-[150px]" />
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile />
      </Suspense>
    </>
  );
}
