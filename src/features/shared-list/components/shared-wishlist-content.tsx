import type { SharedItem } from "@/lib/types";
import { EmptySharedList } from "./empty-shared-list";
import { JoinCta } from "./join-cta";
import { OwnerHero } from "./owner-hero";
import { OwnerNotice } from "./owner-notice";
import { SharedWishList } from "./shared-wish-list";

type SharedWishlistContentProps = {
  owner: { display_name: string; username: string };
  items: SharedItem[];
  isOwner: boolean;
};

/** Contenido de una lista compartida (por link o por perfil). */
export function SharedWishlistContent({ owner, items, isOwner }: SharedWishlistContentProps) {
  return (
    <>
      {isOwner && <OwnerNotice />}
      <OwnerHero displayName={owner.display_name} username={owner.username} />
      {items.length === 0 ? <EmptySharedList /> : <SharedWishList items={items} />}
      {!isOwner && <JoinCta />}
    </>
  );
}
