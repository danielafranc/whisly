import { expect, type BrowserContext, type Locator, type Page } from "@playwright/test";

/** Lo que la app mandó a la hoja de compartir y al portapapeles. */
type DeviceLog = { shares: ShareData[]; clipboard: string[] };

declare global {
  interface Window {
    __e2e: DeviceLog;
  }
}

export type CapturedShare = {
  title?: string;
  text?: string;
  url?: string;
  files: { name: string; type: string; bytes: Buffer }[];
};

/**
 * Reemplaza la hoja de compartir nativa y el portapapeles del teléfono por
 * versiones que anotan lo que reciben. Así se puede verificar qué se le
 * pasaría a Instagram/WhatsApp sin abrir ninguna app.
 * Con `canShareFiles: false` se comporta como un navegador de escritorio que
 * no comparte archivos (la app tiene que descargar la imagen).
 */
export async function installDeviceStubs(context: BrowserContext, { canShareFiles = true } = {}) {
  await context.addInitScript((shareFiles: boolean) => {
    const log: DeviceLog = { shares: [], clipboard: [] };
    Object.defineProperty(window, "__e2e", { value: log });
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data: ShareData) => {
        log.shares.push(data);
      },
    });
    Object.defineProperty(navigator, "canShare", {
      configurable: true,
      value: (data?: ShareData) => (data?.files?.length ? shareFiles : true),
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          log.clipboard.push(text);
        },
        readText: async () => log.clipboard.at(-1) ?? "",
      },
    });
  }, canShareFiles);
}

export async function shareCount(page: Page) {
  return page.evaluate(() => window.__e2e.shares.length);
}

/** Espera la próxima llamada a navigator.share (después de `previous`) y la devuelve con los archivos. */
export async function nextShare(page: Page, previous: number): Promise<CapturedShare> {
  await expect.poll(() => shareCount(page), { message: "la app no abrió la hoja de compartir" }).toBeGreaterThan(previous);
  const share = await page.evaluate(async (index) => {
    const data = window.__e2e.shares[index];
    const files = await Promise.all(
      (data.files ?? []).map(async (file) => {
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i += 0x8000) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        }
        return { name: file.name, type: file.type, base64: btoa(binary) };
      }),
    );
    return { title: data.title, text: data.text, url: data.url, files };
  }, previous);
  return {
    ...share,
    files: share.files.map(({ base64, ...file }) => ({ ...file, bytes: Buffer.from(base64, "base64") })),
  };
}

/** Último texto copiado al portapapeles. */
export async function lastCopied(page: Page) {
  return page.evaluate(() => window.__e2e.clipboard.at(-1) ?? null);
}

/** Pega texto en un campo como lo hace el teléfono (evento paste con el portapapeles). */
export async function pasteInto(field: Locator, text: string) {
  await field.focus();
  await field.evaluate((element, value) => {
    const data = new DataTransfer();
    data.setData("text/plain", value);
    element.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, text);
}
