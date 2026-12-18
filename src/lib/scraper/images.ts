import type * as cheerio from "cheerio";
import { absoluteUrl, foldText } from "./values";

export type ImageSource = "json-ld" | "store" | "microdata" | "open-graph" | "twitter" | "meta" | "img";

export type ImageCandidate = {
  url: string;
  source: ImageSource;
  width?: number;
  height?: number;
  /** The <img> alt/title, to check whether it names the product. */
  hint?: string;
};

const SOURCE_SCORE: Record<ImageSource, number> = {
  "json-ld": 100,
  store: 95,
  microdata: 85,
  "open-graph": 80,
  twitter: 70,
  meta: 60,
  img: 30,
};

const NOT_PRODUCT_PENALTY = 70;
const SMALL_PENALTY = 20;
const AGREEMENT_BONUS = 3;

const NOT_PRODUCT =
  /(^|[\W_])(logos?|icons?|favicons?|sprites?|placeholders?|spacers?|blank|badges?|banners?|backgrounds?|bg|no-?image|default-?image|loading|loader|avatars?)([\W_]|$)/i;

const TRACKING_HOSTS = /(^|\.)(facebook\.com|facebook\.net|doubleclick\.net|google-analytics\.com|googletagmanager\.com|bat\.bing\.com)$/i;

/** Title words that identify the product, without the store suffix ("X | Store"). */
function titleTokens(title: string | null) {
  if (!title) return [];
  const name = title.split("|")[0];
  return [...new Set(foldText(name).split(/[^a-z0-9]+/).filter((t) => t.length >= 4))];
}

function words(s: string) {
  return new Set(foldText(s).split(/[^a-z0-9]+/));
}

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

function score(candidate: ImageCandidate, url: URL, tokens: string[]): number | null {
  if (TRACKING_HOSTS.test(url.hostname)) return null;
  if (/\.svg$/i.test(url.pathname)) return null;

  const size = Math.max(candidate.width ?? 0, candidate.height ?? 0);
  if (size > 0 && size < 100) return null;

  let points = SOURCE_SCORE[candidate.source];
  const path = safeDecode(url.pathname);
  if (NOT_PRODUCT.test(path) || NOT_PRODUCT.test(candidate.hint ?? "")) points -= NOT_PRODUCT_PENALTY;
  if (size > 0 && size < 300) points -= SMALL_PENALTY;

  // A loose <img> could be anything: it only counts if it names the product
  if (candidate.source === "img") {
    const haystack = words(`${candidate.hint ?? ""} ${path}`);
    if (!tokens.some((t) => haystack.has(t))) return null;
  }

  return points > 0 ? points : null;
}

export function rankImages(
  candidates: ImageCandidate[],
  { pageUrl, title }: { pageUrl: string; title: string | null },
): string[] {
  const tokens = titleTokens(title);
  type Entry = { score: number; sources: Set<ImageSource>; order: number };
  const merged = new Map<string, Entry>();

  candidates.forEach((candidate, order) => {
    const href = absoluteUrl(candidate.url, pageUrl);
    if (!href) return;
    const points = score(candidate, new URL(href), tokens);
    if (points === null) return;

    const entry = merged.get(href) ?? { score: points, sources: new Set<ImageSource>(), order };
    entry.score = Math.max(entry.score, points);
    // Showing an image in an <img> doesn't declare it the product photo
    if (candidate.source !== "img") entry.sources.add(candidate.source);
    merged.set(href, entry);
  });

  const total = (e: Entry) => e.score + AGREEMENT_BONUS * Math.max(0, e.sources.size - 1);
  return [...merged.entries()]
    .sort(([, a], [, b]) => total(b) - total(a) || a.order - b.order)
    .map(([href]) => href);
}

