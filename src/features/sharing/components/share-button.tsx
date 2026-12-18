"use client";

import { ActionTile } from "@/components/ui/action-tile";
import { ShareIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { Toast, TOAST_DURATION_MS } from "@/components/ui/toast";
import { useAbsoluteUrl } from "../hooks/use-absolute-url";
import { useClipboard } from "../hooks/use-clipboard";

type ShareButtonProps = {
  path: string;
  title: string;
  appearance?: "pill" | "tile";
  className?: string;
};

/**
 * "Compartir": abre la hoja nativa del celular (WhatsApp, Instagram, etc.).
 * Si el navegador no la tiene (desktop), copia el link y avisa con un toast.
 */
export function ShareButton({ path, title, appearance = "pill", className }: ShareButtonProps) {
  const url = useAbsoluteUrl(path);
  const { copied, copy } = useClipboard(TOAST_DURATION_MS);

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
    <>
      {appearance === "tile" ? (
        <ActionTile
          icon={
            <span aria-hidden className="grid size-12 place-items-center rounded-full bg-night text-white">
              <ShareIcon size={20} strokeWidth={2} />
            </span>
          }
          label="Compartir"
          className={className}
          onClick={share}
        />
      ) : (
        <PillButton
          variant="dark"
          orb={<ShareIcon size={18} strokeWidth={2} />}
          orbPosition="start"
          className={className}
          onClick={share}
        >
          Compartir
        </PillButton>
      )}
      <Toast open={copied}>Link copiado</Toast>
    </>
  );
}
