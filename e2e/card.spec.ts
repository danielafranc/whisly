import type { Locator, Page } from "@playwright/test";
import { signInWithMagicLink } from "./support/auth";
import { expect, test } from "./support/fixtures";
import { keepImage, PRODUCT_COLOR, solidPng } from "./support/images";

const PHOTO_URL = "https://tienda.example/foto.png";
const WITH_PHOTO = "Lámpara de mesa";
const WITHOUT_PHOTO = "Cuaderno de tapa dura";

async function box(locator: Locator) {
  const bounds = await locator.boundingBox();
  if (!bounds) throw new Error("El elemento no está visible");
  return bounds;
}

async function expectCardLook(page: Page) {
  const card = page.getByRole("button", { name: WITH_PHOTO });
  const photo = card.locator("img");
  const title = card.getByText(WITH_PHOTO, { exact: true });
  await expect(card.getByText("Falabella", { exact: true })).toBeVisible();
  await expect(card.getByText("$ 32.500", { exact: true })).toBeVisible();
  // La tarjeta es el único control: sin botones como "Lo regalo yo"
  const tile = page.getByRole("listitem").filter({ hasText: WITH_PHOTO });
  await expect(tile.getByRole("button")).toHaveCount(1);
  await expect(tile.getByRole("link")).toHaveCount(0);
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
      message: "la foto del producto tiene que cargar",
    })
    .toBe(true);

  // La foto ocupa toda la tarjeta, que es 4:5
  const cardBox = await box(card);
  const photoBox = await box(photo);
  expect(cardBox.width / cardBox.height).toBeCloseTo(4 / 5, 1);
  expect(photoBox.width).toBeGreaterThan(cardBox.width - 4);
  expect(photoBox.height).toBeGreaterThan(cardBox.height - 4);
  await expect(photo).toHaveCSS("object-fit", "cover");

  // Panel de vidrio: desenfoca la foto, es translúcido y flota abajo con margen
  const panel = title.locator("..");
  await expect(panel).toHaveCSS("backdrop-filter", /blur\(18px\)/);
  await expect(panel).toHaveCSS("background-color", /(\/ 0\.68\)|, 0\.68\))$/);
  const panelBox = await box(panel);
  expect(panelBox.x).toBeGreaterThan(cardBox.x);
  expect(panelBox.x + panelBox.width).toBeLessThan(cardBox.x + cardBox.width);
  const bottomGap = cardBox.y + cardBox.height - (panelBox.y + panelBox.height);
  expect(bottomGap).toBeGreaterThan(0);
  expect(bottomGap).toBeLessThan(12);
  expect(panelBox.y).toBeGreaterThan(cardBox.y + cardBox.height / 3);

  const placeholder = page.getByRole("button", { name: WITHOUT_PHOTO });
  await expect(placeholder.getByText("Sin foto")).toBeVisible();
  await expect(placeholder.locator("img")).toHaveCount(0);
}

test.describe("tarjeta del deseo", () => {
  test("foto a tarjeta completa con panel de vidrio, en Mis deseos y en la lista compartida", async ({
    page,
    users,
  }, testInfo) => {
    await page.context().route(PHOTO_URL, (route) =>
      route.fulfill({ contentType: "image/png", body: solidPng(600, 600, PRODUCT_COLOR) }),
    );
    const user = await users.create("Lu", {
      wishes: [
        { title: WITH_PHOTO, image_url: PHOTO_URL, store: "Falabella", price: 32500, currency: "ARS" },
        { title: WITHOUT_PHOTO },
      ],
    });
    await signInWithMagicLink(page, user.email);

    await test.step("Mis deseos", async () => {
      await expectCardLook(page);
      await keepImage(testInfo, "mis-deseos.png", await page.screenshot({ fullPage: true }));
    });

    await test.step("Lista compartida", async () => {
      await page.goto(`/u/${user.username}`);
      await expectCardLook(page);
      await keepImage(testInfo, "lista-compartida.png", await page.screenshot({ fullPage: true }));
    });
  });
});
