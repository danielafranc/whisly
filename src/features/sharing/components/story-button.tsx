"use client";

import { useState } from "react";
import { ActionTile } from "@/components/ui/action-tile";
import { StoryIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet/sheet";
import { Toast, TOAST_DURATION_MS } from "@/components/ui/toast";
import { useAbsoluteUrl } from "../hooks/use-absolute-url";
import { useClipboard } from "../hooks/use-clipboard";
import { StoryPreview } from "./story-preview";

function StoryRing() {
  return (
    <span aria-hidden className="bg-orb grid size-12 place-items-center rounded-full p-[2.5px]">
      <span className="grid size-full place-items-center rounded-full border-2 border-white bg-pearl text-ink">
        <StoryIcon size={20} />
      </span>
    </span>
  );
}

/** "Historia": copia el link y muestra la imagen para Instagram con los deseos de la lista. */
export function StoryButton({ shareId, path, title }: { shareId: string; path: string; title: string }) {
  const link = useAbsoluteUrl(path);
  const { copied, copy } = useClipboard(TOAST_DURATION_MS);
  const [open, setOpen] = useState(false);

  function openStory() {
    void copy(link);
    setOpen(true);
  }

  return (
    <>
      <ActionTile icon={<StoryRing />} label="Historia" onClick={openStory} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Tu historia">
        <StoryPreview shareId={shareId} title={title} />
      </Sheet>
      <Toast open={copied}>Link copiado</Toast>
    </>
  );
}
