/** Internal paths only ("//host" is protocol-relative), to prevent open redirects. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}
