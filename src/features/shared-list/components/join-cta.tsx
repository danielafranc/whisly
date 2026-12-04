import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import { pillClassName } from "@/components/ui/pill/pill-styles";
import { APP_NAME } from "@/lib/env";

/** Cápsula flotante para invitados: "Armá tu wishly" (lleva al login). */
export function JoinCta() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-[max(28px,env(safe-area-inset-bottom))]">
      <Link
        href="/login"
        className={pillClassName({ variant: "glass", size: "lg", orb: true, className: "pointer-events-auto" })}
      >
        Armá tu {APP_NAME.toLowerCase()}
        <span aria-hidden className="grid size-11 place-items-center rounded-full bg-ink text-white">
          <ChevronRight size={18} strokeWidth={2.2} />
        </span>
      </Link>
    </div>
  );
}
