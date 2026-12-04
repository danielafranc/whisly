"use client";

import { useActionState, useState } from "react";
import { FormError } from "@/components/ui/form-message";
import { Check, ChevronRight, PersonIcon } from "@/components/ui/icons";
import { PillField } from "@/components/ui/pill-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { AuthCard } from "@/features/auth/components/auth-card";
import { createProfile } from "@/features/profile/actions";
import { useUsernameAvailability } from "../hooks/use-username-availability";
import { suggestUsername } from "../lib/slugify";
import { UsernameHint } from "./username-hint";

/** Alta del perfil: nombre visible + @usuario (sugerido desde el nombre). */
export function OnboardingCard() {
  const [state, action] = useActionState(createProfile, undefined);
  const [name, setName] = useState("");
  const [typedUsername, setTypedUsername] = useState<string | null>(null);

  // Se sugiere a partir del nombre hasta que la persona lo edita
  const username = typedUsername ?? suggestUsername(name);
  const availability = useUsernameAvailability(username);

  return (
    <AuthCard title="¿Cómo te llamás?">
      <form action={action} className="flex flex-col gap-3">
        <PillField
          name="display_name"
          label="Nombre"
          placeholder="Tu nombre"
          icon={<PersonIcon size={20} />}
          required
          maxLength={60}
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <PillField
          name="username"
          label="Usuario"
          placeholder="usuario"
          icon={<span className="text-[17px] font-semibold">@</span>}
          required
          maxLength={30}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={username}
          onChange={(event) => setTypedUsername(event.target.value.toLowerCase().replace(/\s/g, ""))}
          trailing={
            availability === "free" ? (
              <Check size={20} strokeWidth={2.4} className="mr-3 shrink-0 text-reserved-ink" />
            ) : undefined
          }
        />
        <UsernameHint availability={availability} />
        <FormError message={state?.error} />
        <SubmitButton
          size="lg"
          block
          orb={<ChevronRight size={20} strokeWidth={2.2} />}
          pendingLabel="Creando…"
          disabled={availability === "taken" || availability === "invalid"}
        >
          Continuar
        </SubmitButton>
      </form>
    </AuthCard>
  );
}
