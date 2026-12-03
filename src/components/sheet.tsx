"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { XMark } from "./icons";

/**
 * Sheet modal estilo iOS: sube desde abajo en el celular (con "grabber" y
 * gesto de arrastrar para cerrar) y aparece centrado en pantallas grandes.
 * Cierre: X arriba a la izquierda, tocar afuera, Escape o deslizar hacia abajo.
 */
export function Sheet({
  open,
  onClose,
  title,
  trailing,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const onPointerDown = (e: React.PointerEvent) => {
    startY.current = e.clientY;
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (startY.current == null) return;
    setDrag(Math.max(0, e.clientY - startY.current));
  };
  const onPointerUp = () => {
    if (drag > 110) onClose();
    startY.current = null;
    setDragging(false);
    setDrag(0);
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <button
        aria-label="Cerrar"
        className="absolute inset-0 animate-fade-in bg-[#2a1720]/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className="relative flex max-h-[92dvh] w-full animate-sheet-up flex-col rounded-t-[30px] bg-blush shadow-2xl sm:max-w-lg sm:animate-pop sm:rounded-[30px]"
        style={{
          transform: drag ? `translateY(${drag}px)` : undefined,
          transition: dragging ? "none" : "transform 300ms var(--ease-ios)",
        }}
      >
        <div
          className="touch-none px-4 pt-2 pb-2"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="mx-auto mb-2 h-[5px] w-9 rounded-full bg-ink-3/50 sm:hidden" />
          <div className="grid grid-cols-[44px_1fr_auto] items-center gap-2">
            <button onClick={onClose} className="icon-btn bg-fill text-ink-2" aria-label="Cerrar">
              <XMark size={18} strokeWidth={2.4} />
            </button>
            <h2 className="truncate text-center text-[17px] font-semibold">{title}</h2>
            <div className="flex min-w-[44px] justify-end">{trailing}</div>
          </div>
        </div>
        <div className="overflow-y-auto overscroll-contain px-4 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
