type TextAreaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  /** Etiqueta visible arriba del texto. */
  label: string;
};

/** Caja de texto libre con etiqueta chica arriba (ej. "Detalles"). */
export function TextAreaField({ label, rows = 3, ...textarea }: TextAreaFieldProps) {
  return (
    <label className="flex flex-col gap-1.5 rounded-3xl bg-pearl px-[18px] pt-3.5 pb-3 transition-shadow focus-within:shadow-[0_0_0_2px_var(--color-ink)]">
      <span className="text-[13px] font-semibold text-ink-2">{label}</span>
      <textarea rows={rows} className="bare-input resize-none leading-[23px]" {...textarea} />
    </label>
  );
}
