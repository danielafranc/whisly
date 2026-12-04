"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/form-message";
import { Check, PersonIcon } from "@/components/ui/icons";
import { PillField } from "@/components/ui/pill-field";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/lib/types";
import { updateProfile } from "../actions";

/** Cambiar el nombre visible (el @usuario es el ID y no se edita). */
export function EditProfileForm({ displayName, onSaved }: { displayName: string; onSaved: () => void }) {
  const [state, action] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await updateProfile(previous, formData);
    if (result?.ok) onSaved();
    return result;
  }, undefined);

  return (
    <form action={action} className="flex flex-col gap-3.5">
      <PillField
        tone="pearl"
        name="display_name"
        label="Nombre"
        placeholder="Tu nombre"
        icon={<PersonIcon size={20} />}
        required
        maxLength={60}
        autoComplete="name"
        defaultValue={displayName}
      />
      <FormError message={state?.error} />
      <SubmitButton size="lg" block orb={<Check size={20} strokeWidth={2.2} />}>
        Guardar
      </SubmitButton>
    </form>
  );
}
