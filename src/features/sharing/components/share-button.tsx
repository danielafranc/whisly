"use client";

import { ShareIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { useAbsoluteUrl } from "../hooks/use-absolute-url";
import { useClipboard } from "../hooks/use-clipboard";

export function ShareButton({ path, title, className }: { path: string; title: string; className?: string }) {
  const url = useAbsoluteUrl(path);
  const { copied, copy } = useClipboard();

  async function share() {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // AbortError means the user closed the share sheet; other errors fall back to copying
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
