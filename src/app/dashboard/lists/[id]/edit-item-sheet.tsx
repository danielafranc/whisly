"use client";

import { useActionState, useState, useTransition } from "react";
import { deleteItem, updateItem } from "@/app/actions";
import { ArrowUpRight, TrashIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { Sheet } from "@/components/sheet";
import { SubmitButton } from "@/components/submit-button";
import type { ActionState, Item } from "@/lib/types";
import { ItemFields, type ItemDraft } from "./item-fields";

function toDraft(item: Item): ItemDraft {
  return {
    url: item.url ?? "",
    title: item.title,
    image_url: item.image_url ?? "",
    price: item.price != null ? String(item.price) : "",
    currency: item.currency ?? "ARS",
    store: item.store ?? "",
    notes: item.notes ?? "",
    priority: String(item.priority),
    quantity: String(item.quantity),
  };
}

/** Se monta con key={item.id} para arrancar siempre con los datos del item. */
export function EditItemSheet({ item, onClose }: { item: Item; onClose: () => void }) {
  const [draft, setDraft] = useState(() => toDraft(item));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await updateItem(item.id, prev, fd);
    if (result?.ok) onClose();
    return result;
  }, undefined);

  return (
    <Sheet open onClose={onClose} title="Editar deseo">
      <form action={action}>
        <div className="mb-5 flex flex-col items-center">
          <ProductImage src={draft.image_url || null} alt={item.title} className="h-36 w-36 rounded-[24px] shadow-[0_16px_32px_-20px_rgb(122_40_78/0.5)]" />
          {item.url && (
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn-plain mt-3 gap-1 text-[15px]">
              Ver en {item.store ?? "la tienda"} <ArrowUpRight size={16} />
            </a>
          )}
        </div>
        <ItemFields draft={draft} onChange={setDraft} />
        {state?.error && <p className="mt-4 px-4 text-[15px] text-rose">{state.error}</p>}
        <SubmitButton className="btn-primary btn-lg mt-6 w-full">Guardar cambios</SubmitButton>
      </form>

      <div className="list-group mt-6">
        {confirmDelete ? (
          <div className="row justify-between">
            <span className="text-ink-2">¿Eliminar este deseo?</span>
            <div className="flex gap-2">
              <button className="btn-gray min-h-9 px-4 text-[15px]" onClick={() => setConfirmDelete(false)}>
                No
              </button>
              <button
                className="btn min-h-9 bg-[#ff3b5c] px-4 text-[15px] text-white"
                disabled={deleting}
                onClick={() =>
                  startDelete(async () => {
                    await deleteItem(item.id);
                    onClose();
                  })
                }
              >
                {deleting ? "…" : "Eliminar"}
              </button>
            </div>
          </div>
        ) : (
          <button className="row-tap justify-center text-[#e8304f]" onClick={() => setConfirmDelete(true)}>
            <TrashIcon size={20} /> Eliminar deseo
          </button>
        )}
      </div>
    </Sheet>
  );
}
