/** Genera la imagen para historias de Instagram (/l/<shareId>/story). */
export async function fetchStoryImage(shareId: string, signal?: AbortSignal) {
  const response = await fetch(`/l/${shareId}/story`, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("story_failed");
  const blob = await response.blob();
  return new File([blob], `wishlist-${shareId}.png`, { type: "image/png" });
}

export function canShareFile(file: File) {
  return typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}

export async function shareFile(file: File, title: string) {
  try {
    await navigator.share({ files: [file], title });
    return true;
  } catch (error) {
    // Si la persona cancela la hoja de compartir no es un error
    return error instanceof DOMException && error.name === "AbortError";
  }
}

export function downloadFile(file: File) {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(file);
  anchor.download = file.name;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}
