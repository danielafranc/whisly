import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { metadataFromUrl, scrapeProduct, type FetchedPage } from "../index";

const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");

function fakeFetcher(page: Partial<FetchedPage>) {
  return vi.fn(async (url: string) => ({
    finalUrl: url,
    status: 200,
    contentType: "text/html; charset=utf-8",
    html: "",
    ...page,
  }));
}

describe("scrapeProduct", () => {
  it("página normal: parsea el HTML", async () => {
    const url = "https://www.dyson.com/hair-care/hair-straighteners/corrale-coolshine/ceramic-pink";
    const fetchPage = fakeFetcher({ html: fixture("dyson-corrale.html") });
    const r = await scrapeProduct(url, fetchPage);
    expect(fetchPage).toHaveBeenCalledWith(url);
    expect(r.blocked).toBe(false);
    expect(r.image).toBe(
      "https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/600086-01.png",
    );
  });

  it("tienda que bloquea: no toma basura de la página de desafío, deduce el nombre de la URL", async () => {
    const url = "https://www.zara.com/ar/es/vestido-midi-satinado-p02183123.html";
    const challenge = `<html><head><meta http-equiv="refresh" content="5; URL='/ar/?bm-verify=AAQ'"/>
      <title>&nbsp;</title><meta property="og:image" content="https://static.zara.net/logo.png"></head></html>`;
    const r = await scrapeProduct(url, fakeFetcher({ html: challenge }));
    expect(r).toEqual({
      url,
      title: "Vestido midi satinado",
      image: null,
      price: null,
      currency: null,
      store: "Zara",
      blocked: true,
    });
  });

  it("si la tienda redirige a su página de verificación, conserva el link original", async () => {
    const url = "https://articulo.mercadolibre.com.ar/MLA-1386513329-auriculares-jbl-tune-520bt-_JM";
    const r = await scrapeProduct(
      url,
      fakeFetcher({
        finalUrl: "https://www.mercadolibre.com.ar/gz/account-verification?go=abc",
        html: '<html data-assets-prefix="https://http2.mlstatic.com/frontend-assets/suspicious-traffic-frontend/"></html>',
      }),
    );
    expect(r).toMatchObject({
      url,
      title: "Auriculares jbl tune 520bt",
      store: "Mercado Libre",
      blocked: true,
    });
  });

  it("404 o algo que no es HTML: devuelve lo que se sabe por la URL, sin marcar bloqueo", async () => {
    const url = "https://www.amazon.com/Echo-Dot/dp/B09B8X9RGM";
    const notFound = await scrapeProduct(url, fakeFetcher({ status: 404, html: "<h1>No existe</h1>" }));
    expect(notFound).toMatchObject({ title: "Echo Dot", image: null, store: "Amazon", blocked: false });

    const pdf = await scrapeProduct(url, fakeFetcher({ contentType: "application/pdf" }));
    expect(pdf.blocked).toBe(false);
    expect(pdf.image).toBeNull();
  });

  it("los errores del fetcher (timeout, SSRF) suben para que la ruta decida", async () => {
    const failing = vi.fn(async () => {
      throw new Error("timeout");
    });
    await expect(scrapeProduct("https://a.com", failing)).rejects.toThrow("timeout");
  });
});

describe("metadataFromUrl", () => {
  it("arma lo mínimo a partir del link", () => {
    expect(metadataFromUrl("https://www.amazon.com/Echo-Dot/dp/B09B8X9RGM")).toEqual({
      url: "https://www.amazon.com/Echo-Dot/dp/B09B8X9RGM",
      title: "Echo Dot",
      image: null,
      price: null,
      currency: null,
      store: "Amazon",
    });
  });
});
