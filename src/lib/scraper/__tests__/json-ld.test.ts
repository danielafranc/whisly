import { describe, expect, it } from "vitest";
import { parseJsonLd, productFromJsonLd } from "../json-ld";

describe("parseJsonLd (tolerante)", () => {
  it("parsea JSON válido sin tocarlo", () => {
    expect(parseJsonLd('{"@type":"Product","name":"A"}')).toEqual({ "@type": "Product", name: "A" });
  });

  it("acepta saltos de línea crudos dentro de strings (caso Dyson)", () => {
    const text = '{\n  "@type": "Product",\n  "description": "Alisa en frío.\n",\n  "name": "Corrale"\n}';
    expect(parseJsonLd(text)).toEqual({ "@type": "Product", description: "Alisa en frío.\n", name: "Corrale" });
  });

  it("acepta tabs crudos dentro de strings", () => {
    expect(parseJsonLd('{"name":"a\tb"}')).toEqual({ name: "a\tb" });
  });

  it("acepta comas finales", () => {
    expect(parseJsonLd('{"image":["a.jpg","b.jpg",],"name":"X",}')).toEqual({
      image: ["a.jpg", "b.jpg"],
      name: "X",
    });
  });

  it("no rompe comas ni llaves que están dentro de strings", () => {
    expect(parseJsonLd('{"name":"Taza, plato,}","x":1,}')).toEqual({ name: "Taza, plato,}", x: 1 });
  });

  it("acepta escapes inválidos como \\' (los deja como el caracter)", () => {
    expect(parseJsonLd(`{"name":"Women\\'s tee"}`)).toEqual({ name: "Women's tee" });
  });

  it("saca envoltorios de comentario HTML y CDATA", () => {
    expect(parseJsonLd('<!-- {"name":"A"} -->')).toEqual({ name: "A" });
    expect(parseJsonLd('//<![CDATA[\n{"name":"B"}\n//]]>')).toEqual({ name: "B" });
  });

  it("devuelve null si no tiene arreglo", () => {
    expect(parseJsonLd("var x = {")).toBeNull();
    expect(parseJsonLd("")).toBeNull();
  });
});

const PAGE = "https://tienda.com/p/remera";

describe("productFromJsonLd", () => {
  it("lee nombre, imágenes, precio y moneda del Product", () => {
    const blocks = [
      `{"@type":"Product","name":"Remera","image":"https://cdn.tienda.com/r.jpg",
        "offers":{"@type":"Offer","price":"12.999,90","priceCurrency":"ars"}}`,
    ];
    expect(productFromJsonLd(blocks, PAGE)).toEqual({
      name: "Remera",
      images: ["https://cdn.tienda.com/r.jpg"],
      price: 12999.9,
      currency: "ARS",
    });
  });

  it("ignora VideoObject y WebSite (sus thumbnails no son el producto)", () => {
    const blocks = [
      '{"@type":"WebSite","name":"Tienda"}',
      '{"@type":"VideoObject","thumbnailUrl":"https://cdn.tienda.com/video.jpg"}',
    ];
    expect(productFromJsonLd(blocks, PAGE)).toBeNull();
  });

  it("entiende image como array, ImageObject (url o contentUrl) y mezcla", () => {
    const blocks = [
      `{"@type":"Product","name":"X","image":[
        {"@type":"ImageObject","url":"https://a.com/1.jpg"},
        {"@type":"ImageObject","contentUrl":"https://a.com/2.jpg"},
        "https://a.com/3.jpg"]}`,
    ];
    expect(productFromJsonLd(blocks, PAGE)?.images).toEqual([
      "https://a.com/1.jpg",
      "https://a.com/2.jpg",
      "https://a.com/3.jpg",
    ]);
  });

  it("encuentra el Product dentro de @graph y con @type como array o URL completa", () => {
    const blocks = [
      `{"@graph":[{"@type":"BreadcrumbList"},{"@type":["Thing","Product"],"name":"En graph"}]}`,
      `{"@type":"http://schema.org/Product","name":"Con URL"}`,
    ];
    expect(productFromJsonLd(blocks, PAGE)?.name).toBe("En graph");
    expect(productFromJsonLd([blocks[1]], PAGE)?.name).toBe("Con URL");
  });

  it("si hay varios productos (relacionados), prefiere el de la URL de la página", () => {
    const blocks = [
      `[{"@type":"Product","name":"Relacionado","url":"https://tienda.com/p/otro","image":"https://a.com/otro.jpg"},
        {"@type":"Product","name":"Este","url":"https://tienda.com/p/remera/","image":"https://a.com/este.jpg"}]`,
    ];
    expect(productFromJsonLd(blocks, PAGE)).toMatchObject({ name: "Este", images: ["https://a.com/este.jpg"] });
  });

  it("ProductGroup sin imagen propia usa la de sus variantes", () => {
    const blocks = [
      `{"@type":"ProductGroup","name":"Zapatilla","hasVariant":[
        {"@type":"Product","image":"https://a.com/negra.jpg"},
        {"@type":"Product","image":"https://a.com/blanca.jpg"}]}`,
    ];
    expect(productFromJsonLd(blocks, PAGE)?.images).toEqual(["https://a.com/negra.jpg", "https://a.com/blanca.jpg"]);
  });

  it("offers como array y AggregateOffer con lowPrice", () => {
    const blocks = [`{"@type":"Product","name":"T","offers":[{"lowPrice":12000,"priceCurrency":"ARS"}]}`];
    expect(productFromJsonLd(blocks, PAGE)).toMatchObject({ price: 12000, currency: "ARS" });
  });

  it("saltea bloques rotos sin arreglo y sigue con el resto", () => {
    const blocks = ["{ esto no es json", '{"@type":"Product","name":"Sano"}'];
    expect(productFromJsonLd(blocks, PAGE)?.name).toBe("Sano");
  });
});
