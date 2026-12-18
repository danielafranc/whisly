"use client";

import { createPortal } from "react-dom";
import { Check } from "./icons";
import { Orb } from "./orb";

export const TOAST_DURATION_MS = 2400;

export function Toast({ open, children }: { open: boolean; children: React.ReactNode }) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-0 z-60 flex justify-center px-5 pt-[max(14px,env(safe-area-inset-top))]"
    >
      <div className="glass-night flex animate-toast-in items-center gap-2.5 rounded-full py-1.5 pr-5 pl-1.5 text-[15px] font-semibold text-white">
        <Orb size={32}>
          <Check size={16} strokeWidth={2.4} />
        </Orb>
        {children}
      </div>
    </div>,
    document.body,
  );
}
