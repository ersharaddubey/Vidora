import { describe, expect, it } from "vitest";
import { matchPlatform, platformCatalog } from "./platformCatalog.js";

describe("platform catalog host matching", () => {
  it("matches major and India-focused social platform hosts", () => {
    expect(matchPlatform("youtube.com")?.id).toBe("youtube");
    expect(matchPlatform("www.youtube.com")?.id).toBe("youtube");
    expect(matchPlatform("youtu.be")?.id).toBe("youtube");
    expect(matchPlatform("www.instagram.com")?.id).toBe("instagram");
    expect(matchPlatform("fb.watch")?.id).toBe("facebook");
    expect(matchPlatform("wa.me")?.id).toBe("whatsapp");
    expect(matchPlatform("t.me")?.id).toBe("telegram");
    expect(matchPlatform("www.sharechat.com")?.id).toBe("sharechat");
    expect(matchPlatform("mojapp.in")?.id).toBe("moj");
    expect(matchPlatform("myjosh.in")?.id).toBe("josh");
    expect(matchPlatform("www.chingari.io")?.id).toBe("chingari");
    expect(matchPlatform("www.threads.net")?.id).toBe("threads");
    expect(matchPlatform("www.snapchat.com")?.id).toBe("snapchat");
    expect(matchPlatform("x.com")?.id).toBe("x");
    expect(matchPlatform("pin.it")?.id).toBe("pinterest");
    expect(matchPlatform("www.linkedin.com")?.id).toBe("linkedin");
    expect(matchPlatform("redd.it")?.id).toBe("reddit");
    expect(matchPlatform("discord.gg")?.id).toBe("discord");
    expect(matchPlatform("www.jiohotstar.com")?.id).toBe("jiohotstar");
  });

  it("rejects unsupported legacy services and lookalike domains", () => {
    expect(matchPlatform("www.tiktok.com")).toBeUndefined();
    expect(matchPlatform("drive.google.com")).toBeUndefined();
    expect(matchPlatform("accounts.dropbox.com")).toBeUndefined();
    expect(matchPlatform("youtube.com.attacker.example")).toBeUndefined();
    expect(matchPlatform("notvimeo.com")).toBeUndefined();
  });

  it("keeps integrations explicitly inactive until configured", () => {
    expect(platformCatalog.length).toBe(19);
    expect(platformCatalog.every((platform) => platform.integrationStatus === "not-configured")).toBe(true);
  });
});
