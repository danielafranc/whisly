/**
 * Fotos que sube la persona (bucket público "wish-photos" de Supabase
 * Storage). Ruta: "<id de la usuaria>/<uuid>.jpg"; la política de Storage
 * solo deja escribir en la carpeta propia (ver 0003_wish_photos.sql).
 */

export const PHOTO_BUCKET = "wish-photos";
/** Lado mayor de la foto guardada: alcanza para el detalle a pantalla completa. */
export const MAX_PHOTO_SIDE = 1600;
export const PHOTO_QUALITY = 0.85;
/** Límite antes de procesar (una foto de celular pesa 3-12 MB). */
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

/** Tamaño final manteniendo la proporción, sin agrandar nunca. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Error para mostrar si el archivo elegido no sirve, o null. */
export function photoFileError(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "Elegí una foto.";
  if (file.size > MAX_INPUT_BYTES) return "Esa foto es muy pesada. Probá con otra.";
  return null;
}

export function photoPath(userId: string, id: string) {
  return `${userId}/${id}.jpg`;
}

/** Ruta dentro del bucket si `url` es una foto pública nuestra; null si es de una tienda u otro lado. */
export function photoPathFromUrl(url: string | null | undefined, supabaseUrl: string): string | null {
  if (!url || !supabaseUrl) return null;
  // new URL() resuelve "a/../b" en silencio: cualquier segmento .. se descarta antes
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

/** Ruta de la foto solo si está en la carpeta de esta usuaria (para borrarla). */
export function ownPhotoPath(url: string | null | undefined, supabaseUrl: string, userId: string): string | null {
  const path = photoPathFromUrl(url, supabaseUrl);
  return path?.startsWith(`${userId}/`) ? path : null;
}
