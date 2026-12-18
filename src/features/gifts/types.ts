export type Gift = {
  reservation_id: string;
  item_id: string;
  item_title: string;
  item_image_url: string | null;
  list_share_id: string;
  owner_display_name: string;
  owner_username: string;
};

export type GiftGroup = {
  shareId: string;
  ownerName: string;
  ownerUsername: string;
  gifts: Gift[];
};
