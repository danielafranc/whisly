"use client";

import { useSyncExternalStore } from "react";
import { LinkIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { PillField } from "@/components/ui/pill-field";
import { extractUrl } from "../../lib/draft";

const noopSubscribe = () => () => {};

type LinkFieldProps = {
  value: string;
  onChange: (value: string) => void;
  /** Se llama con el texto cuando hay que leer el link (pegar, botón, salir del campo). */
  onLookup: (text: string) => void;
};

/** Campo del link del producto, con botón "Pegar" desde el portapapeles. */
export function LinkField({ value, onChange, onLookup }: LinkFieldProps) {
  const canReadClipboard = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.clipboard?.readText === "function",
    () => false,
  );

  async function pasteFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onLookup(text);
    } catch {
      // Permiso denegado: la persona puede pegar a mano en el campo
    }
  }

  return (
    <PillField
      tone="pearl"
      name="url"
      label="Link del producto"
      icon={<LinkIcon size={20} />}
      placeholder="Pegá el link"
      inputMode="url"
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      maxLength={2000}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onPaste={(event) => {
        const pasted = event.clipboardData.getData("text");
        if (extractUrl(pasted)) {
          event.preventDefault();
          onLookup(pasted);
        }
      }}
      onBlur={(event) => onLookup(event.target.value)}
      trailing={
        canReadClipboard ? (
          <PillButton variant="light" size="sm" onClick={pasteFromClipboard}>
            Pegar
          </PillButton>
        ) : undefined
      }
    />
  );
}
