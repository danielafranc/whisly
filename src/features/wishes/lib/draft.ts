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
 * dio, y los detalles de la persona nunca se tocan. Con `keepImage` (la
 * persona subió su propia foto) la foto no se toca.
 */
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

// Spaces at the ends don't count: the server trims them, so saving would change nothing
export function draftChanged(initial: WishDraft, draft: WishDraft) {
  return (Object.keys(initial) as (keyof WishDraft)[]).some((field) => initial[field].trim() !== draft[field].trim());
}

/** Qué pasó al leer el link (se guarda; el aviso se calcula con el formulario actual). */
export type LookupOutcome = { foundTitle: boolean; blocked: boolean };

/**
 * Aviso debajo del link: pide lo que falta. Se recalcula en cada render, así
 * desaparece a medida que la persona escribe el nombre o sube la foto. Si la
 * tienda bloqueó, el nombre salió del link y conviene revisarlo.
 */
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
