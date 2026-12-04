"use client";

import { Sheet } from "@/components/ui/sheet/sheet";
import type { Wish } from "../../types";
import { DeleteWishButton } from "./delete-wish-button";
import { EditWishForm } from "./edit-wish-form";

/** Sheet para editar o borrar un deseo. `wish` null = cerrado. */
export function EditWishSheet({ wish, onClose }: { wish: Wish | null; onClose: () => void }) {
  return (
    <Sheet open={wish !== null} onClose={onClose} title="Editar deseo">
      {wish && (
        <div className="flex flex-col gap-3">
          {/* key: si se abre otro deseo, el formulario arranca de cero */}
          <EditWishForm key={wish.id} wish={wish} onSaved={onClose} />
          <DeleteWishButton key={`delete-${wish.id}`} wishId={wish.id} onDeleted={onClose} />
        </div>
      )}
    </Sheet>
  );
}
