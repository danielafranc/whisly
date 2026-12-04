import { Wordmark } from "@/components/brand/wordmark";
import { PillLink } from "@/components/ui/pill/pill-link";

/** Barra superior de la portada: logo + Entrar. */
export function LandingHeader() {
  return (
    <header className="sticky top-0 z-30 px-4 pt-[max(10px,env(safe-area-inset-top))]">
      <div className="glass mx-auto flex h-14 max-w-xl items-center justify-between rounded-full pr-1.5 pl-4">
        <Wordmark size="sm" />
        <PillLink href="/login" size="sm">
          Entrar
        </PillLink>
      </div>
    </header>
  );
}
