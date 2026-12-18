import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginCard } from "@/features/auth/components/login-card";

export const metadata: Metadata = { title: "Ingresar" };

export default function LoginPage() {
  return (
    <AuthLayout>
      {/* LoginCard reads ?next= from the URL, so it needs Suspense */}
      <Suspense fallback={<div className="skeleton h-[230px] rounded-[36px]" />}>
        <LoginCard />
      </Suspense>
    </AuthLayout>
  );
}
