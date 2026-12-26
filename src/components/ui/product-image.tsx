"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { GiftIcon } from "./icons";
import { toneFor } from "./tone";

type Fit = "contain" | "cover";

const FIT_CLASSES: Record<Fit, string> = {
  contain: "bg-white object-contain",
  cover: "object-cover",
};

type ProductImageProps = {
  src: string | null;
  alt: string;
  /** Texto estable (ej. id del deseo) para elegir el tono del placeholder. */
  seed: string;
  /** Tamaño y forma (alto, ancho, radio): los define quien lo usa. */
  className?: string;
  iconSize?: number;
  fit?: Fit;
  placeholderLabel?: string;
  placeholderClassName?: string;
};

/**
 * Foto de un producto de cualquier tienda. Se usa <img> y no next/image
 * porque los dominios son infinitos. Si no hay foto o falla, muestra un
 * placeholder pastel con un regalo.
 */
export function ProductImage({
  src,
  alt,
  seed,
  className,
  iconSize = 32,
  fit = "contain",
  placeholderLabel,
  placeholderClassName,
}: ProductImageProps) {
  // Guardamos qué src falló: si cambia el src, se vuelve a intentar solo
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        aria-hidden
        className={cn(
          "flex flex-col items-center justify-center gap-1.5 text-ink/70",
          toneFor(seed),
          className,
          placeholderClassName,
        )}
      >
        <GiftIcon size={iconSize} strokeWidth={1.2} />
        {placeholderLabel && <span className="text-xs font-medium text-ink-2">{placeholderLabel}</span>}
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
      className={cn(FIT_CLASSES[fit], className)}
    />
  );
}
