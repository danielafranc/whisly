"use client";

import { useState } from "react";

/**
 * Imagen de producto de cualquier dominio. Se usa <img> y no next/image
 * porque las tiendas son infinitas y no se pueden listar en remotePatterns.
 */
export function ProductImage({
  src,
  alt,
  className = "",
}: {
  src: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-paper-deep text-ink-soft/40 ${className}`}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-1/3 w-1/3" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3" y="8" width="18" height="13" rx="2" />
          <path d="M12 8v13M3 12h18M12 8c-1.5-3-6-4-6-1.5S10 8 12 8Zm0 0c1.5-3 6-4 6-1.5S14 8 12 8Z" />
        </svg>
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
      onError={() => setFailed(true)}
      className={`bg-white object-contain ${className}`}
    />
  );
}
