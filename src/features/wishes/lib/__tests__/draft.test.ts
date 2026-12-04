import { describe, expect, it } from "vitest";
import { applyMetadata, draftFromWish, EMPTY_DRAFT, extractUrl, normalizeUrl } from "../draft";

describe("extractUrl", () => {
  it("encuentra el link dentro de un texto compartido desde una app", () => {
    expect(extractUrl("Mirá esto https://zara.com/ar/vestido-p1.html?v=2 te va a encantar")).toBe(
      "https://zara.com/ar/vestido-p1.html?v=2",
    );
  });

  it("devuelve null si no hay link", () => {
    expect(extractUrl("vestido satinado")).toBeNull();
  });
});

describe("normalizeUrl", () => {
  it("agrega https:// a un dominio escrito a mano", () => {
    expect(normalizeUrl("  zara.com/ar/vestido ")).toBe("https://zara.com/ar/vestido");
  });

  it("respeta links con protocolo", () => {
    expect(normalizeUrl("http://tienda.com.ar/x")).toBe("http://tienda.com.ar/x");
  });

  it("rechaza texto que no es un link", () => {
    expect(normalizeUrl("un vestido lindo")).toBeNull();
    expect(normalizeUrl("")).toBeNull();
  });
});

describe("applyMetadata", () => {
  const meta = {
    url: "https://tienda.com/p",
    title: "Vestido midi",
    image: "https://tienda.com/p.jpg",
    price: 89999.5,
    currency: "ARS",
    store: "Tienda",
  };

  it("completa los datos de la tienda sin tocar los detalles", () => {
    const draft = applyMetadata({ ...EMPTY_DRAFT, notes: "Talle S" }, meta);
    expect(draft).toEqual({
      url: "https://tienda.com/p",
      title: "Vestido midi",
      image_url: "https://tienda.com/p.jpg",
      price: "89999.5",
      currency: "ARS",
      store: "Tienda",
      notes: "Talle S",
    });
  });

  it("si la tienda no da nombre, conserva el que escribió la persona y limpia la foto vieja", () => {
    const previous = { ...EMPTY_DRAFT, title: "Mi vestido", image_url: "https://otra.com/vieja.jpg" };
    const draft = applyMetadata(previous, { ...meta, title: null, image: null, price: null });
    expect(draft.title).toBe("Mi vestido");
    expect(draft.image_url).toBe("");
    expect(draft.price).toBe("");
  });
});

describe("draftFromWish", () => {
  it("convierte nulls en strings vacíos para el formulario", () => {
    expect(
      draftFromWish({
        id: "1",
        url: null,
        title: "Vela",
        image_url: null,
        price: 1200,
        currency: null,
        store: null,
        notes: null,
      }),
    ).toEqual({ ...EMPTY_DRAFT, title: "Vela", price: "1200" });
  });
});
