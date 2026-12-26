import { describe, expect, it } from "vitest";
import { addWishErrorMessage } from "../wish-errors";

describe("addWishErrorMessage", () => {
  it("reconoce el tope de deseos por lista", () => {
    expect(addWishErrorMessage("item_limit")).toMatch(/máximo de 500/);
  });

  it("reconoce el límite por minuto", () => {
    expect(addWishErrorMessage("rate_limited")).toMatch(/Esperá un minuto/);
  });

  it("cualquier otro error muestra el mensaje genérico", () => {
    expect(addWishErrorMessage('new row violates row-level security policy for table "items"')).toMatch(/Probá de nuevo/);
    expect(addWishErrorMessage(undefined)).toMatch(/Probá de nuevo/);
  });
});
