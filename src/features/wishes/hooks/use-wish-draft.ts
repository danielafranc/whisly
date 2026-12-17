"use client";

import { useRef, useState } from "react";
import { env } from "@/lib/env";
import { applyMetadata, lookupNotice, normalizeUrl, type LookupOutcome } from "../lib/draft";
import { photoPathFromUrl } from "../lib/photo";
import type { WishDraft } from "../types";
import { usePhotoUpload } from "./use-photo-upload";
import { useProductLookup } from "./use-product-lookup";

/**
 * Estado del formulario de un deseo: los campos, la lectura del link, la
 * foto propia y el aviso de lo que falta cuando la tienda no deja leer el
 * producto.
 */
export function useWishDraft(initial: WishDraft) {
  const [draft, setDraft] = useState(initial);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<LookupOutcome | null>(null);
  const lastLookedUpUrl = useRef(initial.url);
  const { loading, lookup } = useProductLookup();
  const photo = usePhotoUpload();

  function setField(field: keyof WishDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  /** Lee el producto si el texto es un link nuevo. */
  async function lookupLink(text: string) {
    const url = normalizeUrl(text);
    if (!url) {
      setLinkError(text.trim() ? "Eso no parece un link." : null);
      return;
    }
    setField("url", url);
    if (url === lastLookedUpUrl.current) return;
    lastLookedUpUrl.current = url;
    setLinkError(null);

    const result = await lookup(url);
    if (!result) return;
    if (!result.ok) {
      setOutcome(null);
      setLinkError(result.error);
      return;
    }
    // Una foto que subió la persona gana siempre a la de la tienda
    setDraft((current) =>
      applyMetadata(current, result.meta, { keepImage: photoPathFromUrl(current.image_url, env.supabaseUrl) !== null }),
    );
    setOutcome({ foundTitle: result.meta.title !== null, blocked: result.blocked });
  }

  async function pickPhoto(file: File) {
    const url = await photo.upload(file);
    if (url) setField("image_url", url);
  }

  return {
    draft,
    setField,
    lookupLink,
    pickPhoto,
    busy: loading || photo.uploading,
    notice: photo.error ?? linkError ?? lookupNotice(outcome, draft),
  };
}
