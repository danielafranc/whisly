import { describe, expect, it } from "vitest";
import { USERNAME_RE } from "@/lib/format";
import { suggestUsername } from "../slugify";

describe("suggestUsername", () => {
  it("quita tildes, pasa a minúsculas y une con puntos", () => {
    expect(suggestUsername("Sofía Martínez")).toBe("sofia.martinez");
  });

  it("descarta caracteres inválidos y puntos sobrantes", () => {
    expect(suggestUsername("  Ñandú ✨ López!! ")).toBe("nandu.lopez");
  });

  it("siempre cumple el formato de la base cuando hay suficientes letras", () => {
    const suggestion = suggestUsername("María José de los Ángeles Fernández Echeverría");
    expect(suggestion.length).toBeLessThanOrEqual(30);
    expect(USERNAME_RE.test(suggestion)).toBe(true);
  });
});
