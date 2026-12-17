import { describe, expect, it } from "vitest";
import { assertPublicUrl, UnsafeUrlError } from "../safe-fetch";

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
