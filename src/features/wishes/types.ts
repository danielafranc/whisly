import type { Item } from "@/lib/types";

/** Un deseo tal como lo ve y edita su dueña. */
export type Wish = Pick<Item, "id" | "url" | "title" | "image_url" | "price" | "currency" | "store" | "notes">;

/**
 * Lo que se está escribiendo en el formulario de agregar/editar.
 * Todo es string porque viaja en un <form>; price/currency/store vienen de
 * la tienda y no se muestran, pero se guardan.
 */
export type WishDraft = {
  url: string;
  title: string;
  image_url: string;
  price: string;
  currency: string;
  store: string;
  notes: string;
};
