import { describe, expect, it } from "vitest";
import { detectBlock } from "../blocked";

// Versiones recortadas de lo que devuelven las tiendas cuando detectan un bot
const PAGES = {
  akamai: `<!DOCTYPE html><html><head><meta http-equiv="refresh" content="5; URL='/ar/?bm-verify=AAQAAAAO_abc'" />
    <title>&nbsp;</title><script> var i = 1797048954; </script></head><body><iframe></iframe></body></html>`,
  akamaiDenied: `<HTML><HEAD><TITLE>Access Denied</TITLE></HEAD><BODY><H1>Access Denied</H1>
    You don't have permission to access this server.<P>Reference&#32;&#35;18&#46;abc
    <P>https&#58;&#47;&#47;errors&#46;edgesuite&#46;net&#47;18&#46;abc</P></BODY></HTML>`,
  datadome: `<html lang="es"><head><title>etsy.com</title></head><body><p id="cmsg">Please enable JS</p>
    <script data-cfasync="false">var dd={'rt':'c','cid':'AHrl','hsh':'D013','t':'bv','host':'geo.captcha-delivery.com'}</script>
    <script src="https://ct.captcha-delivery.com/c.js"></script></body></html>`,
  cloudflare: `<!DOCTYPE html><html><head><title>Just a moment...</title></head>
    <body><script>window._cf_chl_opt={cType:'managed'}</script></body></html>`,
  perimeterx: `<html><head><title>Access to this page has been denied</title></head>
    <body><div id="px-captcha"></div><script src="/px/captcha.js"></script></body></html>`,
  imperva: `<html><head><META NAME="robots" CONTENT="noindex,nofollow"><script src="/_Incapsula_Resource?SWJIYLWA=719d"></script></head>
    <body>Request unsuccessful. Incapsula incident ID: 123</body></html>`,
  amazon: `<html><head><title dir="ltr">Amazon.com</title></head><body>
    <h4>Enter the characters you see below</h4><form method="get" action="/errors/validateCaptcha"></form></body></html>`,
  mercadolibre: `<!DOCTYPE html><html lang="es-AR" data-assets-prefix="https://http2.mlstatic.com/frontend-assets/suspicious-traffic-frontend/">
    <head><link href="https://http2.mlstatic.com/frontend-assets/suspicious-traffic-frontend/gz-account-verification-index.css" rel="stylesheet"></head></html>`,
};

describe("detectBlock", () => {
  it.each([
    ["akamai", PAGES.akamai, 200],
    ["akamai", PAGES.akamaiDenied, 403],
    ["datadome", PAGES.datadome, 403],
    ["cloudflare", PAGES.cloudflare, 403],
    ["perimeterx", PAGES.perimeterx, 403],
    ["imperva", PAGES.imperva, 200],
    ["amazon", PAGES.amazon, 200],
    ["mercadolibre", PAGES.mercadolibre, 200],
  ] as const)("reconoce el bloqueo de %s", (expected, html, status) => {
    expect(detectBlock({ status, html })).toBe(expected);
  });

  it("429 es límite de pedidos aunque la página no diga de quién", () => {
    expect(detectBlock({ status: 429, html: "<title>Too many requests</title>" })).toBe("rate-limit");
  });

  it("401/403 sin firma conocida es 'forbidden'", () => {
    expect(detectBlock({ status: 403, html: "<h1>Forbidden</h1>" })).toBe("forbidden");
  });

  it("404 o 500 no son bloqueos (el producto no existe o la tienda falló)", () => {
    expect(detectBlock({ status: 404, html: "<h1>No encontrado</h1>" })).toBeNull();
    expect(detectBlock({ status: 500, html: "<h1>Error</h1>" })).toBeNull();
  });

  it("una página de producto real con scripts anti-bot cargados NO es un bloqueo", () => {
    // Cloudflare, DataDome y PerimeterX inyectan sus scripts en páginas normales
    const product = `<html><head><title>Vestido | Tienda</title>
      <script src="/cdn-cgi/challenge-platform/scripts/jsd/main.js"></script>
      <script src="https://js.datadome.co/tags.js"></script>
      <script>window._pxAppId = 'PX123';</script>
      <meta property="og:image" content="https://cdn.tienda.com/v.jpg"></head>
      <body>${"<p>descripción del producto</p>".repeat(50)}</body></html>`;
    expect(detectBlock({ status: 200, html: product })).toBeNull();
  });

  it("no mira las firmas en páginas grandes (evita falsos positivos)", () => {
    const big = `<title>Just a moment...</title>${"x".repeat(200_000)}`;
    expect(detectBlock({ status: 200, html: big })).toBeNull();
  });
});
