"use client";

import { useState, useTransition } from "react";
import { FormError } from "@/components/ui/form-message";
import { TrashIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { deleteWish } from "../../actions";

/**
 * Borrar un deseo en dos toques: el primero pide confirmación, el segundo
 * borra. Evita el confirm() nativo y los borrados accidentales.
 */
export function DeleteWishButton({ wishId, onDeleted }: { wishId: string; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClick() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    startTransition(async () => {
      const result = await deleteWish(wishId);
      if (result?.ok) onDeleted();
      else setError(result?.error ?? "No pudimos borrar el deseo.");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={pending}
        className={cn(
          "pressable flex h-14 w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold",
          confirming ? "bg-danger text-white" : "bg-danger-soft text-danger",
        )}
      >
        <TrashIcon size={20} />
        {pending ? "Borrando…" : confirming ? "Sí, borrar" : "Borrar deseo"}
      </button>
      <FormError message={error} />
    </div>
  );
}
