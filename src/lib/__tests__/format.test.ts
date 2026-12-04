import { describe, expect, it } from "vitest";
import { firstName, initials, pluralize } from "../format";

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
});
