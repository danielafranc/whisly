"use client";

import { useFormStatus } from "react-dom";
import { PillButton } from "./pill/pill-button";
import type { PillStyleProps } from "./pill/pill-styles";

type SubmitButtonProps = PillStyleProps & {
  children: React.ReactNode;
  /** Texto mientras la Server Action está corriendo. */
  pendingLabel?: string;
  disabled?: boolean;
};

/** Botón de envío que se deshabilita solo mientras el formulario se procesa. */
export function SubmitButton({ children, pendingLabel = "Guardando…", disabled, ...pill }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <PillButton type="submit" disabled={pending || disabled} aria-busy={pending} {...pill}>
      {pending ? pendingLabel : children}
    </PillButton>
  );
}
