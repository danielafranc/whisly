/** Ruta pública de una persona: es el link que se comparte (bio, WhatsApp…). */
export function profilePath(username: string) {
  return `/u/${username}`;
}

/** URL sin protocolo, para mostrar: "https://wishly.app/u/dani" → "wishly.app/u/dani". */
export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, "");
}
