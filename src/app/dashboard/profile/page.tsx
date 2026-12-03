import type { Metadata } from "next";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { NavBar } from "@/components/nav-bar";
import { requireProfile } from "@/lib/auth";
import { env } from "@/lib/env";
import { ProfileActions } from "./profile-actions";

export const metadata: Metadata = { title: "Perfil" };

async function Profile() {
  const { supabase, profile, user } = await requireProfile();
  const { count } = await supabase
    .from("wishlists")
    .select("id", { count: "exact", head: true })
    .eq("owner_id", profile.id);

  return (
    <>
      <NavBar title="Perfil" />
      <div className="mt-4 flex flex-col items-center text-center">
        <Avatar name={profile.display_name} size={96} />
        <h1 className="title-2 mt-3">{profile.display_name}</h1>
        <p className="text-ink-2">@{profile.username}</p>
        {profile.bio && <p className="mt-2 max-w-xs">{profile.bio}</p>}
        <p className="mt-2 text-[15px] text-ink-2">{count === 1 ? "1 lista" : `${count ?? 0} listas`}</p>
      </div>
      <ProfileActions profile={profile} email={user.email ?? ""} fallbackOrigin={env.siteUrl} />
    </>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center gap-3 pt-20">
          <div className="skeleton h-24 w-24 rounded-full" />
          <div className="skeleton h-6 w-40" />
          <div className="skeleton mt-6 h-40 w-full" />
        </div>
      }
    >
      <Profile />
    </Suspense>
  );
}
