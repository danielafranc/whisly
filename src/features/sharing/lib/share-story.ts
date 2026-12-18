/** Also copies the link, to paste into Instagram's link sticker. */
export async function shareStoryImage({ shareId, link, title }: { shareId: string; link: string; title: string }) {
  const response = await fetch(`/l/${shareId}/story`);
  if (!response.ok) throw new Error("story_failed");

  const blob = await response.blob();
  const file = new File([blob], `wishlist-${shareId}.png`, { type: "image/png" });
  await navigator.clipboard.writeText(link).catch(() => {});

  if (navigator.canShare?.({ files: [file] })) {
    // Dismissing the share sheet rejects; that's not an error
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
