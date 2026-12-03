import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Bow } from "@/components/logo";
import { ChevronLeft } from "@/components/icons";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <Link href="/" className="glass icon-btn -ml-1 text-ink" aria-label="Volver">
        <ChevronLeft size={22} strokeWidth={2.4} />
      </Link>
      <div className="mt-10 flex flex-col items-center text-center">
        <span className="flex h-20 w-20 animate-pop items-center justify-center rounded-[24px] bg-white shadow-[0_16px_32px_-16px_rgb(204_51_105/0.5)]">
          <Bow className="h-12 w-12" />
        </span>
        <h1 className="serif-soft mt-6 text-[40px] leading-none font-semibold">Hola</h1>
        <p className="mt-3 text-ink-2">Entrá o creá tu cuenta. Te mandamos un código por mail, sin contraseñas.</p>
      </div>
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
