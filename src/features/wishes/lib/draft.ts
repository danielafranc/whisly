import type { ProductMetadata } from "@/lib/types";
import type { Wish, WishDraft } from "../types";

export const EMPTY_DRAFT: WishDraft = {
  url: "",
  title: "",
  image_url: "",
  price: "",
  currency: "",
  store: "",
  notes: "",
};

/** Formulario precargado con un deseo existente (para editar). */
export function draftFromWish(wish: Wish): WishDraft {
  return {
    url: wish.url ?? "",
    title: wish.title,
    image_url: wish.image_url ?? "",
    price: wish.price != null ? String(wish.price) : "",
    currency: wish.currency ?? "",
    store: wish.store ?? "",
    notes: wish.notes ?? "",
  };
}

/**
 * Aplica lo que se leyó de la tienda. La foto y los datos de compra son del
 * producto nuevo (aunque falten); el nombre solo se pisa si la tienda lo
 * dio, y los detalles de la persona nunca se tocan.
 */
export function applyMetadata(draft: WishDraft, meta: ProductMetadata): WishDraft {
  return {
    ...draft,
    url: meta.url,
    title: meta.title ?? draft.title,
    image_url: meta.image ?? "",
    price: meta.price != null ? String(meta.price) : "",
    currency: meta.currency ?? "",
    store: meta.store ?? "",
  };
}

/** Primera URL http(s) dentro de un texto (al compartir desde apps viene con texto). */
export function extractUrl(text: string) {
  return text.match(/https?:\/\/[^\s]+/i)?.[0] ?? null;
}

/**
 * Normaliza lo que se escribió en el campo de link: extrae la URL, o le
 * agrega https:// si es un dominio sin protocolo ("zara.com/ar/..."). null
 * si no parece un link.
 */
export function normalizeUrl(text: string) {
  const value = text.trim();
  const found = extractUrl(value);
  if (found) return found;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(value) ? `https://${value}` : null;
}
