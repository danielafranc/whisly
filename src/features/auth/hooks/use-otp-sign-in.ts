"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export type SignInStep = "email" | "code";

/**
 * Ingreso sin contraseña: se pide un código al mail (crea la cuenta si no
 * existe) y después se verifica. Al entrar, navega a `next`.
 */
export function useOtpSignIn(next: string) {
  const router = useRouter();
  const [step, setStep] = useState<SignInStep>("email");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode() {
    setPending(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`,
      },
    });
    setPending(false);
    if (error) {
      setError(
        error.status === 429
          ? "Pediste muchos códigos seguidos. Esperá un minuto."
          : "No pudimos enviar el código. Revisá el mail.",
      );
      return;
    }
    setStep("code");
  }

  async function verifyCode(code: string) {
    setPending(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setPending(false);
      setError("El código no es válido o ya venció.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  function changeEmail() {
    setStep("email");
    setError(null);
  }

  return { step, email, setEmail, pending, error, sendCode, verifyCode, changeEmail };
}
