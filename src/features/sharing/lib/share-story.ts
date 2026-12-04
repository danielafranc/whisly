/**
 * Genera la imagen para historias de Instagram (/l/<shareId>/story) y la
 * abre en la hoja de compartir del celular; en desktop la descarga.
 * El link queda copiado para pegarlo en el sticker "Enlace".
 */
export async function shareStoryImage({ shareId, link, title }: { shareId: string; link: string; title: string }) {
  const response = await fetch(`/l/${shareId}/story`);
  if (!response.ok) throw new Error("story_failed");

  const blob = await response.blob();
  const file = new File([blob], `wishlist-${shareId}.png`, { type: "image/png" });
  await navigator.clipboard.writeText(link).catch(() => {});

  if (navigator.canShare?.({ files: [file] })) {
    // Si la persona cancela la hoja de compartir no es un error
    await navigator.share({ files: [file], title }).catch(() => {});
    return;
  }
  downloadBlob(blob, file.name);
}

function downloadBlob(blob: Blob, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(blob);
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}
