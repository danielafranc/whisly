"use client";

import { useState } from "react";
import { FormError } from "@/components/ui/form-message";
import { ChevronRight, KeyIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { PillField } from "@/components/ui/pill-field";

const MIN_CODE_LENGTH = 6;

type CodeStepProps = {
  onSubmit: (code: string) => void;
  pending: boolean;
  error: string | null;
};

/** Paso 2 del ingreso: el código que llegó por mail. */
export function CodeStep({ onSubmit, pending, error }: CodeStepProps) {
  const [code, setCode] = useState("");

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(code);
      }}
    >
      <PillField
        name="code"
        label="Código"
        placeholder="Código del mail"
        icon={<KeyIcon size={20} />}
        required
        autoFocus
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]{6,10}"
        maxLength={10}
        className="[&_input]:tracking-[0.2em]"
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
      />
      <FormError message={error} />
      <PillButton
        type="submit"
        size="lg"
        block
        className="mt-2.5"
        orb={<ChevronRight size={20} strokeWidth={2.2} />}
        disabled={pending || code.length < MIN_CODE_LENGTH}
      >
        {pending ? "Verificando…" : "Entrar"}
      </PillButton>
    </form>
  );
}
