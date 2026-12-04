import { ShareButton } from "@/features/sharing/components/share-button";
import { profilePath } from "@/features/sharing/lib/urls";
import { pluralize } from "@/lib/format";

/** Resumen de vidrio arriba de la grilla: cuántos deseos hay + Compartir. */
export function WishesHero({ count, username, displayName }: { count: number; username: string; displayName: string }) {
  return (
    <section className="glass relative flex items-center justify-between gap-3 rounded-[32px] py-[18px] pr-[18px] pl-[22px]">
      <p className="flex items-baseline gap-2">
        <span className="text-[40px] leading-none font-bold tracking-[-0.03em]">{count}</span>
        <span className="text-[15px] text-ink-2">{pluralize(count, "deseo")}</span>
      </p>
      <ShareButton path={profilePath(username)} title={`Los deseos de ${displayName}`} />
    </section>
  );
}
