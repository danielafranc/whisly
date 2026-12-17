import "server-only";
import { safeFetch } from "../safe-fetch";
import type { ProductMetadata } from "../types";
import { detectBlock } from "./blocked";
import { parseProductHtml } from "./parse-product";
import { knownStore, storeFromUrl } from "./stores";
import { titleFromUrl } from "./url-title";

export { parseProductHtml } from "./parse-product";
export { storeFromUrl } from "./stores";

/**
 * Lee foto, nombre y precio del link de un producto.
 * 1. Baja la página (con safeFetch: anti-SSRF, timeout, límite de tamaño).
 * 2. Si es una página anti-bot, no la parsea: devuelve lo que se deduce del
 *    link y `blocked: true` para que la UI avise.
 * 3. Si no, parsea el HTML (ver parse-product.ts).
 */

export type FetchedPage = { finalUrl: string; status: number; contentType: string; html: string };
export type PageFetcher = (url: string) => Promise<FetchedPage>;
export type ScrapeResult = ProductMetadata & { blocked: boolean };

const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "es-AR,es;q=0.9,en;q=0.8",
};

export async function fetchProductPage(url: string): Promise<FetchedPage> {
  const res = await safeFetch(url, { headers: BROWSER_HEADERS });
  return {
    finalUrl: res.finalUrl,
    status: res.status,
    contentType: res.headers.get("content-type") ?? "",
    html: new TextDecoder("utf-8").decode(res.body),
  };
}

/** Lo mínimo que se sabe solo con el link. */
export function metadataFromUrl(url: string): ProductMetadata {
  return { url, title: titleFromUrl(url), image: null, price: null, currency: null, store: storeFromUrl(url) };
}

export async function scrapeProduct(rawUrl: string, fetchPage: PageFetcher = fetchProductPage): Promise<ScrapeResult> {
  const page = await fetchPage(rawUrl);

  const blockedBy = detectBlock(page);
  if (blockedBy) {
    console.warn(`[scraper] ${new URL(page.finalUrl).hostname} bloqueó la lectura (${blockedBy})`);
    // La URL final puede ser la página de verificación: se conserva el link que pegó la persona
    const fromFinal = metadataFromUrl(page.finalUrl);
    const fromRaw = metadataFromUrl(rawUrl);
    return {
      ...fromRaw,
      title: fromFinal.title ?? fromRaw.title,
      store: knownStore(page.finalUrl) ?? fromRaw.store,
      blocked: true,
    };
  }

  if (page.status >= 400 || !page.contentType.includes("html")) {
    return { ...metadataFromUrl(page.finalUrl), blocked: false };
  }

  return { ...parseProductHtml(page.html, page.finalUrl), blocked: false };
}
