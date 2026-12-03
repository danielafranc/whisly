"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createList } from "@/app/actions";
import { Plus } from "@/components/icons";
import { Sheet } from "@/components/sheet";
import { SubmitButton } from "@/components/submit-button";
import { NEW_LIST_EVENT } from "@/components/tab-bar";

const OCCASIONS = ["Cumpleaños", "Navidad", "Casamiento", "Baby shower", "Casa nueva", "Aniversario", "Para mí"];

/** Tile "Nueva lista" + sheet. También se abre desde el + de la tab bar o con ?new=1 */
export function NewListSheet({ emptyState = false }: { emptyState?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(params.get("new") === "1");
  const [occasion, setOccasion] = useState("");
  const [state, action] = useActionState(createList, undefined);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(NEW_LIST_EVENT, onOpen);
    return () => window.removeEventListener(NEW_LIST_EVENT, onOpen);
  }, []);

  function close() {
    setOpen(false);
    if (params.get("new")) router.replace("/dashboard");
  }

  return (
    <>
      {emptyState ? (
        <div className="card mt-2 flex flex-col items-center px-6 py-10 text-center">
          <p className="title-2">Tu primera lista</p>
          <p className="mt-1 text-ink-2">Una para tu cumple, otra para la casa nueva… vos elegís.</p>
          <button className="btn-primary btn-lg mt-6" onClick={() => setOpen(true)}>
            <Plus size={20} strokeWidth={2.6} /> Crear lista
          </button>
        </div>
      ) : (
        <button onClick={() => setOpen(true)} className="block text-left transition-transform duration-300 ease-[var(--ease-spring)] active:scale-[0.97]">
          <span className="flex aspect-square items-center justify-center rounded-[22px] border-2 border-dashed border-rose/25 bg-white/50 text-rose">
            <Plus size={34} strokeWidth={2} />
          </span>
          <span className="mt-2 block px-0.5 text-[17px] leading-tight font-semibold text-rose">Nueva lista</span>
          <span className="block px-0.5 text-[15px] text-ink-2">&nbsp;</span>
        </button>
      )}

      <Sheet open={open} onClose={close} title="Nueva lista">
        <form action={action} className="space-y-6">
          <div className="list-group">
            <label className="row">
              <span className="sr-only">Nombre</span>
              <input
                name="title"
                required
                maxLength={80}
                className="min-w-0 flex-1 bg-transparent py-1.5 text-[20px] font-semibold outline-none placeholder:font-normal placeholder:text-ink-3"
                placeholder="Mi cumple 30"
                autoFocus
              />
            </label>
          </div>

          <div>
            <p className="section-label">Ocasión</p>
            <input type="hidden" name="occasion" value={occasion} />
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <button
                  type="button"
                  key={o}
                  onClick={() => setOccasion(occasion === o ? "" : o)}
                  className={`btn min-h-9 px-4 text-[15px] font-medium ${occasion === o ? "bg-rose text-white" : "bg-white text-ink"}`}
                  aria-pressed={occasion === o}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div className="list-group">
            <label className="row">
              <span className="flex-1 font-medium">Fecha</span>
              <input name="event_date" type="date" className="rounded-lg bg-fill px-2 py-1 text-rose outline-none" />
            </label>
          </div>

          <input type="hidden" name="visibility" value="unlisted" />
          {state?.error && <p className="px-4 text-[15px] text-rose">{state.error}</p>}
          <SubmitButton className="btn-primary btn-lg w-full" pendingText="Creando…">
            Crear lista
          </SubmitButton>
        </form>
      </Sheet>
    </>
  );
}
