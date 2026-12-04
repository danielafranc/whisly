"use client";

import { useRef, useState } from "react";
import { applyMetadata, normalizeUrl } from "../lib/draft";
import type { WishDraft } from "../types";
import { useProductLookup } from "./use-product-lookup";

/**
 * Estado del formulario de un deseo: los campos, la lectura del link y el
 * aviso cuando la tienda no deja leer el producto.
 */
export function useWishDraft(initial: WishDraft) {
  const [draft, setDraft] = useState(initial);
  const [notice, setNotice] = useState<string | null>(null);
  const lastLookedUpUrl = useRef(initial.url);
  const { loading, lookup } = useProductLookup();

  function setField(field: keyof WishDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  /** Lee el producto si el texto es un link nuevo. */
  async function lookupLink(text: string) {
    const url = normalizeUrl(text);
    if (!url) {
      setNotice(text.trim() ? "Eso no parece un link." : null);
      return;
    }
    setField("url", url);
    if (url === lastLookedUpUrl.current) return;
    lastLookedUpUrl.current = url;

    const result = await lookup(url);
    if (!result) return;
    if (!result.ok) {
      setNotice(result.error);
      return;
    }
    setDraft((current) => applyMetadata(current, result.meta));
    setNotice(result.meta.title ? null : "La tienda no nos dejó leer el producto. Escribí el nombre.");
  }

  return { draft, setField, lookupLink, loading, notice };
}
