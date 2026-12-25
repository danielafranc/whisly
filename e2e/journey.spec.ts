import type { Page } from "@playwright/test";
import { findShareId } from "./support/admin";
import { completeOnboarding, signInWithCode, signInWithMagicLink } from "./support/auth";
import { lastCopied, nextShare, pasteInto, shareCount } from "./support/device";
import { e2eConfig, isLocalSupabase } from "./support/env";
import { expect, test } from "./support/fixtures";
import { colorCoverage, keepImage, pngSize, PRODUCT_COLOR, solidPng } from "./support/images";

const PRODUCT_URL = "https://www.zara.com/ar/es/vestido-lino-midi-p02731045.html";

/**
 * El recorrido principal, todo por la UI y en un teléfono:
 * Sofi (cuenta nueva) ingresa → agrega un producto por link → lo comparte y
 * crea la imagen para Instagram → una invitada y Lucas (otra cuenta) abren
 * su link y ven el producto.
 */
test("de punta a punta: ingresar, agregar un deseo, compartirlo en Instagram y que otra persona lo vea", async ({
  page,
  users,
  openDevice,
}, testInfo) => {
  const { baseURL, supabaseUrl } = e2eConfig();
  const localSupabase = isLocalSupabase(supabaseUrl);
  const owner = await users.create("Sofi", { profile: false });
  const friend = await users.create("Lucas");
  const product = { title: `Vestido de lino ${owner.username.slice(4, 10)}`, notes: "Talle M, color crudo" };
  const profileUrl = `${baseURL}/u/${owner.username}`;
  const nav = page.getByRole("navigation", { name: "Navegación principal" });

  let photoUrl = "";
  let sharedLink = "";
  let story: Buffer = Buffer.alloc(0);
  let guest: Page | undefined;

  await test.step("1. Sofi ingresa con el código del mail y elige su @usuario", async () => {
    await page.goto("/dashboard");
    await page.waitForURL((url) => url.pathname === "/login");
    await signInWithCode(page, owner.email);
    await page.waitForURL("**/onboarding");
    await completeOnboarding(page, owner);
    await expect(page.getByRole("heading", { level: 1, name: "Mis deseos" })).toBeVisible();
    await expect(page.getByText("Tu lista está vacía")).toBeVisible();
  });

  await test.step("2. Agrega un producto pegando el link de la tienda y subiendo una foto", async () => {
    // La lectura real de páginas de tiendas se prueba con HTML guardado en
    // src/lib/scraper/__tests__. Acá se fija la respuesta de /api/metadata
    // para no depender de que la tienda responda (ni de su anti-bot).
    const lookups: string[] = [];
    await page.route("**/api/metadata?**", async (route) => {
      lookups.push(new URL(route.request().url()).searchParams.get("url") ?? "");
      await route.fulfill({
        json: { url: PRODUCT_URL, title: product.title, image: null, price: 89999, currency: "ARS", store: "Zara", blocked: false },
      });
    });

    await nav.getByRole("button", { name: "Agregar deseo" }).click();
    const sheet = page.getByRole("dialog", { name: "Nuevo deseo" });
    await expect(sheet).toBeVisible();

    // Como cuando se comparte desde la app de la tienda: texto + link
    await pasteInto(sheet.getByLabel("Link del producto"), `Mirá este vestido ${PRODUCT_URL}`);
    await expect(sheet.getByLabel("Nombre del deseo")).toHaveValue(product.title);
    await expect(sheet.getByLabel("Link del producto")).toHaveValue(PRODUCT_URL);
    expect(lookups).toEqual([PRODUCT_URL]);
    await expect(sheet.getByRole("status")).toHaveText("No encontramos la foto. Subí una.");

    await sheet.getByLabel("Subir foto").setInputFiles({
      name: "vestido.png",
      mimeType: "image/png",
      buffer: solidPng(600, 600, PRODUCT_COLOR),
    });
    await expect(sheet.getByLabel("Cambiar foto")).toBeAttached();
    await expect(sheet.getByRole("status")).toHaveCount(0);
    photoUrl = await sheet.locator('input[name="image_url"]').inputValue();
    expect(photoUrl).toContain(`${new URL(supabaseUrl).origin}/storage/v1/object/public/wish-photos/${owner.id}/`);

    await sheet.getByLabel("Detalles").fill(product.notes);
    await sheet.getByRole("button", { name: "Agregar deseo" }).click();
    await expect(sheet).toBeHidden();

    const card = page.getByRole("button", { name: product.title });
    await expect(card).toBeVisible();
    await expect(card.locator("img")).toHaveAttribute("src", photoUrl);
    await expect(card.getByText("Zara", { exact: true })).toBeVisible();
    await expect(card.getByText("$ 89.999", { exact: true })).toBeVisible();
    await expect(page.getByText("deseo", { exact: true })).toBeVisible(); // "1 deseo"
  });

  await test.step("3. Comparte su link desde \"Mis deseos\" (hoja de compartir del teléfono)", async () => {
    const before = await shareCount(page);
    await page.getByRole("button", { name: "Compartir" }).click();
    const share = await nextShare(page, before);
    expect(share).toMatchObject({ url: profileUrl, title: `Los deseos de ${owner.displayName}` });
  });

  await test.step("4. Desde Perfil copia su link y crea la imagen para la historia de Instagram", async () => {
    await nav.getByRole("link", { name: "Perfil" }).click();
    await page.waitForURL("**/dashboard/profile");
    const linkCard = page.getByRole("region", { name: "Tu link" });
    await expect(linkCard.getByText(`${new URL(baseURL).host}/u/${owner.username}`)).toBeVisible();

    await linkCard.getByRole("button", { name: "Copiar link" }).click();
    await expect(linkCard.getByRole("button", { name: "Link copiado" })).toBeVisible();
    expect(await lastCopied(page)).toBe(profileUrl);

    const shareId = await findShareId(owner.id);
    expect(shareId, "el onboarding tiene que crear la lista pública").toMatch(/^[0-9a-f]{12}$/);

    // "Historia" copia el link (para el sticker "Enlace" de Instagram) y abre la vista previa
    const copiesBefore = await page.evaluate(() => window.__e2e.clipboard.length);
    await linkCard.getByRole("button", { name: "Historia" }).click();
    await expect.poll(() => page.evaluate(() => window.__e2e.clipboard.length)).toBeGreaterThan(copiesBefore);
    sharedLink = (await lastCopied(page)) ?? "";
    expect(sharedLink).toBe(profileUrl);

    const storySheet = page.getByRole("dialog", { name: "Tu historia" });
    const preview = storySheet.getByRole("img", { name: `Los deseos de ${owner.displayName}` });
    await expect(preview).toBeVisible();
    await expect
      .poll(() => preview.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
        message: "la vista previa de la historia tiene que cargar",
      })
      .toBe(true);

    const before = await shareCount(page);
    await storySheet.getByRole("button", { name: "Compartir en Instagram" }).click();
    const share = await nextShare(page, before);
    expect(share.files).toHaveLength(1);
    expect(share.files[0]).toMatchObject({ name: `wishlist-${shareId}.png`, type: "image/png" });
    expect(share.title).toBe(`Los deseos de ${owner.displayName}`);
    story = share.files[0].bytes;
  });

  await test.step("5. La imagen de la historia está bien armada (1080×1920, con la foto del producto)", async () => {
    await keepImage(testInfo, "instagram-story.png", story);
    expect(pngSize(story), "tiene que ser un PNG del tamaño de una historia").toEqual({ width: 1080, height: 1920 });
    expect(story.length, "una imagen casi vacía indica que no se dibujó nada").toBeGreaterThan(50_000);
    if (localSupabase) {
      testInfo.annotations.push({ type: "skip-check", description: "Supabase local: safeFetch no deja bajar fotos de IPs privadas" });
      return;
    }
    const coverage = await colorCoverage(page, story, PRODUCT_COLOR);
    // La foto ocupa ~4% de la imagen (una baldosa de 350px); un placeholder da 0
    expect(coverage, "la foto del producto tiene que aparecer en la historia").toBeGreaterThan(0.02);
  });

  await test.step("6. Una invitada (sin cuenta) abre el link y ve el deseo de Sofi", async () => {
    guest = await openDevice("invitada");
    await guest.goto(sharedLink);
    await expect(guest.getByRole("heading", { level: 1, name: owner.displayName })).toBeVisible();
    // Exacto: Next manda el <title> ("Los deseos de … (@usuario)") dentro del body, y también contiene el @usuario
    await expect(guest.getByText(`@${owner.username}`, { exact: true })).toBeVisible();
    await expect(guest.getByText("Así ven tu lista")).toHaveCount(0);

    const card = guest.getByRole("listitem").filter({ hasText: product.title });
    await expect(card.getByText("$ 89.999", { exact: true })).toBeVisible();
    const photo = card.locator("img");
    await expect(photo).toHaveAttribute("src", photoUrl);
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), {
        message: "la foto del deseo tiene que cargar",
      })
      .toBe(true);

    await card.getByRole("button", { name: product.title }).click();
    const detail = guest.getByRole("dialog", { name: "Deseo" });
    await expect(detail.getByText(product.notes)).toBeVisible();
    await expect(detail.getByText("$ 89.999", { exact: true })).toBeVisible();
    await expect(detail.getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
    await expect(detail.getByRole("link", { name: "Ver en Zara" })).toHaveAttribute("href", PRODUCT_URL);
  });

  await test.step("7. La vista previa del link (WhatsApp, mensajes de Instagram) se genera", async () => {
    if (!guest) throw new Error("falta el paso anterior");
    const ogImage = await guest.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(ogImage, "el perfil tiene que declarar og:image").toBeTruthy();
    // metadataBase usa NEXT_PUBLIC_SITE_URL: se pide al servidor que se está probando
    const { pathname, search } = new URL(ogImage!);
    const response = await guest.request.get(`${pathname}${search}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");

    const preview = await response.body();
    await keepImage(testInfo, "link-preview.png", preview);
    expect(pngSize(preview)).toEqual({ width: 1200, height: 630 });
    if (!localSupabase) {
      const coverage = await colorCoverage(page, preview, PRODUCT_COLOR);
      expect(coverage, "la foto del producto tiene que aparecer en la vista previa").toBeGreaterThan(0.01);
    }
  });

  await test.step("8. Lucas ingresa con su cuenta, abre el link de Sofi y ve el deseo", async () => {
    const friendPhone = await openDevice("lucas");
    await signInWithMagicLink(friendPhone, friend.email);
    await friendPhone.goto(sharedLink);
    await expect(friendPhone.getByRole("heading", { level: 1, name: owner.displayName })).toBeVisible();
    await expect(friendPhone.getByText("Así ven tu lista")).toHaveCount(0);

    const card = friendPhone.getByRole("listitem").filter({ hasText: product.title });
    await expect(card.locator("img")).toHaveAttribute("src", photoUrl);
    await card.getByRole("button", { name: product.title }).click();
    await expect(friendPhone.getByRole("dialog", { name: "Deseo" }).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
  });
});
