"use client";

import { useId } from "react";
import { createPortal } from "react-dom";
import { XMark } from "../icons";
import { IconButton } from "../icon-button";
import { useBodyScrollLock } from "./use-body-scroll-lock";
import { useDragToDismiss } from "./use-drag-to-dismiss";
import { useEscapeKey } from "./use-escape-key";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

/**
 * Sheet flotante estilo iOS 26: panel de vidrio separado de los bordes que
 * sube desde abajo (centrado en pantallas grandes).
 * Cierre: X arriba a la izquierda, tocar afuera, Escape o deslizar hacia abajo.
 * El contenido se monta solo mientras está abierto, así cada apertura
 * arranca con el estado limpio.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const titleId = useId();
  const drag = useDragToDismiss(onClose);
  useBodyScrollLock(open);
  useEscapeKey(open, onClose);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-6"
    >
      <button
        type="button"
        aria-label="Cerrar"
        tabIndex={-1}
        className="absolute inset-0 animate-fade-in bg-ink/25"
        onClick={onClose}
      />
      <div
        className="relative flex max-h-[calc(100dvh-1rem)] w-full max-w-lg animate-sheet-up flex-col rounded-[40px] bg-white/90 shadow-[0_-10px_40px_rgb(24_22_29/0.12)] backdrop-blur-[30px] backdrop-saturate-[1.7] sm:animate-pop"
        style={drag.style}
      >
        <header className="touch-none px-4 pt-2" {...drag.handlers}>
          <div aria-hidden className="mx-auto h-[5px] w-9 rounded-full bg-ink/15" />
          <div className="mt-3 grid grid-cols-[44px_1fr_44px] items-center">
            <IconButton label="Cerrar" onClick={onClose}>
              <XMark size={18} strokeWidth={2.2} />
            </IconButton>
            <h2 id={titleId} className="truncate text-center text-[17px] font-semibold">
              {title}
            </h2>
          </div>
        </header>
        <div className="overflow-y-auto overscroll-contain px-4 pt-3.5 pb-[max(18px,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
