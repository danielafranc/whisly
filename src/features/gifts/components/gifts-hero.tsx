import { Avatar } from "@/components/ui/avatar";
import { ChevronRight } from "@/components/ui/icons";
import { PillLink } from "@/components/ui/pill/pill-link";
import { firstName, pluralize } from "@/lib/format";
import type { GiftGroup } from "../types";
import { GiftTiles } from "./gift-tiles";

/** Tarjeta de vidrio con la primera persona: para quién, cuántos regalos y su lista. */
export function GiftsHero({ group }: { group: GiftGroup }) {
  const count = group.gifts.length;
  return (
    <section className="glass relative flex flex-col gap-4 rounded-[32px] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar name={group.ownerName} size={40} />
          <h2 className="truncate text-[22px] font-semibold tracking-[-0.01em]">Para {firstName(group.ownerName)}</h2>
        </div>
        <p className="text-right">
          <span className="block text-[40px] leading-none font-bold tracking-[-0.03em]">{count}</span>
          <span className="mt-1 block text-[13px] text-ink-2">{pluralize(count, "regalo")}</span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-3">
        <GiftTiles gifts={group.gifts} />
        <PillLink href={`/l/${group.shareId}`} orb={<ChevronRight size={18} strokeWidth={2.2} />}>
          Ver deseos
        </PillLink>
      </div>
    </section>
  );
}
