import { describe, expect, it } from "vitest";
import { firstName, formatPrice, initials, pluralize } from "../format";

describe("format", () => {
  it("initials toma hasta dos palabras", () => {
    expect(initials("Sofía Martínez López")).toBe("SM");
    expect(initials("dani")).toBe("D");
  });

  it("firstName toma la primera palabra", () => {
    expect(firstName("  Sofía Martínez ")).toBe("Sofía");
  });

  it("pluralize", () => {
    expect(pluralize(1, "deseo")).toBe("deseo");
    expect(pluralize(0, "deseo")).toBe("deseos");
    expect(pluralize(3, "regalo")).toBe("regalos");
  });

  it("formatPrice: miles con punto, sin centavos si el precio es entero", () => {
    expect(formatPrice(32500, "ARS")).toBe("$\u00a032.500");
    expect(formatPrice(1299999, "ARS")).toBe("$\u00a01.299.999");
    expect(formatPrice(999, "ARS")).toBe("$\u00a0999");
    expect(formatPrice(1499, "USD")).toBe("US$\u00a01.499");
    expect(formatPrice(0, "ARS")).toBe("$\u00a00");
  });

  it("formatPrice: centavos con coma", () => {
    expect(formatPrice(59.9, "USD")).toBe("US$\u00a059,90");
    expect(formatPrice(1234.5, "ARS")).toBe("$\u00a01.234,50");
  });

  it("formatPrice: otras monedas muestran el código; sin moneda, $", () => {
    expect(formatPrice(60, "EUR")).toBe("€\u00a060");
    expect(formatPrice(12000, "CLP")).toBe("CLP\u00a012.000");
    expect(formatPrice(4500, null)).toBe("$\u00a04.500");
  });

  it("formatPrice: sin precio no muestra nada", () => {
    expect(formatPrice(null, "ARS")).toBeNull();
    expect(formatPrice(null, null)).toBeNull();
  });
});
