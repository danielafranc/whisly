import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { ListCover } from "@/components/list-cover";
import { Bow } from "@/components/logo";
import { PublicHeader } from "@/components/public-header";
import { createClient } from "@/lib/supabase/server";
import { formatDate, USERNAME_RE } from "@/lib/format";
import type { Profile, Wishlist } from "@/lib/types";

type ListRow = Pick<Wishlist, "id" | "share_id" | "title" | "occasion" | "event_date"> & {
  items: { image_url: string | null; priority: number }[];
};

async function getProfile(username: string) {
  const u = decodeURIComponent(username).toLowerCase();
  if (!USERNAME_RE.test(u)) return null;
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url")
    .eq("username", u)
    .maybeSingle<Profile>();
  return profile ? { supabase, profile } : null;
}

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const res = await getProfile(username);
  if (!res) return { title: "Perfil no encontrado" };
  return {
    title: `${res.profile.display_name} (@${res.profile.username})`,
    description: res.profile.bio ?? `Las wishlists de ${res.profile.display_name}.`,
  };
}

async function ProfileView({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const res = await getProfile(username);
  if (!res) notFound();
  const { supabase, profile } = res;

  // RLS ya filtra: otros solo ven las públicas. Filtramos explícito por si
  // la dueña mira su propio perfil (ella vería también las privadas).
  const { data } = await supabase
    .from("wishlists")
    .select("id, share_id, title, occasion, event_date, items(image_url, priority)")
    .eq("owner_id", profile.id)
    .eq("visibility", "public")
    .order("updated_at", { ascending: false });
  const lists = (data ?? []) as ListRow[];

  return (
    <>
      <section className="flex flex-col items-center pt-8 text-center">
        <Avatar name={profile.display_name} size={96} />
        <h1 className="serif-soft mt-3 text-[34px] leading-tight font-semibold">{profile.display_name}</h1>
        <p className="text-ink-2">@{profile.username}</p>
        {profile.bio && <p className="mt-3 max-w-xs">{profile.bio}</p>}
      </section>

      <p className="section-label mt-10">{lists.length === 1 ? "1 lista" : `${lists.length} listas`}</p>
      {lists.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-10 text-center">
          <Bow className="h-12 w-12 opacity-60" />
          <p className="mt-3 text-ink-2">Todavía no hay listas públicas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-6">
          {lists.map((l) => {
            const images = [...l.items]
              .sort((a, b) => a.priority - b.priority)
              .map((i) => i.image_url)
              .filter((x): x is string => Boolean(x));
            const meta = [l.occasion, formatDate(l.event_date)].filter(Boolean).join(" · ");
            return (
              <ListCover
                key={l.id}
                href={`/l/${l.share_id}`}
                id={l.id}
                title={l.title}
                subtitle={meta || `${l.items.length} deseos`}
                images={images}
              />
            );
          })}
        </div>
      )}
    </>
  );
}

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-12">
        <Suspense
          fallback={
            <div className="flex flex-col items-center gap-3 pt-8">
              <div className="skeleton h-[108px] w-[108px] rounded-full" />
              <div className="skeleton h-8 w-48" />
            </div>
          }
        >
          <ProfileView params={params} />
        </Suspense>
      </main>
    </>
  );
}
