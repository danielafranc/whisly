"use client";

import { useState } from "react";
import { StoryIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { useAbsoluteUrl } from "../hooks/use-absolute-url";
import { shareStoryImage } from "../lib/share-story";

type Status = "idle" | "loading" | "error";

const LABEL: Record<Status, string> = {
  idle: "Historia",
  loading: "Creando…",
  error: "Reintentar",
};

/** "Historia": crea la imagen para Instagram con los deseos de la lista. */
export function StoryButton({ shareId, path, title }: { shareId: string; path: string; title: string }) {
  const link = useAbsoluteUrl(path);
  const [status, setStatus] = useState<Status>("idle");

  async function createStory() {
    setStatus("loading");
    try {
      await shareStoryImage({ shareId, link, title });
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <PillButton
      variant="light"
      icon={<StoryIcon size={20} />}
      onClick={createStory}
      disabled={status === "loading"}
      aria-live="polite"
    >
      {LABEL[status]}
    </PillButton>
  );
}
