/** Iniciales para avatares: "Sofía Martínez" → "SM". */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

/** "Sofía Martínez" → "Sofía" (ej. "Para Sofía"). */
export function firstName(fullName: string) {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

/** Plural simple en español: pluralize(1, "deseo") → "deseo"; (3) → "deseos". */
export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return count === 1 ? singular : plural;
}

export const USERNAME_RE = /^[a-z0-9_.]{3,30}$/;

/** share_id de las listas: 12 caracteres hexadecimales. */
export const SHARE_ID_RE = /^[0-9a-f]{12}$/;
