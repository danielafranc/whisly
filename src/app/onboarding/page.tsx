import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { OnboardingCard } from "@/features/onboarding/components/onboarding-card";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Tu perfil" };

/** Solo para quien tiene sesión y todavía no creó su perfil. */
async function OnboardingGate() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
  if (profile) redirect("/dashboard");

  return <OnboardingCard />;
}

export default function OnboardingPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<div className="skeleton h-[300px] rounded-[36px]" />}>
        <OnboardingGate />
      </Suspense>
    </AuthLayout>
  );
}
