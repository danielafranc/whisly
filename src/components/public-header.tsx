import Link from "next/link";
import { Logo } from "./logo";

/** Barra superior flotante (cápsula de vidrio) para páginas públicas. */
export function PublicHeader({ cta = { href: "/login", label: "Crear la mía" } }: { cta?: { href: string; label: string } }) {
  return (
    <header className="sticky top-0 z-30 px-4 pt-[max(0.625rem,env(safe-area-inset-top))]">
      <div className="glass mx-auto flex h-14 max-w-xl items-center justify-between rounded-full pr-1.5 pl-3">
        <Logo />
        <Link href={cta.href} className="btn-primary min-h-11 px-4 text-[15px]">
          {cta.label}
        </Link>
      </div>
    </header>
  );
}
