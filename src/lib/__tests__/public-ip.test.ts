import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { isPublicIP } from "../public-ip";
import { assertPublicUrl, safeFetch, UnsafeUrlError } from "../safe-fetch";

describe("isPublicIP", () => {
  const notPublic = [
    // IPv4 especiales
    "0.0.0.0",
    "10.1.2.3",
    "100.64.0.1",
    "127.0.0.1",
    "127.255.255.254",
    "169.254.169.254",
    "172.16.0.1",
    "172.31.255.255",
    "192.0.0.1",
    "192.0.2.1",
    "192.88.99.1",
    "192.168.1.1",
    "198.18.0.1",
    "198.51.100.1",
    "203.0.113.1",
    "224.0.0.1",
    "240.0.0.1",
    "255.255.255.255",
    // IPv6 que no son unicast global
    "::",
    "::1",
    "fc00::1",
    "fd00:ec2::254",
    "fe80::1",
    "fec0::1",
    "ff02::1",
    "100::1",
    // Una IPv4 adentro de una IPv6 (::ffff:7f00:1 es lo que pasaba el filtro viejo)
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::ffff:a9fe:a9fe",
    "::ffff:8.8.8.8",
    "::7f00:1",
    "::ffff:0:7f00:1",
    "64:ff9b::7f00:1",
    "64:ff9b:1::a00:1",
    "2002:7f00:1::",
    "2001:0:4136:e378:8000:63bf:3fff:fdd2",
    // Documentación
    "2001:db8::1",
    "3fff::1",
    // No son IPs, o traen zona
    "",
    "localhost",
    "127.1",
    "fe80::1%eth0",
    "2606:4700:4700::1111%eth0",
  ];
  for (const ip of notPublic) {
    it(`rechaza ${ip || "(vacío)"}`, () => expect(isPublicIP(ip)).toBe(false));
  }

  const isPublic = [
    "8.8.8.8",
    "1.1.1.1",
    "172.32.0.1",
    "100.128.0.1",
    "192.169.0.1",
    "2606:4700:4700::1111",
    "2a00:1450:4001:80b::200e",
    "2800:3f0:4002:80a::200e",
  ];
  for (const ip of isPublic) {
    it(`acepta ${ip}`, () => expect(isPublicIP(ip)).toBe(true));
  }
});

describe("assertPublicUrl con IPs disfrazadas", () => {
  // new URL() normaliza estas formas antes del chequeo (p. ej. [::ffff:127.0.0.1] → [::ffff:7f00:1])
  const disguised = [
    "http://[::ffff:127.0.0.1]/",
    "http://[::ffff:7f00:1]:3000/",
    "http://[::ffff:169.254.169.254]/latest/meta-data/",
    "http://[::127.0.0.1]/",
    "http://[64:ff9b::127.0.0.1]/",
    "http://[2002:7f00:1::]/",
    "http://[fd00:ec2::254]/latest/meta-data/",
    "http://0x7f.1/",
    "http://2130706433/",
    "http://017700000001/",
  ];
  for (const url of disguised) {
    it(`bloquea ${url}`, async () => {
      await expect(assertPublicUrl(url)).rejects.toBeInstanceOf(UnsafeUrlError);
    });
  }

  it("permite IPv6 pública", async () => {
    await expect(assertPublicUrl("https://[2606:4700:4700::1111]/")).resolves.toBeInstanceOf(URL);
  });
});

describe("safeFetch", () => {
  it("no llega a un servidor local por [::ffff:127.0.0.1]", async () => {
    let hits = 0;
    const server = createServer((_, res) => {
      hits++;
      res.end("interno");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address() as AddressInfo;
    try {
      await expect(safeFetch(`http://[::ffff:127.0.0.1]:${port}/`)).rejects.toBeInstanceOf(UnsafeUrlError);
      expect(hits).toBe(0);
    } finally {
      server.close();
    }
  });
});
