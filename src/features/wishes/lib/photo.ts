// Storage policy (0003_wish_photos.sql) only allows writes under the user's own "<uid>/" folder.

export const PHOTO_BUCKET = "wish-photos";
export const MAX_PHOTO_SIDE = 1600;
export const PHOTO_QUALITY = 0.85;
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function photoFileError(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "Elegí una foto.";
  if (file.size > MAX_INPUT_BYTES) return "Esa foto es muy pesada. Probá con otra.";
  return null;
}

export function photoPath(userId: string, id: string) {
  return `${userId}/${id}.jpg`;
}

export function photoPathFromUrl(url: string | null | undefined, supabaseUrl: string): string | null {
  if (!url || !supabaseUrl) return null;
  // new URL() silently resolves "a/../b", so reject dot segments first
  if (/\/\.\.?(\/|$)|%2e/i.test(url)) return null;
  try {
    const parsed = new URL(url);
    if (parsed.origin !== new URL(supabaseUrl).origin) return null;
    const prefix = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
    if (!parsed.pathname.startsWith(prefix)) return null;
    const path = decodeURIComponent(parsed.pathname.slice(prefix.length));
    return /^[\w-]+\/[\w-]+\.jpg$/.test(path) ? path : null;
  } catch {
    return null;
  }
}

export function ownPhotoPath(url: string | null | undefined, supabaseUrl: string, userId: string): string | null {
  const path = photoPathFromUrl(url, supabaseUrl);
  return path?.startsWith(`${userId}/`) ? path : null;
}
