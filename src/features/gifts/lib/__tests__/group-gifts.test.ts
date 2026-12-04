import { describe, expect, it } from "vitest";
import type { Gift } from "../../types";
import { groupGiftsByPerson } from "../group-gifts";

const gift = (id: string, shareId: string, owner: string): Gift => ({
  reservation_id: id,
  item_id: `item-${id}`,
  item_title: `Regalo ${id}`,
  item_image_url: null,
  list_share_id: shareId,
  owner_display_name: owner,
  owner_username: owner.toLowerCase(),
});

describe("groupGiftsByPerson", () => {
  it("agrupa por lista respetando el orden de llegada", () => {
    const groups = groupGiftsByPerson([
      gift("1", "aaaaaaaaaaaa", "Sofi"),
      gift("2", "bbbbbbbbbbbb", "Mati"),
      gift("3", "aaaaaaaaaaaa", "Sofi"),
    ]);
    expect(groups.map((g) => g.ownerName)).toEqual(["Sofi", "Mati"]);
    expect(groups[0].gifts.map((g) => g.reservation_id)).toEqual(["1", "3"]);
    expect(groups[1]).toMatchObject({ shareId: "bbbbbbbbbbbb", ownerUsername: "mati" });
  });

  it("sin regalos, sin grupos", () => {
    expect(groupGiftsByPerson([])).toEqual([]);
  });
});
