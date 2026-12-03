import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * fetch() para URLs que pega la usuaria (links de productos e imágenes).
 * Evita SSRF: solo http/https, sin IPs privadas ni localhost, valida cada
 * redirect, con timeout y límite de tamaño.
 *
 * Limitación conocida: no protege contra DNS rebinding (se resuelve el host
 * antes del fetch y fetch vuelve a resolverlo). Para producción con tráfico
 * real conviene correr el scraper en un servicio aislado sin acceso a la red
 * interna.
 */

const MAX_REDIRECTS = 5;

function isPrivateIPv4(ip: string) {
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function isPrivateIP(ip: string) {
  if (isIP(ip) === 4) return isPrivateIPv4(ip);
  const v6 = ip.toLowerCase();
  if (v6 === "::" || v6 === "::1") return true;
  if (v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80")) return true;
  const mapped = v6.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIPv4(mapped[1]);
  return false;
}

export class UnsafeUrlError extends Error {}

export async function assertPublicUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError("URL inválida");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("Solo se aceptan links http o https");
  }
  if (url.username || url.password) throw new UnsafeUrlError("URL inválida");

  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".internal")) {
    throw new UnsafeUrlError("Host no permitido");
  }
  const addresses = isIP(host)
    ? [{ address: host }]
    : await lookup(host, { all: true }).catch(() => {
        throw new UnsafeUrlError("No se pudo resolver el dominio");
      });
  if (addresses.length === 0 || addresses.some((a) => isPrivateIP(a.address))) {
    throw new UnsafeUrlError("Host no permitido");
  }
  return url;
}

type SafeFetchOptions = {
  timeoutMs?: number;
  maxBytes?: number;
  headers?: Record<string, string>;
};

export async function safeFetch(rawUrl: string, opts: SafeFetchOptions = {}) {
  const { timeoutMs = 8000, maxBytes = 3_000_000, headers = {} } = opts;
  const signal = AbortSignal.timeout(timeoutMs);

  let current = rawUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const url = await assertPublicUrl(current);
    const res = await fetch(url, { redirect: "manual", signal, headers });

    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location")!, url).toString();
      continue;
    }

    const body = await readLimited(res, maxBytes);
    return { finalUrl: url.toString(), status: res.status, headers: res.headers, body };
  }
  throw new UnsafeUrlError("Demasiadas redirecciones");
}

async function readLimited(res: Response, maxBytes: number) {
  if (!res.body) return new Uint8Array();
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  const kept = chunks.reduce((n, c) => n + c.byteLength, 0);
  const out = new Uint8Array(kept);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}
