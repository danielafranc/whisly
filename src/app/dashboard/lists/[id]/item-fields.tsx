"use client";

import { useId } from "react";
import { Heart } from "@/components/icons";
import { CURRENCIES, PRIORITY_LABEL } from "@/lib/format";

export type ItemDraft = {
  url: string;
  title: string;
  image_url: string;
  price: string;
  currency: string;
  store: string;
  notes: string;
  priority: string;
  quantity: string;
};

export const EMPTY_DRAFT: ItemDraft = {
  url: "",
  title: "",
  image_url: "",
  price: "",
  currency: "ARS",
  store: "",
  notes: "",
  priority: "2",
  quantity: "1",
};

const inputCls = "min-w-0 flex-1 bg-transparent py-1 text-right outline-none placeholder:text-ink-3";

/** Formulario de producto en grupos estilo Ajustes de iOS. */
export function ItemFields({
  draft,
  onChange,
  showUrl = true,
}: {
  draft: ItemDraft;
  onChange: (d: ItemDraft) => void;
  showUrl?: boolean;
}) {
  const uid = useId();
  const set =
    (k: keyof ItemDraft) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onChange({ ...draft, [k]: e.target.value });
  const qty = Number(draft.quantity) || 1;

  return (
    <div className="space-y-6">
      <div className="list-group">
        <label className="row items-start" htmlFor={`${uid}-title`}>
          <span className="sr-only">Producto</span>
          <textarea
            id={`${uid}-title`}
            name="title"
            required
            maxLength={200}
            rows={2}
            className="min-w-0 flex-1 resize-none bg-transparent py-1 font-semibold outline-none placeholder:font-normal placeholder:text-ink-3"
            value={draft.title}
            onChange={set("title")}
            placeholder="Nombre del producto"
          />
        </label>
      </div>

      <div className="list-group">
        <label className="row" htmlFor={`${uid}-price`}>
          <span className="font-medium">Precio</span>
          <input
            id={`${uid}-price`}
            name="price"
            inputMode="decimal"
            className={inputCls}
            value={draft.price}
            onChange={set("price")}
            placeholder="Opcional"
          />
          <select
            name="currency"
            aria-label="Moneda"
            className="rounded-lg bg-fill px-2 py-1 text-[15px] font-medium text-rose outline-none"
            value={draft.currency}
            onChange={set("currency")}
          >
            {!CURRENCIES.includes(draft.currency as (typeof CURRENCIES)[number]) && draft.currency && (
              <option>{draft.currency}</option>
            )}
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="row" htmlFor={`${uid}-store`}>
          <span className="font-medium">Tienda</span>
          <input
            id={`${uid}-store`}
            name="store"
            maxLength={60}
            className={inputCls}
            value={draft.store}
            onChange={set("store")}
            placeholder="Mercado Libre, Zara…"
          />
        </label>
      </div>

      <div>
        <p className="section-label">¿Cuánto lo querés?</p>
        <input type="hidden" name="priority" value={draft.priority} />
        <div className="grid grid-cols-3 gap-1 rounded-[14px] bg-fill p-1" role="radiogroup" aria-label="Prioridad">
          {([1, 2, 3] as const).map((p) => {
            const active = draft.priority === String(p);
            return (
              <button
                type="button"
                key={p}
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ ...draft, priority: String(p) })}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[11px] px-1 text-[13px] font-medium transition-all duration-200 ${
                  active ? "bg-white text-rose shadow-[0_2px_8px_-2px_rgb(122_40_78/0.2)]" : "text-ink-2"
                }`}
              >
                <span className="flex">
                  {Array.from({ length: 4 - p }).map((_, i) => (
                    <Heart key={i} size={13} filled={active} strokeWidth={2.2} />
                  ))}
                </span>
                {PRIORITY_LABEL[p]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="list-group">
        <div className="row">
          <span className="flex-1 font-medium">Cantidad</span>
          <input type="hidden" name="quantity" value={qty} />
          <div className="flex items-center rounded-full bg-fill">
            <button
              type="button"
              className="h-9 w-11 text-[22px] leading-none text-rose disabled:text-ink-3"
              onClick={() => onChange({ ...draft, quantity: String(Math.max(1, qty - 1)) })}
              disabled={qty <= 1}
              aria-label="Menos"
            >
              −
            </button>
            <span className="w-6 text-center font-semibold tabular-nums">{qty}</span>
            <button
              type="button"
              className="h-9 w-11 text-[22px] leading-none text-rose disabled:text-ink-3"
              onClick={() => onChange({ ...draft, quantity: String(Math.min(99, qty + 1)) })}
              disabled={qty >= 99}
              aria-label="Más"
            >
              +
            </button>
          </div>
        </div>
      </div>

      <div>
        <p className="section-label">Notas para quien te regale</p>
        <div className="list-group">
          <label className="row" htmlFor={`${uid}-notes`}>
            <span className="sr-only">Notas</span>
            <textarea
              id={`${uid}-notes`}
              name="notes"
              rows={2}
              maxLength={500}
              className="min-w-0 flex-1 resize-none bg-transparent py-1 outline-none placeholder:text-ink-3"
              value={draft.notes}
              onChange={set("notes")}
              placeholder="Talle M, en verde salvia, el modelo 2025…"
            />
          </label>
        </div>
      </div>

      <div className="list-group">
        {showUrl ? (
          <label className="row" htmlFor={`${uid}-url`}>
            <span className="font-medium">Link</span>
            <input id={`${uid}-url`} name="url" type="url" className={inputCls} value={draft.url} onChange={set("url")} placeholder="https://" />
          </label>
        ) : (
          <input type="hidden" name="url" value={draft.url} />
        )}
        <label className="row" htmlFor={`${uid}-img`}>
          <span className="font-medium">Foto</span>
          <input
            id={`${uid}-img`}
            name="image_url"
            type="url"
            className={inputCls}
            value={draft.image_url}
            onChange={set("image_url")}
            placeholder="Link a la imagen"
          />
        </label>
      </div>
    </div>
  );
}
