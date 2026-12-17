import * as cheerio from "cheerio";
import type { ProductMetadata } from "../types";
import { collectImageCandidates, rankImages, type ImageCandidate } from "./images";
import { productFromJsonLd } from "./json-ld";
import { domainLabel, knownStore } from "./stores";
import { titleFromUrl } from "./url-title";
import { cleanText, parsePrice } from "./values";

/**
 * Parseo puro (sin red) de la página de un producto.
 * Orden de confianza: JSON-LD (schema.org Product) > Open Graph / meta > HTML.
 */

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

export function parseProductHtml(html: string, finalUrl: string): ProductMetadata {
  const store = knownStore(finalUrl);
  const $ = cheerio.load(html);
  const ld = productFromJsonLd(
    $('script[type="application/ld+json"]')
      .map((_, el) => $(el).text())
      .get(),
    finalUrl,
  );

  const title = cleanText(
    ld?.name ??
      meta($, "og:title", "twitter:title") ??
      ($("#productTitle").text().trim() || null) ??
      titleFromUrl(finalUrl) ??
      ($("title").first().text().trim() || null),
    200,
  );

  const candidates: ImageCandidate[] = [
    ...(ld?.images ?? []).map((url): ImageCandidate => ({ url, source: "json-ld" })),
    ...collectImageCandidates($, { amazon: store === "Amazon" }),
  ];
  const [image = null] = rankImages(candidates, { pageUrl: finalUrl, title });

  const price = ld?.price ?? parsePrice(meta($, "product:price:amount", "og:price:amount", "price")) ?? null;

  const currency =
    ld?.currency ?? meta($, "product:price:currency", "og:price:currency", "priceCurrency")?.toUpperCase() ?? null;

  return {
    url: finalUrl,
    title,
    image,
    price,
    currency: currency && /^[A-Z]{3}$/.test(currency) ? currency : null,
    store: store ?? cleanText(meta($, "og:site_name"), 60) ?? domainLabel(finalUrl),
  };
}
