"use client";

import { TextAreaField } from "@/components/ui/text-area-field";
import { useWishDraft } from "../../hooks/use-wish-draft";
import { draftChanged } from "../../lib/draft";
import type { WishDraft } from "../../types";
import { LinkField } from "./link-field";
import { WishPreview } from "./wish-preview";

type WishFormFieldsProps = {
  initial: WishDraft;
  seed: string;
  /**
   * Form footer (error + button). `busy`: reading the link or uploading the
   * photo. `changed`: the form differs from `initial`.
   */
  footer: (state: { busy: boolean; changed: boolean }) => React.ReactNode;
};

/**
 * Campos de un deseo (link, foto + nombre, detalles), compartidos por
 * "Nuevo deseo" y "Editar deseo". Los datos de compra que trae la tienda
 * viajan ocultos para guardarse junto al deseo.
 */
export function WishFormFields({ initial, seed, footer }: WishFormFieldsProps) {
  const { draft, setField, lookupLink, pickPhoto, busy, notice } = useWishDraft(initial);

  return (
    <div className="flex flex-col gap-3.5">
      <LinkField value={draft.url} onChange={(value) => setField("url", value)} onLookup={lookupLink} />
      {notice && (
        <p role="status" className="-mt-1.5 px-4 text-[15px] text-ink-2">
          {notice}
        </p>
      )}

      <WishPreview
        imageUrl={draft.image_url}
        title={draft.title}
        onTitleChange={(value) => setField("title", value)}
        busy={busy}
        onPickPhoto={pickPhoto}
        seed={seed}
      />

      <TextAreaField
        name="notes"
        label="Detalles"
        placeholder="Talle, color, modelo, cualquier especificación…"
        maxLength={500}
        value={draft.notes}
        onChange={(event) => setField("notes", event.target.value)}
      />

      <input type="hidden" name="image_url" value={draft.image_url} />
      <input type="hidden" name="price" value={draft.price} />
      <input type="hidden" name="currency" value={draft.currency} />
      <input type="hidden" name="store" value={draft.store} />

      {footer({ busy, changed: draftChanged(initial, draft) })}
    </div>
  );
}
