import { expect, type Page } from "@playwright/test";
import { issueSignInCode, type Identity } from "./admin";
import { e2eConfig } from "./env";

/**
 * Ingreso por código, por la UI. Lo único que se intercepta es el pedido
 * "mandame el código" (para no enviar mails); el código es uno real de
 * Supabase y la verificación, las cookies y la redirección son las de verdad.
 * La página tiene que estar en /login.
 */
export async function signInWithCode(page: Page, email: string) {
  const { supabaseUrl } = e2eConfig();
  const supabaseOrigin = new URL(supabaseUrl).origin;
  const otpRequests: unknown[] = [];
  await page.route(
    (url) => url.origin === supabaseOrigin && url.pathname === "/auth/v1/otp",
    async (route) => {
      otpRequests.push(route.request().postDataJSON());
      await route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
    },
  );

  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByRole("button", { name: "Continuar" }).click();

  const codeField = page.getByLabel("Código", { exact: true });
  await expect(codeField).toBeVisible();
  expect(otpRequests, "la app tiene que pedir el código para el mail que se escribió").toEqual([
    expect.objectContaining({ email, create_user: true }),
  ]);

  const { code } = await issueSignInCode(email);
  await codeField.fill(code);
  await page.getByRole("button", { name: "Entrar" }).click();
}

/** Ingreso por el link mágico del mail (ruta /auth/confirm de la app). */
export async function signInWithMagicLink(page: Page, email: string, next = "/dashboard") {
  const { tokenHash, type } = await issueSignInCode(email);
  const params = new URLSearchParams({ token_hash: tokenHash, type, next });
  await page.goto(`/auth/confirm?${params}`);
  await page.waitForURL((url) => url.pathname === next);
}

/** Pantalla "¿Cómo te llamás?": nombre + @usuario, y entra a la app. */
export async function completeOnboarding(page: Page, identity: Identity) {
  await expect(page.getByRole("heading", { name: "¿Cómo te llamás?" })).toBeVisible();
  await page.getByLabel("Nombre", { exact: true }).fill(identity.displayName);
  await page.getByLabel("Usuario", { exact: true }).fill(identity.username);
  await expect(page.getByRole("status").filter({ hasText: "Disponible" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.waitForURL("**/dashboard");
}
