"use client";

import { useRef, useState } from "react";

/** Distancia (px) que hay que arrastrar hacia abajo para cerrar. */
const DISMISS_DISTANCE = 110;

/**
 * Gesto de "deslizar hacia abajo para cerrar" de los sheets de iOS.
 * Devuelve los handlers para la zona de arrastre y el estilo del panel.
 */
export function useDragToDismiss(onDismiss: () => void) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef<number | null>(null);

  const handlers = {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      // Los botones de la cabecera (cerrar) siguen funcionando con un toque
      if ((event.target as HTMLElement).closest("button")) return;
      startY.current = event.clientY;
      setDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      if (startY.current == null) return;
      setOffset(Math.max(0, event.clientY - startY.current));
    },
    onPointerUp() {
      if (offset > DISMISS_DISTANCE) onDismiss();
      startY.current = null;
      setDragging(false);
      setOffset(0);
    },
  };

  const style: React.CSSProperties = {
    transform: offset ? `translateY(${offset}px)` : undefined,
    transition: dragging ? "none" : "transform 300ms var(--ease-ios)",
  };

  return { handlers: { ...handlers, onPointerCancel: handlers.onPointerUp }, style };
}