export function largestFromSrcset(srcset: string | null | undefined): string | null {
  if (!srcset) return null;
  let best: string | null = null;
  let bestSize = -1;
  let i = 0;
  while (i < srcset.length) {
    while (i < srcset.length && /[\s,]/.test(srcset[i])) i++;
    if (i >= srcset.length) break;

    // URLs have no spaces but may contain commas (Cloudinary: w_200,h_200)
    let start = i;
    while (i < srcset.length && !/\s/.test(srcset[i])) i++;
    let url = srcset.slice(start, i);
    let descriptor = "";
    if (url.endsWith(",")) {
      url = url.replace(/,+$/, "");
    } else {
      start = i;
      while (i < srcset.length && srcset[i] !== ",") i++;
      descriptor = srcset.slice(start, i).trim();
    }

    const size = parseFloat(descriptor) || 1; // "1200w" → 1200, "2x" → 2, none → 1
    if (url && size > bestSize) {
      best = url;
      bestSize = size;
    }
  }
  return best;
}

function firstUsable(...values: (string | null | undefined)[]) {
  return values.find((v) => v?.trim() && !v.trim().startsWith("data:"))?.trim() ?? null;
}

function dimension(v: string | undefined) {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Amazon's #landingImage has the large photo in data-old-hires and every size in data-a-dynamic-image. */
function amazonCandidates($: cheerio.CheerioAPI): ImageCandidate[] {
  const img = $("#landingImage, #imgBlkFront, #ebooksImgBlkFront").first();
  if (!img.length) return [];
  const out: ImageCandidate[] = [];

  const hires = img.attr("data-old-hires");
  if (hires?.trim()) out.push({ url: hires, source: "store" });

  try {
    const sizes = JSON.parse(img.attr("data-a-dynamic-image") ?? "{}") as Record<string, [number, number]>;
    Object.entries(sizes)
      .sort(([, a], [, b]) => b[0] * b[1] - a[0] * a[1])
      .forEach(([url, [width, height]]) => out.push({ url, source: "store", width, height }));
  } catch {}

  return out;
}

const MAX_IMG_TAGS = 60;

export function collectImageCandidates($: cheerio.CheerioAPI, { amazon }: { amazon: boolean }): ImageCandidate[] {
  const out: ImageCandidate[] = amazon ? amazonCandidates($) : [];
  const push = (url: string | null | undefined, source: ImageSource) => {
    if (url?.trim()) out.push({ url, source });
  };

  $('[itemtype*="schema.org/Product"] [itemprop="image"]').each((_, el) => {
    const node = $(el);
    push(firstUsable(node.attr("content"), node.attr("src"), node.attr("href"), node.attr("data-src")), "microdata");
  });

  $('meta[property="og:image"], meta[property="og:image:url"], meta[property="og:image:secure_url"], meta[name="og:image"]').each(
    (_, el) => push($(el).attr("content"), "open-graph"),
  );

  $('meta[name="twitter:image"], meta[name="twitter:image:src"], meta[property="twitter:image"]').each((_, el) =>
    push($(el).attr("content"), "twitter"),
  );

  $('link[rel="image_src"]').each((_, el) => push($(el).attr("href"), "meta"));
  $('meta[itemprop="image"], meta[name="image"]').each((_, el) => push($(el).attr("content"), "meta"));

  $("img")
    .filter((_, el) => $(el).closest("header, footer, nav").length === 0)
    .slice(0, MAX_IMG_TAGS)
    .each((_, el) => {
      const img = $(el);
      const url = firstUsable(
        img.attr("data-zoom-image"),
        img.attr("data-large_image"),
        largestFromSrcset(img.attr("data-srcset") ?? img.attr("srcset")),
        img.attr("data-src"),
        img.attr("data-lazy-src"),
        img.attr("data-original"),
        img.attr("src"),
      );
      if (!url) return;
      out.push({
        url,
        source: "img",
        width: dimension(img.attr("width")),
        height: dimension(img.attr("height")),
        hint: img.attr("alt") ?? img.attr("title"),
      });
    });

  return out;
}
