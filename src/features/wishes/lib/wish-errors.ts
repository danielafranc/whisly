const MESSAGES = {
  item_limit: "Llegaste al máximo de 500 deseos. Borrá alguno para sumar otro.",
  rate_limited: "Vas muy rápido. Esperá un minuto y probá de nuevo.",
} as const;

const FALLBACK = "No pudimos agregar tu deseo. Probá de nuevo.";

/** Maps the error raised by the items_limits trigger (see 0006) to its UI message. */
export function addWishErrorMessage(message: string | undefined) {
  const code = (Object.keys(MESSAGES) as (keyof typeof MESSAGES)[]).find((key) => message?.includes(key));
  return code ? MESSAGES[code] : FALLBACK;
}
