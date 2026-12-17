import { describe, expect, it } from "vitest";
import { titleFromUrl } from "../url-title";

describe("titleFromUrl (para tiendas que bloquean)", () => {
  it("Amazon: /Nombre-Del-Producto/dp/ASIN", () => {
    expect(titleFromUrl("https://www.amazon.com/Kindle-Paperwhite-Signature-Edition/dp/B08N2ZL7PS?th=1")).toBe(
      "Kindle Paperwhite Signature Edition",
    );
    expect(titleFromUrl("https://www.amazon.es/Echo-Dot/gp/product/B09B8X9RGM")).toBe("Echo Dot");
  });

  it("Amazon sin nombre en la URL: null", () => {
    expect(titleFromUrl("https://www.amazon.com/dp/B08N2ZL7PS")).toBeNull();
  });

  it("Mercado Libre: artículo y catálogo", () => {
    expect(titleFromUrl("https://articulo.mercadolibre.com.ar/MLA-1386513329-auriculares-jbl-tune-520bt-_JM")).toBe(
      "Auriculares jbl tune 520bt",
    );
    expect(titleFromUrl("https://www.mercadolibre.com.ar/smart-tv-samsung-50/p/MLA19736215#reco")).toBe(
      "Smart tv samsung 50",
    );
  });

  it("Zara: /vestido-midi-satinado-p02183123.html", () => {
    expect(titleFromUrl("https://www.zara.com/ar/es/vestido-midi-satinado-p02183123.html?v1=1")).toBe(
      "Vestido midi satinado",
    );
  });

  it("Etsy: /listing/<id>/<slug>", () => {
    expect(titleFromUrl("https://www.etsy.com/es/listing/1234567/taza-de-ceramica-hecha-a-mano?ref=x")).toBe(
      "Taza de ceramica hecha a mano",
    );
  });

  it("decodifica caracteres escapados", () => {
    expect(titleFromUrl("https://www.zara.com/ar/es/camis%C3%B3n-de-sat%C3%A9n-p01.html")).toBe("Camisón de satén");
  });

  it("tiendas sin patrón conocido o URLs inválidas: null", () => {
    expect(titleFromUrl("https://www.dyson.com/hair-care/hair-straighteners/corrale-coolshine/ceramic-pink")).toBeNull();
    expect(titleFromUrl("no es una url")).toBeNull();
  });
});
