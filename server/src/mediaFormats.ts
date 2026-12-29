export const directMediaFormats = {
  mp4: { mimeTypes: ["video/mp4"], kind: "video" },
  webm: { mimeTypes: ["video/webm", "audio/webm"], kind: "video" },
  mov: { mimeTypes: ["video/quicktime"], kind: "video" },
  m4v: { mimeTypes: ["video/x-m4v", "video/mp4"], kind: "video" },
  mkv: { mimeTypes: ["video/x-matroska"], kind: "video" },
  avi: { mimeTypes: ["video/x-msvideo", "video/avi"], kind: "video" },
  mp3: { mimeTypes: ["audio/mpeg"], kind: "audio" },
  m4a: { mimeTypes: ["audio/mp4", "audio/x-m4a"], kind: "audio" },
  ogg: { mimeTypes: ["audio/ogg", "application/ogg"], kind: "audio" },
  flac: { mimeTypes: ["audio/flac", "audio/x-flac"], kind: "audio" },
  wav: { mimeTypes: ["audio/wav", "audio/x-wav", "audio/wave"], kind: "audio" },
} as const;

export type DirectMediaFormat = keyof typeof directMediaFormats;

export function getDirectMediaFormat(pathname: string): DirectMediaFormat | null {
  const path = pathname.toLowerCase();
  const match = path.match(/\.([a-z0-9]+)$/);
  if (!match) return null;
  return Object.prototype.hasOwnProperty.call(directMediaFormats, match[1])
    ? match[1] as DirectMediaFormat
    : null;
}
