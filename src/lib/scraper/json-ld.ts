import { parsePrice } from "./values";

/**
 * JSON-LD (schema.org) es la fuente más confiable de foto/nombre/precio, pero
 * muchas tiendas lo generan a mano con plantillas y sale JSON inválido
 * (Dyson mete saltos de línea crudos en "description"). Por eso se parsea en
 * dos pasadas: JSON.parse normal y, si falla, una reparación de los errores
 * típicos.
 */

type JsonLdNode = Record<string, unknown>;

export type JsonLdProduct = {
  name: string | null;
  images: string[];
  price: number | null;
  currency: string | null;
};

const PRODUCT_TYPES = new Set(["Product", "ProductGroup", "IndividualProduct", "ProductModel", "SomeProducts"]);

/** Parsea un bloque <script type="application/ld+json">. null si no tiene arreglo. */
export function parseJsonLd(text: string): unknown {
  const body = unwrap(text);
  if (!body) return null;
  try {
    return JSON.parse(body);
  } catch {}
  try {
    return JSON.parse(repairJson(body));
  } catch {
    return null;
  }
}

/** Saca envoltorios viejos: <!-- ... -->, //<![CDATA[ ... //]]> */
function unwrap(text: string) {
  return text
    .trim()
    .replace(/^(?:\/\/\s*)?(?:<!--|<!\[CDATA\[)/, "")
    .replace(/(?:\/\/\s*)?(?:-->|\]\]>)$/, "")
    .trim();
}

const VALID_ESCAPES = new Set(['"', "\\", "/", "b", "f", "n", "r", "t", "u"]);
const CONTROL_ESCAPES: Record<string, string> = { "\n": "\\n", "\r": "\\r", "\t": "\\t", "\b": "\\b", "\f": "\\f" };

function escapeControl(ch: string) {
  return CONTROL_ESCAPES[ch] ?? `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`;
}

/**
 * Recorre el texto una vez sabiendo si está dentro de un string y arregla:
 * caracteres de control crudos dentro de strings, escapes inválidos (\') y
 * comas finales antes de } o ].
 */
function repairJson(text: string) {
  const closesNext = /\s*[}\]]/y;
  let out = "";
  let inString = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") {
        const next = text[i + 1];
        if (next === undefined) break;
        i++;
        if (VALID_ESCAPES.has(next)) out += ch + next;
        else if (next.charCodeAt(0) < 0x20) out += escapeControl(next);
        else out += next; // \' → '
      } else if (ch === '"') {
        inString = false;
        out += ch;
      } else {
        out += ch.charCodeAt(0) < 0x20 ? escapeControl(ch) : ch;
      }
      continue;
    }
    if (ch === '"') inString = true;
    if (ch === ",") {
      closesNext.lastIndex = i + 1;
      if (closesNext.test(text)) continue; // coma final
    }
    out += ch;
  }
  return out;
}

/** Todos los nodos: arrays, @graph y mainEntity (WebPage → Product). */
function flatten(data: unknown): JsonLdNode[] {
  if (Array.isArray(data)) return data.flatMap(flatten);
  if (!data || typeof data !== "object") return [];
  const node = data as JsonLdNode;
  return [node, ...flatten(node["@graph"]), ...flatten(node.mainEntity)];
}

/** "@type": "http://schema.org/Product" | ["Thing","Product"] → ["Product", ...] */
function typeNames(node: JsonLdNode): string[] {
  const t = node["@type"];
  const list = Array.isArray(t) ? t : [t];
  return list.filter((x): x is string => typeof x === "string").map((x) => x.split(/[/:#]/).pop() ?? x);
}

function isProduct(node: JsonLdNode) {
  return typeNames(node).some((t) => PRODUCT_TYPES.has(t));
}

function text(v: unknown): string | null {
  if (typeof v === "string") return v.trim() || null;
  if (Array.isArray(v)) return text(v[0]);
  if (v && typeof v === "object" && "@value" in v) return text((v as JsonLdNode)["@value"]);
  return null;
}

/** image puede ser string, array, ImageObject ({url} o {contentUrl}) o mezcla. */
function imageUrls(v: unknown): string[] {
  if (typeof v === "string") return v.trim() ? [v.trim()] : [];
  if (Array.isArray(v)) return v.flatMap(imageUrls);
  if (v && typeof v === "object") {
    const node = v as JsonLdNode;
    return imageUrls(node.url ?? node.contentUrl);
  }
  return [];
}

/** Misma página ignorando query, hash y la barra final. */
function samePage(candidate: unknown, pageUrl: string) {
  if (typeof candidate !== "string") return false;
  try {
    const a = new URL(candidate, pageUrl);
    const b = new URL(pageUrl);
    const path = (u: URL) => u.pathname.replace(/\/+$/, "");
    return a.host === b.host && path(a) === path(b);
  } catch {
    return false;
  }
}

/**
 * El Product principal de la página. Si hay varios (productos relacionados),
 * gana el que apunta a esta URL; si no, el primero.
 */
function findProduct(nodes: JsonLdNode[], pageUrl: string) {
  const products = nodes.filter(isProduct);
  return products.find((p) => samePage(p.url, pageUrl) || samePage(p["@id"], pageUrl)) ?? products[0] ?? null;
}

export function productFromJsonLd(blocks: string[], pageUrl: string): JsonLdProduct | null {
  const nodes = blocks.flatMap((block) => flatten(parseJsonLd(block)));
  const product = findProduct(nodes, pageUrl);
  if (!product) return null;

  let images = imageUrls(product.image);
  if (images.length === 0 && Array.isArray(product.hasVariant)) {
    images = product.hasVariant.flatMap((variant) => imageUrls((variant as JsonLdNode)?.image));
  }

  const offers = Array.isArray(product.offers) ? product.offers[0] : product.offers;
  const offer = offers && typeof offers === "object" ? (offers as JsonLdNode) : null;
  const currency = typeof offer?.priceCurrency === "string" ? offer.priceCurrency.toUpperCase() : null;

  return {
    name: text(product.name),
    images,
    price: offer ? parsePrice(offer.price ?? offer.lowPrice) : null,
    currency,
  };
}
