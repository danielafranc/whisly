import { Avatar } from "@/components/ui/avatar";
import { firstName } from "@/lib/format";
import type { GiftGroup } from "../types";
import { GiftRow } from "./gift-row";

/** Regalos para una persona: encabezado "Para X" + sus regalos. */
export function GiftSection({ group }: { group: GiftGroup }) {
  return (
    <section className="relative">
      <h2 className="flex h-9 items-center gap-2.5 px-1 text-base font-semibold">
        <Avatar name={group.ownerName} size={32} />
        Para {firstName(group.ownerName)}
      </h2>
      <ul className="card mt-2.5 overflow-hidden rounded-3xl py-0.5">
        {group.gifts.map((gift) => (
          <GiftRow key={gift.reservation_id} gift={gift} />
        ))}
      </ul>
    </section>
  );
}
