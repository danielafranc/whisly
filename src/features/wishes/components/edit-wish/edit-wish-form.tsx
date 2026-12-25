"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/form-message";
import { Check } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/lib/types";
import { updateWish } from "../../actions";
import { draftFromWish } from "../../lib/draft";
import type { Wish } from "../../types";
import { WishFormFields } from "../wish-form/wish-form-fields";

/** Formulario "Editar deseo". Avisa con `onSaved` cuando se guardó. */
export function EditWishForm({ wish, onSaved }: { wish: Wish; onSaved: () => void }) {
  const [state, action] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await updateWish(wish.id, previous, formData);
    if (result?.ok) onSaved();
    return result;
  }, undefined);

  return (
    <form action={action} className="flex flex-col gap-3.5">
      <WishFormFields
        initial={draftFromWish(wish)}
        seed={wish.id}
        footer={({ busy, changed }) => (
          <>
            <FormError message={state?.error} />
            <SubmitButton size="lg" block disabled={busy || !changed} orb={<Check size={20} strokeWidth={2.2} />}>
              Guardar
            </SubmitButton>
          </>
        )}
      />
    </form>
  );
}
