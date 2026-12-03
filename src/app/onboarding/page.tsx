import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Bow } from "@/components/logo";
import { createClient } from "@/lib/supabase/server";
import { OnboardingForm } from "./onboarding-form";

export const metadata: Metadata = { title: "Tu perfil" };

async function Gate() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");
  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile) redirect("/dashboard");
  return <OnboardingForm />;
}

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pt-[max(3.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-col items-center text-center">
        <Bow className="h-14 w-14 animate-pop" />
        <h1 className="serif-soft mt-4 text-[36px] leading-tight font-semibold">¿Cómo te llamás?</h1>
        <p className="mt-2 text-ink-2">Tu usuario es tu ID: va a estar en el link de tus listas.</p>
      </div>
      <Suspense fallback={<div className="skeleton mt-10 h-48" />}>
        <Gate />
      </Suspense>
    </main>
  );
}
