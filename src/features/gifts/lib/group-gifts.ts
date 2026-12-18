import type { Gift, GiftGroup } from "../types";

/** Keeps the RPC's order (event date, then newest reservation). */
export function groupGiftsByPerson(gifts: readonly Gift[]): GiftGroup[] {
  const groups = new Map<string, GiftGroup>();
  for (const gift of gifts) {
    let group = groups.get(gift.list_share_id);
    if (!group) {
      group = {
        shareId: gift.list_share_id,
        ownerName: gift.owner_display_name,
        ownerUsername: gift.owner_username,
        gifts: [],
      };
      groups.set(gift.list_share_id, group);
    }
    group.gifts.push(gift);
  }
  return [...groups.values()];
}
