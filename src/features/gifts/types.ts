/** Una fila de la RPC my_reservations (lo que reservé para otras personas). */
export type Gift = {
  reservation_id: string;
  item_id: string;
  item_title: string;
  item_image_url: string | null;
  list_share_id: string;
  owner_display_name: string;
  owner_username: string;
};

/** Regalos agrupados por la lista (persona) a la que pertenecen. */
export type GiftGroup = {
  shareId: string;
  ownerName: string;
  ownerUsername: string;
  gifts: Gift[];
};
