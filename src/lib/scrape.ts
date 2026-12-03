import "server-only";
import * as cheerio from "cheerio";
import { safeFetch } from "./safe-fetch";
import type { ProductMetadata } from "./types";

/**
 * Extrae título, imagen y precio de la página de un producto.
 * Orden de confianza: JSON-LD (schema.org Product) > Open Graph / meta > <title>.
 * Mercado Libre y la mayoría de las tiendas exponen JSON-LD; Amazon suele
 * bloquear bots, así que para Amazon hay un fallback a partir de la URL.
 */

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "es-AR,es;q=0.9,en;q=0.8",
};

const KNOWN_STORES: [RegExp, string][] = [
  [/(^|\.)amazon\.|(^|\.)amzn\./, "Amazon"],
  [/(^|\.)mercadolibre\.|(^|\.)mercadolivre\.|(^|\.)meli\.la$/, "Mercado Libre"],
  [/(^|\.)aliexpress\./, "AliExpress"],
  [/(^|\.)shein\./, "SHEIN"],
  [/(^|\.)etsy\.com$/, "Etsy"],
  [/(^|\.)fravega\.com$/, "Frávega"],
  [/(^|\.)garbarino\.com$/, "Garbarino"],
  [/(^|\.)tiendanube\.com$/, "Tiendanube"],
  [/(^|\.)nike\./, "Nike"],
  [/(^|\.)zara\.com$/, "Zara"],
  [/(^|\.)sephora\./, "Sephora"],
  [/(^|\.)ikea\./, "IKEA"],
];

function knownStore(url: string): string | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    for (const [re, name] of KNOWN_STORES) if (re.test(host)) return name;
  } catch {}
  return null;
}

/** "tienda.mitienda.com.ar" → "Mitienda" */
function domainLabel(url: string): string | null {
  try {
    const parts = new URL(url).hostname.replace(/^www\./, "").split(".");
    const sld = parts.length > 2 && parts.at(-2)!.length <= 3 ? parts.at(-3) : parts.at(-2);
    return sld ? sld.charAt(0).toUpperCase() + sld.slice(1) : null;
  } catch {
    return null;
  }
}

export function storeFromUrl(url: string) {
  return knownStore(url) ?? domainLabel(url);
}

function parsePrice(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  let s = value.replace(/[^\d.,]/g, "");
  if (!s) return null;
  // "1.234,56" (es) vs "1,234.56" (en) vs "1234.56"
  const lastComma = s.lastIndexOf(",");
  const lastDot = s.lastIndexOf(".");
  if (lastComma > lastDot) s = s.replace(/\./g, "").replace(",", ".");
  else s = s.replace(/,/g, "");
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

type JsonLdNode = Record<string, unknown>;

function flattenJsonLd(data: unknown): JsonLdNode[] {
  if (Array.isArray(data)) return data.flatMap(flattenJsonLd);
  if (data && typeof data === "object") {
    const node = data as JsonLdNode;
    const graph = node["@graph"];
    return [node, ...(graph ? flattenJsonLd(graph) : [])];
  }
  return [];
}

function isProduct(node: JsonLdNode) {
  const t = node["@type"];
  return t === "Product" || (Array.isArray(t) && t.includes("Product"));
}

function firstString(v: unknown): string | null {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return firstString(v[0]);
  if (v && typeof v === "object" && "url" in v) return firstString((v as JsonLdNode).url);
  return null;
}

function fromJsonLd($: cheerio.CheerioAPI) {
  const out: Partial<ProductMetadata> = {};
  $('script[type="application/ld+json"]').each((_, el) => {
    if (out.title) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse($(el).text());
    } catch {
      return;
    }
    const product = flattenJsonLd(parsed).find(isProduct);
    if (!product) return;
    out.title = firstString(product.name);
    out.image = firstString(product.image);
    const offers = Array.isArray(product.offers) ? product.offers[0] : product.offers;
    if (offers && typeof offers === "object") {
      const o = offers as JsonLdNode;
      out.price = parsePrice(o.price ?? o.lowPrice);
      out.currency = typeof o.priceCurrency === "string" ? o.priceCurrency.toUpperCase() : null;
    }
  });
  return out;
}

function meta($: cheerio.CheerioAPI, ...keys: string[]) {
  for (const key of keys) {
    const v =
      $(`meta[property="${key}"]`).attr("content") ??
      $(`meta[name="${key}"]`).attr("content") ??
      $(`meta[itemprop="${key}"]`).attr("content");
    if (v?.trim()) return v.trim();
  }
  return null;
}

/** Amazon: /Nombre-Del-Producto/dp/ASIN → "Nombre Del Producto" */
function titleFromAmazonUrl(url: string) {
  try {
    const { pathname } = new URL(url);
    const m = pathname.match(/\/([^/]+)\/(?:dp|gp\/product)\/[A-Z0-9]{10}/i);
    if (!m) return null;
    return decodeURIComponent(m[1]).replace(/-/g, " ").trim() || null;
  } catch {
    return null;
  }
}

function absolute(src: string | null | undefined, base: string) {
  if (!src) return null;
  try {
    const u = new URL(src, base);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function clean(s: string | null | undefined, max: number) {
  if (!s) return null;
  const t = cheerio.load(`<p>${s}</p>`)("p").text().replace(/\s+/g, " ").trim();
  return t ? t.slice(0, max) : null;
}

export async function scrapeProduct(rawUrl: string): Promise<ProductMetadata> {
  const res = await safeFetch(rawUrl, { headers: BROWSER_HEADERS });
  const finalUrl = res.finalUrl;
  const store = knownStore(finalUrl);
  const fallback: ProductMetadata = {
    url: finalUrl,
    title: titleFromAmazonUrl(finalUrl),
    image: null,
    price: null,
    currency: null,
    store: store ?? domainLabel(finalUrl),
  };

  const type = res.headers.get("content-type") ?? "";
  if (res.status >= 400 || !type.includes("html")) return fallback;

  return parseProductHtml(new TextDecoder("utf-8").decode(res.body), finalUrl);
}

/** Parseo puro (sin red), separado para poder testearlo con HTML de ejemplo. */
export function parseProductHtml(html: string, finalUrl: string): ProductMetadata {
  const store = knownStore(finalUrl);
  const $ = cheerio.load(html);
  const ld = fromJsonLd($);

  const title =
    ld.title ??
    meta($, "og:title", "twitter:title") ??
    ($("#productTitle").text().trim() || null) ??
    titleFromAmazonUrl(finalUrl) ??
    ($("title").first().text().trim() || null);

  const image =
    ld.image ??
    meta($, "og:image", "og:image:secure_url", "twitter:image", "image") ??
    $('link[rel="image_src"]').attr("href") ??
    $("#landingImage").attr("data-old-hires") ??
    null;

  const price =
    ld.price ??
    parsePrice(meta($, "product:price:amount", "og:price:amount", "price")) ??
    null;

  const currency =
    ld.currency ??
    meta($, "product:price:currency", "og:price:currency", "priceCurrency")?.toUpperCase() ??
    null;

  const siteName = meta($, "og:site_name");

  return {
    url: finalUrl,
    title: clean(title, 200),
    image: absolute(image, finalUrl),
    price,
    currency: currency && /^[A-Z]{3}$/.test(currency) ? currency : null,
    store: store ?? clean(siteName, 60) ?? domainLabel(finalUrl),
  };
}
