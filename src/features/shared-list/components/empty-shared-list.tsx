import { GiftBox } from "@/components/brand/gift-box";

/** Lista compartida sin deseos todavía. */
export function EmptySharedList() {
  return (
    <section className="card flex flex-col items-center rounded-[28px] px-6 pt-4 pb-7 text-center">
      <GiftBox className="h-36 w-auto" />
      <p className="serif-soft mt-1 text-[26px] leading-tight">Todavía no hay deseos</p>
    </section>
  );
}
