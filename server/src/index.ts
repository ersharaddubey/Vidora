import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { z } from "zod";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const clientOrigin = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: clientOrigin }));
app.use(express.json({ limit: "16kb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: "draft-8", legacyHeaders: false }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "vidora-api", timestamp: new Date().toISOString() });
});

const inspectSchema = z.object({ url: z.string().url().max(2048) });

const blockedHosts = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);
const directMediaExtensions = new Set([".mp4", ".webm", ".mov", ".m4v"]);

app.post("/api/v1/links/inspect", (req, res) => {
  const parsed = inspectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Please provide a valid media URL." });
  }

  let url: URL;
  try {
    url = new URL(parsed.data.url);
  } catch {
    return res.status(400).json({ error: "Invalid URL." });
  }

  if (url.protocol !== "https:") {
    return res.status(400).json({ error: "Only HTTPS links are supported." });
  }

  const hostname = url.hostname.toLowerCase();
  if (blockedHosts.has(hostname) || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    return res.status(400).json({ error: "This host is not allowed." });
  }

  const pathname = url.pathname.toLowerCase();
  const extension = [...directMediaExtensions].find((item) => pathname.endsWith(item));

  if (!extension) {
    return res.status(200).json({
      supported: false,
      kind: "unknown",
      message: "This link is not a recognized direct media file. Use an official, authorized integration when available.",
    });
  }

  return res.json({
    supported: true,
    kind: "direct-media",
    format: extension.slice(1),
    quality: "Source quality (not yet inspected)",
    downloadUrl: url.toString(),
    message: "Direct media link recognized. Confirm you have permission to download this content.",
  });
});

app.use((_req, res) => res.status(404).json({ error: "Route not found." }));

app.listen(port, () => {
  console.log(`Vidora API listening on port ${port}`);
});
