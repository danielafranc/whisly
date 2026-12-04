/*
 * Reservas sin cuenta: el token para deshacer se guarda en localStorage.
 * Formato: { [itemId]: cancelToken }. También se recuerda el nombre de
 * quien regala para no pedirlo cada vez.
 */
const TOKENS_KEY = "wishly:reservations";
const NAME_KEY = "wishly:giver-name";
const CHANGE_EVENT = "wishly-storage";

function readTokens(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(TOKENS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeTokens(tokens: Record<string, string>) {
  try {
    localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Modo privado o storage lleno: la reserva igual quedó hecha
  }
}

export function getReservationToken(itemId: string): string | null {
  return readTokens()[itemId] ?? null;
}

export function saveReservationToken(itemId: string, token: string) {
  writeTokens({ ...readTokens(), [itemId]: token });
}

export function removeReservationToken(itemId: string) {
  const tokens = readTokens();
  delete tokens[itemId];
  writeTokens(tokens);
}

/** Avisa cuando cambian los tokens (en esta pestaña o en otra). */
export function subscribeToReservations(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function readGiverName() {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveGiverName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    // Sin storage no pasa nada: la próxima vez se vuelve a pedir
  }
}
