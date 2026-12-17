/** Nombre de la tienda a partir de la URL. */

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

export function knownStore(url: string): string | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    for (const [re, name] of KNOWN_STORES) if (re.test(host)) return name;
  } catch {}
  return null;
}

/** "tienda.mitienda.com.ar" → "Mitienda" */
export function domainLabel(url: string): string | null {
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
