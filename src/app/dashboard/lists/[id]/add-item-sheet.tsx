"use client";

import { useActionState, useState } from "react";
import { addItem } from "@/app/actions";
import { LinkIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { Sheet } from "@/components/sheet";
import { SubmitButton } from "@/components/submit-button";
import type { ActionState, ProductMetadata } from "@/lib/types";
import { EMPTY_DRAFT, ItemFields, type ItemDraft } from "./item-fields";

type Stage = "link" | "loading" | "details";

/** Busca la primera URL dentro de un texto (al compartir desde una app suele venir con texto). */
function extractUrl(text: string) {
  return text.match(/https?:\/\/[^\s]+/i)?.[0] ?? null;
}

const STORES = ["Amazon", "Mercado Libre", "Zara", "SHEIN", "Sephora", "cualquier tienda"];

export function AddItemSheet({ listId, open, onClose }: { listId: string; open: boolean; onClose: () => void }) {
  const [stage, setStage] = useState<Stage>("link");
  const [link, setLink] = useState("");
  const [draft, setDraft] = useState<ItemDraft>(EMPTY_DRAFT);
  const [notice, setNotice] = useState<string | null>(null);
  const [canPaste] = useState(() => typeof navigator !== "undefined" && Boolean(navigator.clipboard?.readText));

  function reset() {
    setStage("link");
    setLink("");
    setDraft(EMPTY_DRAFT);
    setNotice(null);
  }

  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await addItem(listId, prev, fd);
    if (result?.ok) {
      reset();
      onClose();
    }
    return result;
  }, undefined);

  async function lookup(raw: string) {
    const url = extractUrl(raw);
    if (!url) {
      setNotice("Eso no parece un link. Probá copiándolo de nuevo.");
      return;
    }
    setLink(url);
    setStage("loading");
    setNotice(null);
    try {
      const res = await fetch(`/api/metadata?url=${encodeURIComponent(url)}`);
      const data = (await res.json()) as Partial<ProductMetadata> & { error?: string };
      if (!res.ok) {
        setNotice(data.error ?? "No pudimos leer ese link.");
        setStage("link");
        return;
      }
      setDraft({
        ...EMPTY_DRAFT,
        url: data.url ?? url,
        title: data.title ?? "",
        image_url: data.image ?? "",
        price: data.price != null ? String(data.price) : "",
        currency: data.currency ?? EMPTY_DRAFT.currency,
        store: data.store ?? "",
      });
      if (!data.title) setNotice("La tienda no nos dejó leer el producto. Completá el nombre a mano.");
      setStage("details");
    } catch {
      setDraft({ ...EMPTY_DRAFT, url });
      setNotice("No pudimos leer ese link. Completá los datos a mano.");
      setStage("details");
    }
  }

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) lookup(text);
    } catch {
      setNotice("No pudimos leer el portapapeles. Pegá el link a mano.");
    }
  }

  return (
    <Sheet
      open={open}
      onClose={() => {
        onClose();
        if (stage !== "details") reset();
      }}
      title={stage === "details" ? "Nuevo deseo" : "Agregar producto"}
    >
      {stage !== "details" ? (
        <div className="pb-2">
          <div className="flex flex-col items-center pt-2 pb-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-rose-soft text-rose">
              <LinkIcon size={30} />
            </span>
            <p className="title-2 mt-4">Pegá el link</p>
            <p className="mt-1 text-ink-2">Traemos la foto, el nombre y el precio solos.</p>
          </div>

          {canPaste && (
            <button className="btn-primary btn-lg w-full" onClick={pasteFromClipboard} disabled={stage === "loading"}>
              {stage === "loading" ? "Buscando…" : "Pegar link copiado"}
            </button>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookup(link);
            }}
            className="mt-3 flex gap-2"
          >
            <input
              className="field flex-1"
              placeholder="https://…"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text");
                if (extractUrl(pasted)) {
                  e.preventDefault();
                  lookup(pasted);
                }
              }}
              disabled={stage === "loading"}
              inputMode="url"
              autoCapitalize="none"
              aria-label="Link del producto"
            />
            <button className={canPaste ? "btn-tinted" : "btn-primary"} disabled={stage === "loading" || !link.trim()}>
              {stage === "loading" && !canPaste ? "…" : "Buscar"}
            </button>
          </form>

          {notice && <p className="mt-3 text-center text-[15px] text-rose">{notice}</p>}

          <div className="mt-6 flex flex-wrap justify-center gap-1.5">
            {STORES.map((s) => (
              <span key={s} className="chip bg-white font-medium text-ink-2">
                {s}
              </span>
            ))}
          </div>

          <button
            type="button"
            className="btn-plain mx-auto mt-6 flex text-[15px]"
            onClick={() => {
              setDraft(EMPTY_DRAFT);
              setNotice(null);
              setStage("details");
            }}
          >
            Agregar sin link
          </button>
        </div>
      ) : (
        <form action={action}>
          <div className="mb-5 flex flex-col items-center">
            <ProductImage src={draft.image_url || null} alt="" className="h-40 w-40 rounded-[24px] shadow-[0_16px_32px_-20px_rgb(122_40_78/0.5)]" />
            {notice && <p className="mt-3 text-center text-[15px] text-rose">{notice}</p>}
          </div>
          <ItemFields draft={draft} onChange={setDraft} showUrl={!draft.url} />
          {state?.error && <p className="mt-4 px-4 text-[15px] text-rose">{state.error}</p>}
          <div className="sticky bottom-0 -mx-4 mt-6 bg-gradient-to-t from-blush via-blush to-transparent px-4 pt-4">
            <SubmitButton className="btn-primary btn-lg w-full" pendingText="Guardando…">
              Guardar en la lista
            </SubmitButton>
          </div>
          <button type="button" className="btn-plain mx-auto mt-3 flex text-[15px]" onClick={reset}>
            Usar otro link
          </button>
        </form>
      )}
    </Sheet>
  );
}
