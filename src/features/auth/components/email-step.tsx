import { FormError } from "@/components/ui/form-message";
import { AtIcon, ChevronRight } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { PillField } from "@/components/ui/pill-field";

type EmailStepProps = {
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: () => void;
  pending: boolean;
  error: string | null;
};

/** Paso 1 del ingreso: el mail al que mandamos el código. */
export function EmailStep({ email, onEmailChange, onSubmit, pending, error }: EmailStepProps) {
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <PillField
        type="email"
        name="email"
        label="Email"
        placeholder="Tu email"
        icon={<AtIcon size={20} />}
        required
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
      />
      <FormError message={error} />
      <PillButton
        type="submit"
        size="lg"
        block
        className="mt-2.5"
        orb={<ChevronRight size={20} strokeWidth={2.2} />}
        disabled={pending || !email.trim()}
      >
        {pending ? "Enviando…" : "Continuar"}
      </PillButton>
    </form>
  );
}
