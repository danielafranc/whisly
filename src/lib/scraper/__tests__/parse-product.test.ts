import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseProductHtml } from "../parse-product";
import { storeFromUrl } from "../stores";

const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");

describe("parseProductHtml: casos reales", () => {
  it("Dyson: lee la foto del JSON-LD aunque esté mal formado (y no usa fondos ni videos)", () => {
    const url = "https://www.dyson.com/hair-care/hair-straighteners/corrale-coolshine/ceramic-pink";
    const r = parseProductHtml(fixture("dyson-corrale.html"), url);
    expect(r).toEqual({
      url,
      title: "Dyson Corrale CoolShine™ straightener (Ceramic pink / Rose gold)",
      image: "https://dyson-h.assetsadobe2.com/is/image/content/dam/dyson/images/products/primary/600086-01.png",
      price: 329.99,
      currency: "USD",
      store: "Dyson",
    });
  });

  it("Amazon: usa data-old-hires de #landingImage", () => {
    const html = fixture("amazon-kindle.html").replace(
      "__HIRES__",
      "https://m.media-amazon.com/images/I/61TK88HIECL._AC_SL1000_.jpg",
    );
    const r = parseProductHtml(html, "https://www.amazon.com/dp/B08N2ZL7PS");
    expect(r.title).toBe("Kindle Paperwhite (32 GB) – Negro");
    expect(r.image).toBe("https://m.media-amazon.com/images/I/61TK88HIECL._AC_SL1000_.jpg");
    expect(r.store).toBe("Amazon");
  });

  it("Amazon sin data-old-hires: elige la más grande de data-a-dynamic-image", () => {
    const html = fixture("amazon-kindle.html").replace("__HIRES__", "");
    const r = parseProductHtml(html, "https://www.amazon.com/dp/B08N2ZL7PS");
    expect(r.image).toBe("https://m.media-amazon.com/images/I/61TK88HIECL._AC_SX679_.jpg");
  });
});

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

  it("encuentra el Product dentro de @graph, decodifica entidades y resuelve la imagen relativa", () => {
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

  it("si el JSON-LD no trae imagen, completa con og:image", () => {
    const html = `
      <meta property="og:image" content="https://cdn.shop.com/og.jpg">
      <script type="application/ld+json">{"@type":"Product","name":"Sin foto"}</script>`;
    expect(parseProductHtml(html, "https://shop.com/p").image).toBe("https://cdn.shop.com/og.jpg");
  });

  it("lee microdata schema.org/Product (tiendas viejas)", () => {
    const html = `
      <div itemscope itemtype="http://schema.org/Product">
        <h1 itemprop="name">Mate de calabaza</h1>
        <img itemprop="image" src="/fotos/mate-grande.jpg" alt="Mate">
      </div>`;
    const r = parseProductHtml(html, "https://matesur.com.ar/mate");
    expect(r.image).toBe("https://matesur.com.ar/fotos/mate-grande.jpg");
  });

  it("sin metadatos: toma el <img> que nombra al producto (lazy-load y srcset incluidos)", () => {
    const html = `
      <title>Lámpara de pie nórdica | Deco Casa</title>
      <header><img src="/logo.png" alt="Deco Casa"></header>
      <img src="/banners/cyber-monday.jpg" alt="Cyber Monday">
      <img src="data:image/gif;base64,R0lGOD" data-src="/p/lampara-pie-nordica-400.jpg"
           data-srcset="/p/lampara-pie-nordica-400.jpg 400w, /p/lampara-pie-nordica-1200.jpg 1200w"
           alt="Lámpara de pie nórdica">`;
    const r = parseProductHtml(html, "https://decocasa.com.ar/p/lampara");
    expect(r.image).toBe("https://decocasa.com.ar/p/lampara-pie-nordica-1200.jpg");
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
    expect(storeFromUrl("https://www.dyson.com/hair-care")).toBe("Dyson");
  });
});
