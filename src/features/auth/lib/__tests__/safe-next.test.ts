import { describe, expect, it } from "vitest";
import { safeNext } from "../safe-next";

describe("safeNext", () => {
  it("acepta rutas internas", () => {
    expect(safeNext("/u/dani")).toBe("/u/dani");
  });

  it("bloquea redirecciones a otros sitios", () => {
    expect(safeNext("//evil.com")).toBe("/dashboard");
    expect(safeNext("https://evil.com")).toBe("/dashboard");
    expect(safeNext(null)).toBe("/dashboard");
  });
});
