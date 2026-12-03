"use client";

import { useActionState, useState, useTransition } from "react";
import { deleteList, updateList } from "@/app/actions";
import { TrashIcon } from "@/components/icons";
import { Sheet } from "@/components/sheet";
import { SubmitButton } from "@/components/submit-button";
import type { ActionState, Wishlist } from "@/lib/types";

const inputCls = "min-w-0 flex-1 bg-transparent py-1 text-right outline-none placeholder:text-ink-3";

export function SettingsSheet({ list, open, onClose }: { list: Wishlist; open: boolean; onClose: () => void }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, startDelete] = useTransition();
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await updateList(list.id, prev, fd);
    if (result?.ok) onClose();
    return result;
  }, undefined);

  return (
    <Sheet open={open} onClose={onClose} title="Editar lista">
      <form action={action} className="space-y-6">
        <input type="hidden" name="visibility" value={list.visibility} />
        <div className="list-group">
          <label className="row">
            <span className="sr-only">Nombre</span>
            <input
              name="title"
              required
              maxLength={80}
              defaultValue={list.title}
              className="min-w-0 flex-1 bg-transparent py-1.5 text-[20px] font-semibold outline-none"
            />
          </label>
        </div>
        <div className="list-group">
          <label className="row">
            <span className="font-medium">Ocasión</span>
            <input name="occasion" maxLength={40} defaultValue={list.occasion ?? ""} className={inputCls} placeholder="Cumpleaños" />
          </label>
          <label className="row">
            <span className="flex-1 font-medium">Fecha</span>
            <input name="event_date" type="date" defaultValue={list.event_date ?? ""} className="rounded-lg bg-fill px-2 py-1 text-rose outline-none" />
          </label>
        </div>
        <div>
          <p className="section-label">Mensaje para tus invitados</p>
          <div className="list-group">
            <label className="row">
              <span className="sr-only">Mensaje</span>
              <textarea
                name="description"
                rows={3}
                maxLength={500}
                defaultValue={list.description ?? ""}
                className="min-w-0 flex-1 resize-none bg-transparent py-1 outline-none placeholder:text-ink-3"
                placeholder="¡Gracias por pensar en mí!"
              />
            </label>
          </div>
        </div>
        {state?.error && <p className="px-4 text-[15px] text-rose">{state.error}</p>}
        <SubmitButton className="btn-primary btn-lg w-full">Guardar</SubmitButton>
      </form>

      <div className="list-group mt-6">
        {confirmDelete ? (
          <div className="row justify-between">
            <span className="text-[15px] text-ink-2">Se borran todos sus deseos.</span>
            <button
              className="btn min-h-9 bg-[#ff3b5c] px-4 text-[15px] text-white"
              disabled={deleting}
              onClick={() => startDelete(() => deleteList(list.id))}
            >
              {deleting ? "Eliminando…" : "Eliminar"}
            </button>
          </div>
        ) : (
          <button className="row-tap justify-center text-[#e8304f]" onClick={() => setConfirmDelete(true)}>
            <TrashIcon size={20} /> Eliminar lista
          </button>
        )}
      </div>
    </Sheet>
  );
}
