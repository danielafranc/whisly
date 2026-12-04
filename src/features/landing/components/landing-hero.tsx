import { GiftBox } from "@/components/brand/gift-box";
import { ChevronRight } from "@/components/ui/icons";
import { PillLink } from "@/components/ui/pill/pill-link";
import { APP_NAME } from "@/lib/env";

/** Portada: promesa de la app, caja de regalo y llamado a crear la lista. */
export function LandingHero() {
  return (
    <section className="relative flex flex-col items-center pt-10 text-center">
      <h1 className="serif-soft max-w-md text-[48px] leading-[1.02] md:text-[64px]">
        Todo lo que querés, en un solo link.
      </h1>
      <GiftBox className="mt-4 h-[min(300px,38dvh)] w-auto" />
      <PillLink href="/login" size="lg" orb={<ChevronRight size={20} strokeWidth={2.2} />} className="mt-2">
        Crear mi {APP_NAME.toLowerCase()}
      </PillLink>
    </section>
  );
}
