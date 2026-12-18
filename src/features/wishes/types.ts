import type { Item } from "@/lib/types";

export type Wish = Pick<Item, "id" | "url" | "title" | "image_url" | "price" | "currency" | "store" | "notes">;

export type WishDraft = {
  url: string;
  title: string;
  image_url: string;
  price: string;
  currency: string;
  store: string;
  notes: string;
};
