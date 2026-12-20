import { writeFile } from "node:fs/promises";
import { crc32, deflateSync } from "node:zlib";
import type { Page, TestInfo } from "@playwright/test";

export type Rgb = [number, number, number];

/**
 * Color de la "foto del producto" de los tests. Bien saturado y lejos de la
 * paleta pastel de las imágenes generadas: si aparece, es la foto.
 */
export const PRODUCT_COLOR: Rgb = [21, 101, 192];

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function chunk(type: string, data: Buffer) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

/** PNG de un solo color, generado en memoria (sin binarios en el repo). */
export function solidPng(width: number, height: number, [r, g, b]: Rgb) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8 bits, RGB, sin entrelazado
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    PNG_SIGNATURE,
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/**
 * Guarda la imagen en la carpeta del test (test-results/e2e/...) y la adjunta
 * al reporte, para poder mirarla aunque el test haya pasado.
 */
export async function keepImage(testInfo: TestInfo, name: string, bytes: Buffer) {
  const path = testInfo.outputPath(name);
  await writeFile(path, bytes);
  await testInfo.attach(name, { path, contentType: "image/png" });
}

/** Ancho y alto de un PNG (null si no es un PNG). */
export function pngSize(bytes: Buffer) {
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

/**
 * El salto de luminancia más grande entre dos píxeles vecinos (0-255).
 * Un texto nítido pasa de 100; el mismo texto desenfocado queda muy por debajo.
 */
export async function sharpness(page: Page, image: Buffer) {
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes]));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas no disponible");
    context.drawImage(bitmap, 0, 0);
    const { data, width, height } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    const luminance = (i: number) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    let max = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 1; x < width; x++) {
        const i = (y * width + x) * 4;
        max = Math.max(max, Math.abs(luminance(i) - luminance(i - 4)));
      }
    }
    return max;
  }, image.toString("base64"));
}

/**
 * Qué fracción de los píxeles de la imagen es del color `rgb` (± tolerancia).
 * Se decodifica en el navegador del test, así no hace falta otra dependencia.
 */
export async function colorCoverage(page: Page, image: Buffer, rgb: Rgb, tolerance = 40) {
  return page.evaluate(
    async ({ base64, rgb: [r, g, b], tolerance }) => {
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes]));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas no disponible");
      context.drawImage(bitmap, 0, 0);
      const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
      let hits = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (Math.abs(data[i] - r) <= tolerance && Math.abs(data[i + 1] - g) <= tolerance && Math.abs(data[i + 2] - b) <= tolerance) {
          hits++;
        }
      }
      return hits / (bitmap.width * bitmap.height);
    },
    { base64: image.toString("base64"), rgb, tolerance },
  );
}
