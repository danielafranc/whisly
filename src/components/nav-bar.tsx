"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft } from "./icons";

/**
 * Barra de navegación iOS 26: botones de vidrio flotando sobre el contenido,
 * y el título chico aparece recién cuando el título grande sale de pantalla.
 */
export function NavBar({
  back,
  title,
  trailing,
}: {
  back?: { href: string; label: string };
  title?: string;
  trailing?: React.ReactNode;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="sticky top-0 z-30 -mx-4 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
      {/* Efecto de borde al scrollear: degradado + blur que se desvanece */}
      <div
        className={`pointer-events-none absolute inset-0 -bottom-4 transition-opacity duration-300 ${scrolled ? "opacity-100" : "opacity-0"}`}
        style={{
          background: "linear-gradient(to bottom, rgb(255 245 248 / 0.92) 40%, rgb(255 245 248 / 0))",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          maskImage: "linear-gradient(to bottom, black 55%, transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, black 55%, transparent)",
        }}
      />
      <div className="relative grid h-11 grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex">
          {back && (
            <Link href={back.href} className="glass btn h-11 min-h-0 gap-0.5 pr-4 pl-2 text-[17px] font-medium text-ink" aria-label={`Volver a ${back.label}`}>
              <ChevronLeft size={22} strokeWidth={2.4} />
              <span className="max-w-[8rem] truncate">{back.label}</span>
            </Link>
          )}
        </div>
        <p
          className={`max-w-[50vw] truncate text-[17px] font-semibold transition-all duration-300 ${scrolled && title ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}
          aria-hidden={!scrolled}
        >
          {title}
        </p>
        <div className="flex justify-end gap-2">{trailing}</div>
      </div>
    </div>
  );
}

/** Botón circular de vidrio para la nav bar */
export function GlassIconButton({
  label,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button {...rest} aria-label={label} title={label} className="glass icon-btn text-ink">
      {children}
    </button>
  );
}
