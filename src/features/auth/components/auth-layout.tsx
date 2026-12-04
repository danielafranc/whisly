import Link from "next/link";
import { GiftBox } from "@/components/brand/gift-box";
import { Wordmark } from "@/components/brand/wordmark";
import { APP_NAME } from "@/lib/env";

/**
 * Pantalla de marca para login y onboarding: logo arriba, la caja de
 * regalo en el medio y la tarjeta (children) abajo.
 */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(64px,env(safe-area-inset-top))] pb-[max(28px,env(safe-area-inset-bottom))]">
      <header className="flex justify-center">
        <Link href="/" aria-label={APP_NAME}>
          <Wordmark size="lg" />
        </Link>
      </header>
      <div className="flex flex-1 items-center justify-center py-4">
        <GiftBox className="h-[min(312px,36dvh)] w-auto" />
      </div>
      {children}
    </main>
  );
}
