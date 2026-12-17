/**
 * Nombre del producto deducido del link, para cuando la tienda bloquea y no
 * hay HTML que leer. Solo tiendas con un patrón de URL estable.
 */

type Pattern = { host: RegExp; path: RegExp; keepCase?: boolean };

const PATTERNS: Pattern[] = [
  // /Kindle-Paperwhite/dp/B08N2ZL7PS — Amazon ya escribe el slug con mayúsculas
  { host: /(^|\.)amazon\./, path: /\/([^/]+)\/(?:dp|gp\/product)\/[A-Z0-9]{10}/i, keepCase: true },
  // /MLA-1386513329-auriculares-jbl-_JM y /auriculares-jbl/p/MLA19736215
  { host: /(^|\.)mercadoli(?:b|v)re\./, path: /^\/[A-Z]{3}-?\d+-(.+?)(?:-_JM)?$/ },
  { host: /(^|\.)mercadoli(?:b|v)re\./, path: /\/([^/]+)\/p\/[A-Z]{3}\d+/ },
  // /ar/es/vestido-midi-satinado-p02183123.html
  { host: /(^|\.)zara\.com$/, path: /\/([^/]+)-p\d+\.html$/ },
  // /listing/1234567/taza-de-ceramica
  { host: /(^|\.)etsy\.com$/, path: /\/listing\/\d+\/([^/]+)/ },
];

function humanize(slug: string, keepCase: boolean) {
  let text = slug;
  try {
    text = decodeURIComponent(slug);
  } catch {}
  text = text.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return null;
  return keepCase ? text : text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function titleFromUrl(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\./, "");
  for (const { host: hostRe, path, keepCase = false } of PATTERNS) {
    if (!hostRe.test(host)) continue;
    const slug = parsed.pathname.match(path)?.[1];
    if (slug) return humanize(slug, keepCase);
  }
  return null;
}
