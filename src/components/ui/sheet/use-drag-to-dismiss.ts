"use client";

import { useRef, useState } from "react";

const DISMISS_DISTANCE = 110;

export function useDragToDismiss(onDismiss: () => void) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef<number | null>(null);

  const handlers = {
    onPointerDown(event: React.PointerEvent<HTMLElement>) {
      // Taps on header buttons (close) must not start a drag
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
