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

/** Challenge-page-only markers: Cloudflare, DataDome and PerimeterX also load scripts on normal pages. */
const SIGNATURES: [BlockedBy, RegExp][] = [
  ["akamai", /bm-verify=|errors\.edgesuite\.net|errors&#46;edgesuite&#46;net/i],
  ["datadome", /captcha-delivery\.com|var dd=\{/i],
  ["cloudflare", /<title>\s*(just a moment\.\.\.|attention required! \| cloudflare)\s*<\/title>|_cf_chl_opt|cf-chl-/i],
  ["perimeterx", /px-captcha/i],
  ["imperva", /_Incapsula_Resource|Incapsula incident ID/i],
  ["amazon", /\/errors\/validateCaptcha|api-services-support@amazon\.com/i],
  ["mercadolibre", /suspicious-traffic-frontend|gz\/account-verification/i],
];

/** Challenge pages are a few KB; product pages are hundreds. */
const MAX_CHALLENGE_SIZE = 100_000;

export function detectBlock({ status, html }: { status: number; html: string }): BlockedBy | null {
  if (html.length <= MAX_CHALLENGE_SIZE) {
    for (const [by, signature] of SIGNATURES) if (signature.test(html)) return by;
  }
  if (status === 429) return "rate-limit";
  if (status === 401 || status === 403) return "forbidden";
  return null;
}
