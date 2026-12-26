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

const CURRENCY_SYMBOLS: Record<string, string> = { ARS: "$", USD: "US$", EUR: "€" };

// Not Intl.NumberFormat: Node and each browser format some currencies and 4-digit numbers differently, which breaks hydration
export function formatPrice(price: number | null, currency: string | null) {
  if (price == null) return null;
  const [whole, cents] = price.toFixed(Number.isInteger(price) ? 0 : 2).split(".");
  const amount = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (cents ? `,${cents}` : "");
  const symbol = currency ? (CURRENCY_SYMBOLS[currency] ?? currency) : "$";
  return `${symbol}\u00a0${amount}`;
}

export const USERNAME_RE = /^[a-z0-9_.]{3,30}$/;

/** share_id de las listas: 12 caracteres hexadecimales. */
export const SHARE_ID_RE = /^[0-9a-f]{12}$/;
