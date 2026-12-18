"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { GiftIcon } from "./icons";
import { toneFor } from "./tone";

type ProductImageProps = {
  src: string | null;
  alt: string;
  seed: string;
  className?: string;
  iconSize?: number;
};

/** Plain <img>, not next/image: product photos come from any domain. */
export function ProductImage({ src, alt, seed, className, iconSize = 32 }: ProductImageProps) {
  // Remember which src failed, so a new src retries on its own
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
