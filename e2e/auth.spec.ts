import { newIdentity } from "./support/admin";
import { signInWithCode, signInWithMagicLink } from "./support/auth";
import { e2eConfig } from "./support/env";
import { expect, test } from "./support/fixtures";

test.describe("ingreso", () => {
  test("las pantallas privadas mandan a /login y recuerdan adónde volver", async ({ page }) => {
    for (const path of ["/dashboard", "/dashboard/profile", "/onboarding"]) {
      await page.goto(path);
      await page.waitForURL((url) => url.pathname === "/login");
      expect(new URL(page.url()).searchParams.get("next")).toBe(path);
    }
  });

  test("con el código del mail entra y vuelve a la pantalla que había pedido", async ({ page, users }) => {
    const user = await users.create("Mica");
    await page.goto("/dashboard/profile");
    await page.waitForURL((url) => url.pathname === "/login");
    await signInWithCode(page, user.email);
    await page.waitForURL("**/dashboard/profile");
    await expect(page.getByText(`@${user.username}`).first()).toBeVisible();
  });

  test("un código equivocado muestra el error y no entra", async ({ page }) => {
    // Mail que no existe: no se crea ninguna cuenta (el envío se intercepta)
    const { email } = newIdentity("Nadie");
    const supabaseOrigin = new URL(e2eConfig().supabaseUrl).origin;
    await page.route(
      (url) => url.origin === supabaseOrigin && url.pathname === "/auth/v1/otp",
      (route) => route.fulfill({ status: 200, contentType: "application/json", body: "{}" }),
    );
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Código", { exact: true }).fill("000000");
    await page.getByRole("button", { name: "Entrar" }).click();
    // El anunciador de rutas de Next también tiene role="alert"
    await expect(page.getByRole("alert").filter({ hasText: "El código no es válido o ya venció." })).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("el link mágico del mail también hace entrar; uno inválido vuelve al login", async ({ page, users }) => {
    const user = await users.create("Juli");
    await signInWithMagicLink(page, user.email, "/dashboard");
    await expect(page.getByRole("heading", { level: 1, name: "Mis deseos" })).toBeVisible();

    await page.context().clearCookies();
    await page.goto("/auth/confirm?token_hash=no-es-un-token&type=magiclink&next=/dashboard");
    await page.waitForURL((url) => url.pathname === "/login" && url.searchParams.get("error") === "link");
  });

  test("cerrar sesión saca de la app", async ({ page, users }) => {
    const user = await users.create("Caro");
    await signInWithMagicLink(page, user.email, "/dashboard/profile");
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await page.waitForURL((url) => url.pathname === "/");
    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");
  });
});
