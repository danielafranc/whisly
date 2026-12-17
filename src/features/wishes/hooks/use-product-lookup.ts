"use client";

import { useCallback, useRef, useState } from "react";
import type { ProductMetadata } from "@/lib/types";

/** `blocked`: la tienda mostró una página anti-bot, lo que hay salió del link. */
export type LookupResult = { ok: true; meta: ProductMetadata; blocked: boolean } | { ok: false; error: string };

/** Lee foto, nombre y precio de un link de producto vía /api/metadata. */
export function useProductLookup() {
  const [loading, setLoading] = useState(false);
  // Si se pegan dos links seguidos, solo vale la respuesta del último
  const latestRequest = useRef(0);

  const lookup = useCallback(async (url: string): Promise<LookupResult | null> => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    try {
      const response = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);
      const data = (await response.json()) as Partial<ProductMetadata> & { error?: string; blocked?: boolean };
      if (requestId !== latestRequest.current) return null;
      if (!response.ok) return { ok: false, error: data.error ?? "No pudimos leer ese link." };
      return {
        ok: true,
        meta: {
          url: data.url ?? url,
          title: data.title ?? null,
          image: data.image ?? null,
          price: data.price ?? null,
          currency: data.currency ?? null,
          store: data.store ?? null,
        },
        blocked: data.blocked === true,
      };
    } catch {
      if (requestId !== latestRequest.current) return null;
      return { ok: false, error: "No pudimos leer ese link. Escribí el nombre a mano." };
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, []);

  return { loading, lookup };
}
