import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadEnvConfig } from "@next/env";

/** Teléfono que se emula en todos los tests (Chromium, así alcanza con un solo navegador). */
export const DEVICE = "Pixel 7";

/** Archivo con lo que solo usan los tests (la clave secreta nunca entra a la app). */
export const E2E_ENV_FILE = ".env.e2e.local";

let loaded = false;

/**
 * Carga las mismas variables que usa `next dev` (.env.local, etc.) y además
 * .env.e2e.local. Las variables ya definidas en el entorno (CI) ganan.
 */
export function loadEnvFiles() {
  if (loaded) return;
  loaded = true;
  const root = process.cwd();
  loadEnvConfig(root, true, { info: () => {}, error: console.error });
  const e2eFile = join(root, E2E_ENV_FILE);
  if (existsSync(e2eFile)) process.loadEnvFile(e2eFile);
}

function required(name: string, hint: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Falta ${name}. ${hint}`);
  return value;
}

export function e2eConfig() {
  loadEnvFiles();
  return {
    baseURL: (process.env.E2E_BASE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
    supabaseUrl: required("NEXT_PUBLIC_SUPABASE_URL", "Completá .env.local (ver README.md)."),
    // Sirve la "secret key" nueva (sb_secret_...) o la service_role key vieja
    supabaseSecretKey: required(
      process.env.SUPABASE_SERVICE_ROLE_KEY ? "SUPABASE_SERVICE_ROLE_KEY" : "SUPABASE_SECRET_KEY",
      `Copiala de Supabase → Project Settings → API Keys → Secret keys y guardala en ${E2E_ENV_FILE} (ver e2e/README.md).`,
    ),
    // Nunca se manda un mail a estas direcciones: el envío se intercepta
    emailDomain: process.env.E2E_EMAIL_DOMAIN ?? "example.com",
  };
}

/**
 * true si Supabase corre en una IP privada (supabase start). safeFetch bloquea
 * esas IPs a propósito, así que las imágenes generadas no pueden incluir fotos
 * subidas a ese Storage.
 */
export function isLocalSupabase(supabaseUrl: string) {
  const { hostname } = new URL(supabaseUrl);
  return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$)/.test(hostname) || hostname.endsWith(".localhost");
}
