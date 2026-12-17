/**
 * Reconoce cuando la tienda no devolvió el producto sino una página anti-bot
 * (desafío JS, captcha, "acceso denegado"). Sirve para no tomar basura de esa
 * página (título "etsy.com", logo como foto) y para avisarle a la persona.
 *
 * No intenta saltear nada: solo identifica el bloqueo.
 */

export type BlockedBy =
  | "akamai"
  | "datadome"
  | "cloudflare"
  | "perimeterx"
  | "imperva"
  | "amazon"
  | "mercadolibre"
  | "rate-limit"
  | "forbidden";

/**
 * Firmas de las páginas de desafío. Ojo: Cloudflare, DataDome y PerimeterX
 * también inyectan scripts en páginas normales, así que acá van solo marcas
 * que aparecen en la página de bloqueo y no en el sitio.
 */
const SIGNATURES: [BlockedBy, RegExp][] = [
  ["akamai", /bm-verify=|errors\.edgesuite\.net|errors&#46;edgesuite&#46;net/i],
  ["datadome", /captcha-delivery\.com|var dd=\{/i],
  ["cloudflare", /<title>\s*(just a moment\.\.\.|attention required! \| cloudflare)\s*<\/title>|_cf_chl_opt|cf-chl-/i],
  ["perimeterx", /px-captcha/i],
  ["imperva", /_Incapsula_Resource|Incapsula incident ID/i],
  ["amazon", /\/errors\/validateCaptcha|api-services-support@amazon\.com/i],
  ["mercadolibre", /suspicious-traffic-frontend|gz\/account-verification/i],
];

/** Las páginas de bloqueo pesan pocos KB; una página de producto, cientos. */
const MAX_CHALLENGE_SIZE = 100_000;

export function detectBlock({ status, html }: { status: number; html: string }): BlockedBy | null {
  if (html.length <= MAX_CHALLENGE_SIZE) {
    for (const [by, signature] of SIGNATURES) if (signature.test(html)) return by;
  }
  if (status === 429) return "rate-limit";
  if (status === 401 || status === 403) return "forbidden";
  return null;
}
