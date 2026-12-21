import type { Page } from "@playwright/test";
import { signInWithMagicLink } from "./support/auth";
import { expect, test } from "./support/fixtures";
import { colorCoverage, sharpness, type Rgb } from "./support/images";

/** Fondo de la app (--color-pearl): es lo que pinta el navegador en el hueco del rebote. */
const PEARL: Rgb = [244, 242, 247];
const WISHES = Array.from({ length: 16 }, (_, i) => ({ title: `Deseo de prueba ${i + 1}` }));
/**
 * Bajo un borde, un nombre tiene que verse a lo sumo así de nítido que en el
 * medio (con los bordes da ~0,5; sin bordes, ~1). No se mide la fuerza del
 * blur: el Chromium headless de los tests no lo dibuja igual que un teléfono.
 */
const SOFTENED = 0.75;

type Spot = "arriba" | "medio" | "abajo";

/**
 * Hace scroll hasta que el nombre de un deseo quede pegado al borde de arriba,
 * en el medio o pegado al borde de abajo, y mide qué tan nítido se ve ahí.
 * El orden de la lista no es fijo: usa el primer deseo que se pueda llevar a ese lugar.
 */
async function titleSharpnessAt(page: Page, spot: Spot) {
  for (const { title } of WISHES) {
    const text = page.getByText(title, { exact: true });
    // React deja la lista un momento en un <div hidden> antes de mostrarla: ahí mide 0×0
    await expect(text).toBeVisible();
    const placed = await text.evaluate((element, spot) => {
      const box = element.getBoundingClientRect();
      const y = { arriba: 6, medio: (innerHeight - box.height) / 2, abajo: innerHeight - 6 - box.height }[spot];
      const target = box.top + scrollY - y;
      if (target < 0 || target > document.documentElement.scrollHeight - innerHeight) return false;
      scrollTo(0, target);
      return true;
    }, spot);
    if (!placed) continue;

    const clip = await text.boundingBox();
    if (!clip) throw new Error(`"${title}" no está en pantalla`);
    return sharpness(page, await page.screenshot({ clip }));
  }
  throw new Error(`Ningún deseo se puede llevar ${spot === "medio" ? "al medio" : `al borde de ${spot}`}`);
}

/** Qué parte de la primera (o última) fila de píxeles de la página es color perla. */
async function pearlAtPageEdge(page: Page, edge: "arriba" | "abajo") {
  const { width, height } = await page.evaluate((edge) => {
    scrollTo(0, edge === "arriba" ? 0 : document.documentElement.scrollHeight);
    return { width: innerWidth, height: innerHeight };
  }, edge);
  const row = await page.screenshot({ clip: { x: 0, y: edge === "arriba" ? 0 : height - 1, width, height: 1 } });
  return colorCoverage(page, row, PEARL, 4);
}

test.describe("bordes al hacer scroll", () => {
  test("lo que pasa bajo los bordes se suaviza y el fondo no se corta en el rebote", async ({ page, users }) => {
    const user = await users.create("Mica", { wishes: WISHES });
    await signInWithMagicLink(page, user.email);

    await test.step("mis deseos: el borde de arriba suaviza lo que pasa por debajo", async () => {
      const sharp = await titleSharpnessAt(page, "medio");
      expect(sharp).toBeGreaterThan(100);
      // El borde de arriba aparece a medida que se hace scroll: se espera al cuadro siguiente
      await expect.poll(() => titleSharpnessAt(page, "arriba")).toBeLessThan(sharp * SOFTENED);
    });

    await test.step("lista compartida: los dos bordes suavizan lo que pasa por debajo", async () => {
      await page.goto(`/u/${user.username}`);
      const sharp = await titleSharpnessAt(page, "medio");
      expect(sharp).toBeGreaterThan(100);
      await expect.poll(() => titleSharpnessAt(page, "arriba")).toBeLessThan(sharp * SOFTENED);
      await expect.poll(() => titleSharpnessAt(page, "abajo")).toBeLessThan(sharp * SOFTENED);
    });

    // La dueña no ve el botón "Armá tu wishly", así que los bordes de la página quedan libres
    await test.step("el fondo llega liso a los bordes de la página", async () => {
      expect(await pearlAtPageEdge(page, "arriba")).toBeGreaterThan(0.95);
      expect(await pearlAtPageEdge(page, "abajo")).toBeGreaterThan(0.95);
    });
  });
});
