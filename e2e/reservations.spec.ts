import type { Page } from "@playwright/test";
import { signInWithMagicLink } from "./support/auth";
import { expect, test } from "./support/fixtures";

const WISH = "Taza de cerámica pintada a mano";

/** Fila del deseo en la lista compartida. */
function wishRow(page: Page) {
  return page.getByRole("listitem").filter({ hasText: WISH });
}

/** "Lo regalo yo" → nombre → Confirmar, desde la fila. */
async function reserve(page: Page, giverName: string) {
  await wishRow(page).getByRole("button", { name: "Lo regalo yo" }).click();
  const detail = page.getByRole("dialog", { name: "Deseo" });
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
      await expect(wishRow(page).getByText("Reservado")).toBeVisible();
    });

    await test.step("Otra invitada lo ve reservado (para no regalar lo mismo)", async () => {
      const guest = await openDevice("invitada");
      await guest.goto(sharedLink);
      await expect(wishRow(guest).getByText("Reservado")).toBeVisible();
      await expect(wishRow(guest).getByRole("button", { name: "Lo regalo yo" })).toHaveCount(0);
    });

    await test.step("Ana mira su propia lista y no ve ninguna reserva", async () => {
      const ownerPhone = await openDevice("ana");
      await signInWithMagicLink(ownerPhone, owner.email, sharedLink);
      await expect(ownerPhone.getByText("Así ven tu lista")).toBeVisible();
      await expect(wishRow(ownerPhone)).toBeVisible();
      await expect(ownerPhone.getByText("Reservado")).toHaveCount(0);
      await expect(ownerPhone.getByRole("button", { name: "Lo regalo yo" })).toHaveCount(0);
      await wishRow(ownerPhone).getByRole("button", { name: WISH }).click();
      await expect(ownerPhone.getByRole("dialog", { name: "Deseo" }).getByText(/Ya lo reservaron|Lo regalás vos/)).toHaveCount(0);
    });

    await test.step("La reserva queda en la cuenta de Tomi (la ve desde otro teléfono)", async () => {
      // Teléfono nuevo: sin el token en localStorage, la reserva sale de su cuenta
      const otherPhone = await openDevice("tomi-otro-telefono");
      await signInWithMagicLink(otherPhone, friend.email, sharedLink);
      await wishRow(otherPhone).getByRole("button", { name: WISH }).click();
      await expect(otherPhone.getByRole("dialog", { name: "Deseo" }).getByText("Lo regalás vos")).toBeVisible();
    });

    await test.step("Tomi deshace la reserva y el deseo vuelve a estar libre", async () => {
      await page.goto(sharedLink);
      await wishRow(page).getByRole("button", { name: WISH }).click();
      const detail = page.getByRole("dialog", { name: "Deseo" });
      await detail.getByRole("button", { name: "Deshacer" }).click();
      await expect(detail.getByRole("button", { name: "Lo regalo yo" })).toBeVisible();

      const guest = await openDevice("invitada-2");
      await guest.goto(sharedLink);
      await expect(wishRow(guest).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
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
    await expect(wishRow(cousin).getByText("Reservado")).toBeVisible();

    await aunt.getByRole("dialog", { name: "Deseo" }).getByRole("button", { name: "Deshacer" }).click();
    await expect(aunt.getByRole("dialog", { name: "Deseo" }).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
    await cousin.reload();
    await expect(wishRow(cousin).getByRole("button", { name: "Lo regalo yo" })).toBeVisible();
  });
});
