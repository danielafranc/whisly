import { describe, expect, it } from "vitest";
import { wishIdSchema, wishSchema } from "../schema";

describe("wishSchema", () => {
  it("guarda los campos vacíos del formulario como null", () => {
    const parsed = wishSchema.parse({
      url: "",
      title: "  Vela de soja ",
      image_url: "",
      price: "",
      currency: "",
      store: "",
      notes: "",
    });
    expect(parsed).toEqual({
      url: null,
      title: "Vela de soja",
      image_url: null,
      price: null,
      currency: null,
      store: null,
      notes: null,
    });
  });

  it("no incluye prioridad ni cantidad (al editar no se pisan)", () => {
    const parsed = wishSchema.parse({ title: "Vela", priority: "1", quantity: "5" });
    expect(parsed).not.toHaveProperty("priority");
    expect(parsed).not.toHaveProperty("quantity");
  });

  it("acepta precios con coma decimal", () => {
    expect(wishSchema.parse({ title: "Vela", price: "1200,50" }).price).toBe(1200.5);
  });

  it("exige nombre y links http(s)", () => {
    expect(wishSchema.safeParse({ title: "   " }).success).toBe(false);
    expect(wishSchema.safeParse({ title: "Vela", url: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("wishIdSchema", () => {
  it("solo acepta UUIDs", () => {
    expect(wishIdSchema.safeParse("4f1c2b8e-7d3a-4c5e-9b1f-2a6d8e0c3b7a").success).toBe(true);
    expect(wishIdSchema.safeParse("1 or 1=1").success).toBe(false);
  });
});
