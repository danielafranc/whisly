import { defineConfig, devices } from "@playwright/test";
import { DEVICE, loadEnvFiles } from "./e2e/support/env";

loadEnvFiles();
const baseURL = (process.env.E2E_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Tests end-to-end (ver e2e/README.md). Corren contra la app y el Supabase de .env.local. */
export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.spec.ts",
  outputDir: "test-results/e2e",
  globalSetup: "./e2e/global-setup.ts",
  // `next dev` compila cada pantalla la primera vez que se abre
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: true,
  workers: process.env.CI ? 1 : 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["json", { outputFile: "test-results/e2e-results.json" }],
  ],
  use: {
    ...devices[DEVICE],
    baseURL,
    locale: "es-AR",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [{ name: "mobile-chromium" }],
  webServer: {
    // En CI la app ya viene compilada (paso "Build" del workflow): se prueba el build de producción
    command: process.env.CI ? "npm run start" : "npm run dev",
    url: baseURL,
    // Si ya tenés `npm run dev` corriendo, se usa ese
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
