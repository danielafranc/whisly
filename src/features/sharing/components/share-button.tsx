"use client";

import { ShareIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { useAbsoluteUrl } from "../hooks/use-absolute-url";
import { useClipboard } from "../hooks/use-clipboard";

/**
 * "Compartir": abre la hoja nativa del celular (WhatsApp, Instagram, etc.).
 * Si el navegador no la tiene (desktop), copia el link.
 */
export function ShareButton({ path, title, className }: { path: string; title: string; className?: string }) {
  const url = useAbsoluteUrl(path);
  const { copied, copy } = useClipboard();

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Cancelar la hoja no es un error; cualquier otro caso cae a copiar
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copy(url);
  }

  return (
    <PillButton
      variant="dark"
      orb={<ShareIcon size={18} strokeWidth={2} />}
      orbPosition="start"
      className={className}
      onClick={share}
      aria-live="polite"
    >
      {copied ? "Link copiado" : "Compartir"}
    </PillButton>
  );
}
