import { GiftBox } from "@/components/brand/gift-box";

/** Estado vacío de Regalos: todavía no reservaste nada con tu cuenta. */
export function EmptyGifts() {
  return (
    <section className="card relative flex flex-col items-center rounded-[32px] px-6 pt-4 pb-7 text-center">
      <GiftBox className="h-36 w-auto" />
      <p className="serif-soft mt-1 text-[26px] leading-tight">Nada por acá todavía</p>
    </section>
  );
}
