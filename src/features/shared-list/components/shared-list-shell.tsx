import Link from "next/link";
import { DecorOrb } from "@/components/brand/decor-orb";
import { Wordmark } from "@/components/brand/wordmark";
import { ScrollEdge } from "@/components/layout/scroll-edge";
import { APP_NAME } from "@/lib/env";

/** Marco de las páginas públicas (lista compartida): logo chico arriba. */
export function SharedListShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Before <main> so the floating JoinCta (same z-index) stays on top */}
      <ScrollEdge edge="top" />
      <ScrollEdge edge="bottom" />
      <main className="relative mx-auto w-full max-w-xl flex-1 overflow-x-clip px-5 pt-[max(56px,env(safe-area-inset-top))] pb-36">
        <DecorOrb className="top-24 right-0 size-[140px] shadow-[0_30px_60px_rgb(214_110_150/0.3)]" />
        <header className="relative flex h-8 justify-center">
          <Link href="/" aria-label={APP_NAME}>
            <Wordmark size="sm" />
          </Link>
        </header>
        <div className="relative mt-[18px] flex flex-col gap-3.5">{children}</div>
      </main>
    </>
  );
}
