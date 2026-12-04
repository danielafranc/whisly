import { GiftBox } from "@/components/brand/gift-box";
import { PillLink } from "@/components/ui/pill/pill-link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <GiftBox className="h-44 w-auto" />
      <h1 className="serif-soft mt-2 text-[34px] leading-tight">No encontramos esto</h1>
      <PillLink href="/" size="lg" className="mt-8">
        Ir al inicio
      </PillLink>
    </main>
  );
}
