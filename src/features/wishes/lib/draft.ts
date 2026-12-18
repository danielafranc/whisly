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

/** Image, price and store follow the new link even when missing; the title is kept unless the store sent one. */
export function applyMetadata(
  draft: WishDraft,
  meta: ProductMetadata,
  { keepImage = false }: { keepImage?: boolean } = {},
): WishDraft {
  return {
    ...draft,
    url: meta.url,
    title: meta.title ?? draft.title,
    image_url: keepImage ? draft.image_url : (meta.image ?? ""),
    price: meta.price != null ? String(meta.price) : "",
    currency: meta.currency ?? "",
    store: meta.store ?? "",
  };
}

export type LookupOutcome = { foundTitle: boolean; blocked: boolean };

export function lookupNotice(
  outcome: LookupOutcome | null,
  draft: Pick<WishDraft, "title" | "image_url">,
): string | null {
  if (!outcome) return null;
  const needsName = !outcome.foundTitle && !draft.title.trim();
  const needsPhoto = !draft.image_url;

  if (needsName || outcome.blocked) {
    const ask = needsName ? "Escribí el nombre" : "Revisá el nombre";
    return `La tienda no nos dejó leer el producto. ${ask}${needsPhoto ? " y subí una foto" : ""}.`;
  }
  return needsPhoto ? "No encontramos la foto. Subí una." : null;
}

export function extractUrl(text: string) {
  return text.match(/https?:\/\/[^\s]+/i)?.[0] ?? null;
}

export function normalizeUrl(text: string) {
  const value = text.trim();
  const found = extractUrl(value);
  if (found) return found;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(value) ? `https://${value}` : null;
}
