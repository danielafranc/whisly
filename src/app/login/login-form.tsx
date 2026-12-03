"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function safeNext(next: string | null) {
  // Solo rutas internas, para evitar open redirects
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

// Supabase devuelve 429 en dos casos distintos: el cooldown por mail ("only request
// this after N seconds") y el límite de mails por hora del proyecto (con el SMTP
// por defecto son poquísimos). Antes los dos decían "esperá un minuto".
function otpErrorMessage(error: { status?: number; message: string }) {
  if (error.status !== 429) return "No pudimos enviar el código. Revisá el mail.";
  const seconds = error.message.match(/after (\d+) seconds?/)?.[1];
  if (seconds) return `Ya te mandamos un código. Podés pedir otro en ${seconds} segundos.`;
  return "Se alcanzó el límite de mails por hora. Probá de nuevo más tarde.";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));

  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent(next)}`,
      },
    });
    setLoading(false);
    if (error) {
      setError(otpErrorMessage(error));
      return;
    }
    setStep("code");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    if (error) {
      setLoading(false);
      setError("El código no es válido o ya venció.");
      return;
    }
    router.replace(next);
    router.refresh();
  }

  if (step === "email") {
    return (
      <form onSubmit={sendCode} className="mt-10 flex flex-1 flex-col">
        <label htmlFor="email" className="field-label">
          Tu mail
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          className="field"
          placeholder="vos@mail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error && <p className="mt-2 ml-1 text-[15px] text-rose">{error}</p>}
        <div className="mt-auto pt-8">
          <button className="btn-primary btn-lg w-full" disabled={loading || !email.trim()}>
            {loading ? "Enviando…" : "Continuar"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={verifyCode} className="mt-10 flex flex-1 flex-col">
      <p className="text-center text-[15px] text-ink-2">
        Mandamos un código a <span className="font-semibold text-ink">{email}</span>
      </p>
      <label htmlFor="code" className="sr-only">
        Código
      </label>
      <input
        id="code"
        required
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]{6,10}"
        maxLength={10}
        className="field mt-4 h-16 text-center font-mono text-[28px] tracking-[0.45em]"
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
        autoFocus
      />
      {error && <p className="mt-2 text-center text-[15px] text-rose">{error}</p>}
      <button
        type="button"
        className="btn-plain mx-auto mt-4 text-[15px]"
        onClick={() => {
          setStep("email");
          setCode("");
          setError(null);
        }}
      >
        Usar otro mail
      </button>
      <div className="mt-auto pt-8">
        <button className="btn-primary btn-lg w-full" disabled={loading || code.length < 6}>
          {loading ? "Verificando…" : "Entrar"}
        </button>
      </div>
    </form>
  );
}
