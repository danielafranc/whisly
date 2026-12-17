import { describe, expect, it } from "vitest";
import { fitWithin, ownPhotoPath, photoFileError, photoPath, photoPathFromUrl } from "../photo";

const SUPABASE = "https://abc.supabase.co";
const USER = "00000000-0000-0000-0000-00000000000a";
const publicUrl = (path: string) => `${SUPABASE}/storage/v1/object/public/wish-photos/${path}`;

describe("fitWithin", () => {
  it("achica manteniendo la proporción (vertical y horizontal)", () => {
    expect(fitWithin(3024, 4032, 1600)).toEqual({ width: 1200, height: 1600 });
    expect(fitWithin(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 });
  });

  it("nunca agranda una foto chica", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });

  it("redondea y no devuelve 0", () => {
    expect(fitWithin(5000, 3, 1600)).toEqual({ width: 1600, height: 1 });
  });
});

describe("photoFileError", () => {
  it("acepta imágenes razonables", () => {
    expect(photoFileError({ type: "image/jpeg", size: 4_000_000 })).toBeNull();
    expect(photoFileError({ type: "image/heic", size: 2_000_000 })).toBeNull();
  });

  it("rechaza lo que no es imagen", () => {
    expect(photoFileError({ type: "application/pdf", size: 1000 })).toBe("Elegí una foto.");
    expect(photoFileError({ type: "", size: 1000 })).toBe("Elegí una foto.");
  });

  it("rechaza archivos gigantes antes de procesarlos", () => {
    expect(photoFileError({ type: "image/png", size: 40_000_000 })).toBe("Esa foto es muy pesada. Probá con otra.");
  });
});

describe("photoPath", () => {
  it("va en la carpeta de la usuaria (lo exige la política de Storage)", () => {
    expect(photoPath(USER, "f1e2")).toBe(`${USER}/f1e2.jpg`);
  });
});

describe("photoPathFromUrl", () => {
  it("saca la ruta dentro del bucket de una URL pública nuestra", () => {
    expect(photoPathFromUrl(publicUrl(`${USER}/f1e2.jpg`), SUPABASE)).toBe(`${USER}/f1e2.jpg`);
  });

  it("null para fotos de tiendas, otros buckets u otros dominios", () => {
    expect(photoPathFromUrl("https://http2.mlstatic.com/D_NQ_NP_1.webp", SUPABASE)).toBeNull();
    expect(photoPathFromUrl(`${SUPABASE}/storage/v1/object/public/avatars/${USER}/a.jpg`, SUPABASE)).toBeNull();
    expect(photoPathFromUrl(`https://otro.supabase.co/storage/v1/object/public/wish-photos/${USER}/a.jpg`, SUPABASE)).toBeNull();
    expect(photoPathFromUrl("", SUPABASE)).toBeNull();
    expect(photoPathFromUrl("no es url", SUPABASE)).toBeNull();
    expect(photoPathFromUrl(publicUrl("x.jpg"), "")).toBeNull();
  });

  it("no deja escaparse con ../", () => {
    expect(photoPathFromUrl(publicUrl(`${USER}/../otra/a.jpg`), SUPABASE)).toBeNull();
  });
});

describe("ownPhotoPath", () => {
  it("solo devuelve la ruta si la foto es de esta usuaria", () => {
    expect(ownPhotoPath(publicUrl(`${USER}/a.jpg`), SUPABASE, USER)).toBe(`${USER}/a.jpg`);
    expect(ownPhotoPath(publicUrl("00000000-0000-0000-0000-00000000000b/a.jpg"), SUPABASE, USER)).toBeNull();
    expect(ownPhotoPath(null, SUPABASE, USER)).toBeNull();
  });
});
