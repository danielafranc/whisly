import { describe, expect, it } from "vitest";
import {
  applyMetadata,
  draftChanged,
  draftFromWish,
  EMPTY_DRAFT,
  extractUrl,
  lookupNotice,
  normalizeUrl,
} from "../draft";

describe("draftChanged", () => {
  const initial = { ...EMPTY_DRAFT, title: "Vela", notes: "Vainilla", price: "1200" };

  it("sin cambios: recién abierto o si se deshizo lo que se escribió", () => {
    expect(draftChanged(initial, { ...initial })).toBe(false);
    expect(draftChanged(initial, { ...initial, title: "Vela " })).toBe(false);
  });

  it("cualquier campo distinto cuenta como cambio", () => {
    expect(draftChanged(initial, { ...initial, title: "Vela de soja" })).toBe(true);
    expect(draftChanged(initial, { ...initial, notes: "" })).toBe(true);
    expect(draftChanged(initial, { ...initial, image_url: "https://x.com/a.jpg" })).toBe(true);
    expect(draftChanged(initial, { ...initial, price: "1500" })).toBe(true);
  });
});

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

  it("con keepImage conserva la foto que subió la persona, aunque la tienda traiga otra", () => {
    const previous = { ...EMPTY_DRAFT, image_url: "https://abc.supabase.co/storage/v1/object/public/wish-photos/u/1.jpg" };
    expect(applyMetadata(previous, meta, { keepImage: true }).image_url).toBe(previous.image_url);
    expect(applyMetadata(previous, { ...meta, image: null }, { keepImage: true }).image_url).toBe(previous.image_url);
  });
});

describe("lookupNotice", () => {
  const found = { foundTitle: true, blocked: false };
  const withPhoto = { title: "Vestido midi", image_url: "https://tienda.com/p.jpg" };
  const noPhoto = { title: "Vestido midi", image_url: "" };

  it("sin aviso si no se leyó ningún link o si está todo", () => {
    expect(lookupNotice(null, noPhoto)).toBeNull();
    expect(lookupNotice(found, withPhoto)).toBeNull();
  });

  it("se leyó la página pero no hay foto: pide subir una", () => {
    expect(lookupNotice(found, noPhoto)).toBe("No encontramos la foto. Subí una.");
  });

  it("tienda bloqueada: pide revisar el nombre (salió del link) y subir la foto", () => {
    const blocked = { foundTitle: true, blocked: true };
    expect(lookupNotice(blocked, noPhoto)).toBe("La tienda no nos dejó leer el producto. Revisá el nombre y subí una foto.");
    expect(lookupNotice(blocked, withPhoto)).toBe("La tienda no nos dejó leer el producto. Revisá el nombre.");
  });

  it("sin nombre: pide escribirlo, y la foto si falta", () => {
    const noTitle = { foundTitle: false, blocked: true };
    expect(lookupNotice(noTitle, { title: "", image_url: "" })).toBe(
      "La tienda no nos dejó leer el producto. Escribí el nombre y subí una foto.",
    );
    expect(lookupNotice(noTitle, { title: "  ", image_url: "https://x.com/a.jpg" })).toBe(
      "La tienda no nos dejó leer el producto. Escribí el nombre.",
    );
  });

  it("se actualiza a medida que la persona completa: con nombre y foto, desaparece", () => {
    const noTitle = { foundTitle: false, blocked: false };
    expect(lookupNotice(noTitle, { title: "Mi taza", image_url: "" })).toBe("No encontramos la foto. Subí una.");
    expect(lookupNotice(noTitle, { title: "Mi taza", image_url: "https://x.com/a.jpg" })).toBeNull();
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
