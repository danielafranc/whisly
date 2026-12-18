import * as cheerio from "cheerio";

/** Handles "1.234,56" (es), "1,234.56" (en) and "1234.56". */
export function parsePrice(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : null;
  if (typeof value !== "string") return null;
  let s = value.replace(/[^\d.,]/g, "");
  if (!s) return null;
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > lastDot) s = s.replace(/\./g, "").replace(",", ".");
  else s = s.replace(/,/g, "");
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function absoluteUrl(src: string | null | undefined, base: string): string | null {
  if (!src?.trim()) return null;
  try {
    const u = new URL(src.trim(), base);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}

export function cleanText(s: string | null | undefined, max: number): string | null {
  if (!s) return null;
  const t = cheerio.load(`<p>${s}</p>`)("p").text().replace(/\s+/g, " ").trim();
  return t ? t.slice(0, max) : null;
}

/** Strips accents and lowercases: "CAMIÓN" → "camion". */
export function foldText(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
