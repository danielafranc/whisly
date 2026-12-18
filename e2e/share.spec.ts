import { readFile } from "node:fs/promises";
import { signInWithMagicLink } from "./support/auth";
import { expect, test } from "./support/fixtures";
import { keepImage, pngSize } from "./support/images";

test.describe("compartir", () => {
  test("si el navegador no comparte archivos, \"Historia\" descarga la imagen", async ({ users, openDevice }, testInfo) => {
    const user = await users.create("Pau", { wishes: [{ title: "Libro de cocina" }] });
    const phone = await openDevice("sin-compartir-archivos", { canShareFiles: false });
    await signInWithMagicLink(phone, user.email, "/dashboard/profile");

    const download = phone.waitForEvent("download");
    await phone.getByRole("region", { name: "Tu link" }).getByRole("button", { name: "Historia" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe(`wishlist-${user.shareId}.png`);

    const bytes = await readFile(await file.path());
    await keepImage(testInfo, "story-download.png", bytes);
    expect(pngSize(bytes)).toEqual({ width: 1080, height: 1920 });
  });

  test("la imagen de una lista que no existe responde 404", async ({ request }) => {
    const response = await request.get("/l/000000000000/story");
    expect(response.status()).toBe(404);
  });
});
