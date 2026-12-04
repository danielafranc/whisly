import { describe, expect, it } from "vitest";
import { pickDefaultWishlist, type WishlistSummary } from "../pick-default-wishlist";

const list = (id: string, visibility: WishlistSummary["visibility"], created_at: string): WishlistSummary => ({
  id,
  share_id: `${id}00000000000`.slice(0, 12),
  visibility,
  created_at,
});

describe("pickDefaultWishlist", () => {
  it("null si la persona no tiene listas", () => {
    expect(pickDefaultWishlist([])).toBeNull();
  });

  it("elige la pública más antigua aunque haya privadas más viejas", () => {
    const lists = [
      list("c", "public", "2026-03-01T00:00:00Z"),
      list("a", "private", "2026-01-01T00:00:00Z"),
      list("b", "public", "2026-02-01T00:00:00Z"),
    ];
    expect(pickDefaultWishlist(lists)?.id).toBe("b");
  });

  it("si ninguna es pública, la más antigua", () => {
    const lists = [list("b", "unlisted", "2026-02-01T00:00:00Z"), list("a", "private", "2026-01-01T00:00:00Z")];
    expect(pickDefaultWishlist(lists)?.id).toBe("a");
  });
});
