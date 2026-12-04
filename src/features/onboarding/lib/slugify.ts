/**
 * Sugiere un @usuario a partir del nombre: "Sofía Martínez" → "sofia.martinez".
 * Respeta el formato de la base (a-z, 0-9, punto y guion bajo; máx. 30).
 */
export function suggestUsername(name: string) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, ".")
    .replace(/[^a-z0-9_.]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.|\.$/g, "")
    .slice(0, 30);
}
