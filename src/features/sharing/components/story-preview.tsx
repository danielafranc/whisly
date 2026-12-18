"use client";

import { DownloadIcon, StoryIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import { useStoryImage } from "../hooks/use-story-image";
import { canShareFile, downloadFile, shareFile } from "../lib/share-story";

export function StoryPreview({ shareId, title }: { shareId: string; title: string }) {
  const { image, retry } = useStoryImage(shareId);

  async function share(file: File) {
    if (!(await shareFile(file, title))) downloadFile(file);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="lift aspect-[9/16] h-[min(58dvh,540px)] overflow-hidden rounded-[28px] bg-tile">
        {image.status === "ready" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.url} alt={title} className="size-full object-cover" />
        ) : (
          <div aria-hidden className={image.status === "loading" ? "size-full animate-pulse bg-white/60" : "size-full"} />
        )}
      </div>

      {image.status === "ready" ? (
        canShareFile(image.file) ? (
          <PillButton size="lg" block orb={<StoryIcon size={20} strokeWidth={2} />} onClick={() => share(image.file)}>
            Compartir en Instagram
          </PillButton>
        ) : (
          <PillButton size="lg" block orb={<DownloadIcon size={20} strokeWidth={2} />} onClick={() => downloadFile(image.file)}>
            Descargar imagen
          </PillButton>
        )
      ) : image.status === "error" ? (
        <PillButton size="lg" block variant="light" onClick={retry}>
          Reintentar
        </PillButton>
      ) : (
        <PillButton size="lg" block disabled>
          Creando imagen…
        </PillButton>
      )}
    </div>
  );
}
