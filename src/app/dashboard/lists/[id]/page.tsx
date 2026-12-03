import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireProfile } from "@/lib/auth";
import { env } from "@/lib/env";
import type { Item, Wishlist } from "@/lib/types";
import { ListEditor } from "./list-editor";

const UUID_RE = /^[0-9a-f-]{36}$/i;

async function ListScreen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const { supabase, profile } = await requireProfile();
  const { data: list } = await supabase
    .from("wishlists")
    .select("*")
    .eq("id", id)
    .eq("owner_id", profile.id)
    .maybeSingle<Wishlist>();
  if (!list) notFound();

  const { data: itemsData } = await supabase
    .from("items")
    .select("*")
    .eq("wishlist_id", list.id)
    .order("priority", { ascending: true })
    .order("position", { ascending: false });

  return (
    <ListEditor
      list={list}
      items={(itemsData ?? []) as Item[]}
      username={profile.username}
      fallbackOrigin={env.siteUrl}
    />
  );
}

export default function ListPage({ params }: PageProps<"/dashboard/lists/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 pt-16">
          <div className="skeleton h-6 w-40" />
          <div className="skeleton h-10 w-64" />
          <div className="skeleton h-14" />
          <div className="skeleton h-64" />
        </div>
      }
    >
      <ListScreen params={params} />
    </Suspense>
  );
}
