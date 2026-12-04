/** Errores que lanza la RPC reserve_item, con su mensaje para la UI. */
const MESSAGES = {
  already_reserved: "Alguien lo reservó recién. Elegí otro.",
  cannot_reserve_own_item: "No podés reservar algo de tu propia lista.",
  invalid_name: "Poné tu nombre (máximo 60 caracteres).",
  item_not_found: "Este deseo ya no está en la lista.",
} as const;

export type ReservationErrorCode = keyof typeof MESSAGES;

const FALLBACK = "No pudimos reservarlo. Probá de nuevo.";

/** Encuentra el código conocido dentro del mensaje de error de Postgres. */
export function reservationErrorCode(message: string): ReservationErrorCode | null {
  return (Object.keys(MESSAGES) as ReservationErrorCode[]).find((code) => message.includes(code)) ?? null;
}

export function reservationErrorMessage(code: ReservationErrorCode | null) {
  return code ? MESSAGES[code] : FALLBACK;
}
