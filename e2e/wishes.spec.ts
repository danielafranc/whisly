import { signInWithMagicLink } from "./support/auth";
import { expect, test } from "./support/fixtures";

test.describe("mis deseos", () => {
  test("editar el nombre de un deseo (Guardar solo con cambios) y después borrarlo", async ({ page, users }) => {
    const user = await users.create("Vale", {
      wishes: [{ title: "Auriculares inalámbricos", url: "https://www.mercadolibre.com.ar/p/MLA123", notes: "Negros" }],
    });
    await signInWithMagicLink(page, user.email);

    await page.getByRole("button", { name: "Auriculares inalámbricos" }).click();
    const sheet = page.getByRole("dialog", { name: "Editar deseo" });
    await expect(sheet.getByLabel("Detalles")).toHaveValue("Negros");
    const save = sheet.getByRole("button", { name: "Guardar" });
    await expect(save, "sin cambios no hay nada que guardar").toBeDisabled();
    await sheet.getByLabel("Nombre del deseo").fill("Auriculares con cancelación de ruido");
    await expect(save).toBeEnabled();
    await save.click();
    await expect(sheet).toBeHidden();
    await expect(page.getByRole("button", { name: "Auriculares con cancelación de ruido" })).toBeVisible();

    // El link público muestra el cambio
    await page.goto(`/u/${user.username}`);
    await expect(page.getByText("Auriculares con cancelación de ruido")).toBeVisible();
    await page.goto("/dashboard");

    await page.getByRole("button", { name: "Auriculares con cancelación de ruido" }).click();
    await sheet.getByRole("button", { name: "Borrar deseo" }).click();
    await sheet.getByRole("button", { name: "Sí, borrar" }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByText("Tu lista está vacía")).toBeVisible();
  });
});
