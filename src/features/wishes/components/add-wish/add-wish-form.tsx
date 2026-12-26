"use client";

import { useActionState } from "react";
import { FormError } from "@/components/ui/form-message";
import { Plus } from "@/components/ui/icons";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ActionState } from "@/lib/types";
import { addWish } from "../../actions";
import { EMPTY_DRAFT } from "../../lib/draft";
import { WishFormFields } from "../wish-form/wish-form-fields";

/** Formulario "Nuevo deseo". Avisa con `onAdded` cuando se guardó. */
export function AddWishForm({ onAdded }: { onAdded: () => void }) {
  // Cerrar el sheet va en el callback de la acción (no en un efecto)
  const [state, action] = useActionState(async (previous: ActionState, formData: FormData) => {
    const result = await addWish(previous, formData);
    if (result?.ok) onAdded();
    return result;
  }, undefined);

  return (
    <form action={action} className="flex flex-col gap-3.5">
      <WishFormFields
        initial={EMPTY_DRAFT}
        seed="new-wish"
        footer={({ busy }) => (
          <>
            <FormError message={state?.error} />
            <SubmitButton
              size="lg"
              block
              disabled={busy}
              orb={<Plus size={20} strokeWidth={2.2} />}
              pendingLabel="Agregando…"
            >
              Agregar deseo
            </SubmitButton>
          </>
        )}
      />
    </form>
  );
}
