import { test as base, devices, type BrowserContext, type Page } from "@playwright/test";
import {
  createAuthUser,
  deleteTestUser,
  newIdentity,
  seedProfile,
  seedWish,
  type SeedWish,
  type TestUser,
} from "./admin";
import { installDeviceStubs } from "./device";
import { DEVICE, e2eConfig } from "./env";

type CreateUserOptions = {
  /** false = cuenta recién creada, sin perfil (le toca el onboarding). */
  profile?: boolean;
  wishes?: SeedWish[];
};

/** Crea cuentas de prueba por API y las borra (con sus fotos) al terminar el test. */
class TestUsers {
  private ids: string[] = [];

  async create(label: string, { profile = true, wishes = [] }: CreateUserOptions = {}): Promise<TestUser> {
    const identity = newIdentity(label);
    const id = await createAuthUser(identity.email);
    this.ids.push(id);
    if (!profile) return { ...identity, id };

    const list = await seedProfile(id, identity);
    for (const wish of wishes) await seedWish(list.wishlistId, wish);
    return { ...identity, id, ...list };
  }

  async cleanup() {
    const results = await Promise.allSettled(this.ids.map((id) => deleteTestUser(id)));
    const failed = results.filter((result) => result.status === "rejected");
    if (failed.length) console.warn(`No se pudieron borrar ${failed.length} cuentas de prueba (se borran en la próxima corrida).`);
  }
}

type OpenDevice = (label: string, options?: { canShareFiles?: boolean }) => Promise<Page>;

type Fixtures = {
  users: TestUsers;
  /** Otro teléfono (otra persona): contexto nuevo, sin sesión ni datos guardados. */
  openDevice: OpenDevice;
};

export const test = base.extend<Fixtures>({
  // El teléfono principal también anota lo que se comparte/copia
  context: async ({ context }, provide) => {
    await installDeviceStubs(context);
    await provide(context);
  },

  users: async ({}, provide) => {
    const users = new TestUsers();
    await provide(users);
    await users.cleanup();
  },

  openDevice: async ({ browser }, provide, testInfo) => {
    const opened: { label: string; context: BrowserContext; page: Page }[] = [];

    await provide(async (label, { canShareFiles = true } = {}) => {
      const context = await browser.newContext({ ...devices[DEVICE], baseURL: e2eConfig().baseURL, locale: "es-AR" });
      await installDeviceStubs(context, { canShareFiles });
      await context.tracing.start({ screenshots: true, snapshots: true });
      const page = await context.newPage();
      opened.push({ label, context, page });
      return page;
    });

    // Si el test falló, se guarda lo que veía cada teléfono para poder diagnosticar
    const failed = testInfo.status !== testInfo.expectedStatus;
    for (const { label, context, page } of opened) {
      if (failed) {
        const path = testInfo.outputPath(`${label}-failed.png`);
        const saved = await page.screenshot({ path, fullPage: true }).catch(() => null);
        if (saved) await testInfo.attach(`${label}-failed.png`, { path, contentType: "image/png" });
        await context.tracing.stop({ path: testInfo.outputPath(`trace-${label}.zip`) });
      } else {
        await context.tracing.stop();
      }
      await context.close();
    }
  },
});

export { expect } from "@playwright/test";
