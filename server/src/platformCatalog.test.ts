import { describe, expect, it } from "vitest";
import { matchPlatform, platformCatalog } from "./platformCatalog.js";

describe("platform catalog host matching", () => {
  it("matches canonical and www YouTube hosts", () => {
    expect(matchPlatform("youtube.com")?.id).toBe("youtube");
    expect(matchPlatform("www.youtube.com")?.id).toBe("youtube");
    expect(matchPlatform("youtu.be")?.id).toBe("youtube");
  });

  it("matches supported subdomains but rejects lookalike domains", () => {
    expect(matchPlatform("drive.google.com")?.id).toBe("google-drive");
    expect(matchPlatform("accounts.dropbox.com")?.id).toBe("dropbox");
    expect(matchPlatform("youtube.com.attacker.example")).toBeUndefined();
    expect(matchPlatform("notvimeo.com")).toBeUndefined();
  });

  it("keeps integrations explicitly inactive until configured", () => {
    expect(platformCatalog.length).toBe(5);
    expect(platformCatalog.every((platform) => platform.integrationStatus === "not-configured")).toBe(true);
  });
});
