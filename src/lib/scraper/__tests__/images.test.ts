import { describe, expect, it } from "vitest";
import { largestFromSrcset, rankImages, type ImageCandidate } from "../images";

const PAGE = "https://tienda.com/p/vestido";
const rank = (candidates: ImageCandidate[], title: string | null = "Vestido midi satinado") =>
  rankImages(candidates, { pageUrl: PAGE, title });

describe("rankImages", () => {
  it("ordena por confianza de la fuente: JSON-LD > tienda > microdata > OG > twitter > meta > <img>", () => {
    const ranked = rank([
      { url: "https://a.com/img.jpg", source: "img", hint: "Vestido midi" },
      { url: "https://a.com/meta.jpg", source: "meta" },
      { url: "https://a.com/tw.jpg", source: "twitter" },
      { url: "https://a.com/og.jpg", source: "open-graph" },
      { url: "https://a.com/md.jpg", source: "microdata" },
      { url: "https://a.com/store.jpg", source: "store" },
      { url: "https://a.com/ld.jpg", source: "json-ld" },
    ]);
    expect(ranked).toEqual([
      "https://a.com/ld.jpg",
      "https://a.com/store.jpg",
      "https://a.com/md.jpg",
      "https://a.com/og.jpg",
      "https://a.com/tw.jpg",
      "https://a.com/meta.jpg",
      "https://a.com/img.jpg",
    ]);
  });

  it("resuelve URLs relativas y de protocolo relativo contra la página", () => {
    expect(rank([{ url: "/img/v.jpg", source: "open-graph" }])).toEqual(["https://tienda.com/img/v.jpg"]);
    expect(rank([{ url: "//cdn.tienda.com/v.jpg", source: "open-graph" }])).toEqual(["https://cdn.tienda.com/v.jpg"]);
  });

  it("descarta esquemas que no son http(s) (javascript:, data:)", () => {
    expect(
      rank([
        { url: "javascript:alert(1)", source: "json-ld" },
        { url: "data:image/gif;base64,R0lGOD", source: "open-graph" },
      ]),
    ).toEqual([]);
  });

  it("une duplicados (misma URL de varias fuentes) y suben por coincidir", () => {
    const ranked = rank([
      { url: "https://a.com/solo-ld.jpg", source: "json-ld" },
      { url: "https://a.com/comun.jpg", source: "open-graph" },
      { url: "https://a.com/comun.jpg#zoom", source: "twitter" },
      { url: "https://a.com/comun.jpg", source: "microdata" },
    ]);
    expect(ranked).toEqual(["https://a.com/solo-ld.jpg", "https://a.com/comun.jpg"]);
  });

  it("que un <img> muestre una miniatura no la hace ganarle a la grande declarada", () => {
    const ranked = rank([
      { url: "https://a.com/grande.jpg", source: "store" },
      { url: "https://a.com/mini.jpg", source: "store", width: 355, height: 355 },
      { url: "https://a.com/mini.jpg", source: "img", hint: "Vestido midi" },
    ]);
    expect(ranked[0]).toBe("https://a.com/grande.jpg");
  });

  it("penaliza logos, íconos, fondos y placeholders: pierden contra una foto limpia de menor fuente", () => {
    const ranked = rank([
      { url: "https://a.com/campaigns/black-background-no-image.jpg", source: "json-ld" },
      { url: "https://a.com/products/vestido.jpg", source: "open-graph" },
    ]);
    expect(ranked[0]).toBe("https://a.com/products/vestido.jpg");
  });

  it("descarta SVGs y píxeles de tracking", () => {
    expect(
      rank([
        { url: "https://a.com/brand/logo.svg", source: "open-graph" },
        { url: "https://www.facebook.com/tr?id=1&ev=PageView", source: "img", hint: "Vestido midi" },
      ]),
    ).toEqual([]);
  });

  it("descarta imágenes chicas cuando se conoce el tamaño y prefiere las grandes", () => {
    expect(rank([{ url: "https://a.com/thumb.jpg", source: "store", width: 64, height: 64 }])).toEqual([]);
    const ranked = rank([
      { url: "https://a.com/chica.jpg", source: "store", width: 250, height: 250 },
      { url: "https://a.com/grande.jpg", source: "store", width: 1000, height: 1000 },
    ]);
    expect(ranked).toEqual(["https://a.com/grande.jpg", "https://a.com/chica.jpg"]);
  });

  it("un <img> suelto solo cuenta si su alt o su archivo nombran el producto", () => {
    expect(
      rank([
        { url: "https://a.com/home/promo-verano.jpg", source: "img", hint: "Envío gratis" },
        { url: "https://a.com/p/123.jpg", source: "img", hint: "Vestido Midi Satinado negro" },
        { url: "https://a.com/p/vestido-satinado-negro.jpg", source: "img" },
      ]),
    ).toEqual(["https://a.com/p/123.jpg", "https://a.com/p/vestido-satinado-negro.jpg"]);
  });

  it("sin título no confía en ningún <img> suelto", () => {
    expect(rank([{ url: "https://a.com/p/vestido.jpg", source: "img", hint: "Vestido" }], null)).toEqual([]);
  });

  it("ignora tildes y mayúsculas al comparar con el título", () => {
    const ranked = rankImages([{ url: "https://a.com/p/1.jpg", source: "img", hint: "CAMIÓN de juguete" }], {
      pageUrl: PAGE,
      title: "Camion de juguete a fricción",
    });
    expect(ranked).toEqual(["https://a.com/p/1.jpg"]);
  });

  it("a igual fuente respeta el orden del documento", () => {
    expect(
      rank([
        { url: "https://a.com/1.jpg", source: "open-graph" },
        { url: "https://a.com/2.jpg", source: "open-graph" },
      ]),
    ).toEqual(["https://a.com/1.jpg", "https://a.com/2.jpg"]);
  });
});

describe("largestFromSrcset", () => {
  it("elige la de mayor ancho (w)", () => {
    expect(largestFromSrcset("a-200.jpg 200w, a-1200.jpg 1200w, a-600.jpg 600w")).toBe("a-1200.jpg");
  });

  it("elige la de mayor densidad (x)", () => {
    expect(largestFromSrcset("a.jpg 1x, a@3x.jpg 3x, a@2x.jpg 2x")).toBe("a@3x.jpg");
  });

  it("no corta URLs que tienen comas (Cloudinary)", () => {
    expect(largestFromSrcset("https://c.com/w_200,h_200/a.jpg 200w, https://c.com/w_800,h_800/a.jpg 800w")).toBe(
      "https://c.com/w_800,h_800/a.jpg",
    );
  });

  it("null si está vacío", () => {
    expect(largestFromSrcset("")).toBeNull();
    expect(largestFromSrcset(undefined)).toBeNull();
  });
});
