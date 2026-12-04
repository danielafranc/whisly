/** Adónde ir después de entrar: solo rutas internas, para evitar open redirects. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}
