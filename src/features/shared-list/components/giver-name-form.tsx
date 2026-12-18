"use client";

import { useState } from "react";
import { FormError } from "@/components/ui/form-message";
import { Check, PersonIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { PillField } from "@/components/ui/pill-field";
import { readGiverName } from "../lib/reservation-store";

type GiverNameFormProps = {
  onSubmit: (name: string) => void;
  busy: boolean;
  error: string | null;
};

export function GiverNameForm({ onSubmit, busy, error }: GiverNameFormProps) {
  // Only mounted in the browser (inside the sheet), so it can read localStorage here
  const [name, setName] = useState(readGiverName);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(name);
      }}
    >
      <PillField
        tone="pearl"
        label="Tu nombre"
        placeholder="¿Quién lo regala?"
        icon={<PersonIcon size={20} />}
        required
        autoFocus
        maxLength={60}
        autoComplete="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <FormError message={error} />
      <PillButton
        type="submit"
        size="lg"
        block
        orb={<Check size={20} strokeWidth={2.2} />}
        disabled={busy || !name.trim()}
      >
        {busy ? "Reservando…" : "Confirmar"}
      </PillButton>
    </form>
  );
}
