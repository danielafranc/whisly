export type Visibility = "public" | "unlisted" | "private";

export type Profile = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
};

export type Wishlist = {
  id: string;
  owner_id: string;
  share_id: string;
  title: string;
  description: string | null;
  occasion: string | null;
  event_date: string | null;
  visibility: Visibility;
  created_at: string;
  updated_at: string;
};

export type Item = {
  id: string;
  wishlist_id: string;
  url: string | null;
  title: string;
  image_url: string | null;
  price: number | null;
  currency: string | null;
  store: string | null;
  notes: string | null;
  priority: 1 | 2 | 3;
  quantity: number;
  position: number;
  created_at: string;
  updated_at: string;
};

/** Lo que devuelve la RPC get_shared_wishlist */
export type SharedItem = Pick<
  Item,
  "id" | "url" | "title" | "image_url" | "price" | "currency" | "store" | "notes" | "priority" | "quantity"
> & {
  /** null cuando quien mira es la dueña (no se arruina la sorpresa) */
  reserved_quantity: number | null;
  reserved_by_me: boolean;
};

export type SharedWishlist = {
  is_owner: boolean;
  wishlist: Pick<
    Wishlist,
    "id" | "share_id" | "title" | "description" | "occasion" | "event_date" | "visibility" | "updated_at"
  >;
  owner: Pick<Profile, "username" | "display_name" | "avatar_url">;
  items: SharedItem[];
};

export type ProductMetadata = {
  url: string;
  title: string | null;
  image: string | null;
  price: number | null;
  currency: string | null;
  store: string | null;
};

export type ActionState = { error?: string; ok?: boolean } | undefined;
