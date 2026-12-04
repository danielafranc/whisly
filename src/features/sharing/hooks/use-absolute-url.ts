"use client";

import { useSyncExternalStore } from "react";
import { env } from "@/lib/env";

const noopSubscribe = () => () => {};

/**
 * Convierte una ruta en URL absoluta con el dominio real del navegador.
 * En el servidor (y al hidratar) usa NEXT_PUBLIC_SITE_URL, sin desajustes.
 */
export function useAbsoluteUrl(path: string) {
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => env.siteUrl,
  );
  return `${origin}${path}`;
}
