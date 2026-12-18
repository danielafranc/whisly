"use client";

import { useSearchParams } from "next/navigation";
import { PillButton } from "@/components/ui/pill/pill-button";
import { useOtpSignIn } from "../hooks/use-otp-sign-in";
import { safeNext } from "../lib/safe-next";
import { AuthCard } from "./auth-card";
import { CodeStep } from "./code-step";
import { EmailStep } from "./email-step";

/**
 * Ingreso: conecta el flujo de código por mail con sus dos pasos.
 * Lee ?next= de la URL: debe ir dentro de <Suspense>.
 */
export function LoginCard() {
  const next = safeNext(useSearchParams().get("next"));
  const signIn = useOtpSignIn(next);

  return (
    <AuthCard
      title="Ingresá"
      action={
        signIn.step === "code" && (
          <PillButton variant="outline" size="sm" onClick={signIn.changeEmail}>
            Cambiar mail
          </PillButton>
        )
      }
    >
      {signIn.step === "email" ? (
        <EmailStep
          email={signIn.email}
          onEmailChange={signIn.setEmail}
          onSubmit={signIn.sendCode}
          pending={signIn.pending}
          error={signIn.error}
        />
      ) : (
        <CodeStep
          email={signIn.email.trim()}
          onSubmit={signIn.verifyCode}
          pending={signIn.pending}
          error={signIn.error}
        />
      )}
    </AuthCard>
  );
}
