import type { Page } from "@playwright/test";
import { signInWithMagicLink } from "./support/auth";
import { expect, test } from "./support/fixtures";

const WISH = "Taza de cerámica pintada a mano";

/** Tarjeta del deseo en la lista compartida. */
function wishCard(page: Page) {
  return page.getByRole("listitem").filter({ hasText: WISH });
}

/** Toca la tarjeta (no tiene botones) y devuelve el detalle del deseo. */
async function openWish(page: Page) {
  await wishCard(page).getByRole("button", { name: WISH }).click();
  const detail = page.getByRole("dialog", { name: "Deseo" });
  await expect(detail).toBeVisible();
  return detail;
}

/** Tarjeta → "Lo regalo yo" → nombre → Confirmar. */
async function reserve(page: Page, giverName: string) {
  const detail = await openWish(page);
  await detail.getByRole("button", { name: "Lo regalo yo" }).click();
  await detail.getByLabel("Tu nombre").fill(giverName);
  await detail.getByRole("button", { name: "Confirmar" }).click();
  await expect(detail.getByText("Lo regalás vos")).toBeVisible();
  return detail;
}

test.describe("reservas (la dueña nunca se entera)", () => {
  test("un amigo con cuenta reserva: los demás lo ven, la dueña no, y queda en su cuenta", async ({
    page,
    users,
    openDevice,
  }) => {
    const owner = await users.create("Ana", { wishes: [{ title: WISH }] });
    const friend = await users.create("Tomi");
    const sharedLink = `/u/${owner.username}`;

    await test.step("Tomi reserva el deseo", async () => {
      await signInWithMagicLink(page, friend.email);
      await page.goto(sharedLink);
      const detail = await reserve(page, "Tomi");
      await page.keyboard.press("Escape");
      await expect(detail).toBeHidden();
      await expect(wishCard(page).getByText("Lo regalás vos")).toBeVisible();
    });

    await test.step("Otra invitada lo ve reservado (para no regalar lo mismo)", async () => {
      const guest = await openDevice("invitada");
      await guest.goto(sharedLink);
      await expect(wishCard(guest).getByText("Reservado")).toBeVisible();
      const detail = await openWish(guest);
      await expect(detail.getByText("Ya lo reservaron")).toBeVisible();
      await expect(detail.getByRole("button", { name: "Lo regalo yo" })).toHaveCount(0);
    });

    await test.step("Ana mira su propia lista y no ve ninguna reserva", async () => {
      const ownerPhone = await openDevice("ana");
      await signInWithMagicLink(ownerPhone, owner.email, sharedLink);
      await expect(ownerPhone.getByText("Así ven tu lista")).toBeVisible();
      await expect(wishCard(ownerPhone)).toBeVisible();
      await expect(ownerPhone.getByText(/Reservado|Lo regalás vos/)).toHaveCount(0);
      const detail = await openWish(ownerPhone);
      await expect(detail.getByText(/Ya lo reservaron|Lo regalás vos/)).toHaveCount(0);
      await expect(detail.getByRole("button", { name: "Lo regalo yo" })).toHaveCount(0);
    });

    await test.step("La reserva queda en la cuenta de Tomi (la ve desde otro teléfono)", async () => {
      // Teléfono nuevo: sin el token en localStorage, la reserva sale de su cuenta
      const otherPhone = await openDevice("tomi-otro-telefono");
      await signInWithMagicLink(otherPhone, friend.email, sharedLink);
      await expect(wishCard(otherPhone).getByText("Lo regalás vos")).toBeVisible();
      const detail = await openWish(otherPhone);
      await expect(detail.getByText("Lo regalás vos")).toBeVisible();
    });

    await test.step("Tomi deshace la reserva y el deseo vuelve a estar libre", async () => {
      await page.goto(sharedLink);
      const detail = await openWish(page);
      await detail.getByRole("button", { name: "Deshacer" }).click();
      await expect(detail.getByRole("button", { name: "Lo regalo yo" })).toBeVisible();

      const guest = await openDevice("invitada-2");
      await guest.goto(sharedLink);
      await expect(wishCard(guest)).toBeVisible();
      await expect(wishCard(guest).getByText("Reservado")).toHaveCount(0);
      await expect((await openWish(guest)).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
    });
  });

  test("una invitada sin cuenta reserva y puede deshacerlo desde el mismo teléfono", async ({ users, openDevice }) => {
    const owner = await users.create("Flor", { wishes: [{ title: WISH }] });
    const sharedLink = `/l/${owner.shareId}`;

    const aunt = await openDevice("tia");
    await aunt.goto(sharedLink);
    await reserve(aunt, "Tía Marta");
    const saved = await aunt.evaluate(() => localStorage.getItem("wishly:reservations"));
    expect(saved, "el token para deshacer queda guardado en el teléfono").toBeTruthy();

    const cousin = await openDevice("prima");
    await cousin.goto(sharedLink);
    await expect(wishCard(cousin).getByText("Reservado")).toBeVisible();

    await aunt.getByRole("dialog", { name: "Deseo" }).getByRole("button", { name: "Deshacer" }).click();
    await expect(aunt.getByRole("dialog", { name: "Deseo" }).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
    await cousin.reload();
    await expect(wishCard(cousin)).toBeVisible();
    await expect(wishCard(cousin).getByText("Reservado")).toHaveCount(0);
    await expect((await openWish(cousin)).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
  });
});
