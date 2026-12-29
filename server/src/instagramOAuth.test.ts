import { describe, expect, it } from "vitest";
import { decryptAccessToken, encryptAccessToken } from "./instagramOAuth.js";

describe("Instagram token encryption", () => {
  const key = Buffer.alloc(32, 7);
  it("encrypts tokens and decrypts them with AES-256-GCM", () => {
    const token = "example-provider-access-token";
    const encrypted = encryptAccessToken(token, key);
    expect(encrypted).not.toContain(token);
    expect(decryptAccessToken(encrypted, key)).toBe(token);
  });
  it("rejects a token payload modified after encryption", () => {
    const encrypted = encryptAccessToken("secret-token", key);
    const [iv, tag, data] = encrypted.split(".");
    const changed = data.slice(0, -1) + (data.endsWith("A") ? "B" : "A");
    expect(() => decryptAccessToken([iv, tag, changed].join("."), key)).toThrow();
  });
});
