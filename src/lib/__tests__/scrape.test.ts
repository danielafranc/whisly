import { describe, expect, it } from "vitest";
import { parseProductHtml, storeFromUrl } from "../scrape";
import { assertPublicUrl, UnsafeUrlError } from "../safe-fetch";

describe("parseProductHtml", () => {
  it("lee JSON-LD de Mercado Libre (precio con formato local)", () => {
    const html = `
      <html><head>
        <meta property="og:title" content="Título OG que no debería ganar">
        <script type="application/ld+json">
          {"@context":"https://schema.org","@type":"Product","name":"Auriculares Bluetooth JBL Tune 520BT",
           "image":"https://http2.mlstatic.com/D_NQ_NP_123-O.webp",
           "offers":{"@type":"Offer","price":"89.999,50","priceCurrency":"ars"}}
        </script>
      </head></html>`;
    const r = parseProductHtml(html, "https://www.mercadolibre.com.ar/auriculares/p/MLA123");
    expect(r.title).toBe("Auriculares Bluetooth JBL Tune 520BT");
    expect(r.price).toBe(89999.5);
    expect(r.currency).toBe("ARS");
    expect(r.store).toBe("Mercado Libre");
    expect(r.image).toBe("https://http2.mlstatic.com/D_NQ_NP_123-O.webp");
  });

  it("encuentra el Product dentro de @graph y con offers como array", () => {
    const html = `<script type="application/ld+json">
      {"@graph":[{"@type":"WebPage"},{"@type":["Product"],"name":"Taza &amp; plato",
       "image":[{"url":"/img/taza.jpg"}],"offers":[{"lowPrice":12000,"priceCurrency":"ARS"}]}]}
    </script>`;
    const r = parseProductHtml(html, "https://tienda.mitienda.com.ar/productos/taza");
    expect(r.title).toBe("Taza & plato");
    expect(r.image).toBe("https://tienda.mitienda.com.ar/img/taza.jpg");
    expect(r.price).toBe(12000);
    expect(r.store).toBe("Mitienda");
  });

  it("usa Open Graph cuando no hay JSON-LD", () => {
    const html = `
      <meta property="og:title" content="Zapatillas Urbanas">
      <meta property="og:image" content="//cdn.shop.com/z.jpg">
      <meta property="og:site_name" content="Mi Shop">
      <meta property="product:price:amount" content="1,299.00">
      <meta property="product:price:currency" content="usd">`;
    const r = parseProductHtml(html, "https://shop.example.com/p/1");
    expect(r).toMatchObject({
      title: "Zapatillas Urbanas",
      image: "https://cdn.shop.com/z.jpg",
      price: 1299,
      currency: "USD",
      store: "Mi Shop",
    });
  });

  it("Amazon bloqueado (captcha): saca el nombre de la URL", () => {
    const html = `<html><head><title>Amazon.com</title></head><body>captcha</body></html>`;
    const r = parseProductHtml(
      html,
      "https://www.amazon.com/Kindle-Paperwhite-Signature-Edition/dp/B08N2ZL7PS?th=1",
    );
    expect(r.title).toBe("Kindle Paperwhite Signature Edition");
    expect(r.store).toBe("Amazon");
  });

  it("descarta esquemas raros en la imagen", () => {
    const r = parseProductHtml(
      `<meta property="og:title" content="X"><meta property="og:image" content="javascript:alert(1)">`,
      "https://a.com",
    );
    expect(r.image).toBeNull();
  });
});

describe("storeFromUrl", () => {
  it("reconoce tiendas conocidas y links cortos", () => {
    expect(storeFromUrl("https://amzn.to/3abc")).toBe("Amazon");
    expect(storeFromUrl("https://articulo.mercadolibre.com.ar/MLA-1")).toBe("Mercado Libre");
    expect(storeFromUrl("https://es.aliexpress.com/item/1.html")).toBe("AliExpress");
  });
});

describe("assertPublicUrl (anti-SSRF)", () => {
  const blocked = [
    "http://127.0.0.1/admin",
    "http://10.0.0.5",
    "http://192.168.1.1",
    "http://169.254.169.254/latest/meta-data",
    "http://[::1]/",
    "http://localhost:3000",
    "file:///etc/passwd",
    "ftp://example.com",
    "http://user:pass@8.8.8.8",
  ];
  for (const url of blocked) {
    it(`bloquea ${url}`, async () => {
      await expect(assertPublicUrl(url)).rejects.toBeInstanceOf(UnsafeUrlError);
    });
  }

  it("permite IPs públicas", async () => {
    await expect(assertPublicUrl("https://8.8.8.8/")).resolves.toBeInstanceOf(URL);
  });
});
