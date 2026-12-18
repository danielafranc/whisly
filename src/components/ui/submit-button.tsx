"use client";

import { useFormStatus } from "react-dom";
import { PillButton } from "./pill/pill-button";
import type { PillStyleProps } from "./pill/pill-styles";

type SubmitButtonProps = PillStyleProps & {
  children: React.ReactNode;
  pendingLabel?: string;
  disabled?: boolean;
};

export function SubmitButton({ children, pendingLabel = "Guardando…", disabled, ...pill }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <PillButton type="submit" disabled={pending || disabled} aria-busy={pending} {...pill}>
      {pending ? pendingLabel : children}
    </PillButton>
  );
}
