import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { ListCover } from "@/components/list-cover";
import { NavBar } from "@/components/nav-bar";
import { requireProfile } from "@/lib/auth";
import { formatDate, VISIBILITY_LABEL } from "@/lib/format";
import type { Wishlist } from "@/lib/types";
import { NewListSheet } from "./new-list-form";

export const metadata: Metadata = { title: "Mis listas" };

type ListRow = Pick<Wishlist, "id" | "title" | "visibility" | "event_date" | "occasion"> & {
  items: { image_url: string | null; priority: number }[];
};

async function Lists() {
  const { supabase, profile } = await requireProfile();
  const { data } = await supabase
    .from("wishlists")
    .select("id, title, visibility, event_date, occasion, items(image_url, priority)")
    .eq("owner_id", profile.id)
    .order("updated_at", { ascending: false });
  const lists = (data ?? []) as ListRow[];

  return (
    <>
      <NavBar
        title="Mis listas"
        trailing={
          <Link href="/dashboard/profile" aria-label="Perfil" className="rounded-full transition-transform active:scale-95">
            <Avatar name={profile.display_name} size={38} ring={false} />
          </Link>
        }
      />
      <h1 className="large-title mt-1">Mis listas</h1>
      <p className="mt-0.5 text-ink-2">Hola, {profile.display_name.split(" ")[0]}</p>

      {lists.length === 0 ? (
        <div className="mt-6">
          <NewListSheet emptyState />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6">
          {lists.map((l) => {
            const images = [...l.items]
              .sort((a, b) => a.priority - b.priority)
              .map((i) => i.image_url)
              .filter((x): x is string => Boolean(x));
            const n = l.items.length;
            const meta = l.event_date ? formatDate(l.event_date) : VISIBILITY_LABEL[l.visibility].label;
            return (
              <ListCover
                key={l.id}
                href={`/dashboard/lists/${l.id}`}
                id={l.id}
                title={l.title}
                subtitle={`${n === 1 ? "1 deseo" : `${n} deseos`} · ${meta}`}
                images={images}
              />
            );
          })}
          <NewListSheet />
        </div>
      )}
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="pt-16">
          <div className="skeleton h-10 w-56" />
          <div className="mt-6 grid grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="skeleton aspect-square rounded-[22px]" />
            ))}
          </div>
        </div>
      }
    >
      <Lists />
    </Suspense>
  );
}
