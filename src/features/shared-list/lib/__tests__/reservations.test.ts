import { describe, expect, it } from "vitest";
import { reservationErrorCode, reservationErrorMessage } from "../reservation-errors";
import { reservationState } from "../reservation-state";

describe("reservationState", () => {
  const item = { quantity: 2, reserved_quantity: 0, reserved_by_me: false };

  it("la dueña no ve reservas (la RPC manda null)", () => {
    expect(reservationState({ ...item, reserved_quantity: null }, false)).toBe("hidden");
    expect(reservationState({ ...item, reserved_quantity: null }, true)).toBe("hidden");
  });

  it("reservado por mí, con cuenta o desde este navegador", () => {
    expect(reservationState({ ...item, reserved_quantity: 1, reserved_by_me: true }, false)).toBe("mine");
    expect(reservationState({ ...item, reserved_quantity: 1 }, true)).toBe("mine");
  });

  it("agotado cuando no quedan unidades", () => {
    expect(reservationState({ ...item, reserved_quantity: 2 }, false)).toBe("taken");
  });

  it("disponible mientras queden unidades", () => {
    expect(reservationState({ ...item, reserved_quantity: 1 }, false)).toBe("available");
  });
});

describe("reservationErrorCode", () => {
  it("reconoce los errores de reserve_item dentro del mensaje de Postgres", () => {
    expect(reservationErrorCode('P0001: already_reserved')).toBe("already_reserved");
    expect(reservationErrorMessage(reservationErrorCode("invalid_name"))).toMatch(/nombre/);
  });

  it("usa un mensaje genérico para errores desconocidos", () => {
    expect(reservationErrorCode("network down")).toBeNull();
    expect(reservationErrorMessage(null)).toMatch(/Probá de nuevo/);
  });
});
