import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { LoginCard } from "@/features/auth/components/login-card";

export const metadata: Metadata = { title: "Ingresar" };

export default function LoginPage() {
  return (
    <AuthLayout>
      {/* LoginCard lee ?next= de la URL */}
      <Suspense fallback={<div className="skeleton h-[230px] rounded-[36px]" />}>
        <LoginCard />
      </Suspense>
    </AuthLayout>
  );
}
