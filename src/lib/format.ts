import type { Visibility } from "./types";

export function formatPrice(price: number | null, currency: string | null) {
  if (price == null) return null;
  const code = currency ?? "USD";
  try {
    return new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: code,
      maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
    }).format(price);
  } catch {
    return `${code} ${price}`;
  }
}

export function formatDate(date: string | null) {
  if (!date) return null;
  // event_date es un "date" sin zona horaria: se interpreta como fecha local
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long" }).format(
    new Date(y, m - 1, d),
  );
}

export const VISIBILITY_LABEL: Record<Visibility, { label: string; help: string }> = {
  unlisted: { label: "Con link", help: "Solo la ve quien tenga el link." },
  public: { label: "Pública", help: "Aparece en tu perfil y cualquiera la puede ver." },
  private: { label: "Privada", help: "Solo vos. Ideal mientras la armás." },
};

export const PRIORITY_LABEL: Record<1 | 2 | 3, string> = {
  1: "Lo que más quiero",
  2: "Me encantaría",
  3: "Si sobra",
};

export const CURRENCIES = ["ARS", "USD", "EUR", "BRL", "CLP", "MXN", "UYU", "COP"] as const;

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export const USERNAME_RE = /^[a-z0-9_.]{3,30}$/;
