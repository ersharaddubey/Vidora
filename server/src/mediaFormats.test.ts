import { describe, expect, it } from "vitest";
import { directMediaFormats, getDirectMediaFormat } from "./mediaFormats.js";

describe("direct media format detection", () => {
  it("recognizes supported video and audio formats", () => {
    for (const extension of Object.keys(directMediaFormats)) {
      expect(getDirectMediaFormat(`/media/sample.${extension}`)).toBe(extension);
    }
  });

  it("is case insensitive and ignores query strings when given URL pathname", () => {
    expect(getDirectMediaFormat("/MEDIA/CLIP.MP4")).toBe("mp4");
    expect(getDirectMediaFormat("/audio/track.MP3")).toBe("mp3");
  });

  it("rejects unknown extensions and paths without extensions", () => {
    expect(getDirectMediaFormat("/watch/video")).toBeNull();
    expect(getDirectMediaFormat("/video.exe")).toBeNull();
    expect(getDirectMediaFormat("/video.mp4/")).toBeNull();
  });
});
