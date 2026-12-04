"use client";

import { Check, CopyIcon, LinkIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/icon-button";
import { IconChip } from "@/components/ui/icon-chip";
import { useAbsoluteUrl } from "../hooks/use-absolute-url";
import { useClipboard } from "../hooks/use-clipboard";
import { displayUrl } from "../lib/urls";

/** Muestra el link para la bio con un botón para copiarlo. */
export function LinkPill({ path }: { path: string }) {
  const url = useAbsoluteUrl(path);
  const { copied, copy } = useClipboard();

  return (
    <div className="flex h-[52px] items-center gap-2.5 rounded-full bg-white/80 px-1.5">
      <IconChip size={40} tone="pearl">
        <LinkIcon size={18} />
      </IconChip>
      <span className="min-w-0 flex-1 truncate text-base font-medium">{displayUrl(url)}</span>
      <IconButton tone="white" label={copied ? "Link copiado" : "Copiar link"} onClick={() => copy(url)}>
        {copied ? <Check size={18} strokeWidth={2.2} /> : <CopyIcon size={18} />}
      </IconButton>
    </div>
  );
}
