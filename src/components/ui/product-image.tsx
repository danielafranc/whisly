"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { GiftIcon } from "./icons";
import { toneFor } from "./tone";

type ProductImageProps = {
  src: string | null;
  alt: string;
  /** Texto estable (ej. id del deseo) para elegir el tono del placeholder. */
  seed: string;
  /** Tamaño y forma (alto, ancho, radio): los define quien lo usa. */
  className?: string;
  iconSize?: number;
};

/**
 * Foto de un producto de cualquier tienda. Se usa <img> y no next/image
 * porque los dominios son infinitos. Si no hay foto o falla, muestra un
 * placeholder pastel con un regalo.
 */
export function ProductImage({ src, alt, seed, className, iconSize = 32 }: ProductImageProps) {
  // Guardamos qué src falló: si cambia el src, se vuelve a intentar solo
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div aria-hidden className={cn("grid place-items-center text-ink/70", toneFor(seed), className)}>
        <GiftIcon size={iconSize} strokeWidth={1.2} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={cn("bg-white object-contain", className)}
    />
  );
}
